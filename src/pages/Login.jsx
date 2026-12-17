import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase, supabaseReady } from '../lib/supabase.js'
import { useAuth } from '../lib/auth.jsx'
import FeltLogo from '../components/FeltLogo.jsx'

const MESSAGES = {
  'Invalid login credentials': '이메일이나 비밀번호가 맞지 않습니다.',
  'User already registered': '이미 가입된 이메일입니다. 로그인해 주세요.',
}

function explain(error) {
  if (MESSAGES[error.message]) return MESSAGES[error.message]
  if (/password/i.test(error.message)) return '비밀번호는 6자 이상으로 정해 주세요.'
  if (/email/i.test(error.message)) return '이메일 주소를 다시 확인해 주세요.'
  return `문제가 생겼습니다: ${error.message}`
}

export default function Login() {
  const { session } = useAuth()
  const location = useLocation()
  // Visitors who come from someone's shared book are most likely new, so start on sign up.
  const startNew = Boolean(location.state?.startNew)
  const [mode, setMode] = useState(location.state?.signup ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (session) return <Navigate to={location.state?.from ?? '/books'} replace state={startNew ? { startNew } : undefined} />

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const fn = mode === 'login' ? supabase.auth.signInWithPassword : supabase.auth.signUp
    const { data, error: err } = await fn.call(supabase.auth, { email: email.trim(), password })
    setBusy(false)
    if (err) setError(explain(err))
    else if (mode === 'signup' && !data.session) setError('가입 확인 메일을 보냈습니다. 메일의 링크를 눌러 주세요.')
  }

  return (
    <main className="felt-bg felt-bg--green home">
      <form className="felt-card stitched home__card auth" onSubmit={submit}>
        <h1 className="home__title"><FeltLogo /></h1>
        <p className="home__lead">
          {startNew
            ? mode === 'login'
              ? '로그인하고 나만의 펠트북을 만들어 보세요'
              : '가입하고 나만의 펠트북을 만들어 보세요'
            : mode === 'login'
              ? '로그인하고 펠트북을 꾸며 보세요'
              : '이메일로 가입하기'}
        </p>
        {!supabaseReady && <p className="auth__error">서버 설정이 아직 연결되지 않았습니다.</p>}
        <input
          className="auth__input"
          type="email"
          placeholder="이메일"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="auth__input"
          type="password"
          placeholder="비밀번호 (6자 이상)"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="auth__error">{error}</p>}
        <button className="felt-button stitched auth__submit" disabled={busy || !supabaseReady}>
          {busy ? '잠시만요…' : mode === 'login' ? '로그인' : '가입하기'}
        </button>
        <button
          type="button"
          className="auth__switch"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login')
            setError('')
          }}
        >
          {mode === 'login' ? '처음이신가요? 가입하기' : '이미 계정이 있어요. 로그인'}
        </button>
      </form>
    </main>
  )
}
