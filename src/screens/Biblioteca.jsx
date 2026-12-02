// Biblioteca.jsx — fichas de componentes + calculadoras de código de colores y código SMD.
import { useState } from 'react'
import { COMPONENTES, COLORES, formatearOhm, decodificarSMD } from '../data/components.js'
import { RISK } from '../data/safety.js'
import { TopBar } from '../components/ui.jsx'

export function BibliotecaLista({ go }) {
  const [q, setQ] = useState('')
  const lista = COMPONENTES.filter((c) => `${c.nombre} ${c.letra}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <TopBar title="Biblioteca" onBack={() => go('inicio')} />
      <input className="search" placeholder="Buscar componente…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="list">
        {lista.map((c) => (
          <li key={c.id}>
            <button className="row" onClick={() => go(`componente/${c.id}`)}>
              <div>
                <strong>{c.nombre}</strong>
                <div className="muted small">Letra en placa: {c.letra} · Etapa {c.etapa}</div>
              </div>
              <span aria-hidden="true">{RISK[c.riesgo].emoji}</span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="section">Herramientas de identificación</h2>
      <CodigoColores />
      <CodigoSMD />
    </div>
  )
}

function Lista({ titulo, items }) {
  return (
    <section className="card">
      <h2>{titulo}</h2>
      <ul className="bullets">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </section>
  )
}

export function ComponenteDetalle({ id, go }) {
  const c = COMPONENTES.find((x) => x.id === id)
  if (!c) return <p>Componente no encontrado.</p>
  return (
    <div>
      <TopBar title={c.nombre} onBack={() => go('biblioteca')} />
      <p className="muted">Letra en placa: <strong>{c.letra}</strong> · Etapa {c.etapa} · {RISK[c.riesgo].emoji} {RISK[c.riesgo].label}</p>
      <section className="card"><h2>¿Qué hace?</h2><p>{c.queHace}</p></section>
      <Lista titulo="Cómo identificarlo" items={c.identificar} />
      <Lista titulo="Cómo probarlo" items={c.probar} />
      <Lista titulo="Fallas comunes" items={c.fallas} />
      <section className="card safety"><strong>⚠️ Cuidado</strong><p>{c.cuidado}</p></section>
      <p className="muted small">Valores aproximados y típicos. El dato exacto de cada pieza está en su hoja de datos (datasheet).</p>
    </div>
  )
}

// Calculadora del código de colores (4 o 5 bandas).
function CodigoColores() {
  const [bandas, setBandas] = useState(4)
  const [sel, setSel] = useState(['marron', 'negro', 'naranja', 'dorado', 'dorado'])
  const col = (id) => COLORES.find((c) => c.id === id)
  const digitos = COLORES.filter((c) => c.digito !== undefined)
  const conTol = COLORES.filter((c) => c.tol !== undefined)

  // Con 4 bandas: 2 cifras + multiplicador + tolerancia. Con 5: 3 cifras + multiplicador + tolerancia.
  const nCifras = bandas === 4 ? 2 : 3
  const cifras = sel.slice(0, nCifras).map((id) => col(id).digito).join('')
  const mult = col(sel[nCifras]).mult
  const tol = col(sel[nCifras + 1])?.tol
  const valor = Number(cifras) * mult

  const roles = bandas === 4 ? ['1.ª cifra', '2.ª cifra', 'Multiplicador', 'Tolerancia'] : ['1.ª cifra', '2.ª cifra', '3.ª cifra', 'Multiplicador', 'Tolerancia']
  const opcionesPara = (i) => (i < nCifras ? digitos : i === nCifras ? COLORES : conTol)

  const cambiar = (i, v) => setSel((s) => s.map((x, j) => (j === i ? v : x)))
  const cambiarBandas = (n) => {
    setBandas(n)
    setSel(n === 4 ? ['marron', 'negro', 'naranja', 'dorado', 'dorado'] : ['marron', 'negro', 'negro', 'rojo', 'marron'])
  }

  return (
    <section className="card">
      <h2>🎨 Código de colores de resistencias</h2>
      <div className="segmented">
        {[4, 5].map((n) => <button key={n} className={bandas === n ? 'on' : ''} onClick={() => cambiarBandas(n)}>{n} bandas</button>)}
      </div>
      <div className="resistor" aria-hidden="true">
        {roles.map((_, i) => <span key={i} className="band" style={{ background: col(sel[i]).hex }} />)}
      </div>
      {roles.map((rol, i) => (
        <label key={i} className="field inline">
          <span className="field-label">{rol}</span>
          <select value={sel[i]} onChange={(e) => cambiar(i, e.target.value)}>
            {opcionesPara(i).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </label>
      ))}
      <p className="result">{formatearOhm(valor)}{tol !== undefined ? ` ±${tol.toLocaleString('es-CL')} %` : ''}</p>
      <p className="muted small">Lee las bandas empezando por el lado opuesto a la banda de tolerancia, que suele estar más separada de las demás.</p>
    </section>
  )
}

// Decodificador de códigos SMD de resistencias.
function CodigoSMD() {
  const [codigo, setCodigo] = useState('103')
  const v = codigo ? decodificarSMD(codigo) : null
  return (
    <section className="card">
      <h2>🔢 Código SMD de resistencias</h2>
      <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ej: 103, 4R7, 1002" maxLength={5} />
      <p className="result">{codigo ? (v !== null ? formatearOhm(v) : 'Formato no reconocido') : '—'}</p>
      <ul className="bullets small muted">
        <li>3 cifras: las dos primeras son el valor y la tercera, cuántos ceros añadir (103 = 10 000 Ω = 10 kΩ).</li>
        <li>4 cifras: tres de valor y una de ceros (1002 = 10 kΩ).</li>
        <li>La "R" marca la coma decimal (4R7 = 4,7 Ω).</li>
        <li>Los códigos de 2 cifras y una letra (ej. 01C) usan la tabla EIA-96, que esta herramienta todavía no incluye.</li>
        <li>Este código es de resistencias. En un condensador, un código parecido indica picofaradios (104 = 100 000 pF = 100 nF).</li>
      </ul>
    </section>
  )
}
