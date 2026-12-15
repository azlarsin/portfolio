import { test, expect } from '@playwright/test'

test('the résumé preview and contact download use their respective PDFs', async ({ page }) => {
  await page.goto('/resume#pdf-preview')
  const previewLink = page.getByRole('link', { name: '新窗口预览' })
  await expect(previewLink).toHaveAttribute('href', /resume-preview[^/]*\.pdf$/)
  const previewUrl = await previewLink.getAttribute('href')
  const embedded = page.locator('#pdf-preview-content object')
  await expect(embedded).toHaveAttribute('data', `${previewUrl}#zoom=page-width`)
  await expect(embedded.locator('a')).toHaveAttribute('href', previewUrl!)

  const download = page.getByRole('link', { name: '下载含联系方式的简历' })
  await expect(download).toHaveAttribute('href', /resume-public[^/]*\.pdf$/)
  const [file] = await Promise.all([page.waitForEvent('download'), download.click()])
  expect(await file.failure()).toBeNull()
})

test('mobile navigation contains focus, restores it on dismissal, and closes on resize', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: '打开导航', exact: true })
  const dialog = page.getByRole('dialog', { name: '主导航' })
  await menu.click()
  await expect(dialog).toBeVisible()
  for (let index = 0; index < 24; index++) {
    await page.keyboard.press('Tab')
    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(menu).toBeFocused()
  await menu.click()
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(dialog).not.toBeVisible()
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '职业经历', exact: true })
    .click()
  await expect(page).toHaveURL(/\/experience$/)
  await expect(page.locator('main h1')).toBeFocused()
})

test('mobile navigation links and preference controls remain usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: '打开导航', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '深色', exact: true }).click()
  await dialog.getByRole('button', { name: 'EN', exact: true }).click()
  await dialog
    .getByRole('link', { name: 'Personal Projects', exact: true })
    .click()
  await expect(dialog).not.toBeVisible()
  await expect(page).toHaveURL(/\/archive$/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('main h1')).toHaveText('Personal Projects')
})

test('theme controls stay synchronized between mobile and desktop navigation', async ({
  page,
}) => {
  await page.goto('/')
  await page
    .locator('.topbar-preferences')
    .getByRole('button', { name: '深色', exact: true })
    .click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: '打开导航', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(
    dialog.getByRole('button', { name: '深色', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('button', { name: '浅色', exact: true }).click()
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(dialog).not.toBeVisible()
  await expect(
    page
      .locator('.topbar-preferences')
      .getByRole('button', { name: '浅色', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('blocked browser storage does not prevent rendering or theme selection', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('.site-wordmark')).toContainText('陈成')
  await expect(page.locator('main h1')).toContainText('Layered Route')
  await page
    .locator('.topbar-preferences')
    .getByRole('button', { name: '深色', exact: true })
    .click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(errors).toEqual([])
})

test('chapter links remain below the header and track long chapters while scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/work/meican-platform#platform-shell')
  const chapter = page.locator('#platform-shell')
  await expect(
    page.locator('.case-toc [aria-current="location"]'),
  ).toHaveAttribute('href', '/work/meican-platform#platform-shell')
  const rect = await chapter.boundingBox()
  expect(rect?.y).toBeGreaterThanOrEqual(76)
  await page.evaluate(() => window.scrollBy(0, 160))
  await expect(
    page.locator('.case-toc [aria-current="location"]'),
  ).toHaveAttribute('href', '/work/meican-platform#platform-shell')
})

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`home and case content fit at ${width}px in both languages`, async ({
    page,
  }) => {
    const height = width === 320 ? 568 : 900
    await page.setViewportSize({ width, height })
    for (const language of ['zh', 'en']) {
      await page.addInitScript(
        (value) => localStorage.setItem('portfolio-language', value),
        language,
      )
      await page.goto('/')
      const selected = await page.locator('.hero-actions button').boundingBox()
      expect(selected?.y).toBeLessThan(height - 20)
      for (const route of [
        '/',
        '/work/meican-platform',
        '/archive',
        '/resume',
      ]) {
        if (route !== '/') await page.goto(route)
        await expect(page.locator('main h1')).toBeVisible()
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width)
        expect(
          await page.locator('main').evaluate((main) =>
            [...main.querySelectorAll('*')]
              .filter((element) => {
                const rect = element.getBoundingClientRect()
                return (
                  rect.width > 0 &&
                  (rect.right > innerWidth + 1 || rect.left < -1)
                )
              })
              .map((element) => element.className),
          ),
        ).toEqual([])
      }
    }
  })
}

test('the three layers play on request and can pause, resume and replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const active = page.locator('.scene-layer.is-lit text')
  await expect(active).toHaveText('用餐计划')
  await page.getByRole('button', { name: '播放示意' }).click()
  await page.getByRole('button', { name: '暂停' }).click()
  await expect(active).toHaveText('查找客户')
  await page.getByRole('button', { name: '继续' }).click()
  await expect(active).toHaveText('客户详情')
  await expect(active).toHaveText('用餐计划')
  await page.getByRole('button', { name: '重新播放' }).click()
  await expect(active).toHaveText('查找客户')
  await page.getByRole('link', { name: '读案例' }).click()
  await expect(page).toHaveURL(/work\/layered-agent$/)
  await page.locator('.case-facts summary').click()
  await expect(page.locator('.case-facts .tag-list')).toBeVisible()
})

test('reduced motion uses manual steps and explicit system preference survives reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.goto('/')
  await page.getByRole('button', { name: '播放示意' }).click()
  await expect(page.locator('.scene-layer.is-lit text')).toHaveText('查找客户')
  await page.getByRole('button', { name: '下一步' }).click()
  await expect(page.locator('.scene-layer.is-lit text')).toHaveText('客户详情')
  await page.getByRole('button', { name: '下一步' }).click()
  await expect(page.locator('.scene-layer.is-lit text')).toHaveText('用餐计划')
  await page.getByRole('button', { name: '系统', exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})
