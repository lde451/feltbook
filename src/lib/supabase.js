import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseReady = Boolean(url && key)

// Publishable key is meant to be public; access is limited by row level security.
export const supabase = supabaseReady ? createClient(url, key) : null
