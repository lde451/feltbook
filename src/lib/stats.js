import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

// Likes of shared books (book_stats in supabase/schema.sql).
// One like per visit: it is remembered in sessionStorage, which survives a reload in the same tab
// but starts empty when the link is opened again in a new tab or in an app's browser. This is a
// rule kept by the page, so someone determined can get around it.
// Every open copy of the book hears about a new like over a Realtime broadcast channel and then
// reads the number again from the database (the broadcast carries no number).
// The owner can keep a book's number private. Then the database gives it to the owner only
// (likes is null for everyone else), and no like is announced.

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data
}

// likes_public is missing until the SQL that adds it has been run: public, as before.
const toStat = (r) => ({ likes: r.likes == null ? null : Number(r.likes), likesPublic: r.likes_public ?? true })
const toStats = (rows) => (rows?.[0] ? toStat(rows[0]) : null)

// { [bookId]: { likes, likesPublic } } for the logged-in owner's books. Books without a like
// or a choice are missing.
export async function myBookStats() {
  const rows = await rpc('my_book_stats')
  return Object.fromEntries((rows ?? []).map((r) => [r.book_id, toStat(r)]))
}

// Shows (true) or hides (false) the number of likes of one of the owner's books.
export async function setLikesPublic(bookId, isPublic) {
  const saved = await rpc('set_likes_public', { p_book_id: bookId, p_public: isPublic })
  if (saved !== isPublic) throw new Error('not saved')
}

const likedKey = (shareId) => `feltbook:liked:${shareId}`

function hasLiked(shareId) {
  try {
    return sessionStorage.getItem(likedKey(shareId)) === '1'
  } catch {
    return false
  }
}

function markLiked(shareId, on) {
  try {
    if (on) sessionStorage.setItem(likedKey(shareId), '1')
    else sessionStorage.removeItem(likedKey(shareId))
  } catch {
    // Storage blocked: the like counts anyway, only a reload would allow another.
  }
}

// The number only goes up, so a reply that arrives late never moves it back.
function newer(a, b) {
  if (!b) return a
  if (!a || b.likes == null) return b
  return { ...b, likes: Math.max(a.likes ?? 0, b.likes) }
}

// stats: { likes, likesPublic } (null until loaded). liked: already liked on this visit.
// visitor = true on the public link: allows like().
// The owner's own preview passes false and only watches the number change.
export function useBookStats(shareId, { visitor = false } = {}) {
  const [stats, setStats] = useState(null)
  const [liked, setLiked] = useState(() => (shareId ? hasLiked(shareId) : false))
  const channel = useRef(null)

  const keep = useCallback((s) => setStats((old) => newer(old, s)), [])

  const refresh = useCallback(() => {
    rpc('get_book_stats', { p_share_id: shareId })
      .then((rows) => keep(toStats(rows)))
      .catch(() => {})
  }, [shareId, keep])

  useEffect(() => {
    if (!shareId || !supabase) return
    setStats(null)
    setLiked(hasLiked(shareId))

    let again = null
    const ch = supabase
      .channel(`stats:${shareId}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'stats' }, () => {
        // Several likes can come close together; read the number once.
        clearTimeout(again)
        again = setTimeout(refresh, 300)
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') refresh()
      })
    channel.current = ch

    refresh()

    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(again)
      document.removeEventListener('visibilitychange', onVisible)
      channel.current = null
      supabase.removeChannel(ch)
    }
  }, [shareId, refresh])

  const like = useCallback(async () => {
    if (liked || !visitor) return
    setLiked(true)
    markLiked(shareId, true)
    const add = (n) => setStats((s) => (s?.likes == null ? s : { ...s, likes: s.likes + n }))
    add(1)
    try {
      const now = toStats(await rpc('count_book', { p_share_id: shareId, p_what: 'like' }))
      keep(now)
      if (now?.likesPublic) channel.current?.send({ type: 'broadcast', event: 'stats', payload: {} })
    } catch {
      // Not saved: take it back on screen so the visitor can try again.
      setLiked(false)
      markLiked(shareId, false)
      add(-1)
    }
  }, [liked, visitor, shareId, keep])

  return { stats, liked, like }
}
