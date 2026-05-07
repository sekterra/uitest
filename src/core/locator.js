const DEFAULT_TIMEOUT_MS = 10_000

export class Locator {
  constructor(page, selector) {
    this._page = page
    this._selector = selector
  }

  async waitFor(options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS
    const state = options.state ?? 'visible'

    try {
      const waitOptions = { timeout }
      if (state === 'visible') waitOptions.visible = true
      if (state === 'hidden') waitOptions.hidden = true

      await this._page.waitForSelector(this._selector, waitOptions)
    } catch (e) {
      throw new Error(
        `[Locator.waitFor] selector="${this._selector}" 대기 실패: ${e?.message ?? e}`,
      )
    }
  }

  async click(options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS

    try {
      await this._page.waitForSelector(this._selector, {
        timeout,
        visible: true,
      })
      await this._page.click(this._selector)
    } catch (e) {
      throw new Error(
        `[Locator.click] selector="${this._selector}" 클릭 실패: ${e?.message ?? e}`,
      )
    }
  }

  async fill(value, options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS

    try {
      await this._page.waitForSelector(this._selector, {
        timeout,
        visible: true,
      })

      await this._page.$eval(
        this._selector,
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
    } catch (e) {
      throw new Error(
        `[Locator.fill] selector="${this._selector}" 입력 실패: ${e?.message ?? e}`,
      )
    }
  }

  async getText(options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS

    try {
      await this._page.waitForSelector(this._selector, {
        timeout,
        visible: true,
      })

      return await this._page.$eval(this._selector, (el) => el.textContent ?? '')
    } catch (e) {
      throw new Error(
        `[Locator.getText] selector="${this._selector}" 텍스트 조회 실패: ${e?.message ?? e}`,
      )
    }
  }

  async isVisible(options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS

    try {
      await this._page.waitForSelector(this._selector, {
        timeout,
        visible: true,
      })
      return true
    } catch {
      return false
    }
  }

  async isEnabled(options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS

    try {
      await this._page.waitForSelector(this._selector, {
        timeout,
        visible: true,
      })

      return await this._page.$eval(this._selector, (el) => {
        const anyEl = /** @type {any} */ (el)
        const disabledProp = typeof anyEl.disabled === 'boolean' ? anyEl.disabled : null
        const ariaDisabled = el.getAttribute('aria-disabled')
        const disabledAttr = el.hasAttribute('disabled')

        if (disabledProp !== null) return !disabledProp
        if (ariaDisabled === 'true') return false
        if (disabledAttr) return false
        return true
      })
    } catch (e) {
      throw new Error(
        `[Locator.isEnabled] selector="${this._selector}" 활성화 여부 확인 실패: ${e?.message ?? e}`,
      )
    }
  }
}
