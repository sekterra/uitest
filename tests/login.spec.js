import { describe, test, beforeAll, afterAll } from 'vitest'
import config from '../config.js'
import { createBrowser, saveSession } from '../src/core/fixtures.js'
import { expect } from '../src/core/expect.js'

/** @type {import('../src/core/page.js').Page | null} */
let page = null
/** @type {any} */
let browser = null

// TODO: 셀렉터 확인 필요 — 실제 SSO 화면에 맞게 값을 채운 뒤 실행하세요.
const SSO_USER_SELECTOR = null
const SSO_PASSWORD_SELECTOR = null
const SSO_LOGIN_BUTTON_SELECTOR = null

const serviceUrl = config.serviceUrl[config.mode]

describe('로그인', () => {
  beforeAll(async () => {
    const ctx = await createBrowser()
    browser = ctx.browser
    page = ctx.page
  })

  test('SSO 로그인', async () => {
    if (!SSO_USER_SELECTOR || !SSO_PASSWORD_SELECTOR || !SSO_LOGIN_BUTTON_SELECTOR) {
      throw new Error(
        'login.spec.js 상단의 SSO_USER_SELECTOR, SSO_PASSWORD_SELECTOR, SSO_LOGIN_BUTTON_SELECTOR를 설정하세요. (TODO 주석 참고)',
      )
    }

    // 1. page.goto(serviceUrl)로 이동
    await page.goto(serviceUrl, { waitUntil: 'domcontentloaded' })

    // 2. SSO 로그인 페이지로 리다이렉트 대기
    // TODO: 셀렉터 확인 필요 — 예: URL/host 조건, 또는 로그인 폼 루트에 waitForSelector 추가
    // (아래 fill/click이 해당 요소까지 대기한다면 별도 대기는 생략 가능)

    // 3. 사용자 ID 입력
    // TODO: 셀렉터 확인 필요 (data-bind 우선 권장)
    await page.fill(SSO_USER_SELECTOR, process.env.SSO_USER_ID ?? '')

    // 4. 비밀번호 입력
    // TODO: 셀렉터 확인 필요 (data-bind 우선 권장)
    await page.fill(SSO_PASSWORD_SELECTOR, process.env.SSO_USER_PW ?? '')

    // 5. 로그인 버튼 클릭
    // TODO: 셀렉터 확인 필요 (data-bind 우선 권장)
    await page.click(SSO_LOGIN_BUTTON_SELECTOR)

    // 6. 로그인 후 serviceUrl로 리다이렉트 완료 대기
    // 7. expect(page).toHaveURL(serviceUrl) 검증 (URL 안정화까지 폴링)
    await expect(page).toHaveURL(serviceUrl)
  })

  afterAll(async () => {
    if (page) {
      const cookies = await page.cookies()
      if (cookies.length === 0) {
        console.warn('[login] 저장할 쿠키가 없습니다. 로그인 테스트를 확인하세요.')
      } else {
        saveSession(cookies)
      }
    }
    if (browser) {
      await browser.close()
      browser = null
    }
    page = null
  })
})
