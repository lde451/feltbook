import { useEffect, useState } from 'react'
import { deleteAccount } from '../lib/api.js'
import { PRIVACY_VERSION, TERMS_VERSION } from '../lib/legal.js'
import { supabase } from '../lib/supabase.js'
import { CollectionTable, LegalLinks, PROMISE, REFUSAL } from '../pages/Legal.jsx'
import FeltLogo from './FeltLogo.jsx'

const AGREEMENTS = [
  { key: 'age', label: '만 14세 이상입니다' },
  { key: 'terms', label: '이용약관에 동의합니다', link: '/terms' },
  { key: 'privacy', label: '개인정보 수집·이용에 동의합니다', details: true },
]
const NONE_AGREED = { age: false, terms: false, privacy: false }

// Kept on the account (auth.users.raw_user_meta_data) as the record of consent.
export const hasAgreed = (user) =>
  user.user_metadata.terms_version === TERMS_VERSION && user.user_metadata.privacy_version === PRIVACY_VERSION

// Google and Kakao create the account on the first login, so consent is asked right after it,
// before anything else opens. Also shown when a new version of the texts needs fresh consent.
export default function Consent({ user }) {
  const [checked, setChecked] = useState(false)
  const [agreed, setAgreed] = useState(NONE_AGREED)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const allAgreed = AGREEMENTS.every((a) => agreed[a.key])
  const isNew = !user.user_metadata.terms_version

  // This browser's copy of the account can be older than a consent given on another device.
  // Refreshing brings the current one, and then this page is not shown at all.
  // A login ended from another device is refused here: forget it, so the login page opens.
  useEffect(() => {
    supabase.auth.refreshSession().then(({ error: err }) => {
      if (err?.status >= 400 && err.status < 500 && err.status !== 429) supabase.auth.signOut({ scope: 'local' })
      else setChecked(true)
    })
  }, [])

  if (!checked) return <div className="editor-loading felt-bg felt-bg--green">불러오는 중…</div>

  async function submit(e) {
    e.preventDefault()
    if (!allAgreed) {
      setError('필수 항목에 모두 동의해 주세요.')
      return
    }
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.updateUser({
      data: {
        agreed_at: new Date().toISOString(),
        over_14: true,
        terms_version: TERMS_VERSION,
        privacy_version: PRIVACY_VERSION,
      },
    })
    if (err) {
      setError('동의를 저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.')
      setBusy(false)
    }
  }

  // A first-time visitor who does not agree leaves no account behind. An account that already
  // has books is only logged out, never deleted here.
  async function decline() {
    setBusy(true)
    setError('')
    try {
      if (isNew) {
        const { count, error: err } = await supabase.from('books').select('id', { count: 'exact', head: true })
        if (err) throw err
        if (count === 0) await deleteAccount()
      }
      await supabase.auth.signOut({ scope: 'local' })
    } catch {
      setError('취소하지 못했습니다. 잠시 뒤 다시 눌러 주세요.')
      setBusy(false)
    }
  }

  return (
    <main className="felt-bg felt-bg--green home">
      <form className="felt-card stitched home__card auth" onSubmit={submit}>
        <h1 className="home__title"><FeltLogo /></h1>
        <p className="home__lead">
          {isNew ? '시작하기 전에 확인해 주세요' : '약관과 개인정보 안내가 변경되어 다시 확인해 주세요'}
        </p>
        <fieldset className="agree">
          <label className="agree__row agree__row--all">
            <input
              type="checkbox"
              checked={allAgreed}
              onChange={(e) => setAgreed(Object.fromEntries(AGREEMENTS.map((a) => [a.key, e.target.checked])))}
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
        {error && <p className="auth__error">{error}</p>}
        <button className="felt-button stitched auth__submit" disabled={busy}>
          {busy ? '잠시만요…' : '동의하고 시작하기'}
        </button>
        <button type="button" className="auth__switch" onClick={decline} disabled={busy}>
          동의하지 않고 나가기
        </button>
        <LegalLinks />
      </form>
    </main>
  )
}
