// Home.jsx — pantalla principal. Muestra lo que está en curso y da acceso a los módulos.
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { SAFETY_TIPS, RISK } from '../data/safety.js'
import { SCREENS } from '../screens.js'

const TILES = ['equipos', 'reparacion-nueva', 'diagnostico', 'biblioteca', 'herramientas', 'calculadora']

export default function Home({ go }) {
  // Un recordatorio distinto cada día.
  const day = Math.floor(Date.now() / 86400000)
  const tip = SAFETY_TIPS[day % SAFETY_TIPS.length]

  const abiertas = useLiveQuery(() => db.reparaciones.where('estado').equals('abierta').reverse().sortBy('actualizado'), []) ?? []
  const equipos = useLiveQuery(() => db.equipos.toArray(), []) ?? []
  const nombre = (eid) => { const e = equipos.find((x) => x.id === eid); return e ? `${e.marca} ${e.modelo}` : '' }

  const contador = { equipos: equipos.length, 'reparacion-nueva': null }

  return (
    <div className="home">
      <header className="home-header">
        <div>
          <h1>🔧 RepairLab AI</h1>
          <p className="muted">Mi laboratorio de electrónica</p>
        </div>
        <div className="level">Nivel 0 ⭐<br /><small>Seguridad</small></div>
      </header>

      <section className="card safety" aria-label="Recordatorio de seguridad">
        <strong>⚠️ Seguridad</strong>
        <p>{tip}</p>
      </section>

      <section className="card">
        <h2>En curso</h2>
        {abiertas.length === 0 ? (
          <p className="muted">No hay reparaciones abiertas. Cuando abras una, aparecerá aquí para continuarla.</p>
        ) : (
          <ul className="list compact">
            {abiertas.slice(0, 3).map((r) => (
              <li key={r.id}>
                <button className="row" onClick={() => go(`reparacion/${r.id}`)}>
                  <div>
                    <strong>{nombre(r.equipoId)}</strong>
                    <div className="muted small">{r.titulo || 'Sin título'} · {r.mediciones?.length ?? 0} mediciones · {RISK[r.riesgo]?.emoji}</div>
                  </div>
                  <span className="go">Continuar ›</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="tiles" aria-label="Módulos">
        {TILES.map((id) => (
          <button key={id} className="tile" onClick={() => go(id)}>
            <span className="tile-icon" aria-hidden="true">{SCREENS[id].icon}</span>
            <span>{SCREENS[id].title}</span>
            {contador[id] > 0 && <span className="tile-count">{contador[id]}</span>}
          </button>
        ))}
      </section>

      <section className="card">
        <h2>Próxima práctica sugerida</h2>
        <p>{RISK.verde.emoji} <strong>Prepara tu mesa de trabajo</strong></p>
        <p className="muted">Superficie despejada, buena luz y una caja para tornillos. Es la etapa 0 del plan de aprendizaje.</p>
      </section>

      <button className="card row-card" onClick={() => go('progreso')}>
        <span>🎓 Mi progreso</span><span className="muted small">Fase 3 ›</span>
      </button>
    </div>
  )
}
