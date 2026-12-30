import { expect, test, type Page } from '@playwright/test'

interface ErrorBucket {
  consoleErrors: string[]
  pageErrors: string[]
  failedRequests: string[]
}

function attachErrorMonitors(page: Page): ErrorBucket {
  const bucket: ErrorBucket = {
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
  }

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      bucket.consoleErrors.push(msg.text())
    }
  })

  page.on('pageerror', (err) => {
    bucket.pageErrors.push(err.message)
  })

  page.on('response', (response) => {
    if (response.status() >= 400) {
      bucket.failedRequests.push(`${response.status()} ${response.url()}`)
    }
  })

  return bucket
}

function assertNoRuntimeErrors(bucket: ErrorBucket): void {
  expect(bucket.consoleErrors, 'Console errors must be 0').toEqual([])
  expect(bucket.pageErrors, 'Uncaught page errors must be 0').toEqual([])
  expect(bucket.failedRequests, 'Failed HTTP requests must be 0').toEqual([])
}

async function waitForPreloaderDismissed(page: Page): Promise<void> {
  const preloaderText = page.getByText('正在進入山境')

  await preloaderText.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {
    // 若同 Session 已略過 Preloader 則直接通過
  })
}

async function waitForCurtainIdle(page: Page): Promise<void> {
  await expect(page.locator('[data-curtain-phase]')).toHaveAttribute('data-curtain-phase', 'idle')
}

async function assertVisualHealth(
  page: Page,
  expectedSurface: 'dark' | 'light'
): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))

  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth)

  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll('img'))

          return imgs
            .filter((img) => {
              const style = window.getComputedStyle(img)
              const rect = img.getBoundingClientRect()
              const isInViewport = rect.top < window.innerHeight + 120 && rect.bottom > -120
              const isEager = img.getAttribute('loading') !== 'lazy'

              return (
                style.visibility !== 'hidden' &&
                style.opacity !== '0' &&
                rect.width > 0 &&
                (isInViewport || isEager)
              )
            })
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.getAttribute('src') ?? 'unknown')
        }),
      { message: 'All active viewport images must load cleanly', timeout: 5_000 }
    )
    .toEqual([])

  const headerMetrics = await page.evaluate(() => {
    const header = document.querySelector('header')

    if (!header) {
      return null
    }
    const headerRect = header.getBoundingClientRect()
    const buttons = Array.from(header.querySelectorAll('button')).filter((btn) => {
      const rect = btn.getBoundingClientRect()

      return rect.width > 0 && rect.height > 0
    })

    const clippedButtons = buttons
      .filter((btn) => {
        const rect = btn.getBoundingClientRect()

        return (
          rect.top < headerRect.top - 2 ||
          rect.bottom > headerRect.bottom + 2 ||
          rect.height > 48
        )
      })
      .map((btn) => `${btn.textContent?.trim()} (${Math.round(btn.getBoundingClientRect().height)}px)`)

    return {
      height: Math.round(headerRect.height),
      clippedButtons,
    }
  })

  expect(headerMetrics).not.toBeNull()
  if (headerMetrics) {
    expect(headerMetrics.height).toBeLessThanOrEqual(76)
    expect(headerMetrics.clippedButtons).toEqual([])
  }

  const expectedColor = expectedSurface === 'light' ? 'rgb(26, 24, 21)' : 'rgb(242, 237, 228)'

  await expect(page.getByRole('banner')).toHaveCSS('color', expectedColor)
}

async function scrollToSectionOffset(
  page: Page,
  selector: string,
  viewportRatio: number
): Promise<void> {
  await page.evaluate(
    ({ sel, ratio }) => {
      const el = document.querySelector(sel)

      if (!el) {
        return
      }
      const top = el.getBoundingClientRect().top + window.scrollY

      window.scrollTo({ top: Math.max(0, top + Math.round(window.innerHeight * ratio)), behavior: 'auto' })
    },
    { sel: selector, ratio: viewportRatio }
  )
}

async function verifyHeroAndMountainStage(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: 'MONTERRA' })).toBeVisible()
  await assertVisualHealth(page, 'light')
  await page.screenshot({ path: 'e2e-results/desktop-hero.png' })

  const heroFrameHud = page.getByTestId('hero-frame-hud')

  await page.evaluate(() => window.scrollTo({ top: Math.round(window.innerHeight * 1.45), behavior: 'auto' }))
  await page.waitForTimeout(400)
  await expect(heroFrameHud).not.toContainText('FRAME 000')
  await page.screenshot({ path: 'e2e-results/desktop-hero-sandwich.png' })

  await page.evaluate(() => window.scrollTo({ top: Math.round(window.innerHeight * 2.38), behavior: 'auto' }))
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'e2e-results/desktop-hero-birds.png' })

  const mountainSection = page.locator('#mountain-3d')

  await mountainSection.scrollIntoViewIfNeeded()
  await expect(page.getByRole('heading', { name: '立體群山，隨捲環繞' })).toBeVisible()
  const azimuthEl = page.getByTestId('mountain-azimuth')
  const initialAzimuth = (await azimuthEl.textContent()) ?? ''

  await page.waitForTimeout(350)
  await page.screenshot({ path: 'e2e-results/desktop-3d-mountain-start.png' })

  await scrollToSectionOffset(page, '#mountain-3d', 0.72)
  await page.waitForTimeout(550)
  const rotatedAzimuth = (await azimuthEl.textContent()) ?? ''

  expect(rotatedAzimuth).not.toBe(initialAzimuth)
  await page.screenshot({ path: 'e2e-results/desktop-3d-mountain-rotated.png' })
}

async function verifyOpticalIntersectionStage(page: Page): Promise<void> {
  await scrollToSectionOffset(page, '#optical-intersection', -0.45)
  await expect(page.getByRole('heading', { name: '雙層光柵，交集顯像' })).toBeVisible()
  const focusHud = page.getByTestId('optical-focus')

  await page.waitForTimeout(350)
  const startFocusText = (await focusHud.textContent()) ?? ''

  await page.screenshot({ path: 'e2e-results/desktop-optical-start.png' })

  await scrollToSectionOffset(page, '#optical-intersection', -0.16)
  await page.waitForTimeout(400)
  const midFocusText = (await focusHud.textContent()) ?? ''

  expect(midFocusText).not.toBe(startFocusText)
  await page.screenshot({ path: 'e2e-results/desktop-optical-intersection.png' })

  await scrollToSectionOffset(page, '#optical-intersection', 0.24)
  await page.waitForTimeout(400)
  const endFocusText = (await focusHud.textContent()) ?? ''

  expect(endFocusText).not.toBe(midFocusText)
  await page.screenshot({ path: 'e2e-results/desktop-optical-shifted.png' })

  await scrollToSectionOffset(page, '#optical-intersection', 1.15)
  await page.waitForTimeout(400)
  await expect(focusHud).toContainText('COLOR 100%')
  const opticalTitleBox = await page.getByRole('heading', { name: '雙層光柵，交集顯像' }).boundingBox()

  expect(opticalTitleBox).not.toBeNull()
  if (opticalTitleBox) {
    expect(opticalTitleBox.y).toBeGreaterThanOrEqual(70)
  }
  await page.screenshot({ path: 'e2e-results/desktop-optical-color.png' })

  await page.getByRole('button', { name: /02 · 懸挑行館/ }).click()
  await page.getByRole('button', { name: '正負反相' }).click()
  await page.waitForTimeout(350)
  await page.screenshot({ path: 'e2e-results/desktop-optical-inverted.png' })
}

async function verifyExperienceLocationAndSeasons(page: Page): Promise<void> {
  const expHeading = page.getByRole('heading', { name: '為什麼旅人總在山裡流連忘返' })

  await expHeading.scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollBy({ top: -180, behavior: 'auto' }))
  await page.waitForTimeout(250)
  await page.screenshot({ path: 'e2e-results/desktop-mist-bridge.png' })
  const headingBox = await expHeading.boundingBox()

  expect(headingBox).not.toBeNull()
  if (headingBox) {
    expect(headingBox.height).toBeLessThanOrEqual(84)
  }

  const locationSection = page.locator('#location-overlap')

  await locationSection.scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  const initialLocationTitle = (await page.getByTestId('location-active-title').textContent()) ?? ''

  await page.screenshot({ path: 'e2e-results/desktop-location-top.png' })
  await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'auto' }))
  await page.waitForTimeout(350)
  await page.getByRole('button', { name: '下一個地標' }).click()
  await page.waitForTimeout(400)
  const nextLocationTitle = (await page.getByTestId('location-active-title').textContent()) ?? ''

  expect(nextLocationTitle).not.toBe(initialLocationTitle)
  await page.screenshot({ path: 'e2e-results/desktop-location-overlap.png' })

  const winterBtn = page.getByRole('button', { name: '冬韻霜雪' })

  await winterBtn.scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollBy({ top: -320, behavior: 'auto' }))
  await page.waitForTimeout(300)
  await page.screenshot({ path: 'e2e-results/desktop-treeline-bridge.png' })

  await winterBtn.scrollIntoViewIfNeeded()
  await winterBtn.click()
  await expect(page.getByText('1°C — 10°C')).toBeVisible()
  await page.waitForTimeout(350)
  await page.screenshot({ path: 'e2e-results/desktop-seasons-slats.png' })

  await page.evaluate(() => window.scrollBy({ top: 460, behavior: 'auto' }))
  await page.waitForTimeout(350)
  await page.screenshot({ path: 'e2e-results/desktop-treeline-dark-to-light.png' })
}

async function verifyStaysFooterAndLocale(page: Page): Promise<void> {
  const cloudTab = page.getByRole('button', { name: /懸挑雲端行館/ })

  await cloudTab.scrollIntoViewIfNeeded()
  await cloudTab.click()
  await expect(page.getByText('NT$ 36,500')).toBeVisible()
  await page.getByRole('button', { name: 'Next photo' }).click()
  await expect(page.getByText('02 / 03')).toBeVisible()

  const footer = page.locator('footer')

  await footer.scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  await page.screenshot({ path: 'e2e-results/desktop-footer-slats.png' })

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: 'EN', exact: true }).click()
  await expect(page.getByRole('button', { name: /Explore Residences/ })).toBeVisible()
  await page.getByRole('button', { name: '繁中', exact: true }).click()
  await expect(page.getByRole('button', { name: /探索獨棟山屋/ })).toBeVisible()
}

test.describe('MONTERRA 逐山莊園 — 光柵交集顯像與 E2E 畫面驗收', () => {
  test('Desktop (1440x900) 雙層光柵交集顯像、雙季交錯畫布與正負反相 Footer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const errors = attachErrorMonitors(page)

    await page.goto('/')
    await waitForPreloaderDismissed(page)

    await verifyHeroAndMountainStage(page)
    await verifyOpticalIntersectionStage(page)
    await verifyExperienceLocationAndSeasons(page)
    await verifyStaysFooterAndLocale(page)

    assertNoRuntimeErrors(errors)
  })

  test('Desktop (1440x900) 240 格百葉換場、所有次頁對比與預約抽屜表單', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const errors = attachErrorMonitors(page)

    await page.goto('/')
    await waitForPreloaderDismissed(page)

    await page.getByRole('button', { name: '選單' }).click()
    await page.getByRole('button', { name: /03\s*山岳行旅/ }).click()
    await page.waitForURL('**/expeditions')
    await waitForCurtainIdle(page)
    await expect(page.getByRole('heading', { level: 1, name: '山岳行旅與季節路線' })).toBeVisible()
    await page.getByRole('button', { name: /ROUTE 02/ }).click()
    await expect(page.getByText('5.2 km').first()).toBeVisible()
    await assertVisualHealth(page, 'dark')

    await page.getByRole('banner').getByRole('button', { name: '獨棟山屋' }).click()
    await page.waitForURL('**/stays')
    await waitForCurtainIdle(page)
    await expect(page.getByRole('heading', { level: 1, name: '獨棟山屋全系列' })).toBeVisible()
    await assertVisualHealth(page, 'light')

    await page.getByRole('heading', { name: '稜線觀雲別墅' }).click()
    await page.waitForURL('**/stays/ridge-horizon-villa')
    await waitForCurtainIdle(page)
    await expect(page.getByText('建築與空間筆記')).toBeVisible()
    await assertVisualHealth(page, 'light')

    await page.getByRole('banner').getByRole('button', { name: '山岳旅誌' }).click()
    await page.waitForURL('**/journal')
    await waitForCurtainIdle(page)
    await assertVisualHealth(page, 'light')

    await page.getByRole('banner').getByRole('button', { name: '行旅預約' }).click()
    await page.getByRole('button', { name: '送出行程諮詢' }).click()
    await expect(page.getByText('請完整填寫姓名與有效電子信箱。')).toBeVisible()
    await page.getByPlaceholder('請輸入姓名').fill('林山行')
    await page.getByPlaceholder('you@example.com').fill('traveler@monterra.tw')
    await page.getByRole('button', { name: '送出行程諮詢' }).click()
    await expect(page.getByText('已收到你的山居諮詢')).toBeVisible()
    await page.getByRole('button', { name: '返回瀏覽莊園' }).click()

    assertNoRuntimeErrors(errors)
  })

  test('Mobile (390x844) 首頁與淺底次頁零溢位、單行導覽列與高對比檢查', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const errors = attachErrorMonitors(page)

    await page.goto('/')
    await waitForPreloaderDismissed(page)
    await expect(page.getByRole('heading', { level: 1, name: 'MONTERRA' })).toBeVisible()
    await assertVisualHealth(page, 'light')
    await page.screenshot({ path: 'e2e-results/mobile-hero.png' })

    await page.goto('/stays')
    await waitForPreloaderDismissed(page)
    await expect(page.getByRole('heading', { level: 1, name: '獨棟山屋全系列' })).toBeVisible()
    await assertVisualHealth(page, 'light')
    await page.screenshot({ path: 'e2e-results/mobile-stays.png' })

    assertNoRuntimeErrors(errors)
  })
})
