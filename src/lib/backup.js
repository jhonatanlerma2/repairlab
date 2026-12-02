// backup.js — copia de seguridad de TODOS tus datos en un solo archivo .json.
// Sirve para no perder nada y para pasar los datos del teléfono al PC (o al revés).
import { db } from '../db.js'

const blobABase64 = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(r.result) // "data:image/jpeg;base64,...."
  r.onerror = reject
  r.readAsDataURL(blob)
})

const base64ABlob = async (dataUrl) => (await fetch(dataUrl)).blob()

export async function exportarTodo() {
  const [equipos, reparaciones, herramientas, fotos, progreso] = await Promise.all([
    db.equipos.toArray(), db.reparaciones.toArray(), db.herramientas.toArray(), db.fotos.toArray(), db.progreso.toArray()
  ])
  const fotosTexto = await Promise.all(
    fotos.map(async ({ blob, ...resto }) => ({ ...resto, data: await blobABase64(blob) }))
  )
  const contenido = {
    app: 'RepairLab AI',
    version: 2,
    exportado: new Date().toISOString(),
    equipos, reparaciones, herramientas, progreso, fotos: fotosTexto
  }
  const archivo = new Blob([JSON.stringify(contenido)], { type: 'application/json' })
  const fecha = new Date().toISOString().slice(0, 10)
  const a = document.createElement('a')
  a.href = URL.createObjectURL(archivo)
  a.download = `repairlab-respaldo-${fecha}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  return { equipos: equipos.length, reparaciones: reparaciones.length, fotos: fotos.length }
}

// Reemplaza todos los datos actuales por los del archivo.
export async function importarTodo(file) {
  const datos = JSON.parse(await file.text())
  if (datos.app !== 'RepairLab AI' || !Array.isArray(datos.equipos)) {
    throw new Error('El archivo no es una copia de seguridad de RepairLab.')
  }
  const fotos = await Promise.all(
    (datos.fotos ?? []).map(async ({ data, ...resto }) => ({ ...resto, blob: await base64ABlob(data) }))
  )
  await db.transaction('rw', [db.equipos, db.reparaciones, db.herramientas, db.fotos, db.progreso], async () => {
    await Promise.all([db.equipos.clear(), db.reparaciones.clear(), db.herramientas.clear(), db.fotos.clear(), db.progreso.clear()])
    await db.equipos.bulkAdd(datos.equipos)
    await db.reparaciones.bulkAdd(datos.reparaciones ?? [])
    await db.herramientas.bulkAdd(datos.herramientas ?? [])
    await db.fotos.bulkAdd(fotos)
    await db.progreso.bulkAdd(datos.progreso ?? []) // las copias de la versión 1 no traen progreso
  })
  return { equipos: datos.equipos.length, reparaciones: (datos.reparaciones ?? []).length, fotos: fotos.length }
}
