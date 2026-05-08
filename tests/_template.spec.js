/**
 * 일반 화면 spec 작성용 템플릿 (주석·구조만, 동작 코드 없음)
 *
 * 사용 전:
 * - login.spec.js를 먼저 실행해 세션 파일(fixtures/.session.json)을 생성할 것
 * - fixtures/data/AA/BBB.json 등 픽스처 경로를 실제 화면 코드에 맞게 조정할 것
 *
 * 실행: 본 파일은 describe.skip 처리되어 있습니다. 복사 후 .skip 을 제거해 사용하세요.
 */

import { describe, test, beforeAll, afterAll } from 'vitest'
import { createAuthenticatedBrowser, loadFixture, resolveLiveData } from '../src/core/fixtures.js'

describe.skip('화면명 (AA/BBB)', () => {
  // let browser
  // let page
  // let fixture
  // let data

  beforeAll(async () => {
    // 1. 인증된 브라우저·페이지 확보 (저장된 JWT 쿠키 주입)
    // const ctx = await createAuthenticatedBrowser()
    // browser = ctx.browser
    // page = ctx.page

    // 2. 화면용 정적 픽스처 로드 (fixtures/data/AA/BBB.json)
    // fixture = loadFixture('AA/BBB')

    // 3. R(조회) 실행 → 마스터 데이터 수집
    // 목적: 등록·수정·삭제 시 필요한 코드/키 등 최신 마스터 값을 화면 또는 API에서 읽어온다.
    // TODO: 셀렉터 확인 필요 — API 호출 또는 화면 조회로 liveValues 구성
    // const liveValues = { /* deptCode: '...', ... */ }

    // 4. resolveLiveData()로 __LIVE__ 플레이스홀더를 실데이터로 치환한 사본 생성
    // 목적: 픽스처와 런타임 값을 합친 테스트 데이터 객체를 만든다.
    // data = resolveLiveData(fixture, liveValues)
  })

  test('C — 등록', async () => {
    // 목적: 신규 데이터를 등록하고 저장 결과를 검증한다.
    // TODO: 셀렉터 확인 필요 — 입력 필드·저장 버튼 등
    // import { expect } from '../src/core/expect.js'
    // await page.goto(...)
    // await expect(page.locator(...)).toBeVisible()
  })

  test('U — 수정', async () => {
    // 목적: 등록된 데이터를 수정하고 반영 여부를 검증한다.
    // TODO: 셀렉터 확인 필요 — 행 선택, 수정 입력란, 저장
  })

  test('D — 삭제', async () => {
    // 목적: 테스트로 만든 데이터를 삭제하고 목록/상태를 검증한다.
    // TODO: 셀렉터 확인 필요 — 삭제 버튼·확인 다이얼로그
  })

  afterAll(async () => {
    // 목적: 브라우저 프로세스를 종료해 리소스를 정리한다.
    // if (browser) await browser.close()
  })
})
