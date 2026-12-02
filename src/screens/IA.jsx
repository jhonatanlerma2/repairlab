// IA.jsx — Analizador visual de placas y Tutor conversacional (Fase 4).
import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ahora } from '../db.js'
import { reducirFoto, useBlobUrl } from '../lib/photos.js'
import { preguntar, tieneClave, blobABase64, REGLAS_BASE } from '../lib/ai.js'
import { useProgreso } from '../lib/progress.js'
import { ETAPAS } from '../data/curriculum.js'
import { TopBar, Field, Select } from '../components/ui.jsx'
import Texto from '../components/Texto.jsx'

function SinClave({ go }) {
  return (
    <section className="card safety">
      <strong>🔑 Falta tu clave de API</strong>
      <p>Para usar la IA, agrega tu clave de la API de Claude en Ajustes. Se guarda solo en este dispositivo.</p>
      <button className="btn wide" onClick={() => go('ajustes')}>Ir a Ajustes</button>
    </section>
  )
}

function Pensando() {
  return <p className="muted small thinking">⏳ Pensando… (puede tardar unos segundos)</p>
}

// ---------- Analizador visual ----------

const SYSTEM_ANALIZADOR = `${REGLAS_BASE}

Tu tarea ahora: analizar la FOTO de una placa o equipo electrónico que envía la persona.
Responde con estas secciones:
# Qué se ve
Descripción general: tipo de placa o equipo, si se puede saber.
# Componentes y textos identificables
Lista de lo que se ve con claridad: designadores impresos (R12, C5, U3…), códigos, marcas, conectores. Para cada uno indica si estás SEGURO o si es PROBABLE. Si un código no se lee bien, dilo; no lo completes adivinando.
# Señales de daño visibles
Solo lo que realmente se ve: zonas quemadas, componentes hinchados, corrosión, soldaduras agrietadas, piezas faltantes. Si no ves daños claros, dilo.
# Lo que no se puede saber por la foto
Qué haría falta para confirmarlo (lupa, otra foto, una medición concreta y en qué condiciones).
# Siguiente paso seguro
Una o dos acciones concretas y seguras, con su nivel de riesgo (🟢 bajo voltaje / 🟡 precaución / 🔴 no intervenir).
Si la foto muestra algo conectado a 220 V, una fuente de alimentación por dentro o una batería dañada, empieza por la advertencia de seguridad.`

export function Analizador({ go }) {
  const equipos = useLiveQuery(() => db.equipos.orderBy('actualizado').reverse().toArray(), []) ?? []
  const [foto, setFoto] = useState(null)
  const [pregunta, setPregunta] = useState('')
  const [equipoId, setEquipoId] = useState('')
  const [respuesta, setRespuesta] = useState('')
  const [estado, setEstado] = useState('inicio') // inicio | cargando | listo | error
  const [error, setError] = useState('')
  const [guardado, setGuardado] = useState(false)
  const url = useBlobUrl(foto)
  const abort = useRef(null)
  useEffect(() => () => abort.current?.abort(), [])

  if (!tieneClave()) return <div><TopBar title="Analizador de fotos" onBack={() => go('inicio')} /><SinClave go={go} /></div>

  const elegir = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    setFoto(await reducirFoto(f))
    setRespuesta(''); setEstado('inicio'); setGuardado(false)
  }

  const analizar = async () => {
    const eq = equipos.find((x) => String(x.id) === equipoId)
    const contexto = [
      eq && `Equipo: ${eq.tipo} ${eq.marca} ${eq.modelo}. Fallas observadas por la persona: ${eq.fallas || 'no indicadas'}.`,
      pregunta.trim() && `Lo que la persona quiere saber: ${pregunta.trim()}`
    ].filter(Boolean).join('\n') || 'Analiza la foto.'

    setEstado('cargando'); setRespuesta(''); setError('')
    abort.current = new AbortController()
    try {
      const texto = await preguntar({
        system: SYSTEM_ANALIZADOR,
        effort: 'medium',
        signal: abort.current.signal,
        onTexto: setRespuesta,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: await blobABase64(foto) } },
            { type: 'text', text: contexto }
          ]
        }]
      })
      setRespuesta(texto); setEstado('listo')
    } catch (err) {
      setError(err.message); setEstado('error')
    }
  }

  const guardarEnEquipo = async () => {
    const id = Number(equipoId)
    const eq = await db.equipos.get(id)
    await db.fotos.add({ equipoId: id, blob: foto, creado: ahora() })
    const nota = `📷 Análisis IA (${new Date().toLocaleDateString()}):\n${respuesta}`
    await db.equipos.update(id, { notas: eq.notas ? `${eq.notas}\n\n${nota}` : nota, actualizado: ahora() })
    setGuardado(true)
  }

  return (
    <div>
      <TopBar title="Analizador de fotos" onBack={() => go('inicio')} />
      <p className="muted small">Sube una foto nítida y bien iluminada de la placa. La IA te dirá lo que ve, lo que es probable y lo que no se puede asegurar.</p>

      {url ? <img src={url} alt="Foto a analizar" className="preview" /> : null}
      <label className="btn ghost wide">
        📷 {foto ? 'Cambiar foto' : 'Tomar o elegir foto'}
        <input type="file" accept="image/*" onChange={elegir} hidden />
      </label>

      {foto && (
        <section className="card">
          <Field label="Equipo (opcional)" hint="Le da contexto a la IA y permite guardar el análisis en su ficha.">
            <Select value={equipoId} onChange={setEquipoId} options={[{ id: '', label: '— Sin equipo —' }, ...equipos.map((e) => ({ id: String(e.id), label: `${e.marca} ${e.modelo}` }))]} />
          </Field>
          <Field label="¿Qué quieres saber? (opcional)">
            <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Ej: ¿qué es el chip grande del centro?" />
          </Field>
          <button className="btn wide" disabled={estado === 'cargando'} onClick={analizar}>🔍 Analizar foto</button>
        </section>
      )}

      {estado === 'cargando' && !respuesta && <Pensando />}
      {respuesta && <section className="card ai-card"><Texto>{respuesta}</Texto></section>}
      {estado === 'error' && <section className="card danger-card"><p>❌ {error}</p></section>}

      {estado === 'listo' && (
        <>
          <p className="muted small">La IA puede equivocarse al leer fotos. Confirma con lupa y mediciones antes de actuar.</p>
          {equipoId
            ? <button className="btn ghost wide" disabled={guardado} onClick={guardarEnEquipo}>{guardado ? '✅ Guardado en la ficha del equipo' : '💾 Guardar foto y análisis en el equipo'}</button>
            : <p className="muted small">Elige un equipo arriba si quieres guardar este análisis.</p>}
        </>
      )}
    </div>
  )
}

// ---------- Tutor conversacional ----------

const buscarLeccion = (id) => ETAPAS.flatMap((e) => e.lecciones.map((l) => ({ ...l, etapa: e.n }))).find((l) => l.id === id)

const SUGERENCIAS = [
  '¿Qué diferencia hay entre voltaje y corriente?',
  '¿Qué multímetro me conviene comprar para empezar?',
  '¿Por qué una resistencia medida en la placa marca menos?',
  '¿Cómo sé si una batería de celular está dañada?'
]

export function Tutor({ leccionId, go }) {
  const { resumen, mapa } = useProgreso()
  const equipos = useLiveQuery(() => db.equipos.toArray(), []) ?? []
  const leccion = leccionId ? buscarLeccion(leccionId) : null
  const [mensajes, setMensajes] = useState([]) // [{ role, content }]
  const [entrada, setEntrada] = useState('')
  const [respondiendo, setRespondiendo] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const fin = useRef(null)
  const abort = useRef(null)
  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [mensajes, respondiendo])

  if (!tieneClave()) return <div><TopBar title="Tutor" onBack={() => history.back()} /><SinClave go={go} /></div>

  // Contexto de la persona: nivel, lo que ya estudió y sus equipos.
  const completadas = Object.keys(mapa).map((id) => buscarLeccion(id)?.titulo).filter(Boolean)
  const system = `${REGLAS_BASE}

Tu tarea ahora: responder dudas como tutor. Adapta la explicación al nivel de la persona, usa ejemplos con sus equipos cuando sirva y, si conviene, sugiere una práctica segura. Si la pregunta se sale de electrónica y reparación, redirígela con amabilidad.

Contexto de la persona:
- Nivel ${resumen.nivel} (etapa actual: ${resumen.etapaActual.titulo}).
- Lecciones completadas: ${completadas.length ? completadas.join('; ') : 'ninguna todavía'}.
- Equipos registrados: ${equipos.length ? equipos.map((e) => `${e.tipo} ${e.marca} ${e.modelo} (${e.estado})`).join('; ') : 'ninguno'}.${leccion ? `\n- Está estudiando la lección «${leccion.titulo}» (etapa ${leccion.etapa}). Contenido de la lección: ${leccion.bloques.map((b) => b.x).join(' ')}` : ''}`

  const enviar = async (texto) => {
    const t = texto.trim()
    if (!t || cargando) return
    const nuevos = [...mensajes, { role: 'user', content: t }]
    setMensajes(nuevos); setEntrada(''); setCargando(true); setRespondiendo(''); setError('')
    abort.current = new AbortController()
    try {
      const r = await preguntar({ system, messages: nuevos, effort: 'low', onTexto: setRespondiendo, signal: abort.current.signal })
      setMensajes([...nuevos, { role: 'assistant', content: r }])
    } catch (err) {
      setError(err.message)
      setMensajes(mensajes) // quita la pregunta que falló para poder reintentarla
      setEntrada(t)
    } finally {
      setCargando(false); setRespondiendo('')
    }
  }

  return (
    <div className="chat">
      <TopBar title={leccion ? 'Tutor · ' + leccion.titulo : 'Tutor'} onBack={() => history.back()}
        right={mensajes.length > 0 && <button className="btn small ghost" onClick={() => setMensajes([])}>Nueva</button>} />

      {mensajes.length === 0 && (
        <section className="card">
          <p>👋 Pregúntame lo que no entiendas{leccion ? ` de «${leccion.titulo}»` : ' sobre electrónica o tus reparaciones'}. Te respondo según tu nivel y tus equipos.</p>
          <div className="chips">
            {SUGERENCIAS.map((s) => <button key={s} className="chip" onClick={() => enviar(s)}>{s}</button>)}
          </div>
        </section>
      )}

      {mensajes.map((m, i) => (
        <div key={i} className={`bubble ${m.role}`}>{m.role === 'assistant' ? <Texto>{m.content}</Texto> : m.content}</div>
      ))}
      {cargando && (respondiendo ? <div className="bubble assistant"><Texto>{respondiendo}</Texto></div> : <Pensando />)}
      {error && <section className="card danger-card"><p>❌ {error}</p></section>}
      <div ref={fin} />

      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); enviar(entrada) }}>
        <textarea rows={2} value={entrada} onChange={(e) => setEntrada(e.target.value)} placeholder="Escribe tu pregunta…"
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(entrada) } }} />
        <button className="btn" type="submit" disabled={cargando || !entrada.trim()}>Enviar</button>
      </form>
    </div>
  )
}
