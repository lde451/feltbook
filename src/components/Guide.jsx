import { useEffect, useState } from 'react'
import { DECORATED_PAGE, PLAIN_PAGE } from '../lib/sampleBook.js'
import { Key, MagnetKey, MenuKey, Practice, SizeDot, Still, TurnDot } from '../pages/Help.jsx'
import { ShareChat } from './Intro.jsx'

const STEPS = [
  {
    title: '사진을 넣어요',
    picture: <Still page={PLAIN_PAGE} />,
    text: <><Key>사진</Key> 탭에서 프레임을 고르고, 빈 칸의 <Key>+ 사진</Key>을 눌러 사진을 넣으세요.</>,
  },
  {
    title: '펠트로 꾸며요',
    picture: <Still page={DECORATED_PAGE} />,
    text: <><Key>스티커</Key>와 <Key>글씨</Key>를 붙이고 <Key>배경</Key>에서 펠트 색을 고르세요.</>,
  },
  {
    title: '끌어서 옮겨요',
    picture: <Practice key="move" />,
    text: <>눌러서 고른 다음 끌어 보세요. <SizeDot /> 흰 점은 크기, <TurnDot /> 노란 점은 돌리기예요. 위에서 연습할 수 있어요.</>,
  },
  {
    title: '자석으로 반듯하게 맞춰요',
    picture: <Practice key="magnet" magnetButton />,
    text: <>자석이 켜져 있으면 한가운데와 90도마다 착 붙어요. 자유롭게 놓고 싶으면 페이지 아래 <MagnetKey /> 버튼을 눌러 끄세요.</>,
  },
  {
    title: '링크로 공유해요',
    picture: <ShareChat />,
    text: <>다 꾸몄다면 위쪽 <Key>공유 링크</Key>를 눌러 링크를 복사해 보내세요. 저장은 자동으로 돼요.</>,
    compactText: <>다 꾸몄다면 위쪽 <MenuKey />에서 <Key>공유</Key>를 눌러 링크를 복사해 보내세요. 저장은 자동으로 돼요.</>,
  },
]

// The short guide over the editor: opens by itself with the first book, later from the "?" button (phones: 도움말 in the menu).
export default function Guide({ compact, onClose }) {
  const [step, setStep] = useState(0)
  const { title, picture, text, compactText } = STEPS[step]
  const last = step === STEPS.length - 1

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="chooser" onClick={onClose}>
      <section className="chooser__box guide felt-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="사용법">
        <header className="chooser__head">
          <h2>{title}</h2>
          <button type="button" className="chooser__close" onClick={onClose} aria-label="닫기">✕</button>
        </header>
        <div className="guide__picture">{picture}</div>
        <p className="guide__text" aria-live="polite">{(compact && compactText) || text}</p>
        <div className="guide__nav">
          <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}>이전</button>
          <span>{step + 1} / {STEPS.length}</span>
          <button type="button" className="guide__next" onClick={last ? onClose : () => setStep(step + 1)} autoFocus>
            {last ? '꾸미러 가기' : '다음'}
          </button>
        </div>
        {/* A new tab, so the book being edited stays open. */}
        <a className="guide__more" href="/help" target="_blank" rel="noreferrer">도움말 전체 보기</a>
      </section>
    </div>
  )
}
