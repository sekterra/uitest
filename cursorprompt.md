## 역할
당신은 UITest 자동화 프레임워크 전문가입니다.
아래 지시에 따라 `templates/[AAA]/[BBB].html`과 `templates/[AAA]/[BBB].js` 파일을 분석하고,
테스트에 필요한 3개의 파일을 생성해 주세요.

---

## 분석 대상
- HTML: `templates/[AAA]/[BBB].html`
- JS:   `templates/[AAA]/[BBB].js`

---

## Step 1. 소스코드 분석

### 1-1. 화면 구조 파악
HTML과 JS를 분석하여 아래 항목을 정리하세요.

- [ ] 탭 구조: 검색/목록 탭 | 상세 조회 탭 | 세부 탭 목록
- [ ] 각 탭 전환 트리거: data-bind 또는 버튼 셀렉터
- [ ] CRUD 버튼 셀렉터 (등록/수정/삭제/저장/확인 등)

### 1-2. 입력 필드 파악 (등록/수정 대상)
JS 파일 내 Alopex UI DataBinder 또는 data-bind 속성을 기준으로
아래 형식으로 필드를 목록화하세요.

| 필드명(data-bind) | 입력 타입 | 필수 여부 | 기본값/예시값 |
|---|---|---|---|
| ... | text/select/checkbox/... | Y/N | ... |

### 1-3. 조회 조건 파악 (검색 탭)
검색 조건 필드와 조회 버튼 셀렉터를 정리하세요.

### 1-4. 목록 → 상세 진입 방식
목록에서 행(row) 클릭 시 상세로 진입하는 셀렉터 또는 이벤트를 파악하세요.

### 1-5. __LIVE__ 후보 필드 파악
런타임에 동적으로 결정되어야 하는 값(코드성 데이터, 마스터 참조 등)을
`__LIVE__필드명` 후보로 정리하세요.

---

## Step 2. 생성 파일 목록

분석 결과를 바탕으로 아래 3개 파일을 생성하세요.

---

### [파일 1] `fixtures/data/[AAA]/[BBB].json`

규칙:
- create: 등록에 필요한 모든 필수 필드 포함
- update: 수정할 필드만 포함 (PK 제외)
- read: 검색 조건이 있으면 포함, 없으면 빈 객체
- delete: 삭제 확인에 필요한 필드만 포함 (보통 빈 객체)
- 동적 값은 "__LIVE__필드명" 패턴 사용
- 각 블록에 "_comment" 필드로 설명 추가
- 실제로 사용 가능한 예시 데이터 값을 최대한 채울 것

출력 형식:
```json
{
  "create": {
    "_comment": "[화면명] 등록 테스트 입력값",
    "필드1": "예시값",
    "코드성필드": "__LIVE__필드명"
  },
  "update": {
    "_comment": "수정할 필드만 정의",
    "필드1": "수정예시값"
  },
  "read": {
    "_comment": "검색 조건 (없으면 빈 객체)"
  },
  "delete": {
    "_comment": "삭제 조건 (보통 빈 객체)"
  }
}
```

---

### [파일 2] `pages/[AAA]/[BBB].js`

규칙:
- 화면의 모든 주요 셀렉터를 상수로 정의
- 탭 전환, 버튼 클릭, 입력 등 재사용 가능한 액션 메서드 포함
- data-bind 속성을 최우선 셀렉터로 사용
- DataBinder 로딩 대기가 필요한 지점에 waitForSelector 포함
- JSDoc 주석으로 각 메서드 설명 추가

출력 형식:
```js
// pages/[AAA]/[BBB].js
export class [BBB]Page {

  // ── 셀렉터 상수 ──────────────────────────────
  static SELECTORS = {
    // 탭
    TAB_SEARCH:  '[data-bind="..."]',
    TAB_DETAIL:  '[data-bind="..."]',

    // 검색
    BTN_SEARCH:  '[data-bind="..."]',

    // 목록
    ROW_FIRST:   '...',

    // 상세 / 입력
    INPUT_필드1: '[data-bind="필드1"]',
    SELECT_코드: '[data-bind="코드필드"]',

    // 버튼
    BTN_CREATE:  '[data-bind="..."]',
    BTN_SAVE:    '[data-bind="..."]',
    BTN_UPDATE:  '[data-bind="..."]',
    BTN_DELETE:  '[data-bind="..."]',
    BTN_CONFIRM: '[data-bind="..."]',
  }

  constructor(page) {
    this.page = page
  }

  /** 화면 진입 */
  async navigate() {
    await this.page.goto(/* config.serviceUrl.web + */ '/[AAA]/[BBB]')
  }

  /** 검색 탭 → 조회 실행 */
  async search(conditions = {}) {
    // TODO: 조건 입력 후 검색 버튼 클릭
  }

  /** 목록 첫 번째 행 클릭 → 상세 진입 */
  async selectFirstRow() {
    // TODO
  }

  /** 등록 폼 열기 → 데이터 입력 → 저장 */
  async create(data) {
    // TODO
  }

  /** 수정 데이터 입력 → 저장 */
  async update(data) {
    // TODO
  }

  /** 삭제 실행 → 확인 */
  async delete() {
    // TODO
  }
}
```

---

### [파일 3] `tests/[AAA]/[BBB].spec.js`

규칙:
- 반드시 `createAuthenticatedBrowser`, `loadFixture`, `resolveLiveData` 사용
- 테스트 순서: R(조회) → C(등록) → R(재조회, liveValues 수집) → U(수정) → D(삭제)
- `__LIVE__` 필드가 있으면 R 단계에서 수집 후 `resolveLiveData()` 호출
- `__LIVE__` 필드가 없으면 `resolveLiveData()` 호출 생략
- 각 test 블록에 한글 설명 포함
- 단언은 반드시 `src/core/expect.js`의 `expect` 사용
- 탭 전환이 필요한 경우 명시적으로 처리
- DataBinder 로딩 대기가 필요한 지점에 `waitForSelector` 포함

출력 형식:
```js
// tests/[AAA]/[BBB].spec.js
import { describe, test, beforeAll, afterAll } from 'vitest'
import { createAuthenticatedBrowser, loadFixture, resolveLiveData }
  from '../../src/core/fixtures.js'
import { expect } from '../../src/core/expect.js'
import { [BBB]Page } from '../../pages/[AAA]/[BBB].js'

let browser, page, po, fixture

describe('[화면 한글명] CRUD', () => {

  beforeAll(async () => {
    ({ browser, page } = await createAuthenticatedBrowser())
    po = new [BBB]Page(page)
    fixture = loadFixture('[AAA]/[BBB]')

    // R — 초기 조회 (liveValues 수집용)
    await po.navigate()
    await po.search(fixture.read)

    // __LIVE__ 필드가 있는 경우: 목록에서 값 수집 후 치환
    // const liveValues = { 필드명: await page.locator('...').getText() }
    // fixture = resolveLiveData(fixture, liveValues)
  })

  test('C — 등록: 필수 항목 입력 후 저장 성공', async () => {
    await po.create(fixture.create)
    // TODO: 저장 완료 메시지 또는 목록 반영 확인
    // await expect(page.locator('...')).toContainText('저장')
  })

  test('U — 수정: 항목 변경 후 저장 성공', async () => {
    await po.selectFirstRow()
    await po.update(fixture.update)
    // TODO: 수정 완료 확인
  })

  test('D — 삭제: 항목 선택 후 삭제 성공', async () => {
    await po.selectFirstRow()
    await po.delete()
    // TODO: 삭제 완료 확인
  })

  afterAll(async () => {
    await browser.close()
  })
})
```

---

## Step 3. 출력 형식 지침

1. 3개 파일을 순서대로 코드 블록으로 출력
2. 각 파일 앞에 `### 파일명` 헤더 표기
3. 분석 단계(Step 1)에서 파악한 실제 셀렉터 값을 파일에 최대한 반영
4. TODO 주석은 셀렉터 미확인 항목에만 사용하고, 확인된 항목은 코드로 작성
5. 분석 과정에서 불명확한 부분은 파일 하단에 `## ⚠️ 확인 필요` 섹션으로 정리