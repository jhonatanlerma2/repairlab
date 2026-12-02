// Aprender.jsx — ruta de aprendizaje, lecciones con preguntas y prácticas.
import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { ETAPAS } from '../data/curriculum.js'
import { RISK } from '../data/safety.js'
import { useProgreso, completarLeccion, completarPractica, desmarcar } from '../lib/progress.js'
import { TopBar, Field, Badge } from '../components/ui.jsx'

const buscarLeccion = (id) => { for (const e of ETAPAS) { const l = e.lecciones.find((x) => x.id === id); if (l) return { l, etapa: e.n } } return {} }
const buscarPractica = (id) => { for (const e of ETAPAS) { const p = e.practicas.find((x) => x.id === id); if (p) return { p, etapa: e.n } } return {} }

export function Barra({ valor, total }) {
  const pct = total ? Math.round((valor / total) * 100) : 0
  return <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>
}

export function Ruta({ go }) {
  const { mapa, resumen } = useProgreso()
  return (
    <div>
      <TopBar title="Aprender" />
      <section className="card">
        <h2>Nivel {resumen.nivel} · {resumen.etapaActual.titulo}</h2>
        <p className="muted small">{resumen.totalHechos} de {resumen.totalItems} actividades completadas</p>
        <Barra valor={resumen.totalHechos} total={resumen.totalItems} />
        {resumen.siguiente && (
          <button className="btn wide" onClick={() => go(`${resumen.siguiente.tipo}/${resumen.siguiente.item.id}`)}>
            Continuar: {resumen.siguiente.item.titulo}
          </button>
        )}
      </section>

      {ETAPAS.map((e) => {
        const bloqueada = e.n > resumen.nivel
        const info = resumen.etapas.find((x) => x.n === e.n)
        return (
          <section key={e.n} className={`stage ${bloqueada ? 'locked' : ''}`}>
            <div className="stage-head">
              <h2>Etapa {e.n} · {e.titulo}</h2>
              {e.proximamente ? <Badge>Próximamente</Badge> : <span className="muted small">{info.hechos}/{info.total}</span>}
            </div>
            <p className="muted small">{e.meta}</p>
            {!e.proximamente && <Barra valor={info.hechos} total={info.total} />}
            {bloqueada && !e.proximamente && <p className="small warn-text">Te recomiendo completar la etapa anterior antes de empezar esta.</p>}
            <ul className="list compact">
              {e.lecciones.map((l) => (
                <li key={l.id}><button className="row" onClick={() => go(`leccion/${l.id}`)}>
                  <span>📖 {l.titulo}</span><span className="small">{mapa[l.id] ? '✅' : `${l.minutos} min`}</span>
                </button></li>
              ))}
              {e.practicas.map((p) => (
                <li key={p.id}><button className="row" onClick={() => go(`practica/${p.id}`)}>
                  <span>🛠️ {p.titulo}</span><span className="small">{mapa[p.id] ? '✅' : RISK[p.riesgo].emoji}</span>
                </button></li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

const ICONO_BLOQUE = { tip: '💡', warn: '⚠️', ej: '🧮' }

export function Leccion({ id, go }) {
  const { l, etapa } = buscarLeccion(id)
  const { mapa } = useProgreso()
  const [respuestas, setRespuestas] = useState({})
  const [revisado, setRevisado] = useState(false)
  const primerIntento = useRef(null)
  if (!l) return <p>Lección no encontrada.</p>

  const hecha = mapa[l.id]
  const errores = l.quiz.filter((q, i) => respuestas[i] !== q.c).length
  const todasRespondidas = Object.keys(respuestas).length === l.quiz.length

  const revisar = async () => {
    setRevisado(true)
    // Recordamos los errores del primer intento: así "Mi progreso" sabe qué reforzar.
    if (primerIntento.current === null) primerIntento.current = errores
    if (errores === 0) await completarLeccion(l, etapa, primerIntento.current)
  }
  const reintentar = () => { setRespuestas({}); setRevisado(false) }

  return (
    <div>
      <TopBar title={l.titulo} onBack={() => go('aprender')} />
      <p className="muted small">Etapa {etapa} · {l.minutos} min de lectura {hecha && '· ✅ completada'}</p>
      {l.bloques.map((b, i) => (
        <section key={i} className={`card ${b.t === 'warn' ? 'safety' : b.t === 'tip' ? 'tip' : b.t === 'ej' ? 'example' : ''}`}>
          {ICONO_BLOQUE[b.t] && <strong>{ICONO_BLOQUE[b.t]} </strong>}{b.x}
        </section>
      ))}

      <button className="btn ghost wide" onClick={() => go(`tutor/${l.id}`)}>💬 ¿Dudas? Pregúntale al tutor sobre esta lección</button>

      <h2 className="section">Comprueba lo que aprendiste</h2>
      {l.quiz.map((q, i) => (
        <section key={i} className="card">
          <p><strong>{i + 1}. {q.q}</strong></p>
          <div className="quiz-options">
            {q.o.map((op, j) => {
              const elegido = respuestas[i] === j
              const estado = revisado ? (j === q.c ? 'ok' : elegido ? 'bad' : '') : (elegido ? 'sel' : '')
              return (
                <button key={j} className={`quiz-op ${estado}`} disabled={revisado} onClick={() => setRespuestas((r) => ({ ...r, [i]: j }))}>{op}</button>
              )
            })}
          </div>
          {revisado && <p className="small muted">{respuestas[i] === q.c ? '✅ ' : '❌ '}{q.e}</p>}
        </section>
      ))}

      {!revisado && <button className="btn wide" disabled={!todasRespondidas} onClick={revisar}>Revisar respuestas</button>}
      {revisado && errores === 0 && (
        <section className="card tip">
          <strong>🎉 ¡Todo correcto!</strong> Lección completada.
          <button className="btn wide" onClick={() => go('aprender')}>Volver a la ruta</button>
        </section>
      )}
      {revisado && errores > 0 && (
        <section className="card safety">
          <strong>{errores} respuesta(s) para revisar.</strong> Lee la explicación de cada una y vuelve a intentarlo.
          <button className="btn wide" onClick={reintentar}>Intentar de nuevo</button>
        </section>
      )}
    </div>
  )
}

const tieneHerramienta = (herramientas, clave) =>
  herramientas.some((h) => h.estado === 'tengo' && h.nombre.toLowerCase().includes(clave))

export function Practica({ id, go }) {
  const { p, etapa } = buscarPractica(id)
  const { mapa } = useProgreso()
  const herramientas = useLiveQuery(() => db.herramientas.toArray(), []) ?? []
  const equipos = useLiveQuery(() => db.equipos.toArray(), []) ?? []
  const [notas, setNotas] = useState('')
  if (!p) return <p>Práctica no encontrada.</p>

  const hecha = mapa[p.id]
  const faltan = p.herramientas.filter((h) => !tieneHerramienta(herramientas, h))
  const utiles = equipos.filter((e) => p.equipos?.includes(e.tipo))

  return (
    <div>
      <TopBar title={p.titulo} onBack={() => go('aprender')} />
      <p className="muted small">Etapa {etapa} · {p.minutos} min · {RISK[p.riesgo].emoji} Riesgo {RISK[p.riesgo].label.toLowerCase()}</p>
      <section className="card"><h2>Objetivo</h2><p>{p.objetivo}</p></section>

      {p.herramientas.length > 0 && (
        <section className={`card ${faltan.length ? 'safety' : ''}`}>
          <h2>Necesitas</h2>
          <ul className="bullets">{p.herramientas.map((h) => <li key={h}>{tieneHerramienta(herramientas, h) ? '✅' : '⬜'} {h}</li>)}</ul>
          {faltan.length > 0 && <p className="small">Según tu lista de Herramientas, te falta: {faltan.join(', ')}. <button className="link" onClick={() => go('herramientas')}>Actualizar lista</button></p>}
        </section>
      )}

      {p.equipos && (
        <section className="card">
          <h2>Equipos que sirven</h2>
          {utiles.length
            ? <ul className="bullets">{utiles.map((e) => <li key={e.id}><button className="link" onClick={() => go(`equipo/${e.id}`)}>{e.marca} {e.modelo}</button> ({e.tipo})</li>)}</ul>
            : <p className="muted small">No tienes registrado ninguno de estos tipos: {p.equipos.join(', ')}.</p>}
        </section>
      )}

      <section className="card">
        <h2>Pasos</h2>
        <ol className="bullets">{p.pasos.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>
      <section className="card"><h2>Qué anotar</h2><p>{p.registrar}</p></section>
      <section className="card tip"><strong>✔️ Lo lograste si…</strong> {p.exito}</section>

      {hecha ? (
        <section className="card">
          <p>✅ Completada el {new Date(hecha.fecha).toLocaleDateString()}</p>
          {hecha.notas && <p className="pre muted">{hecha.notas}</p>}
          <button className="btn ghost wide" onClick={() => desmarcar(p.id)}>Marcar como no hecha</button>
        </section>
      ) : (
        <section className="card sub">
          <Field label="Tus resultados" hint="Anota lo que mediste y observaste, tal cual. Es tu registro de aprendizaje.">
            <textarea rows={4} value={notas} onChange={(e) => setNotas(e.target.value)} />
          </Field>
          <button className="btn wide" disabled={!notas.trim()} onClick={() => completarPractica(p, etapa, notas.trim())}>Marcar como completada</button>
        </section>
      )}
    </div>
  )
}

export function Progreso({ go }) {
  const { mapa, resumen } = useProgreso()
  const historial = Object.values(mapa).sort((a, b) => b.fecha.localeCompare(a.fecha))
  const titulo = (h) => (h.tipo === 'leccion' ? buscarLeccion(h.id).l?.titulo : buscarPractica(h.id).p?.titulo) ?? h.id

  return (
    <div>
      <TopBar title="Mi progreso" onBack={() => go('inicio')} />
      <section className="card level-card">
        <div className="big-level">{resumen.nivel}</div>
        <div>
          <strong>Nivel {resumen.nivel}</strong>
          <p className="muted small">Etapa actual: {resumen.etapaActual.titulo}</p>
          <p className="muted small">{resumen.totalHechos} de {resumen.totalItems} actividades</p>
        </div>
      </section>

      <h2 className="section">Por etapa</h2>
      {resumen.etapas.map((e) => (
        <div key={e.n} className="stage-row">
          <span>{e.completa ? '✅' : '▫️'} Etapa {e.n} · {e.titulo}</span>
          <span className="muted small">{e.hechos}/{e.total}</span>
          <Barra valor={e.hechos} total={e.total} />
        </div>
      ))}

      <h2 className="section">Para reforzar</h2>
      {resumen.reforzar.length === 0
        ? <p className="muted small">Nada por ahora. Aquí aparecerán las lecciones en las que fallaste alguna pregunta en el primer intento.</p>
        : <ul className="list compact">{resumen.reforzar.map((l) => (
          <li key={l.id}><button className="row" onClick={() => go(`leccion/${l.id}`)}><span>📖 {l.titulo}</span><span className="small muted">{l.errores} error(es)</span></button></li>
        ))}</ul>}

      <h2 className="section">Historial</h2>
      {historial.length === 0 ? <p className="muted small">Aún no completaste actividades.</p> : (
        <ul className="list compact">{historial.map((h) => (
          <li key={h.id} className="hist"><span>{h.tipo === 'leccion' ? '📖' : '🛠️'} {titulo(h)}</span><span className="muted small">{new Date(h.fecha).toLocaleDateString()}</span></li>
        ))}</ul>
      )}
    </div>
  )
}
