import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

// Likes and views of shared books (book_stats in supabase/schema.sql).
// One view and one like per visit: both are remembered in sessionStorage, which survives a
// reload in the same tab but starts empty when the link is opened again in a new tab or in an
// app's browser. This is a rule kept by the page, so someone determined can get around it.
// Every open copy of the book hears about a new like or view over a Realtime broadcast channel
// and then reads the numbers again from the database (the broadcast carries no numbers).

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw error
  return data
}

function toStats(rows) {
  const r = rows?.[0]
  return r ? { likes: Number(r.likes), views: Number(r.views) } : null
}

// { [bookId]: { likes, views } } for the logged-in owner's books. Books nobody opened are missing.
export async function myBookStats() {
  const rows = await rpc('my_book_stats')
  return Object.fromEntries((rows ?? []).map((r) => [r.book_id, { likes: Number(r.likes), views: Number(r.views) }]))
}

const visitKey = (shareId, what) => `feltbook:${what}:${shareId}`

function done(shareId, what) {
  try {
    return sessionStorage.getItem(visitKey(shareId, what)) === '1'
  } catch {
    return false
  }
}

function mark(shareId, what, on) {
  try {
    if (on) sessionStorage.setItem(visitKey(shareId, what), '1')
    else sessionStorage.removeItem(visitKey(shareId, what))
  } catch {
    // Storage blocked: counted anyway, only a reload would count again.
  }
}

// Numbers only go up, so a reply that arrives late never moves them back.
function newer(a, b) {
  if (!b) return a
  if (!a) return b
  return { likes: Math.max(a.likes, b.likes), views: Math.max(a.views, b.views) }
}

// stats: { likes, views } (null until loaded). liked: already liked on this visit.
// visitor = true on the public link: counts this visit as a view and allows like().
// The owner's own preview passes false and only watches the numbers change.
export function useBookStats(shareId, { visitor = false } = {}) {
  const [stats, setStats] = useState(null)
  const [liked, setLiked] = useState(() => (shareId ? done(shareId, 'liked') : false))
  const channel = useRef(null)

  const keep = useCallback((s) => setStats((old) => newer(old, s)), [])

  const refresh = useCallback(() => {
    rpc('get_book_stats', { p_share_id: shareId })
      .then((rows) => keep(toStats(rows)))
      .catch(() => {})
  }, [shareId, keep])

  const announce = () => channel.current?.send({ type: 'broadcast', event: 'stats', payload: {} })

  useEffect(() => {
    if (!shareId || !supabase) return
    setStats(null)
    setLiked(done(shareId, 'liked'))

    let again = null
    const ch = supabase
      .channel(`stats:${shareId}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'stats' }, () => {
        // Many visitors can arrive close together; read the numbers once.
        clearTimeout(again)
        again = setTimeout(refresh, 300)
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') refresh()
      })
    channel.current = ch

    if (visitor && !done(shareId, 'viewed')) {
      mark(shareId, 'viewed', true)
      rpc('count_book', { p_share_id: shareId, p_what: 'view' })
        .then((rows) => {
          keep(toStats(rows))
          announce()
        })
        .catch(() => mark(shareId, 'viewed', false))
    } else {
      refresh()
    }

    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(again)
      document.removeEventListener('visibilitychange', onVisible)
      channel.current = null
      supabase.removeChannel(ch)
    }
  }, [shareId, visitor, refresh, keep])

  const like = useCallback(async () => {
    if (liked || !visitor) return
    setLiked(true)
    mark(shareId, 'liked', true)
    setStats((s) => s && { ...s, likes: s.likes + 1 })
    try {
      keep(toStats(await rpc('count_book', { p_share_id: shareId, p_what: 'like' })))
      announce()
    } catch {
      // Not saved: take it back on screen so the visitor can try again.
      setLiked(false)
      mark(shareId, 'liked', false)
      setStats((s) => s && { ...s, likes: s.likes - 1 })
    }
  }, [liked, visitor, shareId, keep])

  return { stats, liked, like }
}
