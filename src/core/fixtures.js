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
