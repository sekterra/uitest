import fs from 'node:fs'
import path from 'node:path'
import config from '../../config.js'
import { launch, newPage } from './browser.js'
import { Page } from './page.js'

export async function createBrowser() {
  const browser = await launch()
  const { context, page: puppeteerPage } = await newPage(browser)
  const page = new Page(puppeteerPage)
  // 테스트 종료 시 컨텍스트 정리를 위해 노출(공식 API는 아니지만 내부적으로 사용)
  page._context = context
  return { browser, page }
}

export function saveSession(cookies) {
  const absSession = path.resolve(process.cwd(), config.sessionPath)
  const dir = path.dirname(absSession)
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(absSession, JSON.stringify(cookies, null, 2), 'utf8')
    console.log(`세션 저장 성공: ${config.sessionPath}`)
  } catch (e) {
    console.error(`세션 저장 실패: ${e?.message ?? e}`)
    throw e
  }
}

export async function createAuthenticatedBrowser() {
  const { browser, page } = await createBrowser()
  const absSession = path.resolve(process.cwd(), config.sessionPath)
  if (!fs.existsSync(absSession)) {
    throw new Error('세션 파일이 없습니다. login.spec.js를 먼저 실행하세요.')
  }
  const cookies = JSON.parse(fs.readFileSync(absSession, 'utf8'))
  await page.setCookie(...cookies)
  return { browser, page }
}

export function loadFixture(screenPath) {
  const normalized = String(screenPath).replace(/\\/g, '/')
  const relPath = `fixtures/data/${normalized}.json`
  const absPath = path.resolve(process.cwd(), relPath)
  if (!fs.existsSync(absPath)) {
    throw new Error(`Fixture 파일을 찾을 수 없습니다: ${relPath}`)
  }
  return JSON.parse(fs.readFileSync(absPath, 'utf8'))
}

const LIVE_PLACEHOLDER_RE = /^__LIVE__(.+)$/

export function resolveLiveData(fixture, liveValues) {
  const unreplaced = []

  function walk(node) {
    if (node === null || node === undefined) return node
    if (typeof node === 'string') {
      const m = node.match(LIVE_PLACEHOLDER_RE)
      if (m) {
        const key = m[1]
        if (Object.prototype.hasOwnProperty.call(liveValues, key)) {
          return liveValues[key]
        }
        unreplaced.push(node)
        return node
      }
      return node
    }
    if (Array.isArray(node)) {
      return node.map((item) => walk(item))
    }
    if (typeof node === 'object') {
      const out = {}
      for (const k of Object.keys(node)) {
        out[k] = walk(node[k])
      }
      return out
    }
    return node
  }

  const result = walk(structuredClone(fixture))
  if (unreplaced.length > 0) {
    const unique = [...new Set(unreplaced)]
    console.warn(`[resolveLiveData] 치환되지 않은 __LIVE__ 값: ${unique.join(', ')}`)
  }
  return result
}
