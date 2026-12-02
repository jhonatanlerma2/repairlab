// Reparaciones.jsx — abrir una reparación, registrar mediciones y cerrarla.
// El método que sigue la pantalla es el de un técnico:
//   Síntomas (lo que observo) → Hipótesis (qué podría ser) → Mediciones (lo compruebo)
//   → Solución (qué hice) → Resultado (¿funcionó?)
import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ahora } from '../db.js'
import { RESULTADOS, MODOS_MEDICION, labelDe } from '../data/catalogs.js'
import { RISK } from '../data/safety.js'
import { Field, Select, TopBar, Empty, Fotos, Badge } from '../components/ui.jsx'
import { dinero } from './Calculadora.jsx'

const RIESGOS = Object.entries(RISK).map(([id, r]) => ({ id, label: `${r.emoji} ${r.label}` }))

// Paso 1: elegir el equipo (si no venimos ya desde su ficha) y crear la reparación.
export function ReparacionNueva({ equipoId, go }) {
  const equipos = useLiveQuery(() => db.equipos.orderBy('actualizado').reverse().toArray(), []) ?? []

  const crear = async (id) => {
    const repId = await db.reparaciones.add({
      equipoId: id, titulo: '', estado: 'abierta', riesgo: 'verde',
      sintomas: '', hipotesis: '', mediciones: [], solucion: '', resultado: '',
      creado: ahora(), actualizado: ahora()
    })
    await db.equipos.update(id, { actualizado: ahora() })
    go(`reparacion/${repId}`, { replace: true })
  }

  // "creado" evita crear dos reparaciones si React ejecuta el efecto dos veces.
  const creado = useRef(false)
  useEffect(() => {
    if (equipoId && !creado.current) { creado.current = true; crear(equipoId) }
  }, [equipoId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (equipoId) return null
  return (
    <div>
      <TopBar title="Nueva reparación" onBack={() => history.back()} />
      <p className="muted">¿En qué equipo vas a trabajar?</p>
      {equipos.length === 0 ? (
        <Empty icon="📱">
          <p>Primero registra un equipo.</p>
          <button className="btn" onClick={() => go('equipo-nuevo')}>Registrar equipo</button>
        </Empty>
      ) : (
        <ul className="list">
          {equipos.map((e) => (
            <li key={e.id}><button className="row" onClick={() => crear(e.id)}>
              <strong>{e.marca} {e.modelo}</strong><span className="muted small">{e.tipo}</span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  )
}

const MEDICION_VACIA = { que: '', donde: '', modo: 'voltaje_dc', valor: '', unidad: 'V', condicion: 'apagado', nota: '' }
const CONDICIONES = [
  { id: 'apagado', label: 'Equipo apagado y desconectado' },
  { id: 'encendido', label: 'Equipo encendido' },
  { id: 'cargando', label: 'Equipo cargando' }
]

function NuevaMedicion({ onAdd }) {
  const [m, setM] = useState(MEDICION_VACIA)
  const set = (k) => (v) => setM((p) => ({ ...p, [k]: v }))
  const cambiarModo = (modo) => setM((p) => ({ ...p, modo, unidad: MODOS_MEDICION.find((x) => x.id === modo)?.unidad ?? '' }))

  const agregar = () => {
    if (!m.que.trim() || !m.valor.trim()) return alert('Escribe qué mediste y el valor que marcó el instrumento.')
    onAdd({ ...m, id: crypto.randomUUID(), fecha: ahora() })
    setM(MEDICION_VACIA)
  }

  return (
    <div className="card sub">
      <h2>Agregar medición</h2>
      <p className="muted small">Anota solo lo que realmente mediste, tal como lo marcó el instrumento.</p>
      <Field label="¿Qué mediste?"><input value={m.que} onChange={(e) => set('que')(e.target.value)} placeholder="Ej: voltaje de la batería" /></Field>
      <Field label="¿Dónde pusiste las puntas?"><input value={m.donde} onChange={(e) => set('donde')(e.target.value)} placeholder="Ej: roja en + del conector, negra en −" /></Field>
      <div className="grid2">
        <Field label="Modo"><Select value={m.modo} onChange={cambiarModo} options={MODOS_MEDICION} /></Field>
        <Field label="Condición"><Select value={m.condicion} onChange={set('condicion')} options={CONDICIONES} /></Field>
      </div>
      <div className="grid2">
        <Field label="Valor"><input inputMode="decimal" value={m.valor} onChange={(e) => set('valor')(e.target.value)} placeholder="Ej: 3.67" /></Field>
        <Field label="Unidad"><input value={m.unidad} onChange={(e) => set('unidad')(e.target.value)} /></Field>
      </div>
      <Field label="Nota (opcional)"><input value={m.nota} onChange={(e) => set('nota')(e.target.value)} /></Field>
      <button type="button" className="btn wide" onClick={agregar}>＋ Agregar medición</button>
    </div>
  )
}

export function ReparacionDetalle({ id, go }) {
  const rep = useLiveQuery(() => db.reparaciones.get(id), [id])
  const equipo = useLiveQuery(() => (rep ? db.equipos.get(rep.equipoId) : undefined), [rep?.equipoId])
  const [r, setR] = useState(null)
  const [cambios, setCambios] = useState(false)

  useEffect(() => { if (rep && !cambios) setR(rep) }, [rep, cambios])

  if (rep === undefined || (rep && !r)) return null
  if (!rep) return <Empty icon="❓"><p>Esta reparación ya no existe.</p></Empty>

  const set = (k) => (v) => { setR((p) => ({ ...p, [k]: v })); setCambios(true) }

  const guardar = async (extra = {}) => {
    const datos = { ...r, ...extra, actualizado: ahora() }
    await db.reparaciones.put(datos)
    await db.equipos.update(r.equipoId, { actualizado: ahora() })
    setR(datos)
    setCambios(false)
  }

  const agregarMedicion = (m) => guardar({ mediciones: [...(r.mediciones ?? []), m] })
  const borrarMedicion = (mid) => {
    if (confirm('¿Borrar esta medición?')) guardar({ mediciones: r.mediciones.filter((m) => m.id !== mid) })
  }

  const cerrar = async () => {
    if (!r.resultado) return alert('Elige un resultado antes de cerrar la reparación.')
    await guardar({ estado: 'cerrada' })
    if (r.resultado === 'reparado' && equipo && confirm('¿Marcar el equipo como «Reparado»?')) {
      await db.equipos.update(equipo.id, { estado: 'reparado' })
    }
  }

  const borrar = async () => {
    if (!confirm('¿Borrar esta reparación con sus mediciones y fotos?')) return
    await db.fotos.where('reparacionId').equals(id).delete()
    await db.reparaciones.delete(id)
    go(`equipo/${r.equipoId}`)
  }

  const abierta = r.estado === 'abierta'

  return (
    <div>
      <TopBar title={equipo ? `${equipo.marca} ${equipo.modelo}` : 'Reparación'} onBack={() => go(`equipo/${r.equipoId}`)}
        right={<Badge tone={abierta ? 'warn' : 'ok'}>{abierta ? 'Abierta' : 'Cerrada'}</Badge>} />

      {r.riesgo === 'rojo' && (
        <div className="card danger-card">
          <strong>🔴 Riesgo alto</strong>
          <p>No intervengas este equipo sin formación, herramientas y procedimientos de seguridad adecuados. Puedes registrar observaciones sin abrirlo.</p>
        </div>
      )}

      <Field label="Título"><input value={r.titulo} onChange={(e) => set('titulo')(e.target.value)} placeholder="Ej: No enciende con batería baja" /></Field>
      <Field label="Nivel de riesgo" hint={RISK[r.riesgo]?.desc}><Select value={r.riesgo} onChange={set('riesgo')} options={RIESGOS} /></Field>
      <Field label="1. Síntomas" hint="Qué observas. Sin suposiciones."><textarea rows={3} value={r.sintomas} onChange={(e) => set('sintomas')(e.target.value)} /></Field>
      <Field label="2. Hipótesis" hint="Qué podría causarlo y cómo lo vas a comprobar."><textarea rows={3} value={r.hipotesis} onChange={(e) => set('hipotesis')(e.target.value)} /></Field>

      <h2 className="section">3. Mediciones</h2>
      {(r.mediciones ?? []).length === 0 ? <p className="muted">Aún no hay mediciones.</p> : (
        <ul className="list">
          {r.mediciones.map((m) => (
            <li key={m.id} className="measure">
              <div>
                <strong>{m.que}: {m.valor} {m.unidad}</strong>
                <div className="muted small">{labelDe(MODOS_MEDICION, m.modo)} · {labelDe(CONDICIONES, m.condicion)}{m.donde ? ` · ${m.donde}` : ''}</div>
                {m.nota && <div className="small">{m.nota}</div>}
              </div>
              {abierta && <button className="icon-btn" onClick={() => borrarMedicion(m.id)} aria-label="Borrar medición">✕</button>}
            </li>
          ))}
        </ul>
      )}
      {abierta && <NuevaMedicion onAdd={agregarMedicion} />}

      <Field label="4. Solución aplicada"><textarea rows={3} value={r.solucion} onChange={(e) => set('solucion')(e.target.value)} /></Field>
      <Field label="5. Resultado"><Select value={r.resultado} onChange={set('resultado')} options={RESULTADOS} /></Field>

      {r.costos && (
        <section className="card">
          <h2>💲 Costos</h2>
          <div className="calc-row"><span>Materiales</span><strong>{dinero(r.costos.materiales)}</strong></div>
          <div className="calc-row"><span>Mano de obra</span><strong>{dinero(r.costos.manoObra)}</strong></div>
          <div className="calc-row"><span>Precio</span><strong>{dinero(r.costos.precio)}</strong></div>
          <div className="calc-row"><span>Ganancia</span><strong>{dinero(r.costos.ganancia)}</strong></div>
          <p className="muted small">Calculado el {new Date(r.costos.fecha).toLocaleDateString()}. Para recalcular, usa la Calculadora y guárdalo de nuevo aquí.</p>
        </section>
      )}

      <h2 className="section">Fotos de la reparación</h2>
      <Fotos donde={{ reparacionId: id }} />

      <div className="actions">
        {cambios && <button className="btn wide" onClick={() => guardar()}>Guardar cambios</button>}
        {abierta
          ? <button className="btn ghost wide" onClick={cerrar}>Cerrar reparación</button>
          : <button className="btn ghost wide" onClick={() => guardar({ estado: 'abierta' })}>Reabrir</button>}
        <button className="btn danger wide" onClick={borrar}>Borrar reparación</button>
      </div>
    </div>
  )
}

// Registro: todas las reparaciones de todos los equipos.
export function Registro({ go }) {
  const [filtro, setFiltro] = useState('todas')
  const reps = useLiveQuery(() => db.reparaciones.orderBy('actualizado').reverse().toArray(), []) ?? []
  const equipos = useLiveQuery(() => db.equipos.toArray(), []) ?? []
  const nombre = (eid) => { const e = equipos.find((x) => x.id === eid); return e ? `${e.marca} ${e.modelo}` : '—' }
  const visibles = reps.filter((r) => filtro === 'todas' || r.estado === filtro)

  return (
    <div>
      <TopBar title="Registro" right={<button className="btn small" onClick={() => go('reparacion-nueva')}>＋ Nueva</button>} />
      <div className="segmented">
        {[['todas', 'Todas'], ['abierta', 'Abiertas'], ['cerrada', 'Cerradas']].map(([id, label]) => (
          <button key={id} className={filtro === id ? 'on' : ''} onClick={() => setFiltro(id)}>{label}</button>
        ))}
      </div>
      {visibles.length === 0 ? (
        <Empty icon="📋"><p>No hay reparaciones {filtro !== 'todas' ? (filtro === 'abierta' ? 'abiertas' : 'cerradas') : 'registradas'}.</p></Empty>
      ) : (
        <ul className="list">
          {visibles.map((r) => (
            <li key={r.id}><button className="row" onClick={() => go(`reparacion/${r.id}`)}>
              <div>
                <strong>{r.titulo || 'Sin título'}</strong>
                <div className="muted small">{nombre(r.equipoId)} · {new Date(r.actualizado).toLocaleDateString()} · {RISK[r.riesgo]?.emoji}</div>
              </div>
              <Badge tone={r.estado === 'abierta' ? 'warn' : 'ok'}>{r.estado === 'abierta' ? 'Abierta' : labelDe(RESULTADOS, r.resultado) || 'Cerrada'}</Badge>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  )
}
