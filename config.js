export const config = {
  // 로그인 테스트 후 발급된 JWT 쿠키를 저장할 파일 경로
  sessionPath: './fixtures/.session.json',

  // 1) Edge 실행 경로 (개발자가 직접 입력)
  // 예: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  edgeExecutablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',

  // 2) 테스트 대상 서비스 URL (web / mobile 각각)
  serviceUrl: {
    web: 'http://localhost:4000',
    mobile: 'http://localhost:4000',
  },

  // 3) 테스트 모드 선택: 'web' 또는 'mobile'
  mode: 'web',

  // 4) 모바일 모드일 때 적용할 설정
  mobile: {
    // 해상도: iPhone 14 기준 (변경 가능)
    viewport: { width: 390, height: 844 },
    // Android Chrome 사용자 에이전트 자동 적용 (필요 시 변경 가능)
    userAgent:
      'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  },

  // 5) 기본 타임아웃 값 (현재 10초)
  defaultTimeoutMs: 10_000,

  // 6) headless 모드 여부 (기본값: false)
  headless: false,
}

export default config

