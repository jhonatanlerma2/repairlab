// Herramientas.jsx — lo que tengo, lo que necesito y lo que comprar más adelante.
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { ESTADOS_HERRAMIENTA } from '../data/catalogs.js'
import { TopBar, Select } from '../components/ui.jsx'

const ETAPAS = { 0: 'Etapa 0 · Seguridad', 1: 'Etapa 1 · Fundamentos', 2: 'Etapa 2 · Componentes', 3: 'Etapa 3 · Soldadura', 4: 'Etapa 4 · Teléfonos', 5: 'Etapa 5 · Diagnóstico de placa', 6: 'Etapa 6 · Avanzado' }

export function Herramientas() {
  const todas = useLiveQuery(() => db.herramientas.orderBy('etapa').toArray(), []) ?? []
  const [nueva, setNueva] = useState('')

  const cambiarEstado = (id, estado) => db.herramientas.update(id, { estado })
  const agregar = async (e) => {
    e.preventDefault()
    if (!nueva.trim()) return
    await db.herramientas.add({ nombre: nueva.trim(), categoria: 'Otra', etapa: 0, estado: 'tengo', notas: '' })
    setNueva('')
  }
  const borrar = async (h) => { if (confirm(`¿Quitar «${h.nombre}» de la lista?`)) await db.herramientas.delete(h.id) }

  const cuenta = (estado) => todas.filter((h) => h.estado === estado).length

  return (
    <div>
      <TopBar title="Herramientas" onBack={() => history.back()} />
      <div className="stats">
        <div><strong>{cuenta('tengo')}</strong><small>Tengo</small></div>
        <div><strong>{cuenta('necesito')}</strong><small>Necesito</small></div>
        <div><strong>{cuenta('mas_adelante')}</strong><small>Más adelante</small></div>
      </div>

      {Object.entries(ETAPAS).map(([etapa, titulo]) => {
        const lista = todas.filter((h) => String(h.etapa) === etapa)
        if (!lista.length) return null
        return (
          <section key={etapa}>
            <h2 className="section">{titulo}</h2>
            <ul className="list">
              {lista.map((h) => (
                <li key={h.id} className={`tool tool-${h.estado}`}>
                  <span className="tool-name">{h.estado === 'tengo' ? '✅ ' : ''}{h.nombre}</span>
                  <div className="tool-actions">
                    <Select value={h.estado} onChange={(v) => cambiarEstado(h.id, v)} options={ESTADOS_HERRAMIENTA} />
                    <button className="icon-btn" onClick={() => borrar(h)} aria-label="Quitar">✕</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      <form className="inline-form" onSubmit={agregar}>
        <input value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Agregar otra herramienta que tengo…" />
        <button className="btn small" type="submit">Agregar</button>
      </form>
    </div>
  )
}
