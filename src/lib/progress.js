// progress.js — guarda y calcula tu progreso de aprendizaje.
// Cada registro de la tabla "progreso" es una lección o una práctica completada:
//   { id: 'l1-vir', tipo: 'leccion', etapa: 1, fecha, errores }          (errores = fallos en las preguntas)
//   { id: 'p1-pilas', tipo: 'practica', etapa: 1, fecha, notas }
import { useLiveQuery } from 'dexie-react-hooks'
import { db, ahora } from '../db.js'
import { ETAPAS } from '../data/curriculum.js'

export function useProgreso() {
  const lista = useLiveQuery(() => db.progreso.toArray(), [])
  const mapa = Object.fromEntries((lista ?? []).map((p) => [p.id, p]))
  return { cargado: lista !== undefined, mapa, resumen: resumir(mapa) }
}

export async function completarLeccion(leccion, etapa, errores) {
  const previo = await db.progreso.get(leccion.id)
  await db.progreso.put({
    id: leccion.id, tipo: 'leccion', etapa,
    fecha: previo?.fecha ?? ahora(),
    // Guardamos los errores del PRIMER intento: indican qué hay que reforzar.
    errores: previo ? previo.errores : errores,
    repasos: (previo?.repasos ?? 0) + (previo ? 1 : 0)
  })
}

export async function completarPractica(practica, etapa, notas) {
  await db.progreso.put({ id: practica.id, tipo: 'practica', etapa, fecha: ahora(), notas })
}

export async function desmarcar(id) {
  await db.progreso.delete(id)
}

// Calcula nivel, porcentaje por etapa, siguiente paso y temas a reforzar.
export function resumir(mapa) {
  const etapas = ETAPAS.filter((e) => !e.proximamente).map((e) => {
    const items = [...e.lecciones, ...e.practicas]
    const hechos = items.filter((i) => mapa[i.id]).length
    return { n: e.n, titulo: e.titulo, total: items.length, hechos, completa: items.length > 0 && hechos === items.length }
  })

  // Nivel = cuántas etapas seguidas, desde la 0, están completas.
  let nivel = 0
  for (const e of etapas) { if (e.completa) nivel = e.n + 1; else break }
  const etapaActual = ETAPAS.find((e) => e.n === nivel) ?? ETAPAS[ETAPAS.length - 1]

  // Siguiente paso sugerido: primero las lecciones y luego las prácticas de la etapa actual.
  let siguiente = null
  for (const e of ETAPAS.filter((x) => !x.proximamente)) {
    const l = e.lecciones.find((x) => !mapa[x.id])
    if (l) { siguiente = { tipo: 'leccion', item: l, etapa: e.n }; break }
    const p = e.practicas.find((x) => !mapa[x.id])
    if (p) { siguiente = { tipo: 'practica', item: p, etapa: e.n }; break }
  }

  const reforzar = ETAPAS.flatMap((e) => e.lecciones)
    .filter((l) => mapa[l.id]?.errores > 0)
    .map((l) => ({ ...l, errores: mapa[l.id].errores }))

  const totalItems = etapas.reduce((s, e) => s + e.total, 0)
  const totalHechos = etapas.reduce((s, e) => s + e.hechos, 0)

  return { nivel, etapaActual, etapas, siguiente, reforzar, totalItems, totalHechos }
}
