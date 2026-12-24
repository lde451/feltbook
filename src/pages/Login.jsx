import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase, supabaseReady } from '../lib/supabase.js'
import { useAuth } from '../lib/auth.jsx'
import FeltLogo from '../components/FeltLogo.jsx'
import { LegalLinks } from './Legal.jsx'

// Google refuses to log in inside KakaoTalk's own browser, where shared links open.
const IN_KAKAOTALK = /KAKAOTALK/i.test(navigator.userAgent)

// Google and Kakao send the visitor back to /login with a fresh page load. Where they were
// headed is kept in this tab meanwhile, and a refusal comes back in the address.
const RETURN_KEY = 'feltbook-login-return'
const returned = JSON.parse(sessionStorage.getItem(RETURN_KEY))
sessionStorage.removeItem(RETURN_KEY)
const answer = new URLSearchParams(location.hash.slice(1) || location.search)
const refused = !answer.has('error')
  ? ''
  : answer.get('error') === 'access_denied'
    ? '로그인을 취소했습니다.'
    : '로그인하지 못했습니다. 잠시 뒤 다시 눌러 주세요.'

export default function Login() {
  const { session } = useAuth()
  const state = useLocation().state ?? returned
  // Visitors who come from someone's shared book want to start their own.
  const startNew = Boolean(state?.startNew)
  const [error, setError] = useState(refused)

  if (session === undefined) return <div className="editor-loading felt-bg felt-bg--green">불러오는 중…</div>
  if (session) return <Navigate to={state?.from ?? '/books'} replace state={startNew ? { startNew } : undefined} />

  async function start(provider) {
    if (provider === 'google' && IN_KAKAOTALK) {
      window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(`${window.location.origin}/login`)}`
      return
    }
    setError('')
    sessionStorage.setItem(RETURN_KEY, JSON.stringify(state ?? null))
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/login` },
    })
    if (err) setError('로그인 화면을 열지 못했습니다. 잠시 뒤 다시 눌러 주세요.')
  }

  return (
    <main className="felt-bg felt-bg--green home">
      <div className="felt-card stitched home__card auth">
        <h1 className="home__title"><FeltLogo /></h1>
        <p className="home__lead">{startNew ? '나만의 펠트북을 만들어 보세요' : '로그인하고 펠트북을 꾸며 보세요'}</p>
        {!supabaseReady && <p className="auth__error">서버 설정이 아직 연결되지 않았습니다.</p>}
        <button type="button" className="auth__social auth__social--kakao" onClick={() => start('kakao')} disabled={!supabaseReady}>
          <KakaoMark />
          카카오로 시작하기
        </button>
        <button type="button" className="auth__social auth__social--google" onClick={() => start('google')} disabled={!supabaseReady}>
          <GoogleMark />
          Google로 시작하기
        </button>
        <p className="auth__hint">
          {IN_KAKAOTALK
            ? 'Google은 카카오톡 안에서 로그인할 수 없어 다른 브라우저로 열립니다.'
            : 'Google 화면에 supabase.co 주소가 보여도 정상입니다.'}
        </p>
        <p className="auth__hint">다음에도 같은 버튼으로 들어와야 만든 펠트북이 보입니다.</p>
        {error && <p className="auth__error">{error}</p>}
        <EmailLogin />
        <LegalLinks />
      </div>
    </main>
  )
}

// For accounts made with an email and password before Google and Kakao. No new ones.
function EmailLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (!err) return
    setError(
      err.message === 'Invalid login credentials'
        ? '이메일이나 비밀번호가 맞지 않습니다.'
        : `문제가 생겼습니다: ${err.message}`,
    )
  }

  return (
    <details className="auth__email">
      <summary>전에 이메일로 가입하셨나요?</summary>
      <form onSubmit={submit}>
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
          placeholder="비밀번호"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="auth__error">{error}</p>}
        <button className="felt-button stitched auth__submit" disabled={busy || !supabaseReady}>
          {busy ? '잠시만요…' : '이메일로 로그인'}
        </button>
      </form>
    </details>
  )
}

const KakaoMark = () => (
  <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
    <path
      fill="#000"
      d="M9 1C4.6 1 1 3.8 1 7.2c0 2.2 1.5 4.1 3.7 5.2l-.9 3.4c-.1.3.2.5.5.4l4-2.7.7.1c4.4 0 8-2.9 8-6.4S13.4 1 9 1z"
    />
  </svg>
)

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)
