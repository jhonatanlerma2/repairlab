// ClaveIA.jsx — sección de Ajustes para la clave de la API de Claude.
import { useState } from 'react'
import { obtenerClave, guardarClave, borrarClave, probarClave, gastoEstimado, reiniciarGasto, MODELO } from '../lib/ai.js'

export default function ClaveIA() {
  const [guardada, setGuardada] = useState(Boolean(obtenerClave()))
  const [valor, setValor] = useState('')
  const [msg, setMsg] = useState('')
  const [probando, setProbando] = useState(false)
  const [gasto, setGasto] = useState(gastoEstimado())

  const guardar = () => {
    if (!valor.trim()) return
    guardarClave(valor)
    setValor(''); setGuardada(true); setMsg('Clave guardada en este dispositivo. Pulsa "Probar" para comprobarla.')
  }
  const borrar = () => {
    if (!confirm('¿Borrar la clave de este dispositivo? Podrás volver a agregarla cuando quieras.')) return
    borrarClave(); setGuardada(false); setMsg('Clave borrada.')
  }
  const probar = async () => {
    setProbando(true); setMsg('Probando…')
    try { await probarClave(); setMsg('✅ La clave funciona.') } catch (e) { setMsg(`❌ ${e.message}`) }
    setProbando(false); setGasto(gastoEstimado())
  }

  return (
    <section className="card">
      <h2>🤖 Inteligencia artificial</h2>
      <p className="muted small">El analizador de fotos y el tutor usan la API de Claude ({MODELO}). Cada consulta tiene un costo que se cobra en tu cuenta de Anthropic.</p>

      {guardada ? (
        <>
          <p>🔑 Clave guardada en este dispositivo <span className="muted small">(termina en …{obtenerClave().slice(-4)})</span></p>
          <div className="grid2">
            <button className="btn" disabled={probando} onClick={probar}>Probar</button>
            <button className="btn ghost" onClick={borrar}>Borrar clave</button>
          </div>
        </>
      ) : (
        <>
          <label className="field">
            <span className="field-label">Clave de API</span>
            <input type="password" autoComplete="off" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Pega aquí tu clave" />
            <small className="muted">La creas en console.anthropic.com → API keys. Se guarda solo aquí: no se sube a internet ni se incluye en las copias de seguridad.</small>
          </label>
          <button className="btn wide" disabled={!valor.trim()} onClick={guardar}>Guardar clave</button>
        </>
      )}
      {msg && <p className="small">{msg}</p>}

      <div className="calc-row"><span>Gasto estimado en este dispositivo</span><strong>US$ {gasto.usd.toFixed(3)} · {gasto.consultas} consultas</strong></div>
      <p className="muted small">Es una estimación. El gasto real está en console.anthropic.com. Te recomiendo poner allí un límite de gasto mensual.</p>
      {gasto.consultas > 0 && <button className="btn ghost small" onClick={() => { reiniciarGasto(); setGasto(gastoEstimado()) }}>Reiniciar contador</button>}
    </section>
  )
}
