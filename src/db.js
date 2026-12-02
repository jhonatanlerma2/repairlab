// db.js — base de datos local de la app (vive dentro del navegador del teléfono o del PC).
// Usamos Dexie, una librería que simplifica IndexedDB (el "disco" de las apps web).
//
// Tablas:
//   equipos       → los aparatos que tienes (celulares, radios, cargadores…)
//   reparaciones  → cada intento de reparación de un equipo, con sus mediciones
//   fotos         → imágenes de equipos o reparaciones (guardadas aparte para no hacer pesadas las listas)
//   herramientas  → lo que tienes y lo que necesitas
//
// La línea de "stores" solo lista los campos por los que buscamos u ordenamos.
// El resto de campos se guardan igual aunque no aparezcan ahí.
import Dexie from 'dexie'
import { HERRAMIENTAS_INICIALES } from './data/catalogs.js'

export const db = new Dexie('repairlab')

db.version(1).stores({
  equipos: '++id, tipo, estado, actualizado',
  reparaciones: '++id, equipoId, estado, actualizado',
  fotos: '++id, equipoId, reparacionId',
  herramientas: '++id, estado, etapa'
})

// Versión 2 (Fase 3): se agrega la tabla "progreso" (lecciones y prácticas completadas).
// Dexie actualiza la base de datos existente sin perder lo que ya tenías.
db.version(2).stores({
  progreso: 'id, tipo, etapa'
})

// La primera vez que se crea la base, cargamos la lista de herramientas del plan.
db.on('populate', (tx) => {
  tx.table('herramientas').bulkAdd(HERRAMIENTAS_INICIALES.map((h) => ({ ...h, notas: '' })))
})

// Pide al navegador que no borre los datos si le falta espacio.
export async function pedirAlmacenamientoPersistente() {
  try {
    if (navigator.storage?.persist) await navigator.storage.persist()
  } catch { /* algunos navegadores no lo permiten; no pasa nada */ }
}

export const ahora = () => new Date().toISOString()
