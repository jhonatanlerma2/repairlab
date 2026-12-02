// Calculadora.jsx — costo de una reparación y precio sugerido.
// Fórmula (simple y transparente):
//   Materiales  = repuestos + insumos (flux, alcohol, estaño…)
//   Mano de obra = horas × valor de tu hora
//   Reserva     = (materiales + mano de obra) × % de garantía e imprevistos
//   Precio sugerido = materiales + mano de obra + reserva
// La app no conoce precios de mercado: los valores los pones tú.
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ahora } from '../db.js'
import { TopBar, Field } from '../components/ui.jsx'

const MONEDA = 'CLP'
export const dinero = (n) => (Number.isFinite(n) ? n : 0).toLocaleString('es-CL', { style: 'currency', currency: MONEDA, maximumFractionDigits: 0 })
// Acepta "15000", "15.000" (miles con punto) y "12,5" (decimal con coma).
const num = (s) => {
  let t = String(s).trim()
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  const n = Number(t.replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

export function calcular({ repuestos, insumos, minutos, valorHora, reservaPct, cobrado }) {
  const totalRepuestos = repuestos.reduce((s, r) => s + num(r.costo), 0)
  const materiales = totalRepuestos + num(insumos)
  const horas = num(minutos) / 60
  const manoObra = horas * num(valorHora)
  const reserva = (materiales + manoObra) * (num(reservaPct) / 100)
  const sugerido = Math.ceil((materiales + manoObra + reserva) / 100) * 100 // redondeado a la centena
  const precio = num(cobrado) || sugerido
  const ganancia = precio - materiales - reserva
  return { totalRepuestos, materiales, horas, manoObra, reserva, sugerido, precio, ganancia, porHora: horas > 0 ? ganancia / horas : 0 }
}

const INICIAL = { repuestos: [{ nombre: '', costo: '' }], insumos: '', minutos: '60', valorHora: '', reservaPct: '10', cobrado: '' }

export function Calculadora({ go }) {
  const [d, setD] = useState(INICIAL)
  const [guardar, setGuardar] = useState(false)
  const r = calcular(d)
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target.value }))
  const setRep = (i, k, v) => setD((p) => ({ ...p, repuestos: p.repuestos.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }))

  return (
    <div>
      <TopBar title="Calculadora" onBack={() => go('inicio')} />
      <p className="muted small">Pon tus propios valores. La app no conoce precios de mercado.</p>

      <section className="card">
        <h2>Repuestos</h2>
        {d.repuestos.map((rep, i) => (
          <div key={i} className="grid-rep">
            <input placeholder="Ej: batería" value={rep.nombre} onChange={(e) => setRep(i, 'nombre', e.target.value)} />
            <input inputMode="numeric" placeholder="Costo" value={rep.costo} onChange={(e) => setRep(i, 'costo', e.target.value)} />
            <button className="icon-btn" aria-label="Quitar" onClick={() => setD((p) => ({ ...p, repuestos: p.repuestos.filter((_, j) => j !== i) }))}>✕</button>
          </div>
        ))}
        <button className="btn ghost small" onClick={() => setD((p) => ({ ...p, repuestos: [...p.repuestos, { nombre: '', costo: '' }] }))}>＋ Repuesto</button>
      </section>

      <section className="card">
        <Field label="Insumos (flux, alcohol, estaño, adhesivo…)"><input inputMode="numeric" value={d.insumos} onChange={set('insumos')} placeholder="0" /></Field>
        <div className="grid2">
          <Field label="Tiempo (minutos)"><input inputMode="numeric" value={d.minutos} onChange={set('minutos')} /></Field>
          <Field label="Valor de tu hora"><input inputMode="numeric" value={d.valorHora} onChange={set('valorHora')} placeholder="0" /></Field>
        </div>
        <Field label="Reserva para garantía e imprevistos (%)" hint="Cubre repuestos defectuosos o una pieza que se rompe al desarmar.">
          <input inputMode="numeric" value={d.reservaPct} onChange={set('reservaPct')} />
        </Field>
      </section>

      <section className="card result-card">
        <div className="calc-row"><span>Materiales</span><strong>{dinero(r.materiales)}</strong></div>
        <div className="calc-row"><span>Mano de obra ({r.horas.toLocaleString('es-CL', { maximumFractionDigits: 2 })} h)</span><strong>{dinero(r.manoObra)}</strong></div>
        <div className="calc-row"><span>Reserva</span><strong>{dinero(r.reserva)}</strong></div>
        <div className="calc-row total"><span>Precio sugerido</span><strong>{dinero(r.sugerido)}</strong></div>
      </section>

      <section className="card">
        <Field label="Precio que vas a cobrar (opcional)" hint="Si cobras otro precio, verás tu ganancia real.">
          <input inputMode="numeric" value={d.cobrado} onChange={set('cobrado')} placeholder={String(r.sugerido)} />
        </Field>
        <div className="calc-row"><span>Ganancia (después de materiales y reserva)</span><strong className={r.ganancia < 0 ? 'neg' : ''}>{dinero(r.ganancia)}</strong></div>
        <div className="calc-row"><span>Ganancia por hora</span><strong className={r.porHora < 0 ? 'neg' : ''}>{dinero(r.porHora)}</strong></div>
        {r.ganancia < 0 && <p className="small neg">Con ese precio pierdes dinero.</p>}
      </section>

      {guardar
        ? <GuardarCostos datos={d} resultado={r} go={go} cancelar={() => setGuardar(false)} />
        : (
          <>
            <button className="btn wide" onClick={() => setGuardar(true)}>💾 Guardar en una reparación</button>
            <button className="btn ghost wide" onClick={() => setD(INICIAL)}>Limpiar</button>
          </>
        )}
    </div>
  )
}

function GuardarCostos({ datos, resultado, go, cancelar }) {
  const reps = useLiveQuery(() => db.reparaciones.orderBy('actualizado').reverse().toArray(), []) ?? []
  const equipos = useLiveQuery(() => db.equipos.toArray(), []) ?? []
  const nombre = (eid) => { const e = equipos.find((x) => x.id === eid); return e ? `${e.marca} ${e.modelo}` : '' }

  const guardar = async (rep) => {
    await db.reparaciones.update(rep.id, {
      costos: { ...datos, ...resultado, moneda: MONEDA, fecha: ahora() },
      actualizado: ahora()
    })
    go(`reparacion/${rep.id}`)
  }

  return (
    <section className="card sub">
      <h2>¿En qué reparación?</h2>
      {reps.length === 0 ? <p className="muted">No hay reparaciones registradas.</p> : (
        <ul className="list compact">
          {reps.map((r) => (
            <li key={r.id}><button className="row" onClick={() => guardar(r)}>
              <div><strong>{r.titulo || 'Sin título'}</strong><div className="muted small">{nombre(r.equipoId)} · {r.estado === 'abierta' ? 'Abierta' : 'Cerrada'}</div></div>
            </button></li>
          ))}
        </ul>
      )}
      <button className="btn ghost wide" onClick={cancelar}>Cancelar</button>
    </section>
  )
}
