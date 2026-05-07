const URL = 'http://localhost:4000/#/login'

// ElementAdmin(=Element Plus) 로그인 화면 기준 셀렉터
const ID_INPUT = 'input.el-input__inner:not([type="password"])'
const PW_INPUT = 'input.el-input__inner[type="password"]'
const LOGIN_BUTTON = 'button.el-button--primary'
const FORM_ERROR_MESSAGE = '.el-form-item__error'
const TOAST_MESSAGE = '.el-message__content, .el-notification__content, .el-alert__content'
const TOAST_CLOSE = '.el-message__closeBtn, .el-notification__closeBtn'

const DEFAULT_TIMEOUT_MS = 10_000
const DEFAULT_INTERVAL_MS = 200

function isIgnorableToast(text) {
  // ElementAdmin 기본 안내 토스트(FAQ 안내)는 테스트 오류 메시지로 취급하지 않음
  return text.includes('遇事不决') || text.includes('链接地址')
}

export class LoginPage {
  constructor(page) {
    this.page = page
  }

  async goto() {
    await this.page.goto(URL, { waitUntil: 'domcontentloaded' })
    await this.waitForReady()
    await this.dismissInitialToast()
  }

  async waitForReady() {
    // 아이디 입력창이 화면 준비의 기준
    await this.page.waitForSelector(ID_INPUT)
  }

  async dismissInitialToast() {
    const { _page } = this.page
    try {
      const closeBtn = await _page.$(TOAST_CLOSE)
      if (closeBtn) await closeBtn.click()
    } catch {
      // ignore
    }
  }

  async fillId(id) {
    await this.page.fill(ID_INPUT, id)
  }

  async fillPassword(password) {
    await this.page.fill(PW_INPUT, password)
  }

  async clickLogin() {
    await this.page.click(LOGIN_BUTTON)
  }

  async login(id, password) {
    await this.fillId(id)
    await this.fillPassword(password)
    await this.clickLogin()
  }

  async getFormErrorMessage() {
    const { _page } = this.page
    try {
      // 폼 검증 메시지가 여러 개일 수 있어 모두 합쳐 반환
      const texts = await _page.$$eval(FORM_ERROR_MESSAGE, (els) =>
        els.map((el) => (el.textContent ?? '').trim()).filter(Boolean),
      )
      return texts.join('\n')
    } catch {
      return ''
    }
  }

  async getToastMessage() {
    const { _page } = this.page
    try {
      const texts = await _page.$$eval(TOAST_MESSAGE, (els) =>
        els
          .map((el) => (el.textContent ?? '').trim())
          .filter(Boolean),
      )
      const filtered = texts.filter((t) => !isIgnorableToast(t))
      return filtered.join('\n')
    } catch {
      return ''
    }
  }

  async getErrorMessage() {
    const form = await this.getFormErrorMessage()
    if (form) return form
    const toast = await this.getToastMessage()
    return String(toast).trim()
  }

  async waitForErrorMessage(options = {}) {
    const timeout = options.timeout ?? DEFAULT_TIMEOUT_MS
    const interval = options.interval ?? DEFAULT_INTERVAL_MS
    const start = Date.now()

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const msg = await this.getErrorMessage()
      if (String(msg).trim()) return msg
      if (Date.now() - start >= timeout) return ''
      await new Promise((r) => setTimeout(r, interval))
    }
  }
}

