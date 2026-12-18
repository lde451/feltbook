// Facts the terms and privacy policy quote. Fill in the blanks before launch.
export const LEGAL = {
  service: '펠트북',
  site: 'https://feltbook.vercel.app',
  operator: '', // 운영자 이름(개인이면 실명 또는 운영자명)
  contactEmail: 'livvy.on.it@gmail.com', // 개인정보·문의 메일
  supabaseRegion: '대한민국 서울(AWS ap-northeast-2)에 보관, 운영사는 싱가포르 법인', // Supabase 프로젝트 리전
  effectiveDate: '2026년 12월 17일',
}

// Bump a version when its text changes in a way people must agree to again.
export const TERMS_VERSION = '2026-12-17'
export const PRIVACY_VERSION = '2026-12-17'

export const fill = (value, label) => value || `[${label} 미정]`
