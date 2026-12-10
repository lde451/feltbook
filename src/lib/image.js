// Shrink an uploaded photo so books stay light to save and load.
async function shrink(file, maxSide) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return canvas
}

export async function fileToDataUrl(file, maxSide = 1600, quality = 0.85) {
  return (await shrink(file, maxSide)).toDataURL('image/jpeg', quality)
}

export async function fileToJpegBlob(file, maxSide = 1600, quality = 0.85) {
  const canvas = await shrink(file, maxSide)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode failed'))), 'image/jpeg', quality),
  )
}

export async function dataUrlToBlob(dataUrl) {
  return (await fetch(dataUrl)).blob()
}
