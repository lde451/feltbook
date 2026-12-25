import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FlipBook from './FlipBook.jsx'
import Page from './Page.jsx'
import { COVER, DECORATED_PAGE, PLAIN_PAGE, SAMPLE_BOOK } from '../lib/sampleBook.js'
import { useAuth } from '../lib/auth.jsx'
import '../styles/intro.css'

const PHONE = '(max-width: 760px)'

function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const onChange = () => setPhone(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return phone
}

// What the service is, below the start card: a book to turn, how one is made, and the way in.
export default function Intro() {
  const { session } = useAuth()
  const phone = usePhone()
  return (
    <div className="intro" id="intro">
      <section className="intro__book">
        <h2>사진을 붙이고 펠트로 꾸미는 포토북이에요</h2>
        <p>혼자 간직하거나, 다른{'\u00a0'}사람들에게 공유해 보세요.</p>
        <FlipBook pages={SAMPLE_BOOK} mode={phone ? 'single' : 'spread'} />
        <p className="intro__hint">책장을 눌러서 넘겨 보세요</p>
      </section>

      <section className="intro__steps">
        <Step title="사진을 고르고" text="폴라로이드, 4컷, 필름 프레임에 사진을 넣어요.">
          <Page page={PLAIN_PAGE} />
        </Step>
        <Step title="펠트로 꾸미고" text="스티커와 단추, 글자를 원하는 자리에 붙여요.">
          <Page page={DECORATED_PAGE} />
        </Step>
        <Step title="링크로 공유해요" text={<>링크를 통해 가입하지 않고도 공유한{'\u00a0'}사람의 펠트북을 볼 수 있어요.<br />마음에 들면 좋아요도 눌러 보세요.</>}>
          <ShareChat />
        </Step>
      </section>

      <section className="intro__end">
        <h2>어떤 추억을 담아 볼까요?</h2>
        <Link className="felt-button stitched" to={session ? '/books' : '/login'}>
          펠트북 만들기
        </Link>
        <p className="intro__hint intro__note">공유 링크는 펠트북을 만든{'\u00a0'}날부터 1년 동안 열려요.<br />펠트북은 지우기 전까지 내 계정에 그대로 남아요.</p>
      </section>
    </div>
  )
}

// The book arriving as a link in a chat.
export function ShareChat() {
  return (
    <div className="intro__chat">
      <p>내가 만든 거야, 열어 봐!</p>
      <div className="intro__card">
        <Page page={COVER} />
        <span>메리 크리스마스</span>
      </div>
    </div>
  )
}

function Step({ title, text, children }) {
  return (
    <article className="intro__step">
      <div className="intro__picture" aria-hidden="true">{children}</div>
      <div className="intro__words">
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </article>
  )
}
