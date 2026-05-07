# uitest — Playwright 호환 UI 테스트 프레임워크 (Puppeteer + Vitest)

## 1. 프로젝트 개요

이 프로젝트는 **Playwright를 사용할 수 없는 환경**에서도, 개발자가 **Playwright와 유사한 문법**으로 UI 테스트를 작성할 수 있도록 만든 커스텀 테스트 프레임워크입니다. 내부 엔진은 **Puppeteer(시스템 Chrome/Edge 실행)** 를 사용하고, 테스트 러너는 **Vitest**를 사용합니다.

- **주요 특징**
  - **Playwright 호환 문법**: `page.goto()`, `page.locator()`, `expect(locator).toBeVisible()` 등 익숙한 형태로 작성
  - **Edge 기반 실행(기본)**: 시스템에 설치된 Chrome을 우선 탐색하고, 없으면 **config.js에 지정한 Edge 경로**로 실행
  - **web/mobile 모드 지원**: mobile 모드에서는 **viewport**와 **Android Chrome User-Agent**를 자동 적용

## 2. 폴더 구조

현재 프로젝트의 실제 구조는 아래와 같습니다.

```
uitest/
├─ config.js                 # (수정) 실행 환경/URL/모드/타임아웃/headless 설정
├─ package.json              # (가급적 수정X) 의존성/모듈 타입(ESM) 정의
├─ vitest.config.js          # (가급적 수정X) Vitest 리포터/리포트 경로 설정
├─ src/
│  └─ core/
│     ├─ browser.js          # (수정X) 브라우저 실행/페이지 생성(모드 분기 포함)
│     ├─ fixtures.js         # (수정X) createBrowser() 제공 (테스트에서 사용)
│     ├─ page.js             # (수정X) Playwright 호환 Page 래퍼
│     ├─ locator.js          # (수정X) Locator 구현
│     └─ expect.js           # (수정X) Playwright 스타일 expect() 구현
├─ pages/
│  └─ LoginPage.js           # (수정) 화면별 Page Object (예시)
├─ tests/
│  ├─ sample.spec.js         # (수정) 프레임워크 헬스체크 예시
│  └─ login.spec.js          # (수정) 로그인 시나리오 테스트 예시
├─ reports/
│  ├─ result.html            # (자동생성) Vitest HTML 리포트
│  ├─ *_*.png                # (자동생성) 실패 시점 스크린샷
│  └─ assets/                # (자동생성) HTML 리포트 정적 자산
├─ element-plus-admin/       # (참고) 로컬 테스트 대상(예: 샘플 앱/리소스)
└─ node_modules/             # (수정X) 설치된 패키지
```

- **개발자가 주로 수정하는 파일**
  - `config.js`
  - `pages/*.js`
  - `tests/*.spec.js`

- **가능하면 건드리지 말아야 할 파일(프레임워크 내부)**
  - `src/core/*`
  - `reports/*`, `node_modules/*`

## 3. 환경 설정 (config.js)

- **위치**: 프로젝트 루트의 `config.js`
- **역할**: 브라우저 실행 경로/테스트 대상 URL/모드(web·mobile)/타임아웃/headless 등을 한 곳에서 관리합니다.  
  `src/core/browser.js`가 이 설정을 읽어서 **자동 분기(web/mobile)** 및 **모바일 설정 적용(viewport, userAgent)** 을 수행합니다.

### 설정 항목 설명

- **`edgeExecutablePath`**
  - Edge 실행 파일 경로(개발자가 직접 입력)
  - 예: `C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe`

- **`serviceUrl.web`, `serviceUrl.mobile`**
  - 테스트 대상 서비스 URL
  - 현재 `mode`에 해당하는 URL이 **비어 있으면 실행 전 에러**가 발생합니다.

- **`mode`**
  - `'web'` 또는 `'mobile'`
  - `mobile`일 때는 새 탭 생성 시 아래 설정이 자동 적용됩니다.

- **`mobile.viewport`**
  - 모바일 화면 해상도 (기본 390x844, iPhone 14 기준)

- **`mobile.userAgent`**
  - Android Chrome User-Agent (기본값 제공, 필요 시 변경 가능)

- **`defaultTimeoutMs`**
  - 기본 타임아웃(현재 10초)

- **`headless`**
  - `false`면 브라우저 화면이 보이게 실행
  - `true`면 headless 모드로 실행

### web / mobile 모드 전환 방법

`config.js`에서 `mode`만 변경하면 됩니다.

```js
// config.js
export const config = {
  mode: 'web',   // 또는 'mobile'
  // ...
}
```

## 4. 실행 방법

### 전체 테스트 실행

```bash
npx vitest run
```

### 특정 화면만 실행

예: 로그인 테스트만 실행

```bash
npx vitest run tests/login.spec.js
```

### 테스트 결과 리포트 확인 방법 (reports/ 폴더)

- 결과 HTML: `reports/result.html`
- 콘솔 안내처럼, 로컬 프리뷰로 확인하려면:

```bash
npx vite preview --outDir reports
```

## 5. 새 화면 테스트 추가하는 전체 흐름

### Step 1: `pages/`에 Page Object 파일 만들기

예: `pages/DashboardPage.js`

```js
export class DashboardPage {
  constructor(page) {
    this.page = page
  }

  async goto(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' })
  }

  async getHeaderText() {
    return await this.page.locator('h1').getText()
  }
}
```

### Step 2: `tests/`에 테스트 스크립트 만들기

예: `tests/dashboard.spec.js`

```js
import { describe, it, beforeAll, afterAll } from 'vitest'
import { createBrowser } from '../src/core/fixtures.js'
import { expect } from '../src/core/expect.js'
import { DashboardPage } from '../pages/DashboardPage.js'

const TEST_DATA = {
  url: 'http://localhost:4000/#/dashboard',
}

describe('대시보드', () => {
  let browser

  beforeAll(async () => {
    const ctx = await createBrowser()
    browser = ctx.browser
    // 브라우저만 유지하고 context는 정리
    if (ctx.page._context) await ctx.page._context.close()
  }, 30_000)

  afterAll(async () => {
    if (browser) await browser.close()
  }, 30_000)

  it('대시보드 헤더가 보인다', async () => {
    const ctx = await createBrowser()
    try {
      const dashboard = new DashboardPage(ctx.page)
      await dashboard.goto(TEST_DATA.url)

      const h1 = ctx.page.locator('h1')
      await expect(h1).toBeVisible()
    } finally {
      try {
        if (ctx.page._context) await ctx.page._context.close()
        else await ctx.page._page.close()
      } catch {}
    }
  })
})
```

### Step 3: 실행 및 결과 확인

```bash
npx vitest run tests/dashboard.spec.js
```

- 실패 시 스크린샷: `reports/(타임스탬프)_(메서드명).png`
- HTML 리포트: `reports/result.html`

## 6. 테스트 작성 규칙

- **파일명 규칙**
  - Page Object: `pages/(화면명)Page.js` (예: `LoginPage.js`)
  - 테스트: `tests/(화면명).spec.js` (예: `login.spec.js`)

- **셀렉터 작성 시 주의사항**
  - 가능한 한 **안정적인 셀렉터**를 사용하세요.
    - 권장: `data-testid`, 고유 id, 역할 기반 셀렉터
    - 지양: 스타일 클래스(빌드/테마에 따라 변경 가능), DOM 깊은 경로
  - 화면 프레임워크(예: Element Plus) 특성상 입력창이 감싸져 있을 수 있으니, 실제 입력 요소(예: `input.el-input__inner`)를 대상으로 지정하세요.

- **테스트 데이터 관리 방법**
  - 테스트 파일 상단에 `const TEST_DATA = { ... }` 형태로 모으고, 시나리오에서 재사용하세요.
  - 계정/비밀번호 등 민감한 값은 가능하면 환경변수/별도 비밀 저장소로 분리하세요.

## 7. 자주 발생하는 오류와 해결 방법

- **Edge 경로 오류**
  - **증상**: `config.js 설정 오류: Edge 실행 경로가 비어있습니다` 또는 실행 파일을 찾지 못함
  - **원인**: `config.edgeExecutablePath`가 비어있거나 실제 파일이 존재하지 않음
  - **해결**: Windows에서 Edge 설치 경로를 확인 후 `config.js`에 정확히 입력

- **요소를 찾지 못하는 오류**
  - **증상**: `Waiting for selector ... failed`
  - **원인**: 셀렉터가 실제 DOM과 불일치, 페이지 로딩 지연, 화면이 다른 라우트로 이동
  - **해결**
    - 개발자도구로 실제 요소를 확인하고 Page Object의 셀렉터를 수정
    - 필요한 경우 `waitForReady()` 기준 요소를 더 안정적인 것으로 변경
    - 실패 시 생성된 `reports/*.png`로 실제 화면 상태를 확인

- **타임아웃 오류**
  - **증상**: `Hook timed out ...` 또는 특정 액션/검증이 시간 초과
  - **원인**: 최초 브라우저 실행이 느리거나, 네트워크/렌더링이 지연됨
  - **해결**
    - `beforeAll(..., 30_000)`처럼 훅 타임아웃을 늘리기
    - `config.defaultTimeoutMs` 조정
    - 불필요한 대기/중복 로딩 제거

## 8. 테스트 결과 리포트 보는 방법

- **HTML 리포트 열기**
  - 파일: `reports/result.html`
  - 또는:

```bash
npx vite preview --outDir reports
```

- **통과/실패 항목 확인**
  - 리포트에서 테스트 파일/케이스 단위로 PASS/FAIL을 확인합니다.

- **실패 시 스크린샷 위치**
  - `reports/(타임스탬프)_(메서드명).png`
  - 예: `reports/2026-05-07T11-01-43-747Z_waitForSelector.png`

