// ai.js — conexión con la API de Claude.
//
// Seguridad:
//  - Tu clave se guarda SOLO en este dispositivo (localStorage del navegador).
//  - No va en el código, no se sube a GitHub y no se incluye en las copias de seguridad.
//  - Pon un límite de gasto mensual en console.anthropic.com por si acaso.
//
// La app llama a la API directamente desde el navegador ("dangerouslyAllowBrowser").
// Es aceptable para una app personal de un solo usuario con su propia clave;
// si algún día otras personas usan la app, hay que pasar a un servidor intermedio.
// La librería de Claude es grande: la cargamos solo cuando se usa la IA,
// para que el resto de la app abra rápido en el teléfono.
let Anthropic = null
async function cargarSDK() {
  if (!Anthropic) Anthropic = (await import('@anthropic-ai/sdk')).default
  return Anthropic
}

export const MODELO = 'claude-opus-5-5'
// Precios por millón de tokens de Claude Opus 5.5 (para ESTIMAR el gasto; la cifra exacta está en tu consola).
const PRECIO_ENTRADA = 4
const PRECIO_SALIDA = 20

const CLAVE_LS = 'repairlab-api-key'
const GASTO_LS = 'repairlab-gasto-ia'

const leer = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const escribir = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* sin almacenamiento */ } }

export const obtenerClave = () => leer(CLAVE_LS) ?? ''
export const guardarClave = (clave) => escribir(CLAVE_LS, clave.trim() || null)
export const borrarClave = () => escribir(CLAVE_LS, null)
export const tieneClave = () => Boolean(obtenerClave())

// Gasto estimado acumulado en este dispositivo.
export function gastoEstimado() {
  try { return JSON.parse(leer(GASTO_LS)) ?? { usd: 0, consultas: 0 } } catch { return { usd: 0, consultas: 0 } }
}
export const reiniciarGasto = () => escribir(GASTO_LS, null)
function registrarGasto(usage) {
  if (!usage) return
  const g = gastoEstimado()
  const usd = (usage.input_tokens * PRECIO_ENTRADA + usage.output_tokens * PRECIO_SALIDA) / 1e6
  escribir(GASTO_LS, JSON.stringify({ usd: g.usd + usd, consultas: g.consultas + 1 }))
}

async function cliente() {
  const apiKey = obtenerClave()
  if (!apiKey) throw new ErrorIA('Primero agrega tu clave de API en Ajustes.')
  const SDK = await cargarSDK()
  return new SDK({ apiKey, dangerouslyAllowBrowser: true })
}

export class ErrorIA extends Error {}

// Traduce los errores de la API a mensajes claros.
function explicarError(err) {
  if (err instanceof ErrorIA) return err
  if (!Anthropic) return new ErrorIA(`No se pudo cargar el módulo de IA: ${err?.message ?? err}`)
  if (err instanceof Anthropic.AuthenticationError) return new ErrorIA('La clave de API no es válida. Revísala en Ajustes.')
  if (err instanceof Anthropic.PermissionDeniedError) return new ErrorIA('Tu clave no tiene permiso para usar este modelo. Revisa tu cuenta en console.anthropic.com.')
  if (err instanceof Anthropic.RateLimitError) return new ErrorIA('Demasiadas consultas seguidas o límite de gasto alcanzado. Espera un momento o revisa tu saldo.')
  if (err instanceof Anthropic.BadRequestError) return new ErrorIA(`La solicitud fue rechazada: ${err.message}`)
  if (err instanceof Anthropic.APIConnectionError) return new ErrorIA('No hay conexión con el servicio de IA. Revisa tu internet.')
  if (err instanceof Anthropic.APIError) return new ErrorIA(`Error del servicio de IA (${err.status}). Intenta de nuevo en un rato.`)
  return new ErrorIA(`Error inesperado: ${err?.message ?? err}`)
}

// Reglas comunes para el analizador y el tutor.
export const REGLAS_BASE = `Eres el mentor de electrónica de la app RepairLab AI. Hablas en español, de forma clara y cercana, para una persona que está aprendiendo electrónica y reparación desde lo básico.

Reglas que no se rompen:
- No inventes mediciones, resultados, especificaciones ni códigos de componentes. Si algo no se puede saber con la información disponible, dilo claramente y explica cómo comprobarlo.
- Distingue siempre entre lo que es seguro, lo que es probable y lo que es una suposición.
- Seguridad primero: nunca guíes a intervenir equipos conectados a 220 V, fuentes de alta tensión, microondas, televisores por dentro, condensadores grandes de fuentes ni baterías hinchadas o dañadas. Si la persona lo pide, explica el riesgo y sugiere alternativas seguras.
- Explica el porqué de cada paso, sin tecnicismos sin explicar.
- Sé breve y concreto: usa listas cortas cuando ayuden.`

/**
 * Llama a Claude con streaming.
 * onTexto(textoAcumulado) se llama a medida que llega la respuesta.
 * Devuelve el texto final.
 */
export async function preguntar({ system, messages, effort = 'medium', onTexto, signal }) {
  let texto = ''
  try {
    const stream = (await cliente()).beta.messages.stream({
      model: MODELO,
      max_tokens: 16000,
      system,
      messages,
      output_config: { effort },
      // Si el modelo rechaza la consulta por sus filtros de seguridad, la API la reintenta con otro modelo.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default'
    }, { signal })

    stream.on('text', (delta) => { texto += delta; onTexto?.(texto) })
    const final = await stream.finalMessage()
    registrarGasto(final.usage)

    if (final.stop_reason === 'refusal') {
      throw new ErrorIA('El servicio de IA no respondió a esta consulta por sus filtros de seguridad. Reformúlala o pregunta de otra manera.')
    }
    if (final.stop_reason === 'max_tokens') texto += '\n\n(La respuesta se cortó por ser demasiado larga.)'
    return texto
  } catch (err) {
    if (err?.name === 'AbortError' || signal?.aborted) return texto
    throw explicarError(err)
  }
}

// Prueba rápida de la clave (consulta mínima y barata).
export async function probarClave() {
  try {
    const r = await (await cliente()).messages.create({
      model: MODELO, max_tokens: 50, output_config: { effort: 'low' },
      messages: [{ role: 'user', content: 'Responde solo: OK' }]
    })
    registrarGasto(r.usage)
    return true
  } catch (err) {
    throw explicarError(err)
  }
}

// Convierte una foto (Blob) en base64 para enviarla a la API.
export const blobABase64 = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',')[1])
  r.onerror = reject
  r.readAsDataURL(blob)
})
