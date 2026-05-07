import { describe, it, beforeAll, afterAll } from 'vitest'
import { createBrowser } from '../src/core/fixtures.js'
import { expect } from '../src/core/expect.js'

const TEST_URL = process.env.TEST_URL ?? '[테스트할 화면 URL 입력]'

describe('프레임워크 샘플 헬스체크', () => {
  /** @type {{ browser: any, page: any } | null} */
  let ctx = null

  beforeAll(async () => {
    if (!TEST_URL || TEST_URL === '[테스트할 화면 URL 입력]') {
      throw new Error(
        [
          '테스트 대상 URL이 설정되지 않았습니다.',
          '환경변수 TEST_URL을 설정해서 실행해주세요.',
          '',
          '예:',
          '  PowerShell: $env:TEST_URL="https://example.com"; npx vitest run',
          '  CMD: set TEST_URL=https://example.com && npx vitest run',
        ].join('\n'),
      )
    }

    ctx = await createBrowser()
  })

  afterAll(async () => {
    if (!ctx) return
    await ctx.browser.close()
    ctx = null
  })

  it('URL 이동 시 페이지가 정상적으로 열리고 타이틀이 비어있지 않다', async () => {
    await ctx.page.goto(TEST_URL, { waitUntil: 'domcontentloaded' })

    await expect(ctx.page).toHaveURL(TEST_URL)

    const title = await ctx.page.title()
    if (!String(title).trim()) {
      throw new Error(
        [`[sample.spec] 페이지 타이틀이 비어있습니다.`, `기대값: 비어있지 않음`, `실제값: ${JSON.stringify(title)}`].join(
          '\n',
        ),
      )
    }
  })
})

