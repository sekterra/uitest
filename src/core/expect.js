import { Locator } from './locator.js'

const DEFAULT_TIMEOUT_MS = 10_000
const DEFAULT_INTERVAL_MS = 200

function isLocator(target) {
  return target instanceof Locator
}

function assertEventually(fn, { timeout = DEFAULT_TIMEOUT_MS, interval = DEFAULT_INTERVAL_MS } = {}) {
  const start = Date.now()
  return (async () => {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        return await fn()
      } catch (e) {
        if (Date.now() - start >= timeout) throw e
        await new Promise((r) => setTimeout(r, interval))
      }
    }
  })()
}

function formatVs(expected, actual) {
  return `기대값: ${JSON.stringify(expected)}\n실제값: ${JSON.stringify(actual)}`
}

async function getLocatorText(locator) {
  return await locator.getText()
}

async function getLocatorValue(locator) {
  const { _page: page, _selector: selector } = locator
  try {
    await page.waitForSelector(selector, { timeout: DEFAULT_TIMEOUT_MS, visible: true })
    return await page.$eval(selector, (el) => {
      const anyEl = /** @type {any} */ (el)
      if (typeof anyEl.value === 'string') return anyEl.value
      return el.getAttribute('value') ?? ''
    })
  } catch (e) {
    throw new Error(`[expect.toHaveValue] selector="${selector}" 값 조회 실패: ${e?.message ?? e}`)
  }
}

function normalizeExpectedUrl(expected) {
  if (typeof expected !== 'string') return expected
  return expected.trim()
}

function matchUrl(actual, expected) {
  const exp = normalizeExpectedUrl(expected)
  if (typeof exp !== 'string') return actual === exp

  // Playwright 스타일로 "/path"를 주면 전체 URL에서 해당 경로 포함 여부로 판단
  if (exp.startsWith('/')) return actual.includes(exp)
  return actual === exp
}

export function expect(target, options = {}) {
  const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS

  if (isLocator(target)) {
    const locator = target
    const selector = locator._selector

    return {
      async toBeVisible() {
        await assertEventually(async () => {
          const actual = await locator.isVisible({ timeout: 500 })
          if (!actual) {
            throw new Error(
              `[expect.toBeVisible] selector="${selector}"\n${formatVs(true, actual)}`,
            )
          }
        }, { timeout })
      },

      async toBeHidden() {
        await assertEventually(async () => {
          const actual = await locator.isVisible({ timeout: 500 })
          if (actual) {
            throw new Error(
              `[expect.toBeHidden] selector="${selector}"\n${formatVs(false, actual)}`,
            )
          }
        }, { timeout })
      },

      async toBeEnabled() {
        await assertEventually(async () => {
          const actual = await locator.isEnabled({ timeout: 500 })
          if (!actual) {
            throw new Error(
              `[expect.toBeEnabled] selector="${selector}"\n${formatVs(true, actual)}`,
            )
          }
        }, { timeout })
      },

      async toBeDisabled() {
        await assertEventually(async () => {
          const actual = await locator.isEnabled({ timeout: 500 })
          if (actual) {
            throw new Error(
              `[expect.toBeDisabled] selector="${selector}"\n${formatVs(false, actual)}`,
            )
          }
        }, { timeout })
      },

      async toHaveText(text) {
        await assertEventually(async () => {
          const actual = await getLocatorText(locator)
          if (actual !== text) {
            throw new Error(
              `[expect.toHaveText] selector="${selector}"\n${formatVs(text, actual)}`,
            )
          }
        }, { timeout })
      },

      async toContainText(text) {
        await assertEventually(async () => {
          const actual = await getLocatorText(locator)
          const ok = String(actual).includes(String(text))
          if (!ok) {
            throw new Error(
              `[expect.toContainText] selector="${selector}"\n${formatVs(text, actual)}`,
            )
          }
        }, { timeout })
      },

      async toHaveValue(value) {
        await assertEventually(async () => {
          const actual = await getLocatorValue(locator)
          if (actual !== String(value)) {
            throw new Error(
              `[expect.toHaveValue] selector="${selector}"\n${formatVs(String(value), actual)}`,
            )
          }
        }, { timeout })
      },
    }
  }

  const page = target
  return {
    async toHaveURL(url) {
      await assertEventually(async () => {
        const actual = await page.url()
        const ok = matchUrl(actual, url)
        if (!ok) {
          throw new Error(`[expect.toHaveURL]\n${formatVs(url, actual)}`)
        }
      }, { timeout })
    },

    async toHaveTitle(title) {
      await assertEventually(async () => {
        const actual = await page.title()
        if (actual !== title) {
          throw new Error(`[expect.toHaveTitle]\n${formatVs(title, actual)}`)
        }
      }, { timeout })
    },
  }
}
