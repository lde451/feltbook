import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase, supabaseReady } from '../lib/supabase.js'
import { useAuth } from '../lib/auth.jsx'
import FeltLogo from '../components/FeltLogo.jsx'
import { PRIVACY_VERSION, TERMS_VERSION } from '../lib/legal.js'
import { CollectionTable, LegalLinks, PROMISE, REFUSAL } from './Legal.jsx'

const AGREEMENTS = [
  { key: 'age', label: '만 14세 이상입니다' },
  { key: 'terms', label: '이용약관에 동의합니다', link: '/terms' },
  { key: 'privacy', label: '개인정보 수집·이용에 동의합니다', details: true },
]
const NONE_AGREED = { age: false, terms: false, privacy: false }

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
  const [agreed, setAgreed] = useState(NONE_AGREED)
  const allAgreed = AGREEMENTS.every((a) => agreed[a.key])

  if (session) return <Navigate to={location.state?.from ?? '/books'} replace state={startNew ? { startNew } : undefined} />

  async function submit(e) {
    e.preventDefault()
    if (mode === 'signup' && !allAgreed) {
      setError('필수 항목에 모두 동의해 주세요.')
      return
    }
    setBusy(true)
    setError('')
    const credentials = { email: email.trim(), password }
    const { data, error: err } =
      mode === 'login'
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp({
            ...credentials,
            // Kept on the account (auth.users.raw_user_meta_data) as the record of consent.
            options: {
              data: {
                agreed_at: new Date().toISOString(),
                over_14: true,
                terms_version: TERMS_VERSION,
                privacy_version: PRIVACY_VERSION,
              },
            },
          })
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
        {mode === 'signup' && (
          <fieldset className="agree">
            <label className="agree__row agree__row--all">
              <input
                type="checkbox"
                checked={allAgreed}
                onChange={(e) =>
                  setAgreed(Object.fromEntries(AGREEMENTS.map((a) => [a.key, e.target.checked])))
                }
              />
              <span>모두 동의합니다</span>
            </label>
            {AGREEMENTS.map((a) => (
              <div key={a.key} className="agree__item">
                <label className="agree__row">
                  <input
                    type="checkbox"
                    checked={agreed[a.key]}
                    onChange={(e) => setAgreed({ ...agreed, [a.key]: e.target.checked })}
                  />
                  <span>
                    <em className="agree__req">(필수)</em> {a.label}
                  </span>
                  {a.link && (
                    <a className="agree__more" href={a.link} target="_blank" rel="noreferrer">
                      보기
                    </a>
                  )}
                </label>
                {a.details && (
                  <details className="agree__details">
                    <summary>수집 내용 보기</summary>
                    <p className="legal__promise">{PROMISE}</p>
                    <CollectionTable />
                    <p>{REFUSAL}</p>
                    <a href="/privacy" target="_blank" rel="noreferrer">
                      개인정보 처리방침 전체 보기
                    </a>
                  </details>
                )}
              </div>
            ))}
          </fieldset>
        )}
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
        <LegalLinks />
      </form>
    </main>
  )
}
