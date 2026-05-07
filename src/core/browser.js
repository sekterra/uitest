import fs from 'node:fs'
import config from '../../config.js'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

function validateConfig() {
  const mode = config?.mode
  if (mode !== 'web' && mode !== 'mobile') {
    throw new Error(
      [
        'config.js 설정 오류: mode 값이 올바르지 않습니다.',
        `- 기대값: "web" | "mobile"`,
        `- 실제값: ${JSON.stringify(mode)}`,
      ].join('\n'),
    )
  }

  const url = config?.serviceUrl?.[mode]
  if (!url || !String(url).trim()) {
    throw new Error(
      [
        'config.js 설정 오류: 테스트 대상 서비스 URL이 비어있습니다.',
        `- 현재 mode: ${mode}`,
        `- 설정 위치: config.serviceUrl.${mode}`,
      ].join('\n'),
    )
  }

  const edgePath = config?.edgeExecutablePath
  if (!edgePath || !String(edgePath).trim()) {
    throw new Error(
      [
        'config.js 설정 오류: Edge 실행 경로가 비어있습니다.',
        `- 설정 위치: config.edgeExecutablePath`,
      ].join('\n'),
    )
  }
}

let _browser = null
let _launching = null

function resolveExecutablePath() {
  if (fs.existsSync(CHROME_PATH)) return CHROME_PATH

  const edgePath = config?.edgeExecutablePath
  if (edgePath && fs.existsSync(edgePath)) return edgePath

  const msg = [
    '실행 가능한 브라우저를 찾지 못했습니다.',
    `- Chrome: ${CHROME_PATH}`,
    `- Edge(config): ${edgePath || '(미설정)'}`,
  ].join('\n')
  throw new Error(msg)
}

async function importPuppeteer() {
  try {
    const mod = await import('puppeteer')
    return mod.default ?? mod
  } catch (e) {
    const hint = [
      'puppeteer 모듈을 불러오지 못했습니다.',
      '이 프로젝트는 Chromium 다운로드 없이 시스템 Chrome/Edge를 사용합니다.',
      '의존성에 puppeteer가 설치되어 있는지 확인해주세요.',
      '',
      `원본 에러: ${e?.message ?? e}`,
    ].join('\n')
    throw new Error(hint)
  }
}

export async function launch() {
  if (_browser) return _browser
  if (_launching) return _launching

  _launching = (async () => {
    validateConfig()
    const puppeteer = await importPuppeteer()
    const executablePath = resolveExecutablePath()

    const browser = await puppeteer.launch({
      headless: config?.headless ?? false,
      executablePath,
    })

    _browser = browser
    return browser
  })()

  try {
    return await _launching
  } finally {
    _launching = null
  }
}

export async function close() {
  if (!_browser) return
  const b = _browser
  _browser = null
  await b.close()
}

export async function newPage(browser, context) {
  validateConfig()

  const ctx = context ?? (await (typeof browser.createBrowserContext === 'function'
    ? browser.createBrowserContext()
    : browser.createIncognitoBrowserContext()))

  const page = await ctx.newPage()

  const timeout = config?.defaultTimeoutMs ?? 10_000
  if (typeof page.setDefaultTimeout === 'function') {
    page.setDefaultTimeout(timeout)
  }
  if (typeof page.setDefaultNavigationTimeout === 'function') {
    page.setDefaultNavigationTimeout(timeout)
  }

  if (config.mode === 'mobile') {
    const vp = config?.mobile?.viewport
    const ua = config?.mobile?.userAgent

    if (!vp?.width || !vp?.height) {
      throw new Error(
        [
          'config.js 설정 오류: mobile.viewport가 올바르지 않습니다.',
          `- 실제값: ${JSON.stringify(vp)}`,
        ].join('\n'),
      )
    }
    if (!ua || !String(ua).trim()) {
      throw new Error(
        [
          'config.js 설정 오류: mobile.userAgent가 비어있습니다.',
          `- 설정 위치: config.mobile.userAgent`,
        ].join('\n'),
      )
    }

    await page.setViewport({ width: vp.width, height: vp.height })
    await page.setUserAgent(String(ua))
  }

  return { context: ctx, page }
}
