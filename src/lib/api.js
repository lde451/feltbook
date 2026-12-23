import { supabase } from './supabase.js'
import { mapPhotos, newId, pagePhotos } from './book.js'

// Server-side storage for books and photos (Supabase).
// A book in the app is { id, title, pages, shareId }; the row keeps pages in data.pages.

// Photos sit in the private bucket 'photos' as <user id>/<photo id>.jpg. Rows keep a fixed
// address (.../object/public/photos/<path>, which does not open by itself); to show a photo the
// app asks for a signed address that works for SIGNED_SECONDS. The owner can sign their own
// photos, and anyone can sign the photos of a book whose share link is open (see the storage
// policies in supabase/schema.sql).
const SIGNED_SECONDS = 60 * 60 * 24

const photoPath = (url) => url.match(/\/object\/(?:public|sign)\/photos\/([^?]+)/)?.[1]
const storedUrl = (path) => supabase.storage.from('photos').getPublicUrl(path).data.publicUrl
const pathsOf = (pages) => new Set(pages.flatMap(pagePhotos).map(photoPath).filter(Boolean))

// Pages with addresses that open. A photo that cannot be signed keeps its fixed address.
async function signPages(pages) {
  const paths = [...pathsOf(pages)]
  if (!paths.length) return pages
  const { data } = await supabase.storage.from('photos').createSignedUrls(paths, SIGNED_SECONDS)
  const signed = new Map((data ?? []).filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl]))
  return pages.map((p) => mapPhotos(p, (url) => signed.get(photoPath(url)) ?? url))
}

// Pages as they are stored: signed addresses back to the fixed ones.
const storedPages = (pages) =>
  pages.map((p) =>
    mapPhotos(p, (url) => {
      const path = photoPath(url)
      return path ? storedUrl(path) : url
    }),
  )

async function removePhotos(paths) {
  if (paths.length) check(await supabase.storage.from('photos').remove(paths))
}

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
  // The list shows only covers, so only those photos are signed.
  const covers = await signPages(rows.map((r) => r.data?.pages?.[0]).filter(Boolean))
  return rows.map((r) => {
    const book = toBook(r)
    const pages = book.pages.length ? [covers.shift(), ...book.pages.slice(1)] : []
    return { ...book, pages, updatedAt: r.updated_at }
  })
}

export async function createBook({ title, pages }) {
  const row = check(await supabase.from('books').insert({ title, data: { pages: storedPages(pages) } }).select().single())
  return toBook(row)
}

// Photos in each opened book as last saved, to know which ones an edit took out.
const savedPaths = new Map()

export async function getBook(id) {
  const book = toBook(check(await supabase.from('books').select().eq('id', id).single()))
  savedPaths.set(id, pathsOf(book.pages))
  return { ...book, pages: await signPages(book.pages) }
}

// Saves the book, then deletes the files of photos that were taken out or replaced.
// A file that could not be deleted is picked up later by cleanUpPhotos.
export async function saveBook(book) {
  check(await supabase.from('books').update({ title: book.title, data: { pages: storedPages(book.pages) } }).eq('id', book.id))
  const now = pathsOf(book.pages)
  const gone = [...(savedPaths.get(book.id) ?? [])].filter((path) => !now.has(path))
  savedPaths.set(book.id, now)
  await removePhotos(gone).catch(() => {})
}

// Deletes the book and the photos it used (leftovers: cleanUpPhotos).
export async function deleteBook(book) {
  check(await supabase.from('books').delete().eq('id', book.id))
  await removePhotos([...pathsOf(book.pages)]).catch(() => {})
}

async function myPhotoFiles() {
  const { data: auth } = await supabase.auth.getUser()
  const uid = auth.user.id
  const files = []
  for (;;) {
    const page = check(await supabase.storage.from('photos').list(uid, { limit: 1000, offset: files.length }))
    files.push(...page.map((f) => ({ path: `${uid}/${f.name}`, createdAt: new Date(f.created_at) })))
    if (page.length < 1000) return files
  }
}

// Deletes the user's photo files that no book of theirs uses (a photo swapped before it was
// saved, a delete that failed, photos taken out before files were deleted with them).
// Files from the last day stay: an open editor may not have saved them yet.
export async function cleanUpPhotos() {
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000
  const old = (await myPhotoFiles()).filter((f) => f.createdAt < dayAgo)
  if (!old.length) return
  const { data: rows, count, error } = await supabase.from('books').select('data', { count: 'exact' })
  // Never judge by part of the books.
  if (error || count !== rows.length) return
  const used = JSON.stringify(rows)
  await removePhotos(old.map((f) => f.path).filter((path) => !used.includes(path)))
}

// Deletes the account with its books and photos. The database refuses (false) while photo files
// remain, so asking it first also makes sure the function is there before any file is deleted.
export async function deleteAccount() {
  const ask = async () => check(await supabase.rpc('delete_my_account'))
  if (await ask()) return
  const files = await myPhotoFiles()
  for (let i = 0; i < files.length; i += 500) await removePhotos(files.slice(i, i + 500).map((f) => f.path))
  if (!(await ask())) throw new Error('photos remain')
}

// Public read through a function that only returns the one shared book.
// An expired link comes back as { expired: true } with nothing else.
export async function getSharedBook(shareId) {
  const rows = check(await supabase.rpc('get_shared_book', { p_share_id: shareId }))
  if (!rows?.[0]) return null
  if (rows[0].expired) return { expired: true, title: null, pages: [] }
  return { title: rows[0].title, pages: await signPages(rows[0].data?.pages ?? []) }
}

// Uploads a photo into the user's own folder and returns an address that opens.
export async function uploadPhoto(blob) {
  const { data: auth } = await supabase.auth.getUser()
  const path = `${auth.user.id}/${newId()}.jpg`
  check(await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' }))
  const { data } = await supabase.storage.from('photos').createSignedUrl(path, SIGNED_SECONDS)
  return data?.signedUrl ?? storedUrl(path)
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
