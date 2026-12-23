// Facts the terms and privacy policy quote.
export const LEGAL = {
  service: '펠트북',
  site: 'https://feltbook.vercel.app',
  operator: '이다은', // 운영자 이름
  contactEmail: 'livvy.on.it@gmail.com', // 개인정보·문의 메일
  effectiveDate: '2027년 1월 1일',
  previousDate: '2026년 12월 18일', // 바로 앞 판: public/legal/*-2026-12-18.html
}

// The notice of the coming change shows until this day (Korean time).
export const CHANGE_STARTS = new Date('2027-01-01T00:00:00+09:00')

// Bump a version when its text changes. Announce a change 7 days ahead (30 when it is worse for
// users): set the dates above, keep the old text in public/legal and list what changed in Legal.jsx.
export const TERMS_VERSION = '2027-01-01'
export const PRIVACY_VERSION = '2027-01-01'
