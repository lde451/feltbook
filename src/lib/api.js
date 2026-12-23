import { supabase } from './supabase.js'
import { newId, pagePhotos } from './book.js'

// Server-side storage for books and photos (Supabase).
// A book in the app is { id, title, pages, shareId }; the row keeps pages in data.pages.

// A share link stays open for one year from the day the book was made (see get_shared_book).
export function shareEndsAt(createdAt) {
  const d = new Date(createdAt)
  d.setFullYear(d.getFullYear() + 1)
  return d
}

function toBook(row) {
  return {
    id: row.id,
    title: row.title,
    pages: row.data?.pages ?? [],
    shareId: row.share_id,
    shareEndsAt: shareEndsAt(row.created_at),
  }
}

function check({ data, error }) {
  if (error) throw error
  return data
}

export async function listBooks() {
  const rows = check(
    await supabase.from('books').select('id, title, share_id, data, created_at, updated_at').order('updated_at', { ascending: false }),
  )
  return rows.map((r) => ({ ...toBook(r), updatedAt: r.updated_at }))
}

export async function createBook({ title, pages }) {
  const row = check(await supabase.from('books').insert({ title, data: { pages } }).select().single())
  return toBook(row)
}

export async function getBook(id) {
  return toBook(check(await supabase.from('books').select().eq('id', id).single()))
}

export async function saveBook(book) {
  check(await supabase.from('books').update({ title: book.title, data: { pages: book.pages } }).eq('id', book.id))
}

// Deletes the book and the photos it used. Photo cleanup is best effort.
export async function deleteBook(book) {
  check(await supabase.from('books').delete().eq('id', book.id))
  const paths = book.pages
    .flatMap(pagePhotos)
    .map((url) => url.split('/object/public/photos/')[1])
    .filter(Boolean)
  if (paths.length) await supabase.storage.from('photos').remove(paths)
}

// Public read through a function that only returns the one shared book.
// An expired link comes back as { expired: true } with nothing else.
export async function getSharedBook(shareId) {
  const rows = check(await supabase.rpc('get_shared_book', { p_share_id: shareId }))
  if (!rows?.[0]) return null
  if (rows[0].expired) return { expired: true, title: null, pages: [] }
  return { title: rows[0].title, pages: rows[0].data?.pages ?? [] }
}

// Uploads a photo into the user's own folder and returns its public URL.
export async function uploadPhoto(blob) {
  const { data: auth } = await supabase.auth.getUser()
  const path = `${auth.user.id}/${newId()}.jpg`
  check(await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' }))
  return supabase.storage.from('photos').getPublicUrl(path).data.publicUrl
}

export function shareUrl(shareId) {
  return `${window.location.origin}/b/${shareId}`
}

// Ready-made pages. Everyone can read them; only template admins can write.
// A row is { id, theme, name, page: { layout, bg, items }, created_at }.
export async function listTemplates() {
  return check(await supabase.from('templates').select('id, theme, name, page, created_at').order('created_at'))
}

export async function isTemplateAdmin() {
  return Boolean(check(await supabase.rpc('is_template_admin')))
}

// rows: [{ theme, name, page }]. Returns the stored rows.
export async function saveTemplates(rows) {
  return check(await supabase.from('templates').insert(rows).select('id, theme, name, page, created_at'))
}

export async function deleteTemplate(id) {
  check(await supabase.from('templates').delete().eq('id', id))
}
