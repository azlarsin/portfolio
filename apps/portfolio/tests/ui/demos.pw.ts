import { readFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'

const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  errors.set(page, [])
  page.on('pageerror', (error) => errors.get(page)!.push(error.message))
  await page.setViewportSize({ width: 1440, height: 1000 })
})
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]))

async function openDemo(page: Page, experience: string) {
  await page.goto(`/demo?experience=${experience}`)
  return page.frameLocator('.demo-player-stage > iframe')
}

test('Poke saves a draft, round-trips a file, and preserves edits on invalid import', async ({ page }) => {
  const editor = await openDemo(page, 'poke-prototype-editor')
  const text = editor.locator('[data-prop="text"]')
  await text.fill('打开我的详情')
  await text.press('Tab')
  await editor.locator('[data-command="save"]').click()
  await expect(editor.locator('#toast')).toContainText('已保存到本机')
  await page.reload()
  await expect(text).toHaveValue('打开我的详情')

  const downloaded = page.waitForEvent('download')
  await editor.locator('[data-command="export"]').click()
  const download = await downloaded
  expect(download.suggestedFilename()).toBe('poke-project.json')
  const contents = await readFile((await download.path())!)
  const document = JSON.parse(contents.toString())
  expect(document.document.interactionEvents).toHaveLength(1)
  expect(document.document.elements.find((element: { id: string }) => element.id === 'cta').text).toBe('打开我的详情')

  await editor.locator('#resetExample').click()
  await editor.locator('#confirmOk').click()
  await expect(text).toHaveValue('打开详情 →')
  await editor.locator('#documentFile').setInputFiles({ name: 'project.json', mimeType: 'application/json', buffer: contents })
  await editor.locator('#confirmOk').click()
  await expect(text).toHaveValue('打开我的详情')
  await editor.locator('#documentFile').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await expect(editor.locator('#toast')).toContainText('当前画布未改变')
  await expect(text).toHaveValue('打开我的详情')

  document.document.interactionEvents[0].elementActions[0].targetId = 'missing-element'
  await editor.locator('#documentFile').setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(document)) })
  await expect(editor.locator('#toast')).toContainText('未替换当前画布')
  await expect(text).toHaveValue('打开我的详情')
  await editor.locator('#undo').click()
  await expect(text).toHaveValue('打开详情 →')
})

test('Poke reports unavailable storage and keeps export usable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError') } })
  })
  const editor = await openDemo(page, 'poke-prototype-editor')
  await editor.locator('[data-command="save"]').click()
  await expect(editor.locator('#toast')).toContainText('当前浏览器无法保存')
  const downloaded = page.waitForEvent('download')
  await editor.locator('[data-command="export"]').click()
  expect((await downloaded).suggestedFilename()).toBe('poke-project.json')
})

test('Poke preview runs its default interaction and returns to the first page', async ({ page }) => {
  const editor = await openDemo(page, 'poke-prototype-editor')
  await editor.locator('#preview').click()
  const preview = editor.frameLocator('#previewLiveFrame')
  await preview.locator('[data-element-id="cta"]').click()
  await expect(preview.locator('[data-page-id="details"]')).toBeVisible()
  await preview.locator('[data-element-id="details-back"]').click()
  await expect(preview.locator('[data-page-id="home"]')).toBeVisible()
})

test('Poke offers a working prototype on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const editor = await openDemo(page, 'poke-prototype-editor')
  await editor.locator('#mobilePreview').click()
  await editor.locator('[data-element-id="cta"]').click()
  await expect(editor.locator('[data-page-id="details"]')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('the platform case opens a five-layer order editor and restores it on refresh', async ({ page }) => {
  await page.goto('/work/meican-platform#page-delivery')
  const link = page.locator('#page-delivery').getByRole('link', { name: '体验五层路由重建' })
  await expect(link.locator('..')).toContainText('逐层恢复页面栈和查询条件')
  await link.click()
  const lab = page.frameLocator('.demo-player-stage > iframe')
  const editor = lab.locator('[data-surface-id="/product/1/order/2/edit"]')
  await expect(editor).toBeVisible()
  await expect(lab.locator('.agent-panel')).toBeHidden()
  await expect(lab.locator('[data-reconstructible="true"]')).toHaveCount(5)
  await page.reload()
  await expect(editor).toBeVisible()
  await expect(lab.locator('[data-reconstructible="true"]')).toHaveCount(5)
  await expect(lab.locator('.agent-panel')).toBeHidden()
  await lab.getByRole('button', { name: '折叠 Routes' }).click()
  await lab.locator('.route-rail-collapsed-status').click()
  await lab.getByRole('group', { name: '当前页面栈' }).getByRole('button', { name: /03 Product 1/ }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/1/orders')
})

test('Agent asks for the missing product and opens the chosen product', async ({ page }) => {
  const lab = await openDemo(page, 'layered-route-agent')
  await expect(lab.locator('.agent-panel')).toBeVisible()
  await lab.locator('#agent-command').fill('打开订单 2')
  await lab.getByRole('button', { name: '查看步骤', exact: true }).click()
  await expect(lab.locator('.agent-clarification')).toContainText('哪个产品')
  await expect(lab.locator('.agent-clarification')).not.toContainText('99%')
  await lab.locator('.agent-clarification').getByRole('button', { name: 'Product 2', exact: true }).click()
  await lab.getByRole('button', { name: '运行任务', exact: true }).click()
  await expect(lab.getByRole('button', { name: '查看页面', exact: true })).toBeVisible({ timeout: 20_000 })
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/2/order/2')
  await lab.getByRole('button', { name: '查看页面', exact: true }).click()
  await expect(lab.locator('[data-surface-id="/product/2/order/2"][data-reconstructible="true"]')).toBeVisible()
})

test('running an order task clears the previous stack before the first planning steps', async ({ page }) => {
  const edit = '/product/1/order/2/edit'
  const paid = '/product/1/orders/paid/order/1'
  await page.goto(`/demo?experience=layered-route-agent&lab=${encodeURIComponent(edit)}`)
  const lab = page.frameLocator('.demo-player-stage > iframe')
  const layers = lab.locator('.presenter[data-reconstructible="true"]')
  const stack = () => layers.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-surface-id')))
  await lab.locator('.agent-suggestions button').filter({ hasText: '已支付订单 1' }).click()
  await expect(layers).toHaveCount(5)
  await expect(layers.last()).toHaveAttribute('data-surface-id', edit)
  const runAndCheck = async () => {
    const previousRoot = await layers.first().elementHandle()
    await lab.getByRole('button', { name: '运行任务', exact: true }).click()
    await expect.poll(stack, { timeout: 1200 }).toEqual(['/products'])
    expect(await previousRoot.evaluate(node => node.isConnected)).toBe(false)
    await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/products')
    await expect(lab.locator('.agent-verification')).toContainText('VERIFIED', { timeout: 15_000 })
    expect(await stack()).toEqual(['/products', '/product/1', '/product/1/orders/paid', paid])
    await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe(paid)
  }
  await runAndCheck()

  const historyLength = await page.evaluate(() => history.length)
  await lab.getByRole('button', { name: '再试一个任务' }).click()
  await lab.locator('.agent-suggestions button').filter({ hasText: '已支付订单 1' }).click()
  await runAndCheck()
  expect(await page.evaluate(() => history.length)).toBe(historyLength)
})

test('inspection keeps existing layers, then an employee lookup starts at a clean employee list', async ({ page }) => {
  const { lab, badge } = await openCollapsedStack(page, '/product/1/order/2/edit/review/confirm')
  await lab.getByRole('button', { name: /Push page/ }).click()
  await lab.getByRole('button', { name: /Derive modal/ }).click()
  await expect(badge).toContainText('09')
  await lab.getByRole('button', { name: '打开 Agent Demo' }).click()
  const prepare = async (command: string) => {
    await lab.locator('#agent-command').fill(command)
    await lab.getByRole('button', { name: '查看步骤' }).click()
  }
  const run = lab.getByRole('button', { name: '运行任务', exact: true })
  await prepare('切换到网格')
  await run.click()
  await expect(lab.locator('.agent-verification')).toContainText('VERIFIED')
  await expect(lab.locator('.stage')).toHaveAttribute('data-d3-mode', 'grid')
  await expect(badge).toContainText('09')

  await lab.getByRole('button', { name: '再试一个任务' }).click()
  await prepare('查看示例员工 A-17 在 2026-08-06 午餐订单中的香草烩饭')
  await expect(badge).toContainText('09')
  await run.click()
  await expect(badge).toContainText('01', { timeout: 1200 })
  await expect(lab.locator('.stage')).toHaveAttribute('data-d3-mode', 'off')
  await expect(lab.locator('.presenter')).toHaveAttribute('data-surface-id', '/employees')
  await expect(lab.locator('.modal-layer')).toHaveCount(0)
  await expect(lab.locator('.agent-verification')).toContainText('VERIFIED', { timeout: 12_000 })
  await expect(badge).toContainText('04')
  await expect(lab.locator('[data-item-name="香草烩饭"]')).toHaveAttribute('data-focused', 'true')
})

test('fast playback drops stale parent filters without breaking Back', async ({ page }) => {
  const { lab, badge } = await openCollapsedStack(page, '/product/1/order/123')
  await lab.getByRole('button', { name: '打开 Agent Demo' }).click()
  await lab.locator('.agent-pace-switch').click()
  await lab.locator('.agent-suggestions button').filter({ hasText: '进入编辑页' }).click()
  await lab.getByRole('button', { name: '运行任务', exact: true }).click()
  await expect(lab.locator('.agent-verification')).toContainText('VERIFIED')
  await lab.getByRole('button', { name: '查看页面' }).click()
  await expect(badge).toContainText('05')
  await badge.click()
  await lab.getByRole('button', { name: /03 Product 1/ }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/1/orders')
})

test('Agent route survives outer refresh and can be shared or opened separately', async ({ page }) => {
  const lab = await openDemo(page, 'layered-route-agent')
  await lab.locator('.agent-suggestions button').filter({ hasText: '进入编辑页' }).click()
  await lab.getByRole('button', { name: '运行任务', exact: true }).click()
  await expect(lab.getByRole('button', { name: '查看页面', exact: true })).toBeVisible({ timeout: 20_000 })
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/1/order/2/edit')
  await page.reload()
  await expect(lab.locator('[data-surface-id="/product/1/order/2/edit"][data-reconstructible="true"]')).toBeVisible()
  await expect(lab.locator('[data-reconstructible="true"]')).toHaveCount(5)
  const standalone = new URL((await page.locator('.demo-player-open').getAttribute('href'))!)
  expect(standalone.searchParams.get('route') || standalone.pathname).toBe('/product/1/order/2/edit')
  expect(standalone.searchParams.has('embed')).toBe(false)

  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: () => Promise.reject(new Error('Denied')) }, configurable: true,
  }))
  await page.locator('.demo-player-share').click()
  await expect(page.locator('.demo-player-share-result input')).toHaveValue(page.url())
  const current = page.url()
  await page.evaluate(() => window.postMessage({ type: 'portfolio:lab-location', location: '/products' }, location.origin))
  await expect(page).toHaveURL(current)
})

async function openCollapsedStack(page: Page, path: string) {
  await page.goto(`/demo?experience=layered-route-agent&lab=${encodeURIComponent(path)}`)
  const lab = page.frameLocator('.demo-player-stage > iframe')
  await lab.locator('.agent-panel').getByRole('button', { name: '关闭 Agent' }).click()
  await lab.getByRole('button', { name: '折叠 Routes' }).click()
  return {
    lab,
    badge: lab.locator('.route-rail-collapsed-status'),
    stack: lab.getByRole('group', { name: '当前页面栈' }),
  }
}

test('the collapsed rail lists only the mounted pages and jumps without unfolding', async ({ page }) => {
  const path = '/product/1/order/2/edit'
  const { lab, badge, stack } = await openCollapsedStack(page, path)
  await expect(badge).toContainText('05')
  const before = await lab.locator('.content-shell').boundingBox()
  await badge.click()
  await expect(stack.locator('button > span:first-child')).toHaveText(['01', '02', '03', '04', '05'])
  await expect(stack.locator('code')).toHaveText([
    '/products', '/product/1', '/product/1/orders', '/product/1/order/2', path,
  ])
  await expect(stack.locator('[aria-current=page]')).toContainText('Edit order 2')
  expect(await lab.locator('.content-shell').boundingBox()).toEqual(before)
  await page.keyboard.press('Escape')
  await expect(stack).toBeHidden()
  await expect(badge).toBeFocused()
  await badge.click()
  await lab.locator('.crumb').click()
  await expect(stack).toBeHidden()
  await badge.click()
  await stack.getByRole('button', { name: /03 Product 1/ }).click()
  await expect(stack).toBeHidden()
  await expect(badge).toContainText('03')
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/1/orders')
  await lab.getByRole('button', { name: '展开 Routes' }).click()
  await expect(lab.locator('.lab-route-list [aria-current=page] code')).toHaveText('/product/1/orders')
})

test('the stack follows the active branch and dismisses on resize without navigating', async ({ page }) => {
  const { lab, badge, stack } = await openCollapsedStack(page, '/product/1/order/123')
  await badge.click()
  await expect(stack.locator('code')).toHaveText([
    '/products', '/product/1', '/product/1/orders', '/product/1/order/123',
  ])
  await page.setViewportSize({ width: 390, height: 844 })
  const mobile = lab.locator('.route-rail-menu-toggle')
  await expect(mobile).toHaveAttribute('aria-expanded', 'false')
  await mobile.click()
  await expect(lab.locator('.lab-route-list')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(mobile).toHaveAttribute('aria-expanded', 'false')
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(badge).toContainText('04')
  await badge.click()
  await stack.getByRole('button', { name: /03 Product 1/ }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/1/orders?manualPay=1')
})

test('stack jumps close modals and temporary presenters above the selected layer', async ({ page }) => {
  const { lab, badge, stack } = await openCollapsedStack(page, '/product/1/order/2/edit/review/confirm')
  await lab.getByRole('button', { name: /Push page/ }).click()
  await lab.getByRole('button', { name: /Push page/ }).click()
  await lab.getByRole('button', { name: /Derive modal/ }).click()
  await expect(badge).toContainText('10')
  await badge.click()
  await expect(stack.getByRole('button')).toHaveCount(10)
  await stack.getByRole('button', { name: /08 presenter-8/ }).click()
  await expect(badge).toContainText('08')
  await badge.click()
  await stack.getByRole('button', { name: /05 Edit order 2/ }).click()
  await expect(badge).toContainText('05')
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/1/order/2/edit')
})

test('the action graph opens a route from the actual Lab manifest', async ({ page }) => {
  const lab = await openDemo(page, 'layered-agent-action-graph')
  await expect(lab.getByRole('dialog', { name: 'Route Behavior Graph' })).toBeVisible()
  await expect(lab.getByRole('treeitem')).toHaveCount(35)
  await lab.getByRole('treeitem').filter({ hasText: '/product/2/order/2/fulfillment/tracking' }).click()
  await lab.getByRole('button', { name: '打开所选路由', exact: true }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get('lab')).toBe('/product/2/order/2/fulfillment/tracking')
})

test('Bezier accepts values and keyboard adjustment, resets, and handles denied clipboard', async ({ page }) => {
  const bezier = await openDemo(page, 'bezier-easing-picker')
  await bezier.locator('#x1').fill('0.25')
  await bezier.locator('#startHandle').focus()
  await page.keyboard.press('ArrowRight')
  await expect(bezier.locator('#x1')).toHaveValue('0.26')
  await expect(bezier.locator('#code')).toContainText('cubic-bezier(0.26, 0, 1, 1)')
  await bezier.locator('#code').evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: () => Promise.reject(new Error('Denied')) }, configurable: true,
  }))
  await bezier.locator('#copy').click()
  await expect(bezier.locator('#copy')).toHaveText('已选中代码，请手动复制')
  expect(await bezier.locator('#code').evaluate(() => window.getSelection()?.toString())).toContain('cubic-bezier(0.26')
  await bezier.locator('#reset').click()
  await expect(bezier.locator('#x1')).toHaveValue('0.42')
})

test('geometry comparison preserves the computed result', async ({ page }) => {
  const geometry = await openDemo(page, 'irregular-shape-arrangement')
  await expect(geometry.locator('#status')).toContainText('已达到目标间距')
  const positions = await geometry.locator('#shapes > g').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('transform')))
  const gap = await geometry.locator('#measured-gap').textContent()
  await geometry.locator('#compare-before').check()
  await expect(geometry.locator('#scene')).toHaveAttribute('data-view', 'before')
  expect(await geometry.locator('#shapes > g').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('transform')))).not.toEqual(positions)
  await geometry.locator('#compare-before').uncheck()
  expect(await geometry.locator('#shapes > g').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('transform')))).toEqual(positions)
  await expect(geometry.locator('#measured-gap')).toHaveText(gap!)
})

test('DataView keeps the selected detail and map highlight synchronized after filtering', async ({ page }) => {
  const dataview = await openDemo(page, 'dataview-observatory')
  await expect(dataview.locator('[data-view-button="overview"]')).toHaveClass(/active/)
  await dataview.locator('[data-view-button="map"]').click()
  await dataview.locator('[data-family="alpha"]').click()
  const selected = dataview.locator('#mapNodes .selected')
  await expect(selected).toHaveCount(1)
  await expect(dataview.locator('#nodeDetail strong')).toHaveText((await selected.getAttribute('data-node'))!)
  await dataview.locator('[data-family="beta"]').click()
  await dataview.locator('[data-family="gamma"]').click()
  await expect(dataview.locator('#visibleNodeCount')).toHaveText('0')
  await expect(dataview.locator('#nodeDetail')).toContainText('NO VISIBLE NODE')
  await expect(selected).toHaveCount(0)
})
