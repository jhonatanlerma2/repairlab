// photos.js — prepara las fotos antes de guardarlas.
// Las fotos del teléfono pesan varios MB; las reducimos a 1600 px como máximo
// y las guardamos en JPEG. Así caben cientos sin llenar el almacenamiento.
import { useEffect, useState } from 'react'

const MAX_LADO = 1600

export async function reducirFoto(file) {
  const bitmap = await createImageBitmap(file)
  const escala = Math.min(1, MAX_LADO / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * escala)
  const h = Math.round(bitmap.height * escala)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
}

// Convierte un Blob guardado en una dirección temporal que una <img> puede mostrar.
export function useBlobUrl(blob) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    if (!blob) return
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])
  return url
}
