import { renderToStaticMarkup } from 'react-dom/server'
import FeltDefs from '../components/FeltDefs.jsx'
import StoryFrame from '../components/StoryFrame.jsx'
import { loadImageSize } from '../components/Slot.jsx'
import feltCss from '../styles/felt.css?inline'
import pageCss from '../styles/editor.css?inline'
import storyCss from '../styles/story.css?inline'

// Story picture, and the transparent page-only picture.
export const STORY_SIZE = { w: 1080, h: 1920 }
export const CLEAR_SIZE = { w: 1080, h: 1080 }

// Draws one page as a 1080 × 1920 PNG for Instagram Stories, or with
// clear: true, the page alone, edge to edge, as a 1080 × 1080 PNG
// (transparent only at its rounded corners).
// The page is rendered with the same components as the viewer, put in an SVG
// <foreignObject> together with the site's CSS, the felt filters, the fonts
// and the photos (all inlined as data URLs, since an SVG drawn as an image
// cannot load anything), and that SVG is drawn on a canvas.
export async function makeStoryImage(page, title, { clear = false } = {}) {
  const { w, h } = clear ? CLEAR_SIZE : STORY_SIZE
  const photos = page.photos.filter(Boolean)
  // Slot needs each photo's size to place a panned/zoomed crop.
  const [dataUrls, fontCss] = await Promise.all([
    Promise.all(photos.map((url) => loadImageSize(url).then(() => toDataUrl(url)))),
    embedFonts(page, clear ? '' : title),
  ])
  const inline = new Map(photos.map((url, i) => [url, dataUrls[i]]))

  const holder = document.createElement('div')
  holder.innerHTML =
    renderToStaticMarkup(<FeltDefs />) + renderToStaticMarkup(<StoryFrame page={page} title={title} clear={clear} />)
  for (const img of holder.querySelectorAll('image')) {
    const src = inline.get(img.getAttribute('href'))
    if (src) img.setAttribute('href', src)
  }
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

// Only the glyphs in use: Google Fonts' text= gives one small font file per family.
// Jua for the title and labels, Coiny for the logo and felt letter stickers.
// If the fonts cannot be fetched the picture is still made, with fallback fonts.
async function embedFonts(page, title) {
  const labels = page.items.filter((it) => it.type === 'label').map((it) => it.text)
  const letters = page.items.filter((it) => it.kind?.startsWith('letter')).map((it) => it.kind.slice(6))
  const sets = [
    ['Jua', [title ?? '', ...labels].join('') + '0123456789'],
    ['Coiny', `FeltBook${letters.join('')}`],
  ]
  const parts = await Promise.all(
    sets.map(async ([family, text]) => {
      try {
        const chars = [...new Set(text)].join('')
        const res = await fetch(
          `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(chars)}`,
        )
        let css = await res.text()
        for (const [, url] of css.matchAll(/url\((https:[^)]+)\)/g)) css = css.replace(url, await toDataUrl(url))
        return css
      } catch {
        return ''
      }
    }),
  )
  return parts.join('\n')
}
