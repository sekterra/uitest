import fs from 'node:fs'
import path from 'node:path'
import { Locator } from './locator.js'

const DEFAULT_TIMEOUT_MS = 10_000

function ensureReportsDir() {
  const dir = path.resolve(process.cwd(), 'reports')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  return dir
}

function timestampForFilename() {
  // Windows 파일명 안전 포맷
  return new Date().toISOString().replace(/[:.]/g, '-')
}

export class Page {
  constructor(puppeteerPage) {
    this._page = puppeteerPage
    this.keyboard = {
      press: async (key, options = {}) => this._withScreenshotOnError('keyboard.press', async () => {
        await this._page.keyboard.press(key, options)
      }),
    }
  }

  async _saveFailureScreenshot(methodName) {
    try {
      const reportsDir = ensureReportsDir()
      const filePath = path.join(reportsDir, `${timestampForFilename()}_${methodName}.png`)
      await this._page.screenshot({ path: filePath, fullPage: true })
      return filePath
    } catch {
      return null
    }
  }

  async _withScreenshotOnError(methodName, fn) {
    try {
      return await fn()
    } catch (e) {
      const shot = await this._saveFailureScreenshot(methodName)
      const extra = shot ? `\n스크린샷: ${shot}` : ''
      throw new Error(`[Page.${methodName}] 실패: ${e?.message ?? e}${extra}`)
    }
  }

  async _autoWait(selector, options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS
    const visible = options.visible ?? true
    await this._page.waitForSelector(selector, { timeout, visible })
  }

  async goto(url, options = {}) {
    return await this._withScreenshotOnError('goto', async () => {
      return await this._page.goto(url, options)
    })
  }

  async click(selector, options = {}) {
    return await this._withScreenshotOnError('click', async () => {
      await this._autoWait(selector, options)
      await this._page.click(selector, options)
    })
  }

  async fill(selector, value, options = {}) {
    return await this._withScreenshotOnError('fill', async () => {
      await this._autoWait(selector, options)
      await this._page.$eval(
        selector,
        (el, nextValue) => {
          if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) {
            throw new Error('fill()은 input/textarea 요소에서만 지원됩니다.')
          }
          el.focus()
          el.value = String(nextValue)
          el.dispatchEvent(new Event('input', { bubbles: true }))
          el.dispatchEvent(new Event('change', { bubbles: true }))
        },
        value,
      )
    })
  }

  locator(selector) {
    return new Locator(this._page, selector)
  }

  async waitForSelector(selector, options = {}) {
    return await this._withScreenshotOnError('waitForSelector', async () => {
      const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS
      const visible = options.visible
      const hidden = options.hidden
      const waitOptions = { ...options, timeout }
      if (typeof visible === 'undefined' && typeof hidden === 'undefined') {
        waitOptions.visible = true
      }
      return await this._page.waitForSelector(selector, waitOptions)
    })
  }

  async waitForNavigation(options = {}) {
    return await this._withScreenshotOnError('waitForNavigation', async () => {
      const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS
      return await this._page.waitForNavigation({ ...options, timeout })
    })
  }

  async screenshot(options = {}) {
    return await this._withScreenshotOnError('screenshot', async () => {
      ensureReportsDir()
      return await this._page.screenshot(options)
    })
  }

  async evaluate(fn, ...args) {
    return await this._withScreenshotOnError('evaluate', async () => {
      return await this._page.evaluate(fn, ...args)
    })
  }

  async selectOption(selector, value, options = {}) {
    return await this._withScreenshotOnError('selectOption', async () => {
      await this._autoWait(selector, options)
      const values = Array.isArray(value) ? value.map(String) : [String(value)]
      await this._page.select(selector, ...values)
    })
  }

  async check(selector, options = {}) {
    return await this._withScreenshotOnError('check', async () => {
      await this._autoWait(selector, options)
      const isChecked = await this._page.$eval(selector, (el) => {
        if (!(el instanceof HTMLInputElement) || el.type !== 'checkbox') {
          throw new Error('check()은 checkbox input 요소에서만 지원됩니다.')
        }
        return el.checked
      })
      if (!isChecked) await this._page.click(selector)
    })
  }

  async uncheck(selector, options = {}) {
    return await this._withScreenshotOnError('uncheck', async () => {
      await this._autoWait(selector, options)
      const isChecked = await this._page.$eval(selector, (el) => {
        if (!(el instanceof HTMLInputElement) || el.type !== 'checkbox') {
          throw new Error('uncheck()은 checkbox input 요소에서만 지원됩니다.')
        }
        return el.checked
      })
      if (isChecked) await this._page.click(selector)
    })
  }

  async hover(selector, options = {}) {
    return await this._withScreenshotOnError('hover', async () => {
      await this._autoWait(selector, options)
      await this._page.hover(selector)
    })
  }

  async url() {
    return await this._withScreenshotOnError('url', async () => {
      return this._page.url()
    })
  }

  async title() {
    return await this._withScreenshotOnError('title', async () => {
      return await this._page.title()
    })
  }

  async reload(options = {}) {
    return await this._withScreenshotOnError('reload', async () => {
      const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS
      return await this._page.reload({ ...options, timeout })
    })
  }

  // 현재 페이지의 쿠키 목록 반환
  async cookies() {
    return await this._withScreenshotOnError('cookies', async () => {
      return await this._page.cookies()
    })
  }

  // 페이지에 쿠키 주입 (인증 세션 복원 시 사용)
  async setCookie(...cookies) {
    return await this._withScreenshotOnError('setCookie', async () => {
      return await this._page.setCookie(...cookies)
    })
  }
}
