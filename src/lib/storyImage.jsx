import { renderToStaticMarkup } from 'react-dom/server'
import FeltDefs from '../components/FeltDefs.jsx'
import StoryFrame from '../components/StoryFrame.jsx'
import { loadImageSize } from '../components/Slot.jsx'
import { pagePhotos } from './book.js'
import feltCss from '../styles/felt.css?inline'
import pageCss from '../styles/editor.css?inline'
import storyCss from '../styles/story.css?inline'
import itimCss from '@fontsource/itim/400.css?inline'
import poorStoryCss from '@fontsource/poor-story/400.css?inline'
import coinyCss from '@fontsource/coiny/400.css?inline'

// Story picture, and the transparent page-only picture.
export const STORY_SIZE = { w: 1080, h: 1920 }
export const CLEAR_SIZE = { w: 1080, h: 1080 }

// Draws one page as a 1080 × 1920 PNG for Instagram Stories, or with
// clear: true, the page alone, edge to edge, as a 1080 × 1080 PNG
// (transparent only at its rounded corners).
// felt: key of the outer felt colour; without it StoryFrame picks one.
// The page is rendered with the same components as the viewer, put in an SVG
// <foreignObject> together with the site's CSS, the felt filters, the fonts
// and every image it uses (photos, sticker photos, page felt, logo: all
// inlined as data URLs, since an SVG drawn as an image
// cannot load anything), and that SVG is drawn on a canvas.
export async function makeStoryImage(page, { felt, clear = false } = {}) {
  const { w, h } = clear ? CLEAR_SIZE : STORY_SIZE
  // Frames need each photo's size to place a panned/zoomed crop.
  const [, fontCss] = await Promise.all([
    Promise.all(pagePhotos(page).map(loadImageSize)),
    embedFonts(page),
  ])

  const holder = document.createElement('div')
  holder.innerHTML =
    renderToStaticMarkup(<FeltDefs />) + renderToStaticMarkup(<StoryFrame page={page} felt={felt} clear={clear} />)
  await inlineResources(holder)
  const style = document.createElement('style')
  // :root in the SVG is the <svg>, which is fine, but say it on .story too so
  // the felt variables are certainly there.
  style.textContent = [fontCss, feltCss.replace(/:root\s*\{/, ':root, .story {'), pageCss, storyCss].join('\n')
  holder.prepend(style)
  holder.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml')

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<foreignObject x="0" y="0" width="100%" height="100%">${new XMLSerializer().serializeToString(holder)}</foreignObject></svg>`
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  // Safari sometimes paints images inside a foreignObject only from the
  // second draw on, so give it a moment and draw again.
  await new Promise((r) => setTimeout(r, 150))
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('이미지를 만들지 못했습니다.'))), 'image/png'),
  )
}

// Swaps every image the markup points at (SVG <image>, <img>, and url(...)
// in inline styles such as the page's felt photo) for a data URL.
async function inlineResources(root) {
  const refs = []
  for (const el of root.querySelectorAll('image')) refs.push([el, 'href', el.getAttribute('href')])
  for (const el of root.querySelectorAll('img')) refs.push([el, 'src', el.getAttribute('src')])
  for (const el of root.querySelectorAll('[style*="url("]')) {
    for (const [, url] of el.getAttribute('style').matchAll(/url\(["']?([^"')]+)["']?\)/g)) refs.push([el, 'style', url])
  }
  const urls = [...new Set(refs.map((r) => r[2]).filter((u) => u && !u.startsWith('data:')))]
  const data = new Map(await Promise.all(urls.map(async (u) => [u, await toDataUrl(u)])))
  for (const [el, attr, url] of refs) {
    if (!data.has(url)) continue
    el.setAttribute(attr, attr === 'style' ? el.getAttribute('style').split(url).join(data.get(url)) : data.get(url))
  }
}

async function toDataUrl(url) {
  if (url.startsWith('data:')) return url
  const blob = await (await fetch(url)).blob()
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(blob)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(img))
    img.onerror = () => reject(new Error('이미지를 만들지 못했습니다.'))
    img.src = src
  })
}

// Only the font files in use: each family is split into files by unicode-range,
// and the ones holding a character of the page are put in as data URLs.
// Itim and Poor Story (the site's display font, --font-display) for the labels,
// Coiny for the felt letter stickers.
// If a font cannot be fetched the picture is still made, with fallback fonts.
async function embedFonts(page) {
  const labels = page.items.filter((it) => it.type === 'label').map((it) => it.text)
  const letters = page.items.filter((it) => it.kind?.startsWith('letter')).map((it) => it.kind.slice(6))
  const words = labels.join('')
  const sets = [
    [itimCss, words],
    [poorStoryCss, words],
    [coinyCss, letters.join('')],
  ]
  const faces = sets.flatMap(([css, text]) => {
    const codes = [...new Set(text)].map((ch) => ch.codePointAt(0))
    return (css.match(/@font-face\s*\{[^}]*\}/g) ?? []).filter((face) => codes.some((c) => inRange(face, c)))
  })
  const parts = await Promise.all(
    faces.map(async (face) => {
      try {
        const [, url] = face.match(/url\(["']?([^"')]+)["']?\)\s*format\(["']?woff2["']?\)/)
        return face.replace(/src:\s*(?:url\([^)]*\)\s*format\([^)]*\)\s*,?\s*)+/, `src:url(${await toDataUrl(url)}) format("woff2")`)
      } catch {
        return ''
      }
    }),
  )
  return parts.join('\n')
}

// Whether a @font-face covers a character. No unicode-range means it covers all.
function inRange(face, code) {
  const list = face.match(/unicode-range:\s*([^;}]+)/)?.[1]
  if (!list) return true
  return list.split(',').some((part) => {
    const [from, to = from] = part.trim().slice(2).split('-')
    // "U+4??" stands for U+400-4FF.
    return code >= parseInt(from.replaceAll('?', '0'), 16) && code <= parseInt(to.replaceAll('?', 'F'), 16)
  })
}
