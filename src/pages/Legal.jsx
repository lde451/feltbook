import { Link } from 'react-router-dom'
import { CHANGE_STARTS, LEGAL } from '../lib/legal.js'

// What sign up asks consent for (개인정보 보호법 제15조 제2항: 목적, 항목, 기간, 거부 권리와 불이익).
const CONSENTED = [
  {
    purpose: '회원 가입, 본인 확인과 로그인',
    items:
      'Google로 로그인: 이메일 주소, 이름, 프로필 사진 주소, Google 회원 번호. 카카오로 로그인: 닉네임, 카카오 회원 번호',
    period: '탈퇴할 때까지',
  },
  {
    purpose: '펠트북 만들기, 저장, 공유 링크 제공',
    items: '올린 사진, 펠트북 제목과 꾸민 내용',
    period: '이용자가 지울 때 또는 탈퇴할 때까지(공유 링크는 펠트북을 만든 날부터 1년 뒤 자동으로 닫힘)',
  },
]

// What the service needs and handles without consent (제15조 제1항 제4호, 제6호).
// Supabase keeps API logs 1 day (Free) to 7 days (Pro), Vercel 1 hour to 1 day.
const WITHOUT_CONSENT = [
  {
    purpose: '약관과 개인정보 동의를 받은 사실 확인',
    items: '동의한 시각, 만 14세 이상 확인 여부, 동의한 약관과 처리방침의 판',
    period: '탈퇴할 때까지',
  },
  {
    purpose: '로그인 유지와 계정 보안',
    items: '로그인한 시각, IP 주소, 브라우저 정보',
    period: '로그아웃하거나 탈퇴할 때까지',
  },
  {
    purpose: '웹사이트 전송, 보안, 부정 이용 방지(공유 링크만 여는 비회원 포함)',
    items: '접속 기록(IP 주소, 접속 시각, 접속한 주소, 브라우저 정보)',
    period: '최대 7일(이후 자동 삭제)',
  },
]

// The site's promise on use, shown at sign up, on top of the privacy policy and in the terms.
export const PROMISE =
  '펠트북은 이용자의 정보와 사진을 펠트북을 만들고, 저장하고, 공유하는 일과 이를 안전하게 지키는 일에만 씁니다. 법령에 따라야 하는 경우를 빼고는 광고, 마케팅, 판매, AI 학습 등 그 밖의 목적으로 절대 이용하지 않습니다.'

export const REFUSAL =
  '동의를 거부하실 수 있습니다. 다만 위 정보는 펠트북을 만들고 저장하는 데 꼭 필요하므로, 동의하지 않으시면 가입하실 수 없습니다.'

function PurposeTable({ rows }) {
  return (
    <table className="legal__table">
      <thead>
        <tr>
          <th>목적</th>
          <th>항목</th>
          <th>보유 기간</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.purpose}>
            <td>{row.purpose}</td>
            <td>{row.items}</td>
            <td>{row.period}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export const CollectionTable = () => <PurposeTable rows={CONSENTED} />

const TRANSFERS = [
  {
    to: 'Supabase Pte. Ltd. (privacy@supabase.com)',
    country:
      '계정, 사진, 펠트북 보관은 대한민국 서울(AWS). 운영과 기술 지원을 위한 접근은 싱가포르와 미국, 접속 기록 보관은 유럽연합, 사진 전송은 이용자와 가까운 전송망 지역',
    job: '회원 계정, 사진, 펠트북 데이터 저장과 로그인 처리',
    items: 'Google이나 카카오에서 받은 정보(1번 표), 동의 기록, 로그인 기록, 사진과 펠트북 내용, 접속 기록',
  },
  {
    to: 'Vercel Inc. (privacy@vercel.com)',
    country: '미국 등 Vercel 전송망 지역',
    job: '웹사이트 호스팅과 전송',
    items: '접속 기록(IP 주소, 접속 시각, 접속한 주소, 브라우저 정보)',
  },
]

// changes: what is different from the previous version. previous: address of its text.
function LegalPage({ title, changes, previous, children }) {
  return (
    <main className="felt-bg felt-bg--green legal">
      <article className="felt-card stitched legal__card">
        <Link className="legal__back" to="/">
          ← 펠트북 처음으로
        </Link>
        <h1 className="legal__title">{title}</h1>
        <p className="legal__date">시행일: {LEGAL.effectiveDate}</p>
        <details className="legal__changes" open={new Date() < CHANGE_STARTS}>
          <summary>{LEGAL.previousDate} 판에서 바뀐 내용</summary>
          <ul>
            {changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p>
            <a href={previous}>이전 판</a>은 {LEGAL.effectiveDate} 전까지 적용됩니다.
          </p>
        </details>
        {children}
        <LegalLinks notice={false} />
      </article>
    </main>
  )
}

// Announces a coming change of the terms and the privacy policy, until the day it starts.
export function LegalNotice({ className = 'legal__notice' }) {
  if (new Date() >= CHANGE_STARTS) return null
  return (
    <p className={className}>
      {LEGAL.effectiveDate}부터 <Link to="/terms">이용약관</Link>과 <Link to="/privacy">개인정보 처리방침</Link>이 바뀝니다.
    </p>
  )
}

// notice: also say when these texts are about to change (home and login).
export function LegalLinks({ className = 'legal__links', notice = true }) {
  return (
    <>
      <nav className={className}>
        <Link to="/terms">이용약관</Link>
        <span aria-hidden="true">·</span>
        <Link to="/privacy">
          <strong>개인정보 처리방침</strong>
        </Link>
        <span aria-hidden="true">·</span>
        <Link to="/help">도움말</Link>
      </nav>
      {notice && <LegalNotice />}
    </>
  )
}

const TERMS_CHANGES = [
  '이메일과 비밀번호 대신 Google이나 카카오 계정으로 가입하고 로그인합니다(제4조).',
  '사이트 안에서 바로 탈퇴할 수 있습니다(제8조).',
  '권리를 침해받은 사람이 삭제를 요청하는 방법과 처리 절차를 정했습니다(제6조).',
  '사진 파일이 비공개로 저장되고 잠깐만 쓸 수 있는 주소로 열린다는 점을 적었습니다(제5조).',
  '운영자가 서비스를 제공하려고 콘텐츠를 저장하고 보여 줄 수 있는 범위를 분명히 했습니다(제5조).',
  '이용자에게 불리하게 약관을 바꿀 때는 이메일 주소가 있는 계정에는 이메일로도 알립니다(제3조).',
  '서비스를 끝낼 때 이용자가 저장할 수 있는 것을 실제 기능에 맞춰 적고, 어색한 표현을 고쳤습니다.',
]

export function Terms() {
  return (
    <LegalPage title="이용약관" changes={TERMS_CHANGES} previous="/legal/terms-2026-12-18.html">
      <h2>제1조 (목적)</h2>
      <p>
        이 약관은 {LEGAL.operator}(이하 "운영자")이 제공하는 {LEGAL.service}({LEGAL.site}, 이하 "서비스")을 이용하는 데
        필요한 운영자와 이용자의 권리, 의무와 책임을 정합니다.
      </p>

      <h2>제2조 (서비스 내용)</h2>
      <p>
        서비스는 이용자가 사진과 펠트 꾸미기 재료로 펠트북을 만들고 저장하며, 공유 링크로 다른 사람에게 보여 줄 수
        있게 하는 무료 웹 서비스입니다.
      </p>

      <h2>제3조 (약관의 효력과 변경)</h2>
      <p>
        이용자는 회원 가입 때 이 약관에 동의함으로써 약관의 적용을 받습니다. 운영자는 관련 법령을 어기지 않는 범위에서
        약관을 바꿀 수 있으며, 바꾸는 경우 적용일과 바뀌는 내용을 적용일 7일 전부터(이용자에게 불리한 변경은 30일
        전부터) 서비스 화면에 알립니다. 이용자에게 불리한 변경은 이메일 주소가 있는 계정에는 이메일로도 알립니다.
      </p>
      <p>
        바뀐 약관에 동의하지 않는 이용자는 탈퇴할 수 있습니다.
      </p>

      <h2>제4조 (회원 가입과 계정)</h2>
      <ol>
        <li>만 14세 이상인 사람은 Google이나 카카오 계정으로 로그인하고 이 약관과 개인정보 수집·이용에 동의하여 가입할 수 있습니다.</li>
        <li>이용자는 자신의 계정을 스스로 관리해야 하며, 다른 사람에게 빌려주거나 넘길 수 없습니다.</li>
        <li>다른 사람의 Google이나 카카오 계정을 무단으로 쓰거나 사실과 다른 정보로 가입한 경우 운영자는 계정을 정지하거나 지울 수 있습니다.</li>
      </ol>

      <h2>제5조 (이용자의 콘텐츠)</h2>
      <ol>
        <li>이용자가 올린 사진, 글과 펠트북(이하 "콘텐츠")의 권리는 이용자에게 있습니다.</li>
        <li>
          이용자는 운영자가 서비스를 제공하는 데 필요한 범위에서 콘텐츠를 저장하고, 크기를 줄이고, 이용자 본인과 공유
          링크를 연 사람에게 보여 주는 것을 허락합니다. 이 허락은 이용자가 콘텐츠를 지우거나 탈퇴하면 끝납니다.
        </li>
        <li>
          운영자는 콘텐츠와 개인정보를 이용자가 펠트북을 만들고, 저장하고, 공유하는 일과 이를 안전하게 지키는 일에만 씁니다.
          법령에 따라야 하는 경우를 빼고는 광고, 마케팅, 판매, AI 학습 등 그 밖의 목적으로 절대 이용하지 않습니다.
        </li>
        <li>
          공유 링크를 아는 사람은 누구나 로그인 없이 그 펠트북을 볼 수 있습니다. 링크를 누구에게 보낼지는 이용자가
          정하며, 링크를 받은 사람이 다시 퍼뜨리는 일은 운영자가 막을 수 없습니다. 공유 링크는 펠트북을 만든 날부터
          1년이 지나면 자동으로 닫히며, 펠트북은 지우기 전까지 이용자의 계정에 그대로 남습니다.
        </li>
        <li>
          사진 파일은 비공개로 저장되며, 펠트북을 열 때마다 만들어지는 임시 주소로만 볼 수 있습니다. 임시 주소는 24시간이
          지나면 열리지 않습니다. 다만 펠트북을 본 사람이 이미 저장한 사진은 운영자가 지울 수 없습니다.
        </li>
        <li>이용자는 자신이 권리를 가졌거나 사용 허락을 받은 사진만 올려야 하고, 사진 속 다른 사람의 초상권과 사생활을 존중해야 합니다.</li>
      </ol>

      <h2>제6조 (금지 행위)</h2>
      <p>이용자는 다음 행위를 해서는 안 됩니다.</p>
      <ol>
        <li>다른 사람의 저작권, 초상권, 명예, 사생활을 침해하는 콘텐츠를 올리거나 공유하는 행위</li>
        <li>음란물, 불법 촬영물, 폭력적이거나 혐오를 부추기는 콘텐츠 등 법령에 어긋나는 콘텐츠를 올리는 행위</li>
        <li>다른 사람의 계정을 쓰거나 서비스를 해킹, 과도한 요청 등으로 방해하는 행위</li>
        <li>서비스를 스팸, 광고, 불법 정보 유포에 이용하는 행위</li>
      </ol>
      <p>
        운영자는 이런 콘텐츠를 발견하거나 신고받으면 공개를 막거나 지울 수 있고, 위반 정도가 무겁거나 위반이 되풀이되면 계정
        이용을 제한할 수 있습니다. 이 경우 이유를 이용자에게 이메일이나 서비스 화면으로 알립니다. 급한 경우에는 먼저 조치하고 나중에 알릴 수
        있습니다.
      </p>
      <p>
        펠트북 때문에 사생활, 명예, 저작권 등 권리를 침해받은 사람은 {LEGAL.contactEmail}으로 펠트북 주소와 침해받은 내용을
        보내 삭제를 요청할 수 있습니다. 운영자는 지체 없이 확인해 콘텐츠를 지우거나, 침해인지 판단하기 어려우면 30일 이내로
        공개를 막고, 그 결과를 요청한 사람과 펠트북을 만든 이용자에게 알립니다. 조치에 이의가 있는 이용자는 같은 메일로
        이의를 제기할 수 있습니다.
      </p>

      <h2>제7조 (서비스의 변경과 중단)</h2>
      <p>
        서비스는 무료로 제공되며, 운영자는 점검, 외부 서비스(서버, 저장소) 장애, 운영상 사정으로 서비스의 전부나 일부를
        바꾸거나 멈출 수 있습니다. 서비스를 완전히 끝내는 경우에는 30일 전부터 서비스 화면(이메일 주소가 있는 계정에는 이메일로도)으로 알려, 이용자가
        펠트북의 페이지를 이미지로 저장할 시간을 드립니다.
      </p>

      <h2>제8조 (탈퇴와 데이터 삭제)</h2>
      <p>
        이용자는 언제든 "내 펠트북" 화면 아래의 "탈퇴하기"를 눌러 탈퇴할 수 있습니다. 탈퇴하면 계정과 펠트북, 사진이 바로
        지워지며 되살릴 수 없습니다. 로그인할 수 없는 경우에는 {LEGAL.contactEmail}으로 탈퇴를 요청할 수 있으며, 운영자는 계정의
        주인인지 확인한 뒤 지웁니다.
      </p>

      <h2>제9조 (책임의 제한)</h2>
      <ol>
        <li>운영자는 천재지변, 외부 서비스 업체의 장애처럼 운영자가 어쩔 수 없는 사유로 생긴 손해에는 책임을 지지 않습니다.</li>
        <li>운영자는 이용자가 올린 콘텐츠나 이용자가 공유 링크를 퍼뜨린 일로 생긴 손해에는 책임을 지지 않습니다.</li>
        <li>다만 운영자의 고의나 중대한 과실로 생긴 손해는 관련 법령에 따라 책임을 집니다.</li>
      </ol>

      <h2>제10조 (분쟁 해결)</h2>
      <p>
        이 약관은 대한민국 법에 따릅니다. 서비스 이용과 관련한 분쟁은 먼저 {LEGAL.contactEmail}으로 문의해 주시면 성실히
        협의하겠으며, 소송이 필요한 경우 민사소송법에 따른 관할 법원에서 다룹니다.
      </p>
    </LegalPage>
  )
}

const PRIVACY_CHANGES = [
  'Google이나 카카오 계정으로 로그인하면서 받는 정보가 바뀌었습니다(1, 3, 4번). 비밀번호는 받지 않습니다.',
  '사진 저장소를 비공개로 바꾸고, 사진을 빼거나 바꾸면 파일도 함께 지웁니다(2, 8번).',
  '사이트 안에서 바로 탈퇴할 수 있습니다(2, 5번).',
  '웹 글꼴을 사이트에서 직접 제공하여 Google로 보내던 정보가 없어졌습니다(4번).',
  '동의 없이 처리하는 정보를 따로 나누어 적고, 접속 기록의 보유 기간을 숫자로 밝혔습니다(1번).',
  'Supabase가 정보를 다루는 나라와 브라우저 저장소를 빠짐없이 적었습니다(4, 7번).',
  '공유 링크만 여는 비회원의 정보를 어떻게 다루는지 적었습니다(1번).',
]

export function Privacy() {
  return (
    <LegalPage title="개인정보 처리방침" changes={PRIVACY_CHANGES} previous="/legal/privacy-2026-12-18.html">
      <p>
        {LEGAL.operator}(이하 "운영자")은 {LEGAL.service} 이용자의 개인정보를 개인정보 보호법에 따라 보호하며, 어떤 정보를 왜
        모으고 어떻게 다루는지 다음과 같이 알려 드립니다.
      </p>
      <p className="legal__promise">{PROMISE}</p>

      <h2>1. 수집하는 개인정보와 목적, 보유 기간</h2>
      <p>회원 가입 때 동의를 받아 처리하는 정보입니다.</p>
      <CollectionTable />
      <p>{REFUSAL}</p>
      <p>
        다음 정보는 서비스를 제공하고 안전하게 지키는 데 필요하여, 개인정보 보호법 제15조 제1항 제4호(계약의 이행)와
        제6호(정당한 이익)에 따라 동의 없이 처리합니다.
      </p>
      <PurposeTable rows={WITHOUT_CONSENT} />
      <p>
        공유 링크만 여는 비회원에게서는 접속 기록 말고는 아무것도 받지 않습니다. 좋아요와 조회 수는 숫자만 세며, 누가 눌렀는지는
        저장하지 않습니다. 운영자는 전화번호, 주민등록번호 같은 정보를 요구하지 않습니다.
      </p>

      <h2>2. 개인정보의 파기</h2>
      <p>
        "탈퇴하기"를 누르면 계정, 펠트북, 사진을 서버에서 바로 지웁니다. 메일로 탈퇴를 요청하시면 지체 없이(늦어도 5일 안에)
        지웁니다. 펠트북에서 사진을 빼거나 바꾸면 그 사진 파일도 함께 지우며, 연결이 끊기는 등의 이유로 남은 파일은 하루가
        지난 뒤 "내 펠트북" 화면을 열 때 지웁니다. 전자 파일은 되살릴 수 없는 방법으로 지우며, 종이로 남기는 개인정보는
        없습니다.
      </p>

      <h2>3. 제3자 제공</h2>
      <p>
        운영자는 이용자의 개인정보를 다른 곳에 제공하지 않습니다. 다만 법령에 따라 수사기관 등이 정해진 절차로 요구하는 경우는
        예외입니다. 이용자가 공유 링크를 보낸 사람은 그 펠트북을 볼 수 있으며, 이는 이용자가 직접 선택해 보여 주는
        것입니다.
      </p>
      <p>
        로그인할 때 Google LLC나 주식회사 카카오가 이용자가 고른 계정을 확인해 1번 표의 정보를 운영자에게 보내 줍니다. 두 회사는
        이용자가 펠트북에 로그인한 사실과 시각을 알 수 있으며, 이 정보는 각 회사의 개인정보 처리방침에 따라 다뤄집니다. 운영자는
        펠트북의 내용과 사진을 두 회사에 보내지 않습니다.
      </p>

      <h2>4. 처리 위탁과 국외 이전</h2>
      <p>
        운영자는 서비스를 운영하려고 아래 해외 업체의 클라우드를 쓰며, 이 과정에서 개인정보가 국외로 이전됩니다. 이는 이용자와의
        계약(서비스 제공)을 이행하는 데 필요한 것으로, 개인정보 보호법 제28조의8 제1항 제3호에 따라 이 방침에 공개합니다.
      </p>
      <table className="legal__table">
        <thead>
          <tr>
            <th>이전받는 자(연락처)</th>
            <th>이전 국가</th>
            <th>맡기는 일</th>
            <th>이전 항목</th>
          </tr>
        </thead>
        <tbody>
          {TRANSFERS.map((t) => (
            <tr key={t.to}>
              <td>{t.to}</td>
              <td>{t.country}</td>
              <td>{t.job}</td>
              <td>{t.items}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        이전 시기와 방법: 서비스를 이용할 때마다 암호화된 네트워크(HTTPS)로 전송됩니다. 보유 기간: 회원 탈퇴 시 또는 위탁
        계약이 끝날 때까지(접속 기록은 최대 7일). 국외 이전을 원하지 않으시면 탈퇴하실 수 있으며, 이 업체들
        없이는 서비스를 제공할 수 없어 탈퇴 후에는 서비스를 이용하실 수 없습니다.
      </p>

      <h2>5. 이용자의 권리와 행사 방법</h2>
      <p>
        이용자는 언제든 자신의 개인정보를 열람, 정정, 삭제하거나 처리 정지를 요구할 수 있고, 동의를 철회(탈퇴)할 수 있습니다.
        펠트북과 사진은 서비스 화면에서 직접 고치거나 지울 수 있으며, 탈퇴는 "내 펠트북" 화면 아래의 "탈퇴하기"로 할 수 있습니다. 그
        밖의 요청은 {LEGAL.contactEmail}으로 보내 주시면 지체 없이(늦어도 10일 안에) 처리하겠습니다.
      </p>

      <h2>6. 만 14세 미만 아동</h2>
      <p>서비스는 만 14세 이상만 가입할 수 있으며, 만 14세 미만 아동의 개인정보는 받지 않습니다.</p>

      <h2>7. 자동으로 수집하는 장치</h2>
      <p>
        광고나 방문 분석용 쿠키는 쓰지 않으며, 서비스에 필요한 다음 정보만 이용자의 브라우저에 저장합니다. 브라우저 설정에서
        사이트 데이터를 지우거나 저장을 막을 수 있으며, 이 경우 로그인이 유지되지 않습니다.
      </p>
      <ul>
        <li>로그인 유지를 위한 토큰(localStorage): 로그아웃할 때까지</li>
        <li>로그아웃했다는 표시(localStorage, 다음 로그인 때 계정을 고를 수 있게 하는 용도): 다시 로그인할 때까지</li>
        <li>로그인한 뒤 돌아갈 화면(sessionStorage): 로그인이 끝나거나 탭을 닫을 때까지</li>
        <li>공유 펠트북을 보았는지, 좋아요를 눌렀는지 표시(sessionStorage): 탭을 닫을 때까지</li>
        <li>로그인 기능이 생기기 전에 이 기기에서 만든 펠트북(IndexedDB): 사이트 데이터를 지우거나 탈퇴할 때까지</li>
      </ul>

      <h2>8. 개인정보의 안전성 확보 조치</h2>
      <p>
        모든 통신은 HTTPS로 암호화하며, 비밀번호는 받지 않습니다. 펠트북은 본인 계정과
        공유 링크로만 볼 수 있고 본인만 고칠 수 있게 접근 권한을 나눠 두었습니다. 사진 파일은 비공개로 저장하며, 24시간이
        지나면 열리지 않는 임시 주소로만 보여 줍니다. 관리자 계정은 운영자만 씁니다.
      </p>

      <h2>9. 개인정보 보호책임자</h2>
      <p>
        개인정보 보호책임자: {LEGAL.operator} · 연락처: {LEGAL.contactEmail}
        <br />
        개인정보 침해에 대한 상담이나 신고는 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118),{' '}
        개인정보분쟁조정위원회(kopico.go.kr, 1833-6972)에도 하실 수 있습니다.
      </p>

      <h2>10. 방침의 변경</h2>
      <p>
        이 방침을 바꾸면 시행 7일 전부터 바뀌는 내용을 서비스 화면에 알립니다. 동의를 받아 처리하는 정보의 항목이나 목적이 바뀌는
        경우에는 다시 동의를 받습니다.
      </p>
    </LegalPage>
  )
}
