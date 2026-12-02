// Placeholder.jsx — pantalla temporal para los módulos que todavía no están construidos.
export default function Placeholder({ screen, go }) {
  return (
    <div className="placeholder">
      <button className="back" onClick={() => go('inicio')}>← Inicio</button>
      <div className="placeholder-icon" aria-hidden="true">{screen.icon}</div>
      <h1>{screen.title}</h1>
      <p className="muted">Este módulo se construye en la <strong>Fase {screen.phase}</strong> del plan.</p>
    </div>
  )
}
