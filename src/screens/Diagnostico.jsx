// Diagnostico.jsx — guías de diagnóstico paso a paso.
// La app no "adivina": tú observas o mides y eliges la opción. Al final puedes guardar
// el recorrido (y las mediciones reales que anotaste) como una reparación.
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ahora } from '../db.js'
import { GUIAS } from '../data/guides.js'
import { RISK } from '../data/safety.js'
import { MODOS_MEDICION, labelDe } from '../data/catalogs.js'
import { TopBar, Field } from '../components/ui.jsx'

export function DiagnosticoLista({ go }) {
  return (
    <div>
      <TopBar title="Diagnóstico guiado" onBack={() => go('inicio')} />
      <p className="muted">Elige el síntoma. Cada paso te dice qué hacer y por qué. Las conclusiones son <strong>posibles causas</strong>, no certezas.</p>
      <ul className="list">
        {GUIAS.map((g) => (
          <li key={g.id}>
            <button className="row" onClick={() => go(`guia/${g.id}`)}>
              <div>
                <strong>{g.titulo}</strong>
                <div className="muted small">{g.equipo} · {g.resumen}</div>
              </div>
              <span aria-hidden="true">{RISK[g.riesgo].emoji}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function GuiaRunner({ guiaId, go }) {
  const guia = GUIAS.find((g) => g.id === guiaId)
  // historial: [{ pasoId, respuesta, medicion? }]
  const [historial, setHistorial] = useState([])
  const [pasoId, setPasoId] = useState(guia?.inicio)
  const [valor, setValor] = useState('')
  const [guardando, setGuardando] = useState(false)

  if (!guia) return <p>Guía no encontrada.</p>
  const paso = guia.pasos[pasoId]

  const elegir = (op) => {
    const reg = { pasoId, respuesta: op.texto }
    if (paso.medir && valor.trim()) reg.medicion = { ...paso.medir, valor: valor.trim() }
    setHistorial((h) => [...h, reg])
    setValor('')
    setPasoId(op.ir)
  }

  const atras = () => {
    if (!historial.length) return go('diagnostico')
    const anterior = historial[historial.length - 1]
    setHistorial((h) => h.slice(0, -1))
    setPasoId(anterior.pasoId)
    setValor(anterior.medicion?.valor ?? '')
  }

  const numero = historial.length + 1

  return (
    <div>
      <TopBar title={guia.titulo} onBack={atras} />
      {!paso.fin ? (
        <>
          <p className="muted small">Paso {numero} · {RISK[paso.riesgo ?? guia.riesgo].emoji} {RISK[paso.riesgo ?? guia.riesgo].label}</p>
          <section className="card">
            <h2>{paso.titulo}</h2>
            <p>{paso.instruccion}</p>
          </section>
          <details className="card why">
            <summary>¿Por qué este paso?</summary>
            <p>{paso.porque}</p>
          </details>
          {paso.medir && (
            <section className="card sub">
              <Field label={`Anota tu medición: ${paso.medir.que} (${paso.medir.unidad})`} hint="Escribe exactamente lo que marcó el instrumento. Si no mediste, déjalo vacío.">
                <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder={`Valor en ${paso.medir.unidad}`} />
              </Field>
            </section>
          )}
          <div className="options">
            {paso.opciones.map((op) => (
              <button key={op.ir + op.texto} className="btn ghost wide option" onClick={() => elegir(op)}>{op.texto}</button>
            ))}
          </div>
        </>
      ) : (
        <Final guia={guia} paso={paso} historial={historial} go={go} guardando={guardando} setGuardando={setGuardando}
          reiniciar={() => { setHistorial([]); setPasoId(guia.inicio) }} />
      )}
    </div>
  )
}

function Final({ guia, paso, historial, go, guardando, setGuardando, reiniciar }) {
  return (
    <div>
      <section className={`card ${paso.peligro ? 'danger-card' : 'safety'}`}>
        <h2>{paso.peligro ? 'Detente aquí' : 'Conclusión posible'}</h2>
        <p>{paso.conclusion}</p>
      </section>
      <section className="card">
        <h2>Qué hacer después</h2>
        <ul className="bullets">{paso.siguientes.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Tu recorrido</h2>
        <ol className="bullets">
          {historial.map((h, i) => (
            <li key={i}>
              <strong>{guia.pasos[h.pasoId].titulo}</strong> → {h.respuesta}
              {h.medicion && <span className="muted"> ({h.medicion.que}: {h.medicion.valor} {h.medicion.unidad})</span>}
            </li>
          ))}
        </ol>
      </section>
      {guardando
        ? <GuardarEnReparacion guia={guia} paso={paso} historial={historial} go={go} cancelar={() => setGuardando(false)} />
        : (
          <>
            <button className="btn wide" onClick={() => setGuardando(true)}>💾 Guardar como reparación</button>
            <button className="btn ghost wide" onClick={reiniciar}>↺ Empezar de nuevo</button>
          </>
        )}
    </div>
  )
}

function GuardarEnReparacion({ guia, paso, historial, go, cancelar }) {
  const equipos = useLiveQuery(() => db.equipos.orderBy('actualizado').reverse().toArray(), []) ?? []

  const guardar = async (equipoId) => {
    const recorrido = historial.map((h, i) => `${i + 1}. ${guia.pasos[h.pasoId].titulo} → ${h.respuesta}`).join('\n')
    const mediciones = historial.filter((h) => h.medicion).map((h) => ({
      id: crypto.randomUUID(), fecha: ahora(),
      que: h.medicion.que, donde: h.medicion.donde ?? '', modo: h.medicion.modo,
      valor: h.medicion.valor, unidad: h.medicion.unidad, condicion: h.medicion.condicion ?? 'apagado',
      nota: `Registrada en la guía «${guia.titulo}»`
    }))
    const repId = await db.reparaciones.add({
      equipoId, titulo: guia.titulo, estado: 'abierta',
      riesgo: paso.peligro ? 'rojo' : guia.riesgo,
      sintomas: '',
      hipotesis: `Diagnóstico guiado: ${guia.titulo}\n${recorrido}\n\nConclusión posible: ${paso.conclusion}`,
      mediciones, solucion: '', resultado: '',
      creado: ahora(), actualizado: ahora()
    })
    await db.equipos.update(equipoId, { actualizado: ahora() })
    go(`reparacion/${repId}`)
  }

  return (
    <section className="card sub">
      <h2>¿A qué equipo pertenece?</h2>
      {equipos.length === 0 ? (
        <p className="muted">No tienes equipos registrados. <button className="link" onClick={() => go('equipo-nuevo')}>Registrar uno</button></p>
      ) : (
        <ul className="list compact">
          {equipos.map((e) => (
            <li key={e.id}><button className="row" onClick={() => guardar(e.id)}><strong>{e.marca} {e.modelo}</strong><span className="muted small">{e.tipo}</span></button></li>
          ))}
        </ul>
      )}
      <button className="btn ghost wide" onClick={cancelar}>Cancelar</button>
      <p className="muted small">Se creará una reparación abierta con tu recorrido en «Hipótesis» y {historial.filter((h) => h.medicion).length} medición(es) ({[...new Set(historial.filter((h) => h.medicion).map((h) => labelDe(MODOS_MEDICION, h.medicion.modo)))].join(', ') || 'ninguna'}).</p>
    </section>
  )
}
