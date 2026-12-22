// Ready-made pages that the site owner designs in the editor and saves with
// "템플릿으로 저장". Everyone can use them; only template admins can add or
// remove them (see supabase/schema.sql). Templates keep the layout,
// background, stickers and labels of a page, never its photos.
import { useEffect, useState } from 'react'
import { deleteTemplate, isTemplateAdmin, listTemplates } from './api.js'
import { newId } from './book.js'

// What gets stored for a page: no id, no photos, no photo positions
// (placed photo frames stay, empty).
export function pageToTemplate(page) {
  return {
    layout: page.layout,
    bg: page.bg,
    items: page.items.map((it) => (it.type === 'photo' ? { ...it, photo: undefined, crop: undefined } : it)),
  }
}

// A fresh page made from a stored template. Each use gets its own ids.
export function templateToPage(t) {
  return {
    id: newId(),
    layout: t.page.layout,
    bg: t.page.bg,
    photos: [],
    items: (t.page.items ?? []).map((it) => ({ ...it, id: newId() })),
    template: t.theme,
  }
}

// Templates grouped by theme, themes in the order they were first made.
// colors: a few background colours to show on the theme chip.
export function groupTemplates(rows) {
  const groups = []
  for (const t of rows) {
    let g = groups.find((x) => x.theme === t.theme)
    if (!g) groups.push((g = { theme: t.theme, templates: [], colors: [] }))
    g.templates.push(t)
    const c = t.page?.bg?.color
    if (c && !g.colors.includes(c) && g.colors.length < 4) g.colors.push(c)
  }
  return groups
}

// Shared across pages of the app so the list is fetched once per visit.
let cache = null
let adminCache = null

export function useTemplates() {
  const [rows, setRows] = useState(cache)
  const [admin, setAdmin] = useState(adminCache ?? false)
  const [error, setError] = useState(false)

  useEffect(() => {
    let alive = true
    if (!cache)
      listTemplates()
        .then((r) => {
          cache = r
          if (alive) setRows(r)
        })
        .catch(() => alive && setError(true))
    if (adminCache == null)
      isTemplateAdmin()
        .then((a) => {
          adminCache = a
          if (alive) setAdmin(a)
        })
        .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  return {
    groups: rows ? groupTemplates(rows) : null,
    admin,
    error,
    // After saving, the server returns the new rows; add them to the list.
    added(newRows) {
      cache = [...(cache ?? []), ...newRows]
      setRows(cache)
    },
    async remove(id) {
      await deleteTemplate(id)
      cache = (cache ?? []).filter((t) => t.id !== id)
      setRows(cache)
    },
  }
}
