// Home.jsx — pantalla principal. Muestra tu nivel, lo que está en curso y el siguiente paso de aprendizaje.
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { SAFETY_TIPS, RISK } from '../data/safety.js'
import { SCREENS } from '../screens.js'
import { useProgreso } from '../lib/progress.js'

const TILES = ['equipos', 'reparacion-nueva', 'diagnostico', 'biblioteca', 'herramientas', 'calculadora']

export default function Home({ go }) {
  // Un recordatorio distinto cada día.
  const day = Math.floor(Date.now() / 86400000)
  const tip = SAFETY_TIPS[day % SAFETY_TIPS.length]

  const abiertas = useLiveQuery(() => db.reparaciones.where('estado').equals('abierta').reverse().sortBy('actualizado'), []) ?? []
  const equipos = useLiveQuery(() => db.equipos.toArray(), []) ?? []
  const nombre = (eid) => { const e = equipos.find((x) => x.id === eid); return e ? `${e.marca} ${e.modelo}` : '' }
  const { resumen } = useProgreso()
  const sig = resumen.siguiente

  const contador = { equipos: equipos.length }

  return (
    <div className="home">
      <header className="home-header">
        <div>
          <h1>🔧 RepairLab AI</h1>
          <p className="muted">Mi laboratorio de electrónica</p>
        </div>
        <div className="header-actions">
          <button className="level" onClick={() => go('progreso')}>Nivel {resumen.nivel} ⭐<br /><small>{resumen.etapaActual.titulo}</small></button>
          <button className="icon-btn big" onClick={() => go('ajustes')} aria-label="Ajustes">⚙️</button>
        </div>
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
        <h2>🤖 Asistente IA</h2>
        <div className="grid2">
          <button className="btn ghost" onClick={() => go('analizador')}>📷 Analizar foto</button>
          <button className="btn ghost" onClick={() => go('tutor')}>💬 Preguntar</button>
        </div>
      </section>

      <section className="card">
        <h2>Tu siguiente paso</h2>
        {sig ? (
          <button className="row" onClick={() => go(`${sig.tipo}/${sig.item.id}`)}>
            <div>
              <strong>{sig.tipo === 'leccion' ? '📖' : '🛠️'} {sig.item.titulo}</strong>
              <div className="muted small">Etapa {sig.etapa} · {sig.tipo === 'leccion' ? `Lección · ${sig.item.minutos} min` : `Práctica ${RISK[sig.item.riesgo].emoji}`}</div>
            </div>
            <span className="go">Empezar ›</span>
          </button>
        ) : <p className="muted">¡Completaste todo el contenido disponible! Pronto llegarán las etapas siguientes.</p>}
      </section>
    </div>
  )
}
