// Ajustes.jsx — copias de seguridad y datos de la app.
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { exportarTodo, importarTodo } from '../lib/backup.js'
import { TopBar } from '../components/ui.jsx'
import ClaveIA from '../components/ClaveIA.jsx'

export function Ajustes() {
  const [msg, setMsg] = useState('')
  const totales = useLiveQuery(async () => ({
    equipos: await db.equipos.count(),
    reparaciones: await db.reparaciones.count(),
    fotos: await db.fotos.count()
  }), [])

  const exportar = async () => {
    setMsg('Preparando copia…')
    const r = await exportarTodo()
    setMsg(`✅ Copia descargada: ${r.equipos} equipos, ${r.reparaciones} reparaciones, ${r.fotos} fotos. Guárdala en un lugar seguro (Drive, PC, pendrive).`)
  }

  const importar = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!confirm('Esto REEMPLAZA todos los datos actuales por los del archivo. ¿Continuar?')) return
    try {
      const r = await importarTodo(file)
      setMsg(`✅ Restaurado: ${r.equipos} equipos, ${r.reparaciones} reparaciones, ${r.fotos} fotos.`)
    } catch (err) {
      setMsg(`❌ ${err.message}`)
    }
  }

  return (
    <div>
      <TopBar title="Ajustes" onBack={() => history.back()} />
      <section className="card">
        <h2>Tus datos</h2>
        <p className="muted">Se guardan solo en este dispositivo{totales ? `: ${totales.equipos} equipos, ${totales.reparaciones} reparaciones y ${totales.fotos} fotos` : ''}.</p>
        <p className="muted small">Si borras los datos del navegador o desinstalas la app, se pierden. Haz una copia de vez en cuando.</p>
      </section>

      <section className="card">
        <h2>Copia de seguridad</h2>
        <p className="muted small">También sirve para pasar tus datos del teléfono al PC o al revés.</p>
        <button className="btn wide" onClick={exportar}>⬇️ Descargar copia</button>
        <label className="btn ghost wide">
          ⬆️ Restaurar desde un archivo
          <input type="file" accept="application/json,.json" onChange={importar} hidden />
        </label>
        {msg && <p className="small">{msg}</p>}
      </section>

      <ClaveIA />

      <p className="muted small center">RepairLab AI · versión 0.4 (Fase 4)</p>
    </div>
  )
}
