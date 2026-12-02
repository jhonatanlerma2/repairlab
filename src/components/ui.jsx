// ui.jsx — piezas pequeñas reutilizables en los formularios y pantallas.
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { reducirFoto, useBlobUrl } from '../lib/photos.js'

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}

export function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => {
        const id = typeof o === 'string' ? o : o.id
        const label = typeof o === 'string' ? o : o.label
        return <option key={id} value={id}>{label}</option>
      })}
    </select>
  )
}

export function TopBar({ title, onBack, right }) {
  return (
    <div className="topbar">
      {onBack && <button className="back" onClick={onBack}>←</button>}
      <h1>{title}</h1>
      <div className="topbar-right">{right}</div>
    </div>
  )
}

export function Empty({ icon, children }) {
  return (
    <div className="empty">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      {children}
    </div>
  )
}

function Miniatura({ foto, onDelete }) {
  const url = useBlobUrl(foto.blob)
  if (!url) return null
  return (
    <div className="thumb">
      <a href={url} target="_blank" rel="noreferrer"><img src={url} alt="Foto" /></a>
      {onDelete && <button className="thumb-del" onClick={() => onDelete(foto.id)} aria-label="Borrar foto">✕</button>}
    </div>
  )
}

// Galería de fotos ligada a un equipo o a una reparación.
// "donde" es { equipoId } o { reparacionId }.
export function Fotos({ donde, editable = true }) {
  const [campo, valor] = Object.entries(donde)[0]
  const fotos = useLiveQuery(() => db.fotos.where(campo).equals(valor).toArray(), [campo, valor]) ?? []

  const agregar = async (e) => {
    for (const file of e.target.files) {
      const blob = await reducirFoto(file)
      await db.fotos.add({ ...donde, blob, creado: new Date().toISOString() })
    }
    e.target.value = ''
  }
  const borrar = async (id) => {
    if (confirm('¿Borrar esta foto?')) await db.fotos.delete(id)
  }

  return (
    <div className="fotos">
      {fotos.map((f) => <Miniatura key={f.id} foto={f} onDelete={editable ? borrar : null} />)}
      {editable && (
        <label className="thumb add">
          <input type="file" accept="image/*" multiple onChange={agregar} hidden />
          <span>📷<br /><small>Agregar</small></span>
        </label>
      )}
    </div>
  )
}

export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}
