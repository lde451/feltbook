import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase, supabaseReady } from '../lib/supabase.js'
import { LOGGED_OUT_KEY, useAuth } from '../lib/auth.jsx'
import FeltLogo from '../components/FeltLogo.jsx'
import { LegalLinks } from './Legal.jsx'
import googleG from '../assets/google-g.png'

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

// Extra words for the provider's login page.
function askFor(provider) {
  // Google always shows its list of accounts.
  if (provider === 'google') return { prompt: 'select_account' }
  // Supabase asks Kakao for the email address too, which only business apps may ask for:
  // Kakao then refuses the login. This replaces its list.
  const params = { scope: 'profile_nickname' }
  // Kakao has no such list for a browser with one account (select_account logs in by itself), so
  // after a logout ask for its login form. KakaoTalk's own browser does not offer that.
  if (localStorage.getItem(LOGGED_OUT_KEY) && !IN_KAKAOTALK) params.prompt = 'login'
  return params
}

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
      options: {
        redirectTo: `${window.location.origin}/login`,
        queryParams: askFor(provider),
      },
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
          카카오 로그인
        </button>
        <button type="button" className="auth__social auth__social--google" onClick={() => start('google')} disabled={!supabaseReady}>
          <GoogleMark />
          Google로 로그인
        </button>
        {IN_KAKAOTALK && (
          <p className="auth__hint">Google은 카카오톡 안에서 로그인할 수 없어 다른 브라우저로 열립니다.</p>
        )}
        {error && <p className="auth__error">{error}</p>}
        <LegalLinks />
      </div>
    </main>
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

// The G from Google's own button files (signin-assets.zip), which must not be redrawn.
const GoogleMark = () => <img src={googleG} width="20" height="20" alt="" />
