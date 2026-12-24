import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShareChat } from '../components/Intro.jsx'
import LayerList from '../components/LayerList.jsx'
import LockIcon from '../components/LockIcon.jsx'
import MagnetButton from '../components/MagnetButton.jsx'
import MagnetIcon from '../components/MagnetIcon.jsx'
import Page from '../components/Page.jsx'
import StoryFrame from '../components/StoryFrame.jsx'
import MenuIcon from '../components/MenuIcon.jsx'
import { useAuth } from '../lib/auth.jsx'
import { bgTexture } from '../lib/backgrounds.js'
import { LEGAL } from '../lib/legal.js'
import { COVER, DECORATED_PAGE, LAYERS_PAGE, PLAIN_PAGE, PRACTICE_PAGE, SAMPLE_BOOK } from '../lib/sampleBook.js'
import { LegalLinks } from './Legal.jsx'
import '../styles/help.css'
import '../styles/story.css'

// Name of a button on the screen, drawn like one so it is easy to spot there.
export const Key = ({ children }) => <span className="help-key">{children}</span>
export const MenuKey = () => <span className="help-key help-key--menu" role="img" aria-label="메뉴 버튼"><MenuIcon /></span>
// The handles around a picked item, as they look in the editor.
export const TurnDot = () => <span className="help-dot help-dot--turn" aria-hidden="true" />
export const MagnetKey = ({ off }) => <span className={`help-key help-key--magnet${off ? ' is-off' : ''}`} role="img" aria-label={off ? '꺼진 자석 버튼' : '자석 버튼'}><MagnetIcon off={off} /></span>
export const SizeDot = () => <span className="help-dot" aria-hidden="true" />

export const Still = ({ page }) => <div className="help-still" aria-hidden="true"><Page page={page} /></div>

// A real page to try moving, sizing and turning on. Nothing is saved.
// magnetButton: with the button that turns the magnet off and on under it.
export function Practice({ magnetButton = false }) {
  const [magnet, setMagnet] = useState(true)
  const [page, setPage] = useState(PRACTICE_PAGE)
  const [sel, setSel] = useState({ kind: 'item', id: PRACTICE_PAGE.items[0].id })
  const change = (id, patch) => setPage((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }))
  return (
    <>
      <Page page={page} editable magnet={magnet} selection={sel} onSelect={setSel} onItemChange={change} />
      {magnetButton && <div className="editor help-magnet"><MagnetButton on={magnet} onChange={setMagnet} /></div>}
    </>
  )
}

// A page with its layer list, working as in the editor.
function LayersPractice() {
  const [page, setPage] = useState(LAYERS_PAGE)
  const [sel, setSel] = useState(null)
  const setItems = (fn) => setPage((p) => ({ ...p, items: fn(p.items) }))
  const change = (id, patch) => setItems((items) => items.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  const move = (id, dir) =>
    setItems((items) => {
      const i = items.findIndex((it) => it.id === id)
      const next = [...items]
      ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
      return next
    })
  return (
    <>
      <Page page={page} editable magnet selection={sel} onSelect={setSel} onItemChange={change} />
      <div className="editor help-layers">
        <LayerList
          items={page.items}
          selectedId={sel?.id}
          onSelect={(id) => setSel({ kind: 'item', id })}
          onMove={move}
          onToggleLock={(it) => change(it.id, { locked: !it.locked })}
        />
      </div>
    </>
  )
}

const Pages = () => (
  <div className="help-pages" aria-hidden="true">
    {SAMPLE_BOOK.map((p, i) => (
      <div key={p.id}>
        <Page page={p} />
        <span>{i === 0 ? '표지' : i}</span>
      </div>
    ))}
  </div>
)

// The help page (/help), one felt sheet per topic. felt = a key colour of lib/backgrounds.js.
// Keep the button names the same as on the screens; /help#<id> links straight to a topic.
const HELP = [
  {
    id: 'start',
    title: '펠트북 시작하기',
    felt: '#fbf8f2',
    picture: <Still page={COVER} />,
    body: (
      <>
        <ol>
          <li>첫 화면에서 <Key>펠트북 만들기</Key>를 누르고 카카오나 Google로 로그인하세요. 따로 가입할 필요가 없어요.</li>
          <li><Key>+ 새 펠트북 만들기</Key>를 누르세요.</li>
          <li>새 펠트북이 열리면 사진을 넣고 직접 꾸며 보세요. 골라서 사진만 넣으면 되는 템플릿은 아직 준비 중이에요.</li>
        </ol>
        <p>저장 버튼은 따로 없어요. 꾸미는 대로 자동으로 저장되고, 저장이 끝나면 화면 위에 <b>저장됨</b>이 떠요. 다른 기기에서도 같은 카카오나 Google 계정으로 로그인하면 이어서 꾸밀 수 있어요.</p>
      </>
    ),
  },
  {
    id: 'photo',
    title: '사진 넣기',
    felt: '#f9e8a6',
    picture: <Still page={PLAIN_PAGE} />,
    body: (
      <>
        <ol>
          <li><Key>사진</Key> 탭에서 마음에 드는 프레임을 누르세요. 폴라로이드, 4컷, 필름 같은 프레임이 있어요.</li>
          <li>페이지에 붙은 프레임에서 <Key>+ 사진</Key>을 누르고 넣을 사진을 고르세요.</li>
          <li>4컷처럼 칸이 여러 개면, 칸마다 <Key>+ 사진</Key>을 눌러 하나씩 채우세요.</li>
        </ol>
        <h3>사진이 잘려 보일 때</h3>
        <p>프레임을 누르고 <Key>사진 위치 맞추기</Key>를 누르세요. 사진을 끌어서 옮기고, 막대로 크기를 맞춘 뒤 <Key>위치 맞추기 끝</Key>을 누르면 돼요. 모바일에서는 프레임을 누르고 아래쪽 <Key>사진</Key> 버튼을 누르면 이 메뉴가 나와요.</p>
        <p>다른 사진으로 바꾸거나 뺄 때도 같은 자리의 <Key>사진 바꾸기</Key>, <Key>사진 빼기</Key>를 누르세요.</p>
      </>
    ),
  },
  {
    id: 'decorate',
    title: '펠트로 꾸미기',
    felt: '#f6c8d0',
    picture: <Still page={DECORATED_PAGE} />,
    body: (
      <dl>
        <dt><Key>템플릿</Key></dt>
        <dd><b>아직 준비 중이에요.</b> 준비되면 다 꾸며진 페이지를 골라 지금 페이지에 적용하거나 새 페이지로 추가할 수 있어요. 지금 페이지에 적용하면 스티커와 글씨는 템플릿으로 바뀌지만, 넣어 둔 사진은 그대로 남아요.</dd>
        <dt><Key>배경</Key></dt>
        <dd>펠트 색을 고르세요. 눈송이 무늬도 넣을 수 있어요.</dd>
        <dt><Key>스티커</Key></dt>
        <dd>누르면 페이지에 붙어요. 단추는 붙인 뒤에 색과 무늬를 바꿀 수 있어요.</dd>
        <dt><Key>글씨</Key></dt>
        <dd>글을 쓰고 색을 고른 다음 <Key>라벨 붙이기</Key>를 누르세요. 붙인 뒤에는 색만 바꿀 수 있어서, 글을 고치려면 지우고 새로 붙여야 해요.</dd>
      </dl>
    ),
  },
  {
    id: 'move',
    title: '옮기고, 키우고, 돌리기',
    felt: '#bcdcf0',
    picture: (
      <>
        <Practice magnetButton />
        <p className="help__try">자석을 켜고 끄며 직접 움직여 보세요.</p>
      </>
    ),
    body: (
      <>
        <p>스티커, 글씨, 사진 프레임은 모두 같은 방법으로 움직여요. 먼저 한 번 눌러서 고르세요.</p>
        <ul>
          <li><b>옮기기</b> 고른 것을 끌어 보세요.</li>
          <li><b>크기</b> 모서리의 <SizeDot /> 흰 점을 끌어 보세요.</li>
          <li><b>돌리기</b> <TurnDot /> 노란 점을 끌어 보세요. <Key>똑바로</Key>를 누르면 반듯해져요.</li>
          <li><b>지우기</b> <Key>지우기</Key>를 누르세요. 지운 것은 되돌릴 수 없으니 주의하세요.</li>
        </ul>
        <h3>자석 켜고 끄기</h3>
        <p>페이지 바로 아래에 있는 <MagnetKey /> 버튼을 누를 때마다 자석이 켜지고 꺼져요. 꺼지면 회색으로 바뀌고 줄이 그어져요.</p>
        <ul>
          <li><b>켜졌을 때</b> <MagnetKey /> 옮기면 페이지의 가로·세로 한가운데에, 돌리면 90도마다 착 붙어요. 한가운데에 붙으면 분홍색 선이 보여요.</li>
          <li><b>꺼졌을 때</b> <MagnetKey off /> 아무 데도 붙지 않아요. 가운데에서 조금만 비켜 놓거나 살짝 기울일 때 끄세요.</li>
        </ul>
        <p>꾸미기 화면을 새로 열면 자석은 다시 켜져 있어요.</p>
        <h3>모바일에서</h3>
        <p>고른 스티커에 두 손가락을 대고 벌리거나 돌려도 돼요. 빈 곳에 두 손가락을 대고 벌리면 페이지가 커지고, 빈 곳을 빠르게 두 번 누르면 원래 크기로 돌아와요.</p>
      </>
    ),
  },
  {
    id: 'layers',
    title: '레이어로 앞뒤 정리하기',
    felt: '#fbf8f2',
    picture: (
      <>
        <LayersPractice />
        <p className="help__try">화살표와 자물쇠를 눌러 보세요.</p>
      </>
    ),
    body: (
      <>
        <p>스티커, 글씨, 사진 프레임은 종이를 겹쳐 놓듯 한 겹씩 쌓여요. 이 한 겹을 레이어라고 해요. <Key>레이어</Key> 탭에는 지금 페이지에 붙인 것이 모두 나오고, 목록에서 위에 있을수록 앞에 보여요.</p>
        <ul>
          <li><b>순서 바꾸기</b> <Key>▲</Key>를 누르면 한 칸 앞으로, <Key>▼</Key>를 누르면 한 칸 뒤로 가요.</li>
          <li><b>가려진 것 고르기</b> 다른 것에 가려 눌리지 않으면 목록에서 이름을 누르세요.</li>
          <li><b>움직이지 않게 하기</b> 자리를 다 잡은 것은 열린 자물쇠 <Key><LockIcon /></Key>를 눌러 잠그세요. 실수로 건드려도 움직이지 않아요. 닫힌 자물쇠 <Key><LockIcon locked /></Key>를 다시 누르면 풀려요.</li>
        </ul>
        <p>한 번에 맨 앞이나 맨 뒤로 보내려면, 페이지에서 고른 다음 <Key>맨 앞으로</Key>나 <Key>맨 뒤로</Key>를 누르세요. 모바일에서는 <Key>맨 앞</Key>, <Key>맨 뒤</Key>라고 적혀 있어요.</p>
      </>
    ),
  },
  {
    id: 'pages',
    title: '페이지 늘리고 옮기기',
    felt: '#f9e8a6',
    picture: <Pages />,
    body: (
      <>
        <p><Key>페이지</Key> 탭에 모든 페이지가 있어요. 누르면 그 페이지가 열려요.</p>
        <ul>
          <li><Key>+ 페이지</Key>를 누르면 지금 페이지 바로 뒤에 새 페이지가 생겨요.</li>
          <li><Key>◀ 이전</Key>, <Key>다음 ▶</Key>으로 페이지를 넘기세요. 모바일에서는 <Key>◀</Key>, <Key>▶</Key>예요.</li>
          <li>순서를 바꾸려면 <Key>페이지</Key> 탭에서 옮길 페이지를 끌어 놓으세요. 모바일에서는 꾹 누른 다음 끌면 돼요. 맨 앞에 있는 페이지가 표지가 돼요.</li>
          <li><Key>페이지 지우기</Key>를 누르면 보고 있는 페이지가 지워져요.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'share',
    title: '링크로 공유하기',
    felt: '#f6c8d0',
    picture: <div aria-hidden="true"><ShareChat /></div>,
    body: (
      <>
        <ol>
          <li>보내기 전에 <Key>미리보기</Key>에서 한 장씩 넘겨 보세요.</li>
          <li><Key>공유 링크</Key>를 누르면 링크가 복사돼요. 모바일에서는 위쪽 <MenuKey />를 누르면 <Key>공유</Key>와 <Key>미리보기</Key>가 나와요.</li>
          <li>카카오톡이나 문자에 붙여 넣어 보내세요.</li>
        </ol>
        <p>링크를 받은 사람은 가입하지 않아도 펠트북을 보고 좋아요를 누를 수 있어요. 보낸 뒤에 내용을 고치면 같은 링크에 그대로 반영되니 다시 보내지 않아도 돼요.</p>
        <p>링크를 가진 사람은 누구나 펠트북을 볼 수 있어요. 링크는 펠트북을 만든 날부터 1년 동안 열려요.</p>
      </>
    ),
  },
  {
    id: 'story',
    title: '인스타 스토리로 저장하기',
    felt: '#bcdcf0',
    picture: (
      <div className="help-story" aria-hidden="true">
        <StoryFrame page={DECORATED_PAGE} />
      </div>
    ),
    body: (
      <>
        <ol>
          <li><Key>미리보기</Key>나 받은 링크에서 <Key>스토리 저장</Key>을 누르세요.</li>
          <li>저장할 페이지와 배경을 고르세요. <Key>펠트 배경</Key>은 스토리 크기에 꼭 맞고, <Key>투명 배경</Key>은 페이지만 저장돼요.</li>
          <li><Key>이미지 저장</Key>을 누르세요. 모바일에서 <Key>공유하기</Key>가 보이면 인스타그램으로 바로 보낼 수도 있어요.</li>
        </ol>
      </>
    ),
  },
  {
    id: 'faq',
    title: '자주 묻는 질문',
    felt: '#fbf8f2',
    body: (
      <dl>
        <dt>저장 실패라고 나와요</dt>
        <dd>인터넷 연결을 확인하고 스티커를 움직여 보세요. 그러면 다시 저장돼요. <b>저장됨</b>이 보일 때까지 창을 닫지 마세요.</dd>
        <dt>공유 기간이 끝나면 펠트북이 사라지나요?</dt>
        <dd>아니요. 링크만 닫히고, 펠트북은 내 계정에 그대로 있어요.</dd>
        <dt>좋아요 수는 어디서 봐요?</dt>
        <dd><b>내 펠트북</b> 목록과 미리보기 아래쪽에 나와요.</dd>
        <dt>좋아요 수를 나만 볼 수 있나요?</dt>
        <dd>네. <b>내 펠트북</b> 목록에서 <Key>좋아요 공개</Key>를 눌러 <Key>좋아요 비공개</Key>로 바꾸세요. 링크를 받은 사람은 좋아요를 누를 수 있지만, 몇 개인지는 나에게만 보여요. 펠트북마다 따로 정할 수 있어요.</dd>
        <dt>펠트북을 지우면 되살릴 수 있나요?</dt>
        <dd>아니요. 사진도 함께 지워지고, 보낸 링크도 열리지 않아요.</dd>
        <dt>로그인했는데 펠트북이 안 보여요</dt>
        <dd>카카오와 Google은 서로 다른 계정이에요. 처음 가입했던 계정이 맞는지 확인해 보세요. 그래도 안 보이면 <a href="#contact">메일</a>로 알려 주세요.</dd>
      </dl>
    ),
  },
  {
    id: 'contact',
    title: '문의·버그 신고·피드백',
    felt: '#f6c8d0',
    body: (
      <>
        <p>궁금한 점, 잘 안 되는 것, 있으면 좋겠는 기능까지 무엇이든 메일로 보내 주세요.</p>
        <p className="help__mail"><a href={`mailto:${LEGAL.contactEmail}?subject=${encodeURIComponent('[펠트북] 문의')}`}>{LEGAL.contactEmail}</a></p>
        <p>버그를 알려 주실 때는 쓰시는 기기(예: 아이폰, 윈도우 PC)와 무엇을 하다가 생겼는지 적고, 화면을 찍은 사진도 함께 보내 주시면 더 빨리 고칠 수 있어요.</p>
      </>
    ),
  },
]

export default function Help() {
  const { session } = useAuth()

  // The browser looks for the #topic before the page is drawn, so go there afterwards.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <main className="help felt-bg felt-bg--green">
      <header className="help__head">
        <Link className="help__back" to={session ? '/books' : '/'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7" /></svg>
          {session ? '내 펠트북으로' : '펠트북 처음으로'}
        </Link>
        <h1>펠트북 사용법</h1>
      </header>
      <div className="help__body">
        <nav className="help__toc" aria-label="목차">
          {HELP.map((t) => (
            <a key={t.id} href={`#${t.id}`}>{t.title}</a>
          ))}
        </nav>
        <div className="help__topics">
          {HELP.map((t) => (
            <section
              key={t.id}
              id={t.id}
              className={`help__topic${t.picture ? '' : ' help__topic--text'}`}
              style={{ backgroundColor: t.felt, backgroundImage: `url("${bgTexture(t.felt)}")` }}
            >
              <h2>{t.title}</h2>
              {t.picture && <div className="help__picture">{t.picture}</div>}
              <div className="help__words">{t.body}</div>
            </section>
          ))}
        </div>
      </div>
      <LegalLinks className="legal__links help__legal" notice={false} />
    </main>
  )
}
