import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from './supabase.js'
import Consent, { hasAgreed } from '../components/Consent.jsx'

// Set while this browser is logged out after having been logged in: the next Kakao login then
// asks which account to use instead of silently taking the last one.
export const LOGGED_OUT_KEY = 'feltbook-logged-out'

const AuthContext = createContext({ session: undefined })

export function AuthProvider({ children }) {
  // undefined = still checking, null = signed out
  const [session, setSession] = useState(supabase ? undefined : null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT') localStorage.setItem(LOGGED_OUT_KEY, '1')
      else if (s) localStorage.removeItem(LOGGED_OUT_KEY)
      setSession(s)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return <AuthContext.Provider value={{ session }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

// Kakao gives no email address, only a nickname.
export const accountName = (user) => user.email || user.user_metadata.name || '카카오 계정'

export function RequireAuth({ children }) {
  const { session } = useAuth()
  const location = useLocation()
  if (session === undefined) return <div className="editor-loading felt-bg felt-bg--green">불러오는 중…</div>
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!hasAgreed(session.user)) return <Consent user={session.user} />
  return children
}
