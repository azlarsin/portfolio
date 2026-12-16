import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const resumeFiles = {
  contact: '陈成-AI-Agent应用研发工程师-简历.pdf',
  preview: 'chen-cheng-ai-agent-preview.pdf',
  previous: 'resume-public.pdf',
}

const resumeBytes = (file: string) =>
  readFile(new URL(`../../../../output/pdf/${file}`, import.meta.url))

test('the résumé opens the new redacted preview and keeps both downloads distinct', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'pdfViewerEnabled', { value: true }))
  await page.goto('/resume#pdf-preview')
  const previewLink = page.getByRole('link', { name: '新窗口预览' })
  const previewUrl = await previewLink.getAttribute('href')
  const embedded = page.locator('#pdf-preview-content object')
  await expect(embedded).toHaveAttribute('data', `${previewUrl}#zoom=page-width`)
  await expect(embedded.locator('a')).toHaveAttribute('href', previewUrl!)
  const response = await page.request.get(previewUrl!)
  expect(await response.body()).toEqual(await resumeBytes(resumeFiles.preview))

  for (const [name, file, filename] of [
    ['下载简历 PDF', resumeFiles.contact, resumeFiles.contact],
    ['下载旧版（前端与全栈）', resumeFiles.previous, '陈成-前端技术负责人-全栈工程师-简历.pdf'],
  ]) {
    const link = page.getByRole('link', { name, exact: true })
    await expect(link).toBeInViewport()
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    expect(download.suggestedFilename()).toBe(filename)
    expect(await readFile(await download.path())).toEqual(await resumeBytes(file))
  }
  await page.getByRole('button', { name: '在线阅读' }).click()
  await expect(embedded).toHaveCount(0)
  await expect(page.locator('#resume-text')).toContainText('独立设计并开发对话前端、多智能体编排与任务调度服务')
  await page.getByRole('button', { name: 'PDF 预览' }).click()
  await expect(embedded).toBeVisible()
})

test('the mobile résumé and browsers without a PDF viewer open the current web edition', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'pdfViewerEnabled', { value: false }))
  await page.goto('/resume#pdf-preview')
  await expect(page.locator('#resume-text')).toBeVisible()
  await expect(page.locator('object')).toHaveCount(0)
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.getByRole('link', { name: '预览 PDF' })).toHaveAttribute('href', /chen-cheng-ai-agent-preview/)
  await expect(page.locator('.resume-actions a')).toHaveCount(2)
  await expect(page.locator('.resume-previous')).toBeInViewport()
  await page.addInitScript(() => localStorage.setItem('portfolio-language', 'en'))
  await page.goto('/resume')
  await expect(page.getByRole('link', { name: 'Download résumé PDF' })).toHaveAttribute('download', 'Chen-Cheng-AI-Agent-Engineer-Resume-CN.pdf')
  await expect(page.getByRole('link', { name: /Earlier PDF/ })).toHaveAttribute('download', 'Chen-Cheng-Frontend-Tech-Lead-Resume-CN.pdf')
  await expect(page.locator('#resume-text')).toContainText('task scheduling')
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
      const selected = await page.locator('.hero-actions .play-current').boundingBox()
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

test('meal walkthrough types the request, pauses mid-step, shows the order and replays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('.hero-kicker')).toHaveText('美餐运营后台 · 内部原型（已脱敏）')
  const hero = page.locator('.home-hero')
  const active = hero.locator('.scene-layer.is-lit .layer-label text:first-of-type')
  await page.getByRole('button', { name: '播放示意' }).click()
  await expect(hero).toHaveAttribute('data-stage', 'input')
  await page.getByRole('button', { name: '暂停' }).click()
  const clock = hero.locator('.command-track .current')
  await expect(clock).toHaveCSS('animation-play-state', 'paused')
  await expect(hero.locator('.command-text')).toHaveText('小陈今天午餐订了什么？')
  await page.getByRole('button', { name: '继续' }).click()
  await expect(active).toHaveText('查找员工')
  await expect(hero.locator('.scene-layer')).toHaveCount(3)
  await expect(active).toHaveText('今日午餐')
  const row = hero.locator('.page-track')
  await expect(row.locator('.page-title')).toHaveText(['早餐', '午餐', '晚餐'])
  await expect(row.locator('.page-target .page-title')).toHaveText('午餐')
  await expect(row).toHaveCSS('animation-name', 'page-scroll')
  await page.getByRole('button', { name: '暂停' }).click()
  await expect(row).toHaveCSS('animation-play-state', 'paused')
  await expect(row.locator('.page-target .page-size')).toHaveCSS('animation-play-state', 'paused')
  await page.getByRole('button', { name: '继续' }).click()
  await expect(active).toHaveText('餐品明细')
  await expect(row.locator('.page-title')).toHaveText(['订单概览', '支付记录', '餐品明细', '退款记录'])
  await expect(row.locator('.page-target .page-title')).toHaveText('餐品明细')
  await expect(hero.locator('.scene-layer.is-lit .layer-value')).toHaveText('3 / 4')
  await expect(hero.locator('.receipt-line')).toContainText('谷物能量碗¥38')
  await page.getByRole('button', { name: '重新播放' }).click()
  await expect(hero).toHaveAttribute('data-stage', 'input')
  await expect(hero.locator('.meal-receipt')).toHaveCount(0)
  await page.getByRole('link', { name: '读案例' }).click()
  await expect(page).toHaveURL(/work\/layered-agent$/)
  await page.locator('.case-facts summary').click()
  await expect(page.locator('.case-facts .tag-list')).toBeVisible()
})

test('hover to switch scenarios, interrupt a run and replay the selected case', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const hero = page.locator('.home-hero')
  const menu = hero.getByRole('group', { name: '切换演示案例' })
  const main = hero.locator('.play-current')
  await main.hover()
  await expect(menu.getByRole('button')).toHaveCount(3)
  await menu.getByRole('button', { name: /小唐/ }).click()
  await expect(menu).toBeHidden()
  await expect(hero.locator('.command-text')).toContainText('小唐')
  await hero.getByRole('button', { name: '暂停' }).click()
  await main.hover()
  await menu.getByRole('button', { name: /小林/ }).click()
  await expect(hero.locator('.command-text')).toContainText('小林')
  await expect(hero.locator('.scene-layer')).toHaveCount(2)
  await expect(hero.locator('.command-track i')).toHaveCount(3)
  await expect(hero.locator('.receipt-footer')).toContainText('合计餐费 ¥80', { timeout: 9500 })
  await expect(hero.locator('.receipt-line')).toHaveCount(2)
  await main.click()
  await expect(hero).toHaveAttribute('data-stage', 'input')
  await expect(hero.locator('.command-text')).toContainText('小林')
  await expect(hero.locator('.meal-receipt')).toHaveCount(0)
})

test('keyboard navigation, reduced motion steps and explicit system preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.goto('/')
  const switcher = page.getByRole('button', { name: '切换演示案例' })
  await switcher.focus()
  await switcher.press('ArrowUp')
  const last = page.getByRole('button', { name: /小唐/ })
  await expect(last).toBeFocused()
  await last.press('Escape')
  await expect(switcher).toBeFocused()
  await expect(switcher).toHaveAttribute('aria-expanded', 'false')
  await switcher.press('ArrowUp')
  await expect(last).toBeFocused()
  await last.press('Enter')
  const next = page.getByRole('button', { name: '下一步' })
  const hero = page.locator('.home-hero')
  await expect(hero).toHaveAttribute('data-stage', 'employee')
  await expect(hero.locator('.scene-layer')).toHaveCount(4)
  await expect(hero.locator('.scene-status')).toContainText('01 / 04')
  await next.click()
  await expect(hero).toHaveAttribute('data-stage', 'filter')
  await expect(hero.locator('.page-track')).toHaveCSS('animation-name', 'none')
  await expect(hero.locator('.page-target .page-title')).toHaveText('晚餐')
  await next.click()
  await expect(hero).toHaveAttribute('data-stage', 'order')
  await expect(hero.locator('.page-target .page-title')).toHaveText('退款记录')
  await next.click()
  await expect(hero).toHaveAttribute('data-stage', 'refund')
  await expect(hero.locator('.scene-status')).toContainText('04 / 04')
  await next.click()
  await expect(hero.locator('.meal-receipt')).toContainText('已退款')
  await expect(hero.locator('.meal-receipt')).toContainText('晚餐套餐')
  await page.getByRole('button', { name: '系统', exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test.describe('touch menu', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('the arrow opens and closes independently from playback', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('portfolio-language', 'en'))
    await page.goto('/')
    const arrow = page.getByRole('button', { name: 'Choose a demo' })
    await arrow.tap()
    await expect(arrow).toHaveAttribute('aria-expanded', 'true')
    await page.locator('h1').tap()
    await expect(arrow).toHaveAttribute('aria-expanded', 'false')
    await arrow.tap()
    await page.getByRole('button', { name: /Lin’s lunch/ }).tap()
    await expect(page.locator('.command-text')).toContainText('Lin’s lunch')
    await expect(page.locator('.home-hero')).toHaveAttribute('data-stage', 'input')
    await expect(arrow).toHaveAttribute('aria-expanded', 'false')
  })
})

test('project covers animate independently on hover and keep playback separate from navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const cards = page.locator('.project-preview')
  await expect(cards).toHaveCount(3)
  for (const [index, effect] of ['task-flow', 'voice-pulse', 'switch-route'].entries()) {
    const card = cards.nth(index)
    const motion = card.locator('.cover-motion').first()
    const control = card.getByRole('button')
    await expect(motion).toHaveCSS('animation-name', effect)
    await expect(motion).toHaveCSS('animation-play-state', 'paused')
    await expect(control).toHaveCSS('opacity', '0')
    await card.locator('.case-cover').hover()
    await expect(motion).toHaveCSS('animation-play-state', 'running')
    await expect(control).toHaveCSS('opacity', '1')
    await expect(control).toHaveAccessibleName(/暂停封面动画/)
    await control.click()
    await expect(motion).toHaveCSS('animation-play-state', 'paused')
    await expect(control).toHaveAccessibleName(/播放封面动画/)
    await control.click()
    await expect(motion).toHaveCSS('animation-play-state', 'running')
    await page.locator('#agent-work-title').hover()
    await expect(motion).toHaveCSS('animation-play-state', 'paused')
    await expect(control).toHaveCSS('opacity', '0')
  }
  await cards.nth(1).getByRole('link').click()
  await expect(page).toHaveURL(/work\/telliary$/)
  await expect(page.locator('.case-opening .wave-bar').first()).toHaveCSS('animation-name', 'none')
})

test('reduced motion prevents cover autoplay but allows explicit keyboard playback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = page.locator('.project-preview').first()
  const motion = card.locator('.cover-motion').first()
  await card.hover()
  await expect(motion).toHaveCSS('animation-play-state', 'paused')
  await page.locator('#agent-work-title').hover()
  await card.getByRole('link').focus()
  await page.keyboard.press('Tab')
  const control = card.getByRole('button')
  await expect(control).toBeFocused()
  await expect(control).toHaveCSS('opacity', '1')
  await control.press('Space')
  await expect(motion).toHaveCSS('animation-play-state', 'running')
  await expect(motion).toHaveCSS('animation-iteration-count', 'infinite')
  await control.press('Tab')
  await expect(motion).toHaveCSS('animation-play-state', 'paused')
})

test.describe('touch project cards', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('the visible cover button toggles playback without opening the case', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('portfolio-language', 'en'))
    await page.goto('/')
    const card = page.locator('.project-preview').last()
    const button = card.getByRole('button')
    await expect(button).toHaveCSS('opacity', '1')
    await expect(button).toHaveAccessibleName(/Play preview/)
    await button.tap()
    await expect(card).toHaveAttribute('data-playing', 'true')
    await expect(button).toHaveAccessibleName(/Pause preview/)
    await button.tap()
    await expect(card).toHaveAttribute('data-playing', 'false')
    await expect(page).toHaveURL(/\/$/)
  })
})

test('workspace case shows the September start date in both languages without a duplicate badge', async ({ page }) => {
  await page.goto('/work/intelligent-workspace')
  for (const selector of ['.case-byline', '#context header span']) {
    await expect(page.locator(selector)).toHaveText('2026.9 月 起')
  }
  await page.locator('.topbar-preferences').getByRole('button', { name: 'EN', exact: true }).click()
  await expect(page.locator('.case-byline')).toHaveText('Since September 2026')
  await expect(page.locator('#context header span')).toHaveText('Since September 2026')
})
