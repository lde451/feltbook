// Marks a PNG as sRGB. A canvas writes its PNG without saying which colours the
// numbers stand for; browsers take that as sRGB, but some photo apps show the bare
// numbers on the monitor as they are, which looks too vivid on a wide-gamut screen.
// The pixels are not touched.

// A finished iCCP chunk (length, name, zlib-packed sRGB profile, CRC).
const SRGB_CHUNK =
  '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'

const HEADER_END = 33 // 8-byte signature + the IHDR chunk, which always comes first

export async function tagSrgb(blob) {
  if (await hasColorInfo(blob)) return blob
  const chunk = Uint8Array.from(atob(SRGB_CHUNK), (c) => c.charCodeAt(0))
  return new Blob([blob.slice(0, HEADER_END), chunk, blob.slice(HEADER_END)], { type: 'image/png' })
}

// Some browsers add the colour information themselves, and a PNG may hold only one profile.
async function hasColorInfo(blob) {
  const view = new DataView(await blob.arrayBuffer())
  for (let at = HEADER_END; at < view.byteLength; at += 12 + view.getUint32(at)) {
    const type = String.fromCharCode(...[4, 5, 6, 7].map((i) => view.getUint8(at + i)))
    if (type === 'iCCP' || type === 'sRGB') return true
    if (type === 'IDAT') return false
  }
  return false
}
