import { describe, it, beforeAll, afterAll } from 'vitest'
import { createBrowser } from '../src/core/fixtures.js'
import { expect } from '../src/core/expect.js'
import { LoginPage } from '../pages/LoginPage.js'

const TEST_DATA = {
  url: 'http://localhost:4000/#/login',
  success: { id: 'admin', pw: 'admin', expectedPath: '/#/dashboard' },
  missingPassword: {
    id: 'admin',
    expectedMessages: ['비밀번호를 입력해주세요', '该项为必填项'],
  },
  invalidCredentials: {
    id: 'not-exist',
    pw: 'not-exist',
    expectedMessages: ['아이디 또는 비밀번호가 올바르지 않습니다', '账号或密码错误'],
  },
}

function includesAny(actual, expectedMessages) {
  return expectedMessages.some((m) => String(actual).includes(String(m)))
}

describe('로그인 화면', () => {
  let browser

  beforeAll(async () => {
    const ctx = await createBrowser()
    browser = ctx.browser
    // beforeAll에서 열린 탭은 닫고(리소스 절약), 브라우저만 유지
    if (ctx.page._context) await ctx.page._context.close()
    else await ctx.page._page.close()
  }, 30_000)

  afterAll(async () => {
    if (!browser) return
    await browser.close()
    browser = null
  }, 30_000)

  it('정상 로그인 시 대시보드로 이동', async () => {
    const ctx = await createBrowser()
    try {
      const loginPage = new LoginPage(ctx.page)

      await loginPage.goto()
      await loginPage.login(TEST_DATA.success.id, TEST_DATA.success.pw)

      await expect(ctx.page).toHaveURL(TEST_DATA.success.expectedPath)
    } finally {
      try {
        if (ctx.page._context) await ctx.page._context.close()
        else await ctx.page._page.close()
      } catch {
        // 이미 닫힌 경우 무시
      }
    }
  })

  it('비밀번호 없이 로그인 시 경고 문구 표시', async () => {
    const ctx = await createBrowser()
    try {
      const loginPage = new LoginPage(ctx.page)

      await loginPage.goto()
      await loginPage.fillId(TEST_DATA.missingPassword.id)
      await loginPage.clickLogin()

      const actual = await loginPage.waitForErrorMessage()
      if (!includesAny(actual, TEST_DATA.missingPassword.expectedMessages)) {
        throw new Error(
          [
            '[로그인] 비밀번호 미입력 오류 메시지 불일치',
            `기대값(중 하나): ${JSON.stringify(TEST_DATA.missingPassword.expectedMessages)}`,
            `실제값: ${JSON.stringify(actual)}`,
          ].join('\n'),
        )
      }
    } finally {
      try {
        if (ctx.page._context) await ctx.page._context.close()
        else await ctx.page._page.close()
      } catch {
        // 이미 닫힌 경우 무시
      }
    }
  })

  it('존재하지 않는 계정으로 로그인 시 오류 문구 표시', async () => {
    const ctx = await createBrowser()
    try {
      const loginPage = new LoginPage(ctx.page)

      await loginPage.goto()
      await loginPage.login(TEST_DATA.invalidCredentials.id, TEST_DATA.invalidCredentials.pw)

      const actual = await loginPage.waitForErrorMessage()
      if (!includesAny(actual, TEST_DATA.invalidCredentials.expectedMessages)) {
        throw new Error(
          [
            '[로그인] 잘못된 계정 오류 메시지 불일치',
            `기대값(중 하나): ${JSON.stringify(TEST_DATA.invalidCredentials.expectedMessages)}`,
            `실제값: ${JSON.stringify(actual)}`,
          ].join('\n'),
        )
      }
    } finally {
      try {
        if (ctx.page._context) await ctx.page._context.close()
        else await ctx.page._page.close()
      } catch {
        // 이미 닫힌 경우 무시
      }
    }
  })
})

