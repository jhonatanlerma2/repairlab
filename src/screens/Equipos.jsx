// Equipos.jsx — módulo "Mis equipos": lista, ficha y formulario.
import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ahora } from '../db.js'
import { TIPOS_EQUIPO, ESTADOS_EQUIPO, DIFICULTAD, RESULTADOS, labelDe } from '../data/catalogs.js'
import { Field, Select, TopBar, Empty, Fotos, Badge } from '../components/ui.jsx'

const TONO_ESTADO = { funciona: 'ok', reparado: 'ok', falla: 'warn', no_enciende: 'bad', practica: 'neutral' }

export function EquiposLista({ go }) {
  const equipos = useLiveQuery(() => db.equipos.orderBy('actualizado').reverse().toArray(), []) ?? []
  const [filtro, setFiltro] = useState('')
  const visibles = equipos.filter((e) =>
    `${e.marca} ${e.modelo} ${e.tipo}`.toLowerCase().includes(filtro.toLowerCase()))

  return (
    <div>
      <TopBar title="Mis equipos" right={<button className="btn small" onClick={() => go('equipo-nuevo')}>＋ Nuevo</button>} />
      {equipos.length > 3 && (
        <input className="search" placeholder="Buscar por marca, modelo o tipo…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
      )}
      {equipos.length === 0 ? (
        <Empty icon="📱">
          <p>Todavía no registraste equipos.</p>
          <p className="muted">Empieza por los que tienes en casa: el S20 FE, un cargador viejo, una radio…</p>
          <button className="btn" onClick={() => go('equipo-nuevo')}>Registrar mi primer equipo</button>
        </Empty>
      ) : (
        <ul className="list">
          {visibles.map((e) => (
            <li key={e.id}>
              <button className="row" onClick={() => go(`equipo/${e.id}`)}>
                <div>
                  <strong>{e.marca} {e.modelo}</strong>
                  <div className="muted small">{e.tipo} · Dificultad {e.dificultad}</div>
                </div>
                <Badge tone={TONO_ESTADO[e.estado]}>{labelDe(ESTADOS_EQUIPO, e.estado)}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const VACIO = { tipo: 'Celular', marca: '', modelo: '', estado: 'falla', dificultad: '2', fallas: '', notas: '' }

export function EquipoForm({ id, go }) {
  const [e, setE] = useState(VACIO)
  const editando = Boolean(id)

  useEffect(() => {
    if (editando) db.equipos.get(id).then((x) => x && setE({ ...VACIO, ...x, dificultad: String(x.dificultad) }))
  }, [id, editando])

  const set = (campo) => (v) => setE((prev) => ({ ...prev, [campo]: v }))

  const guardar = async (ev) => {
    ev.preventDefault()
    if (!e.marca.trim() && !e.modelo.trim()) return alert('Escribe al menos la marca o el modelo.')
    const datos = { ...e, dificultad: Number(e.dificultad), actualizado: ahora() }
    if (editando) {
      await db.equipos.update(id, datos)
      go(`equipo/${id}`)
    } else {
      const nuevoId = await db.equipos.add({ ...datos, creado: ahora() })
      go(`equipo/${nuevoId}`)
    }
  }

  return (
    <form onSubmit={guardar}>
      <TopBar title={editando ? 'Editar equipo' : 'Nuevo equipo'} onBack={() => history.back()} />
      <Field label="Tipo"><Select value={e.tipo} onChange={set('tipo')} options={TIPOS_EQUIPO} /></Field>
      <Field label="Marca"><input value={e.marca} onChange={(x) => set('marca')(x.target.value)} placeholder="Ej: Samsung" /></Field>
      <Field label="Modelo" hint="Si lo sabes, el código exacto (ej: SM-G780G). Suele estar en Ajustes → Acerca del teléfono o en una etiqueta.">
        <input value={e.modelo} onChange={(x) => set('modelo')(x.target.value)} placeholder="Ej: Galaxy S20 FE" />
      </Field>
      <Field label="Estado"><Select value={e.estado} onChange={set('estado')} options={ESTADOS_EQUIPO} /></Field>
      <Field label="Dificultad estimada" hint="Tu impresión inicial. La puedes cambiar después.">
        <Select value={e.dificultad} onChange={set('dificultad')} options={DIFICULTAD.map((d) => ({ ...d, id: String(d.id) }))} />
      </Field>
      <Field label="Fallas observadas" hint="Lo que ves, no lo que crees que es. Ej: «no enciende si la batería baja del 10 %».">
        <textarea rows={3} value={e.fallas} onChange={(x) => set('fallas')(x.target.value)} />
      </Field>
      <Field label="Notas"><textarea rows={2} value={e.notas} onChange={(x) => set('notas')(x.target.value)} /></Field>
      <button className="btn wide" type="submit">Guardar</button>
    </form>
  )
}

export function EquipoDetalle({ id, go }) {
  const e = useLiveQuery(() => db.equipos.get(id), [id])
  const reps = useLiveQuery(() => db.reparaciones.where('equipoId').equals(id).reverse().sortBy('actualizado'), [id]) ?? []

  if (e === undefined) return null
  if (!e) return <Empty icon="❓"><p>Este equipo ya no existe.</p></Empty>

  const borrar = async () => {
    if (!confirm(`¿Borrar ${e.marca} ${e.modelo} con sus reparaciones y fotos? No se puede deshacer.`)) return
    const repIds = reps.map((r) => r.id)
    await db.transaction('rw', db.equipos, db.reparaciones, db.fotos, async () => {
      await db.fotos.where('equipoId').equals(id).delete()
      if (repIds.length) await db.fotos.where('reparacionId').anyOf(repIds).delete()
      await db.reparaciones.where('equipoId').equals(id).delete()
      await db.equipos.delete(id)
    })
    go('equipos')
  }

  return (
    <div>
      <TopBar title={`${e.marca} ${e.modelo}`} onBack={() => go('equipos')}
        right={<button className="btn small ghost" onClick={() => go(`equipo-editar/${id}`)}>Editar</button>} />
      <div className="card">
        <p><Badge tone={TONO_ESTADO[e.estado]}>{labelDe(ESTADOS_EQUIPO, e.estado)}</Badge> <span className="muted">{e.tipo} · {labelDe(DIFICULTAD, e.dificultad)}</span></p>
        {e.fallas && <><h2>Fallas observadas</h2><p className="pre">{e.fallas}</p></>}
        {e.notas && <><h2>Notas</h2><p className="pre">{e.notas}</p></>}
      </div>

      <h2 className="section">Fotos</h2>
      <Fotos donde={{ equipoId: id }} />

      <div className="section-head">
        <h2 className="section">Reparaciones</h2>
        <button className="btn small" onClick={() => go(`reparacion-nueva/${id}`)}>＋ Nueva</button>
      </div>
      {reps.length === 0 ? <p className="muted">Sin reparaciones registradas.</p> : (
        <ul className="list">
          {reps.map((r) => (
            <li key={r.id}>
              <button className="row" onClick={() => go(`reparacion/${r.id}`)}>
                <div>
                  <strong>{r.titulo || 'Reparación sin título'}</strong>
                  <div className="muted small">{new Date(r.creado).toLocaleDateString()} · {r.mediciones?.length ?? 0} mediciones</div>
                </div>
                <Badge tone={r.estado === 'abierta' ? 'warn' : 'ok'}>{r.estado === 'abierta' ? 'Abierta' : labelDe(RESULTADOS, r.resultado) || 'Cerrada'}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button className="btn danger wide" onClick={borrar}>Borrar equipo</button>
    </div>
  )
}
