import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  LEGACY_HASH_ROUTES,
  getLegacyRouteMigration,
  resolveLegacyHash,
} from '../src/app/legacyRoutes'
import {
  ROUTES,
  resolveRoute,
  routeDefinitions,
} from '../src/app/router'
import {
  canInitializeGoogleAnalytics,
  createGtag,
} from '../src/app/analytics'
import {
  agentProjects,
  archiveProjects,
  baijiahaoEditorProject,
  baiduMapWorkbenchProject,
  cocoWalletProject,
  featuredProjects,
  foundationProjects,
  layeredAgentProject,
  meicanPlatformProject,
  portfolioProjectBySlug,
  portfolioProjects,
  projectNavigation,
  telliaryProject,
  intelligentWorkspaceProject,
  demoExperiences,
  demoPlayerPath,
  getDemoExperience,
} from '../src/data'
import { profile } from '../src/data/profile'
import {
  getLocalizedProfile,
  getLocalizedProjects,
} from '../src/data/localized'
import { resolvePreferredLanguage } from '../src/i18n/LanguageContext'
import { renderPortfolioRoute } from '../src/entry-server'
import { siteCopy } from '../src/i18n/copy'
import { getLocalizedRouteMeta } from '../src/i18n/routeMeta'
import {
  getPortfolioSeo,
  isIndexableRoute,
} from '../src/app/seo'

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`
    return entry.isDirectory() ? collectSourceFiles(path) : [path]
  })
}

describe('portfolio acceptance contracts', () => {
  it('loads the GA4 stream only for the production portfolio domain', () => {
    expect(
      canInitializeGoogleAnalytics('G-HXZEF459C9', {
        hostname: 'me.azlar.cc',
        isProduction: true,
      }),
    ).toBe(true)
    expect(
      canInitializeGoogleAnalytics('UA-89586643-1', {
        hostname: 'me.azlar.cc',
        isProduction: true,
      }),
    ).toBe(false)
    expect(
      canInitializeGoogleAnalytics('G-HXZEF459C9', {
        hostname: 'localhost',
        isProduction: true,
      }),
    ).toBe(false)
    expect(
      canInitializeGoogleAnalytics('G-HXZEF459C9', {
        hostname: 'me.azlar.cc',
        isProduction: false,
      }),
    ).toBe(false)

    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const analytics = readFileSync(`${sourceRoot}/app/analytics.ts`, 'utf8')
    const app = readFileSync(`${sourceRoot}/app/App.tsx`, 'utf8')
    const main = readFileSync(`${sourceRoot}/main.tsx`, 'utf8')

    expect(main).toContain('initializeGoogleAnalytics()')
    expect(analytics).toContain('VITE_GA_MEASUREMENT_ID')
    expect(analytics).toContain('https://www.googletagmanager.com/gtag/js')
    expect(analytics).toContain('{ send_page_view: false }')
    expect(analytics).toContain("window.gtag('event', 'page_view'")
    expect(app).toContain('if (route.needsCanonicalReplace) return')
    expect(app).toContain('`${window.location.origin}${route.pathname}${route.search}`')
    expect(app).toContain(
      '[route.needsCanonicalReplace, route.pathname, route.search]',
    )
  })

  it('queues GA4 commands in the arguments-object format expected by gtag.js', () => {
    const dataLayer: unknown[] = []
    const gtag = createGtag(dataLayer)

    gtag('config', 'G-HXZEF459C9')

    expect(dataLayer).toHaveLength(1)
    expect(Array.isArray(dataLayer[0])).toBe(false)
    expect(Array.from(dataLayer[0] as IArguments)).toEqual([
      'config',
      'G-HXZEF459C9',
    ])
  })

  it('1. exposes the complete canonical route set with stable SEO metadata', () => {
    const expectedTitles = new Map([
      ['/baby', '小小宇宙｜家庭相册'],
      ['/', '陈成｜AI Agent 应用研发 · 前端技术负责人'],
      ['/work/meican-platform', '企业后台架构改造｜陈成作品集'],
      ['/work/baidu-map-workbench', '百度地图数据作业｜陈成作品集'],
      ['/work/baijiahao-editor', '百家号编辑器演进｜陈成作品集'],
      ['/work/layered-agent', 'Layered Route × Agent：运营后台操作 Agent｜陈成作品集'],
      ['/work/intelligent-workspace', '通用智能工作台｜陈成作品集'],
      ['/work/telliary', 'Telliary 语音记录应用｜陈成作品集'],
      ['/work/agent-model-router', 'Agent Model Router｜陈成作品集'],
      ['/archive/elpis', 'Elpis 独立产品｜个人项目集'],
      ['/experience', '职业经历｜陈成作品集'],
      ['/archive', '个人项目集｜陈成作品集'],
      ['/archive/coco-wallet', 'Coco Wallet 跨平台钱包｜项目档案'],
      ['/archive/poke-prototype-editor', 'Poke 高保真原型编辑器｜项目档案'],
      ['/archive/dataview-observatory', '超宽幅实时数据可视化平台｜项目档案'],
      ['/archive/turntable-motion-lab', 'Turntable Motion Lab｜项目档案'],
      ['/archive/bezier-easing-picker', 'Bezier Easing Picker｜项目档案'],
      ['/archive/merchant-commerce', '移动电商独立全栈项目｜项目档案'],
      ['/archive/irregular-shape-layout', '不规则形状布局实验｜项目档案'],
      ['/demo', '项目演示｜陈成作品集'],
      ['/poke/render', 'Poke 手机预览'],
      ['/resume', '个人简历｜陈成'],
      ['/not-found', '页面未找到｜陈成作品集'],
    ])

    expect(routeDefinitions.map((route) => route.path)).toEqual([
      ...expectedTitles.keys(),
    ])

    for (const [path, title] of expectedTitles) {
      const resolved = resolveRoute(path)
      expect(resolved.isNotFound, path).toBe(path === '/not-found')
      expect(resolved.meta.title, path).toBe(title)
      expect(resolved.meta.description, path).not.toHaveLength(0)
    }

    expect(ROUTES.HOME.meta.description).toBe(
      '陈成，AI Agent 应用研发与前端技术负责人。案例包括美餐运营后台的自然语言操作 Agent、多智能体对话前端与编排服务，以及语音记录应用 Telliary。',
    )

    const anchored = resolveRoute('/work/layered-agent?from=home#demo')
    expect(anchored.anchor).toBe('demo')
    expect(anchored.href).toBe('/work/layered-agent?from=home#demo')

    const resumePreview = resolveRoute('/resume#pdf-preview')
    expect(resumePreview.route).toBe(ROUTES.RESUME)
    expect(resumePreview.anchor).toBe('pdf-preview')
    expect(resumePreview.href).toBe('/resume#pdf-preview')

    const playerRoute = resolveRoute('/demo?experience=layered-route-agent')
    expect(playerRoute.route).toBe(ROUTES.DEMO)
    expect(playerRoute.search).toBe('?experience=layered-route-agent')

    const pokeRenderRoute = resolveRoute('/poke/render?data=j.example')
    expect(pokeRenderRoute.route).toBe(ROUTES.POKE_RENDER)
    expect(pokeRenderRoute.search).toBe('?data=j.example')
  })

  it('1a. maps routes to canonical, social, structured, and indexability metadata', () => {
    const caseSeo = getPortfolioSeo(resolveRoute('/work/meican-platform'), 'zh')
    const englishSeo = getPortfolioSeo(resolveRoute('/experience'), 'en')
    const demoRoute = resolveRoute('/demo?experience=layered-route-agent')

    expect(caseSeo).toMatchObject({
      canonicalUrl: 'https://me.azlar.cc/work/meican-platform/',
      imageUrl: null,
      locale: 'zh_CN',
      openGraphType: 'article',
      twitterCard: 'summary',
    })
    expect(getPortfolioSeo(resolveRoute('/')).imageUrl).toBe(
      'https://me.azlar.cc/og.png',
    )
    expect(caseSeo.robots).toContain('index,follow')
    expect(caseSeo.jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      url: caseSeo.canonicalUrl,
    })
    expect(englishSeo.locale).toBe('en_US')
    expect(englishSeo.title).toBe('Experience | Chen Cheng Portfolio')
    expect(isIndexableRoute(demoRoute)).toBe(false)
    expect(getPortfolioSeo(demoRoute).title).toBe('Layered Route × Agent｜陈成作品集')
    expect(getPortfolioSeo(resolveRoute('/demo?experience=poke-prototype-editor'), 'en').title)
      .toBe('Poke Prototype Editor | Chen Cheng Portfolio')
    expect(getPortfolioSeo(resolveRoute('/demo?experience=unknown')).title).toBe('项目演示｜陈成作品集')
    expect(getPortfolioSeo(demoRoute).robots).toBe('noindex,follow')
    expect(isIndexableRoute(resolveRoute('/poke/render'))).toBe(false)
    expect(isIndexableRoute(resolveRoute('/not-found'))).toBe(false)
  })

  it('1a. resolves player experiences through the finite trusted registry only', () => {
    const expectedIds = [
      'layered-route-agent',
      'layered-agent-action-graph',
      'poke-prototype-editor',
      'dataview-observatory',
      'turntable-motion-lab',
      'bezier-easing-picker',
      'irregular-shape-arrangement',
    ]

    expect(Object.keys(demoExperiences)).toEqual(expectedIds)
    expect(demoExperiences['layered-agent-action-graph'].name).toEqual({
      zh: '行为动作图',
      en: 'Behavior Action Graph',
    })
    expect(getDemoExperience('https://example.invalid/demo')).toBeNull()
    expect(getDemoExperience('unknown-experience')).toBeNull()
    expect(getDemoExperience(null)).toBeNull()
    expect(demoPlayerPath('poke-prototype-editor')).toBe(
      '/demo?experience=poke-prototype-editor',
    )
    expect(demoExperiences['poke-prototype-editor'].sandbox).toBe(
      'allow-scripts allow-same-origin allow-downloads',
    )

    const layeredSource = new URL(demoExperiences['layered-route-agent'].source)
    expect(layeredSource.pathname).toBe('/products')
    expect(layeredSource.searchParams.get('agent_demo')).toBe('1')
    expect(layeredSource.searchParams.get('embed')).toBe('1')
  })

  it('1b. keeps the player shell safe and its entry points registry-backed', () => {
    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const playerPage = readFileSync(`${sourceRoot}/pages/DemoPlayerPage.tsx`, 'utf8')
    const deferredFrame = readFileSync(
      `${sourceRoot}/components/common/DeferredFrame.tsx`,
      'utf8',
    )
    const demoDirectory = readFileSync(
      `${sourceRoot}/components/common/DemoDirectory.tsx`,
      'utf8',
    )
    const sidebar = readFileSync(`${sourceRoot}/components/layout/Sidebar.tsx`, 'utf8')
    const playerCss = readFileSync(`${sourceRoot}/styles/demo-player.css`, 'utf8')
    const layeredSource = readFileSync(`${sourceRoot}/data/featured/layeredAgent.ts`, 'utf8')

    expect(playerPage).toContain("getDemoExperience(new URLSearchParams(route.search).get('experience'))")
    expect(playerPage).toContain('if (!experience?.source || loaded || timedOut) return')
    expect(playerPage).toContain('if (!experience?.source) return <UnavailableDemo route={route} />')
    expect(playerPage).toContain('new URLSearchParams(route.search).get(\'experience\')')
    expect(playerPage).toContain('sandbox={experience.sandbox}')
    expect(playerPage).toContain('referrerPolicy="strict-origin-when-cross-origin"')
    expect(playerPage).toContain('className="demo-player-content" inert={drawerOpen ? true : undefined}')
    expect(playerPage).toContain('className="demo-guide-drag-handle" {...dragHandlers}')
    expect(playerPage).toContain('useDesktopGuidePosition(\n    !dismissed,\n    experience.id,\n  )')
    expect(playerPage).not.toContain('className="demo-guide-titlebar" {...dragHandlers}')
    expect(playerPage).not.toMatch(/searchParams\.get\(['\"](?:src|url)['\"]\)/)
    expect(playerPage).not.toContain('const names: Record<DemoExperience')
    expect(deferredFrame).toContain('to={demoPlayerPath(demo.experienceId)}')
    expect(deferredFrame).toContain('to={demoPlayerPath(visual.experienceId)}')
    expect(deferredFrame).toContain('visual.experienceId ?')
    expect(deferredFrame).not.toContain('href={demo.source}')
    expect(demoDirectory).toContain('to={demoPlayerPath(project.demo.experienceId)}')
    expect(renderPortfolioRoute('/').body).toContain(
      `href="${demoPlayerPath(layeredAgentProject.demo.experienceId)}"`,
    )
    expect(sidebar).toContain('handle: HTMLElement')
    expect(sidebar).toContain('dragRef.current = null')
    expect(sidebar).toContain('releaseGuidePointer(dragRef)')
    expect(playerCss).toContain('.demo-guide-drag-handle')
    expect(playerCss).toContain('@media (prefers-reduced-motion: reduce)')
    expect(getLocalizedProjects([layeredAgentProject], 'en')[0].visuals).toHaveLength(
      layeredAgentProject.visuals?.length || 0,
    )
    expect(layeredSource).toContain("source: demoExperiences['layered-agent-action-graph'].source")
  })

  it('keeps player chrome outside the embedded demo interaction area', () => {
    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const playerCss = readFileSync(`${sourceRoot}/styles/demo-player.css`, 'utf8')

    expect(playerCss).toMatch(
      /\.demo-player-content \{[\s\S]*?grid-template-rows: auto minmax\(0, 1fr\)/,
    )
    expect(playerCss).toMatch(
      /\.demo-player-stage \{[\s\S]*?position: relative[\s\S]*?grid-row: 2/,
    )
    expect(playerCss).toMatch(
      /\.demo-player-chrome \{[\s\S]*?position: relative[\s\S]*?grid-row: 1/,
    )
    expect(playerCss).toMatch(
      /@media \(max-width: 760px\)[\s\S]*?\.demo-player-chrome \{[\s\S]*?margin: 0/,
    )
  })

  it('1c. directs contextual résumé entry to an anchored, accessible preview', () => {
    const sidebarPath = fileURLToPath(
      new URL('../src/components/layout/Sidebar.tsx', import.meta.url),
    )
    const resumePagePath = fileURLToPath(
      new URL('../src/pages/ResumePage.tsx', import.meta.url),
    )
    const home = renderPortfolioRoute('/').body
    const sidebar = readFileSync(sidebarPath, 'utf8')
    const resumePage = readFileSync(resumePagePath, 'utf8')

    expect(profile.contact.website).toBe('https://me.azlar.cc')
    expect(home).toContain('href="/resume#pdf-preview"')
    expect(home).not.toContain(' download=')
    expect(sidebar).toContain('to="/resume"')
    expect(resumePage).toContain("route.anchor === 'pdf-preview'")
    expect(resumePage).toContain('id="pdf-preview"')
    expect(resumePage).toContain('aria-expanded={isPreviewOpen}')
    expect(resumePage).toContain('aria-controls="pdf-preview-content"')
    expect(resumePage).toContain('{isPreviewOpen ? (')
    expect(resumePage.indexOf('id="pdf-preview"')).toBeLessThan(
      resumePage.indexOf('className="resume-summary"'),
    )
    expect(resumePage.indexOf('id="pdf-preview"')).toBeLessThan(
      resumePage.lastIndexOf('resume-website'),
    )
    expect(resumePage).toContain('profile.contact.website')
  })

  it('renders the current AI Agent résumé, keeps the previous download quiet and omits contact details', () => {
    const body = renderPortfolioRoute('/resume').body.split('<main')[1].split('</main>')[0]
    expect(body).toContain('AI Agent 应用研发工程师')
    expect(body).toContain('独立设计并开发对话前端、多智能体编排与任务调度服务')
    expect(body).toContain('并行调度')
    expect(body).toContain('向量检索')
    expect(body).toContain('多智能体自测框架')
    expect(body).not.toContain('**')
    expect(body).not.toContain(profile.contact.email)
    expect(body).not.toContain(profile.contact.phone)
    expect(body.match(/ download=/g)).toHaveLength(2)
    expect(body.match(/button-primary/g)).toHaveLength(1)
    expect(body).toContain('download="陈成-AI-Agent应用研发工程师-简历.pdf"')
    expect(body).toContain('下载旧版（前端与全栈）')
  })

  it('2. resolves every unknown path to an explicit NotFound route', () => {
    const resolved = resolveRoute('/work/unknown-project?from=test#missing')

    expect(resolved.route).toBe(ROUTES.NOT_FOUND)
    expect(resolved.isNotFound).toBe(true)
    expect(resolved.pathname).toBe('/work/unknown-project')
    expect(resolved.canonicalHref).toBe('/not-found?from=test#missing')
  })

  it('3. migrates only the exact legacy hash map and preserves search/anchors', () => {
    const expectedLegacyRoutes = {
      resume: '/resume',
      'operations-agent-demo': '/work/layered-agent#demo',
      'operations-agent': '/work/layered-agent',
      'layered-route-lab': '/work/layered-agent#demo',
      'layered-route-lab-notes': '/work/layered-agent#route-model',
      'enterprise-console-platform': '/work/meican-platform#platform-shell',
      'embedded-operations-platform': '/work/meican-platform#embedded-pages',
      'embedded-business-sdk': '/work/meican-platform#business-sdk',
      'payment-platform': '/work/meican-platform#payment',
      'business-finance-platform': '/work/meican-platform#finance',
      'operations-design-system': '/work/meican-platform#design-system',
      'poke-prototype-editor': '/archive/poke-prototype-editor',
      'dataview-observatory': '/archive/dataview-observatory',
      'turntable-motion-lab': '/archive/turntable-motion-lab',
      'bezier-easing-picker': '/archive/bezier-easing-picker',
    } as const

    expect(LEGACY_HASH_ROUTES).toEqual(expectedLegacyRoutes)

    for (const [legacyId, destination] of Object.entries(expectedLegacyRoutes)) {
      expect(resolveLegacyHash(`#${legacyId}`), legacyId).toBe(destination)
      expect(resolveLegacyHash(`#/${legacyId}`), legacyId).toBe(destination)
    }

    expect(
      getLegacyRouteMigration({
        pathname: '/',
        search: '?source=legacy',
        hash: '#operations-agent-demo',
      }),
    ).toMatchObject({
      href: '/work/layered-agent?source=legacy#demo',
    })
    expect(resolveLegacyHash('operations-agent')).toBeNull()
    expect(resolveLegacyHash('#operations-agent/')).toBeNull()
    expect(resolveLegacyHash('#unknown')).toBeNull()
  })

  it('4. keeps project slugs unique and URL-safe', () => {
    const slugs = portfolioProjects.map((project) => project.slug)

    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      expect(portfolioProjectBySlug.get(slug)?.slug).toBe(slug)
    }
  })

  it('5. leads with AI Agent work, then the engineering foundation cases', () => {
    expect(agentProjects.map((project) => project.slug)).toEqual([
      'layered-agent',
      'intelligent-workspace',
      'telliary',
      'agent-model-router',
    ])
    expect(foundationProjects.map((project) => project.slug)).toEqual([
      'meican-platform',
      'baidu-map-workbench',
      'baijiahao-editor',
    ])
    expect(featuredProjects.map((project) => project.slug)).toEqual([
      ...agentProjects.map((project) => project.slug),
      ...foundationProjects.map((project) => project.slug),
    ])
    expect(featuredProjects.every((project) => project.tier === 'featured')).toBe(true)
    expect(featuredProjects.map((project) => project.order)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('keeps the Agent cases evidence-bounded and their ownership explicit', () => {
    expect(layeredAgentProject.provenance).toBe('production')
    expect(layeredAgentProject.status).toContain('沙箱环境验证')
    expect(layeredAgentProject.facts?.map((fact) => fact.value).join('')).toContain('图谱生成用例 · 浏览器回归验证')
    expect(layeredAgentProject.provenanceNote).toContain('数据全部为合成数据')
    expect(layeredAgentProject.demo?.provenanceLabel).toBe('PUBLIC RESEARCH DEMO · SYNTHETIC DATA')

    expect(intelligentWorkspaceProject.provenance).toBe('production')
    expect(intelligentWorkspaceProject.shortTitle).toBe('通用智能工作台')
    expect(intelligentWorkspaceProject.facts?.map((fact) => fact.value)).toContain(
      '独立开发（前端与本地编排服务）',
    )
    expect(intelligentWorkspaceProject.provenanceNote).toContain('项目与公司名称未公开')
    expect(intelligentWorkspaceProject.chapters.map((chapter) => chapter.id)).toEqual(
      expect.arrayContaining(['agui', 'a2ui']),
    )
    expect(JSON.stringify(intelligentWorkspaceProject)).not.toMatch(
      /10000da|codeup|feishu|https?:\/\/|次提交|非合并提交|设计中/,
    )

    expect(telliaryProject.provenance).toBe('personal-product')
    expect(telliaryProject.status).toContain('TestFlight')
    expect(JSON.stringify(telliaryProject)).not.toMatch(/下载量|用户数|万用户|日活/)

    // "Tested in a sandbox." is public copy. Match the hostname prefix only.
    const internalMeicanTerms = /planet(?:meican|[\s_-]*(?:ops|agent))|sandbox\.[a-z0-9-]|gitlab|337980181878682288/i
    for (const language of ['zh', 'en'] as const) {
      const [project] = getLocalizedProjects([layeredAgentProject], language)
      expect(JSON.stringify([siteCopy[language].home, project])).not.toMatch(internalMeicanTerms)
    }
  })

  it('keeps the current employer and internal project name out of public sources', () => {
    const repoRoot = fileURLToPath(new URL('../../../', import.meta.url))
    const publicSources = [
      'apps/portfolio/src/data/profile.json',
      'apps/portfolio/src/data/agentResume.json',
      'apps/portfolio/src/data/translations/agentResume.en.ts',
      'apps/portfolio/src/data/translations/profile.en.ts',
      'apps/portfolio/src/data/translations/projects.en.ts',
      'apps/portfolio/src/data/featured/intelligentWorkspace.ts',
      'apps/portfolio/src/i18n/copy.ts',
      'apps/portfolio/src/i18n/routeMeta.ts',
      'apps/portfolio/src/app/router.ts',
      'scripts/resume-additions.json',
    ]
    for (const path of publicSources) {
      expect(readFileSync(`${repoRoot}${path}`, 'utf8'), path).not.toMatch(
        /万联|Wanlianyida|WanFinTech|wanfintech/i,
      )
    }
    expect(profile.experience[0]).toMatchObject({
      company: '某金融科技公司',
      role: '资深研发工程师',
    })
  })

  it('keeps the two dense case diagrams vertically readable', () => {
    const cssPath = fileURLToPath(new URL('../src/styles/components.css', import.meta.url))
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toMatch(
      /\.system-evolution-visual ol \{[\s\S]*?grid-template-columns: 1fr/,
    )
    expect(css).toMatch(
      /\.map-workbench-tracks \{[\s\S]*?grid-template-columns: 1fr/,
    )
    expect(css).toMatch(/\.map-rendering-flow \{\s*grid-template-columns: 1fr/)
    expect(css).toMatch(/\.map-data-flow \{\s*grid-template-columns: 1fr/)
  })

  it('keeps the Meican delivery metric and current platform status explicit', () => {
    expect(meicanPlatformProject.period).toBe('2019.11—2026.06')
    expect(meicanPlatformProject.impact[0]).toBe(
      '两个同类页面的开发周期由 5 个工作日缩短至 2 个工作日，周期缩短 60%。',
    )
    expect(meicanPlatformProject.status).toContain('仍在使用和迭代')
    expect(meicanPlatformProject.thesis).toContain('我负责美餐多个企业后台的核心架构设计')
    expect(meicanPlatformProject.thesis).toContain('并带领团队完成存量迁移与后续开发')
    expect(meicanPlatformProject.thesis).toContain('后续财务项目亦沿用')

    const deliveryChapter = meicanPlatformProject.chapters.find(
      (chapter) => chapter.id === 'page-delivery',
    )
    expect(deliveryChapter?.paragraphs.join('')).toContain('周期缩短 60%')
    expect(deliveryChapter?.phase).toBe('2020 年完成核心设计 · 持续维护至今')
  })

  it('6. keeps Elpis and the public reconstructions in the personal project collection', () => {
    expect(archiveProjects.length).toBeGreaterThanOrEqual(5)
    expect(archiveProjects.map((project) => project.slug)).toEqual(
      expect.arrayContaining([
        'elpis',
        'coco-wallet',
        'poke-prototype-editor',
        'dataview-observatory',
        'turntable-motion-lab',
        'bezier-easing-picker',
        'merchant-commerce',
        'irregular-shape-layout',
      ]),
    )
    expect(archiveProjects.every((project) => project.tier === 'archive')).toBe(true)
  })

  it('keeps the clean-room irregular-shape lab registry-backed and bounded', () => {
    const project = portfolioProjectBySlug.get('irregular-shape-layout')
    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const assetPath = `${sourceRoot}/assets/irregular-shape-layout-lab.html`
    const source = readFileSync(assetPath, 'utf8')

    expect(project).toMatchObject({
      slug: 'irregular-shape-layout',
      tier: 'archive',
      provenance: 'public-reconstruction',
      period: '2025.04—2025.05 · 未完成内部原型 / 公开重建',
      demo: {
        experienceId: 'irregular-shape-arrangement',
        source: demoExperiences['irregular-shape-arrangement'].source,
        posterVariant: 'irregular-geometry',
      },
    })
    expect(project?.chapters.map((chapter) => chapter.id)).toEqual([
      'problem-input-contract',
      'sampled-geometry',
      'radial-search',
      'angle-refinement',
      'diagnostics-public-reconstruction',
      'unfinished-boundary',
    ])
    expect(demoExperiences['irregular-shape-arrangement']).toMatchObject({
      id: 'irregular-shape-arrangement',
      casePath: '/archive/irregular-shape-layout',
      provenance: 'public-reconstruction',
      sandbox: 'allow-scripts',
      posterVariant: 'irregular-geometry',
    })
    expect(demoExperiences['irregular-shape-arrangement'].source).not.toHaveLength(0)

    const centerSelect = source.match(
      /<select\b[^>]*\bid=["']center-shape["'][^>]*>([\s\S]*?)<\/select>/i,
    )?.[1] ?? ''
    const centerOptions = [...centerSelect.matchAll(/<option\b[^>]*\bvalue=["']([^"']+)["'][^>]*>/gi)]
      .map(([, value]) => value)
    const animationInput = source.match(/<input\b[^>]*\bid=["']animate-search["'][^>]*>/i)?.[0] ?? ''
    const playbackSpeedSelect = source.match(
      /<select\b[^>]*\bid=["']playback-speed["'][^>]*>([\s\S]*?)<\/select>/i,
    )?.[1] ?? ''
    const playbackSpeeds = [...playbackSpeedSelect.matchAll(/<option\b[^>]*\bvalue=["']([^"']+)["'][^>]*>/gi)]
      .map(([, value]) => value)
    const debugInput = source.match(/<input\b[^>]*\bid=["']debug["'][^>]*>/i)?.[0] ?? ''

    expect(source).toMatch(/<div\b[^>]*\bid=["']controls["'][^>]*>/i)
    expect(source).not.toMatch(/<form\b[^>]*\bid=["']controls["'][^>]*>/i)
    expect(source).toMatch(/<button\b(?=[^>]*\bid=["']arrange["'])(?=[^>]*\btype=["']button["'])[^>]*>/i)
    expect(source).toMatch(/<button\b(?=[^>]*\bid=["']reset["'])(?=[^>]*\btype=["']button["'])[^>]*>/i)

    expect(centerOptions).toEqual(['circle', 'ellipse', 'petal', 'square'])
    expect(centerSelect).toMatch(
      /<option\b(?=[^>]*\bvalue=["']circle["'])(?=[^>]*\bselected\b)[^>]*>/i,
    )
    expect(source).toMatch(/<label\b[^>]*\bfor=["']count["'][^>]*>\s*形状数量/i)
    expect(source).toContain('const outerCount = settings.count - 1')
    expect(source).toContain('center fixed')

    expect(debugInput).toMatch(/\btype=["']checkbox["']/i)
    expect(debugInput).not.toContain('debug-layer')
    expect(source).toMatch(/<g\b[^>]*\bid=["']debug-layer["'][^>]*>/i)
    expect(source).toMatch(
      /label\.textContent\s*=\s*String\(shape\.id\s*\+\s*1\)\s*;?\s*layers\.labels\.append\(label\)/,
    )

    expect(animationInput).toMatch(/\btype=["']checkbox["']/i)
    expect(animationInput).not.toMatch(/\bchecked\b/i)
    expect(playbackSpeeds).toEqual(['0.5', '1', '2', '4'])
    expect(playbackSpeedSelect).toMatch(
      /<option\b(?=[^>]*\bvalue=["']1["'])(?=[^>]*\bselected\b)[^>]*>/i,
    )

    expect(source).toContain('placementObjective')
    expect(source).toContain('localExcessGap')
    expect(source).toContain('getTotalLength()')
    expect(source).toContain('getPointAtLength')
    expect(source).toContain('segmentsIntersect')
    expect(source).toContain('pointInPolygon')
    expect(source).toContain('MAX_RADIAL_STEPS')
    expect(source).toContain('MAX_ANGLE_ROUNDS')
    expect(source).toContain('MAX_ANGLE_STEPS')
    expect(source).toContain('localToWorld')
    expect(source).toContain('mulberry32')
    expect(source).toMatch(/function outerSeed\(seed, outerIndex\)/)
    expect(source).toMatch(
      /const random\s*=\s*mulberry32\(outerSeed\(settings\.seed,\s*outerIndex\)\)/,
    )
    expect(source).not.toMatch(/\bMath\.random\s*\(/)
    expect(source).not.toMatch(/https?:\/\//)
    expect(source).not.toMatch(/\b(fetch|XMLHttpRequest|WebSocket)\b/)

    expect(source).toMatch(/function\*\s+searchIterator\s*\(/)
    expect(source.match(/\bsearchIterator\s*\(/g)).toHaveLength(2)
    expect(source).toMatch(
      /run\.iterator\s*=\s*searchIterator\(\s*(?:state\.)?shapes,\s*settings,\s*run\.metrics\)/,
    )
    expect(source).toContain('const next = run.iterator.next()')
    expect(source).toMatch(/function drainRun\(run\)[\s\S]*?advanceRun\(run\)/)
    expect(source).toMatch(/function scheduleFrame\(run\)[\s\S]*?advanceRun\(run\)/)
    expect(source).toMatch(
      /if\s*\(\s*immediate\s*\|\|\s*!settings\.animate\s*\|\|\s*reducedMotion\.matches\s*\)\s*\{\s*drainRun\(run\)/,
    )
    expect(source).toMatch(
      /function cancelRun\(\)\s*\{\s*state\.runToken\s*\+=\s*1\s*if\s*\(state\.raf\)\s*cancelAnimationFrame\(state\.raf\)\s*state\.raf\s*=\s*0\s*if\s*\(state\.run\)\s*state\.run\.cancelled\s*=\s*true\s*state\.run\s*=\s*null/s,
    )
    expect(source).toMatch(/function arrange\([\s\S]*?cancelRun\(\)\s*const settings\s*=\s*readSettings\(\)/)
    expect(source).toMatch(
      /document\.addEventListener\(['"]visibilitychange['"],[\s\S]*?document\.hidden[\s\S]*?cancelAnimationFrame\(state\.raf\)[\s\S]*?scheduleFrame\(run\)/,
    )
    expect(source).toContain("window.matchMedia('(prefers-reduced-motion: reduce)')")
    expect(source).toMatch(
      /const\s+handleReducedMotion\s*=\s*\(event\)\s*=>\s*\{[\s\S]*?event\.matches\s*&&\s*state\.run\)\s*drainRun\(state\.run\)/,
    )

    // Playback is time-based, rather than one evaluation per display frame. It must
    // still protect the UI with both a work-item cap and a compute-time deadline.
    expect(source).toMatch(
      /\b(?:const|let)\s+[A-Za-z_$][\w$]*(?:checkpoints|evaluations)[\w$]*_per_second\s*=\s*30\b/i,
    )
    expect(source).toMatch(
      /requestAnimationFrame\([\s\S]{0,1800}?(?:\bperformance\.now\(\)|\b(?:timestamp|now|time)\b)[\s\S]{0,1800}?run\.\w*Budget\s*=\s*Math\.min\([\s\S]{0,300}?run\.\w*Budget\s*\+/,
    )
    expect(source).toMatch(
      /\b(?:const|let)\s+[A-Za-z_$][\w$]*(?:(?:steps|evaluations)[\w$]*(?:frame|tick)|(?:frame|tick)[\w$]*(?:steps|evaluations))[\w$]*\s*=\s*[1-9]\d*\b/i,
    )
    expect(source).toMatch(
      /\b(?:const|let)\s+[A-Za-z_$][\w$]*(?:frame|tick|cpu|compute)[\w$]*(?:deadline|budget|ms)[\w$]*\s*=\s*[1-9]\d*(?:\.\d+)?\b/i,
    )
    expect(source).toMatch(
      /while\s*\([\s\S]{0,500}?(?:(?:steps|evaluations)[\w.]*\s*<|\bMAX_[A-Z_]*(?:STEPS|EVALUATIONS))[\s\S]{0,500}?advanceRun\(run\)/i,
    )
    expect(source).toMatch(
      /while\s*\([\s\S]{0,500}?(?:performance\.now\(\)\s*<[\s\S]{0,100}?(?:deadline|budget)|(?:deadline|budget)[\w.]*\s*[><=])[\s\S]{0,500}?advanceRun\(run\)/i,
    )

    // Geometry settings are staged until Arrange; they do not restart an active
    // search as a side effect. The debug overlay remains visible during playback.
    const geometryInputBinding = source.match(
      /inputs\.forEach\([\s\S]*?(?=\$\(['"]debug['"]\)\.addEventListener)/,
    )?.[0] ?? ''
    expect(geometryInputBinding).toContain('addEventListener')
    expect(geometryInputBinding).not.toMatch(/\barrange\s*\(/)
    expect(source).not.toMatch(
      /\$\(['"]center-shape['"]\)\.addEventListener\(\s*['"](?:input|change)['"][\s\S]{0,300}?\barrange\s*\(/,
    )
    expect(source).toMatch(/if\s*\(\s*settings\.debug\s*\)\s*renderDebug\(shapes\)/)

    expect(source).toMatch(/<g\b[^>]*\bid=["']search-layer["'][^>]*>/i)
    expect(source).toMatch(
      /function displayedShapes\(\)[\s\S]*?event\s*===\s*['"]candidate['"][\s\S]*?outerIndex\s*\+\s*2[\s\S]*?state\.shapes\.slice\(0,\s*visibleCount\)/,
    )
    expect(source).toMatch(/\bid=["']search-progress["']/i)
    expect(source).toContain('Measured result and search progress')
    expect(source).toContain('id="elapsed"')

    const guide = demoExperiences['irregular-shape-arrangement'].guide
    expect(guide.zh.boundary).toContain('近似计算间距')
    expect(guide.zh.boundary).toContain('不保证全局最优')
    expect(guide.en.boundary).toContain('approximate')
    expect(guide.en.boundary).toContain('does not guarantee a global optimum')
  })

  it('keeps Merchant as a redacted, text-only independent full-stack project archive', () => {
    const merchant = portfolioProjectBySlug.get('merchant-commerce')
    const merchantText = JSON.stringify(merchant)

    expect(merchant).toMatchObject({
      tier: 'archive',
      provenance: 'personal-product',
      period: '2024.07—2025.06 · 独立全栈项目（仓库记录）',
      eyebrow: 'INDEPENDENT FULL-STACK PROJECT / ARCHIVE',
    })
    expect(merchant?.links).toBeUndefined()
    expect(merchant?.demo).toBeUndefined()
    expect(merchant?.visuals).toBeUndefined()
    expect(merchant?.chapters.map((chapter) => chapter.id)).toEqual([
      'delivery-shape',
      'customer-purchase-flow',
      'operations-console',
      'transaction-after-sales',
      'fulfillment-support',
      'service-delivery',
      'public-disclosure-boundary',
    ])
    expect(merchantText).toContain('Flutter')
    expect(merchantText).toContain('Dio')
    expect(merchantText).toContain('React 18')
    expect(merchantText).toContain('Go 1.22')
    expect(merchantText).toContain('微信支付')
    expect(merchant?.summary).toMatch(/^独立交付.*微信支付.*Docker/)
    expect(merchant?.summary).toContain('Flutter 双端开发')
    expect(merchant?.summary).toContain('iOS 版中途取消')
    expect(merchantText).toContain('部分退款')
    expect(merchantText).toContain('不连接服务')
    expect(merchantText).not.toMatch(/https?:\/\//)
    expect(merchantText).not.toMatch(/Alipay|支付宝/)
    expect(merchantText).not.toMatch(/外部交付|external delivery/i)
  })

  it('keeps the former Elpis URL as an alias of its personal-project route', () => {
    const resolved = resolveRoute('/work/elpis')

    expect(resolved.route).toBe(ROUTES.ELPIS)
    expect(resolved.canonicalHref).toBe('/archive/elpis')
    expect(resolved.needsCanonicalReplace).toBe(true)
  })

  it('7. keeps chapter anchors unique within every project', () => {
    for (const project of portfolioProjects) {
      const chapterIds = project.chapters.map((chapter) => chapter.id)
      expect(chapterIds.length, project.slug).toBeGreaterThan(0)
      expect(new Set(chapterIds).size, project.slug).toBe(chapterIds.length)
      for (const chapterId of chapterIds) {
        expect(chapterId, `${project.slug}#${chapterId}`).toMatch(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        )
      }
    }
  })

  it('8. maps every internal project navigation item to a canonical route and real anchor', () => {
    const navigationItems = projectNavigation.flatMap((group) => group.items)

    expect(navigationItems.map((item) => item.slug).sort()).toEqual(
      portfolioProjects.map((project) => project.slug).sort(),
    )

    for (const group of projectNavigation) {
      for (const item of group.items) {
        const project = portfolioProjectBySlug.get(item.slug)
        expect(project, item.slug).toBeDefined()
        expect(item.anchors).toEqual(
          project?.chapters.map((chapter) => ({
            id: chapter.id,
            label: chapter.title,
          })),
        )

        const route = resolveRoute(
          group.id === 'featured'
            ? `/work/${item.slug}`
            : `/archive/${item.slug}`,
        )
        expect(route.isNotFound, item.slug).toBe(false)
      }
    }

    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const hardCodedTargets = collectSourceFiles(sourceRoot)
      .filter((path) => path.endsWith('.tsx'))
      .flatMap((path) =>
        [...readFileSync(path, 'utf8').matchAll(/\bto=(?:"([^"]+)"|'([^']+)')/g)].map(
          (match) => ({ path, target: match[1] || match[2] }),
        ),
      )

    for (const { path, target } of hardCodedTargets) {
      expect(resolveRoute(target).isNotFound, `${path}: ${target}`).toBe(false)
    }
  })

  it('9. keeps the public profile employment dates explicit, closing every past role', () => {
    expect(
      profile.experience.map(({ company, start, end, period }) => ({
        company,
        start,
        end,
        period,
      })),
    ).toEqual([
      {
        company: '某金融科技公司',
        start: '2026.09',
        end: '至今',
        period: '2026.09—至今',
      },
      {
        company: '美餐网',
        start: '2019.11',
        end: '2026.06',
        period: '2019.11—2026.06',
      },
      {
        company: '百度',
        start: '2017.11',
        end: '2019.11',
        period: '2017.11—2019.11',
      },
      {
        company: '北京度家科技有限公司',
        start: '2017.03',
        end: '2017.11',
        period: '2017.03—2017.11',
      },
      {
        company: '三亚汪汪信息科技有限公司',
        start: '2015.08',
        end: '2017.03',
        period: '2015.08—2017.03',
      },
      {
        company: '爱旅行',
        start: '2012.09',
        end: '2015.08',
        period: '2012.09—2015.08',
      },
    ])
  })

  it('records the Baidu frontend team size without inventing project details', () => {
    const baiduExperience = profile.experience.find(
      (experience) => experience.company === '百度',
    )

    expect(baiduExperience?.overview).toBe(
      '在百度带领 5 名前端工程师，项目覆盖复杂 SVG 地图数据作业、空间统计与百家号图文编辑器；主导整个统计项目的设计、开发与持续迭代，涵盖 Node.js / Python 统计计算及 PHP / Yii2 统计平台展示。',
    )
  })

  it('keeps the Baidu backend evidence and infrastructure boundary explicit', () => {
    const baiduExperience = profile.experience.find(
      (experience) => experience.company === '百度',
    )
    const baiduText = JSON.stringify(baiduExperience)

    expect(baiduText).toContain('PHP / Yii2 用于统计平台展示')
    expect(baiduText).toContain('Elasticsearch count / search / scroll')
    expect(baiduText).toContain('PostgreSQL')
    expect(baiduText).toContain('JSONB 例外分析')
    expect(baiduText).not.toMatch(/Elasticsearch 集群|Kafka 平台|消息队列建设/)
  })

  it('keeps the Baidu Maps case split between rendering and backend leadership', () => {
    const mapText = JSON.stringify(baiduMapWorkbenchProject)

    expect(baiduMapWorkbenchProject.tier).toBe('featured')
    expect(baiduMapWorkbenchProject.provenance).toBe('production')
    expect(mapText).toContain('Map、Layer、Feature、Element')
    expect(mapText).toContain('RBush')
    expect(mapText).toContain('Python / Tornado')
    expect(mapText).toContain('PostgreSQL / JSONB')
    expect(mapText).toContain('PHP / Yii2')
    expect(mapText).toContain('Elasticsearch count / search / scroll')
    expect(mapText).toContain('带领 5 名前端工程师')
    expect(baiduMapWorkbenchProject.provenanceNote).toContain(
      '地图底层沿用内部已有系统，作业前端由我带队开发',
    )
    expect(mapText).not.toMatch(
      /WebGL 地图引擎|Elasticsearch 集群建设|Kafka 平台建设|独立完成整套地图系统/,
    )
  })

  it('describes Baidu road-attribute work as implementation, not commit metadata', () => {
    const roadImpact = baiduMapWorkbenchProject.impact[1]
    const interactionChapter = baiduMapWorkbenchProject.chapters.find(
      (chapter) => chapter.id === 'workbench-interactions',
    )
    const interactionText = interactionChapter?.paragraphs.join(' ') || ''
    const englishProject = getLocalizedProjects(
      [baiduMapWorkbenchProject],
      'en',
    )[0]
    const englishRoadImpact = englishProject.impact[1]
    const englishInteractionText =
      englishProject.chapters
        .find((chapter) => chapter.id === 'workbench-interactions')
        ?.paragraphs.join(' ') || ''

    expect(roadImpact).toContain('实现道路属性规格适配')
    expect(roadImpact).toContain('后端数据规格与前端视觉模型之间的双向转换')
    expect(roadImpact).not.toMatch(/个人提交|提交的实现/)
    expect(interactionText).toMatch(/TTFA.*时间条件.*车辆类型位图.*车道组成/)
    expect(interactionText).toContain('兼容新旧数据规格')
    expect(englishRoadImpact).toContain('implemented road-attribute adaptation')
    expect(englishRoadImpact).not.toMatch(/personal commits|directly attributable commits/i)
    expect(englishInteractionText).toMatch(
      /time conditions.*vehicle-type bitmasks.*lane composition.*TTFA/i,
    )
    expect(englishInteractionText).toContain('compatibility across specification revisions')
  })

  it('positions full-stack delivery as an evidenced career stage', () => {
    const sanyaExperience = profile.experience.find(
      (experience) => experience.company === '三亚汪汪信息科技有限公司',
    )
    const engineeringSkills = profile.skills.find(
      (skillGroup) => skillGroup.label === '跨端与工程',
    )

    expect(profile.headline).toContain('全栈交付')
    expect(profile.summary.join('')).toContain('职业前期担任研发负责人及前后端主程')
    expect(JSON.stringify(sanyaExperience)).toContain('Yii2')
    expect(JSON.stringify(sanyaExperience)).toContain('服务器部署维护')
    expect(engineeringSkills?.items).toEqual(
      expect.arrayContaining([
        'Elasticsearch（项目使用经验）',
        'Kafka（项目使用经验）',
      ]),
    )
  })

  it('keeps the Baijiahao editor evolution and contribution boundary explicit', () => {
    expect(baijiahaoEditorProject.thesis).toContain('UEditor 1.4.3')
    expect(baijiahaoEditorProject.thesis).toContain('迁移、清理和模块化')
    expect(baijiahaoEditorProject.impact.join('')).toContain('@baidu/bjh-editor')
    expect(baijiahaoEditorProject.provenanceNote).toContain('内部开源')
    expect(baijiahaoEditorProject.provenanceNote).toContain('不代表公开 GitHub')
  })

  it('credits the Coco Wallet advisory role and WebView work within the startup team', () => {
    expect(cocoWalletProject.tier).toBe('archive')
    expect(cocoWalletProject.period).toBe('2018 · 兼职技术顾问')
    expect(cocoWalletProject.role).toContain('DApp WebView 壳层')
    expect(cocoWalletProject.summary).toMatch(/DApp 热潮.*技术顾问.*H5.*后端.*区块链.*招人/)
    expect(cocoWalletProject.provenanceNote).toContain('团队成果')
    expect(cocoWalletProject.demo).toBeUndefined()
  })

  it('records the Meican frontend team-size range concisely', () => {
    const meicanExperience = profile.experience.find(
      (experience) => experience.company === '美餐网',
    )
    const meicanText = JSON.stringify(meicanExperience)

    expect(meicanText).toContain('长期带领前端团队（4-8 人）')
    expect(meicanText).not.toContain('曾负责 6 人前端团队')
    expect(meicanText).not.toContain('团队通常 7 人')
  })

  it('leads with a lightweight local walkthrough followed by the six other projects', () => {
    const home = renderPortfolioRoute('/').body.split('<main')[1].split('</main>')[0]
    expect(home).toContain(siteCopy.zh.home.intro)
    expect(home).toContain(siteCopy.zh.home.play)
    expect(home).not.toContain('<iframe')
    expect(home).not.toContain('主要工作范围')
    const paths = [...home.matchAll(/href="\/work\/([^"]+)"/g)].map(match => match[1])
    expect(paths).toEqual(featuredProjects.map(p => p.slug))
    expect(home).toContain('href="/archive"')
    for (const project of featuredProjects.slice(1)) {
      expect(project.summary).toBeTruthy()
      expect(home).toContain(project.summary)
    }
  })

  it('positions opportunity preference and learning history without overstating depth', () => {
    const learningText = `${profile.strengths.join('')} ${JSON.stringify(profile.experience)}`

    expect(profile.availability).toBe(
      '目前考虑 AI Agent 相关研发、Full Stack Engineer 与前端相关机会。',
    )
    expect(learningText).toContain('兼职旅游项目')
    expect(learningText).toContain('前端工具创业团队')
    expect(learningText).toContain('React Native')
    expect(learningText).toContain('PHP / Python')
    expect(learningText).toContain('空间统计')
    expect(learningText).not.toMatch(/精通 React Native|精通统计计算|从零掌握/)
  })

  it('offers one case link per archive project and a registered demo where available', () => {
    const archive = renderPortfolioRoute('/archive').body.split('<main')[1].split('</main>')[0]
    for (const project of archiveProjects) {
      expect(archive.split(`href="/archive/${project.slug}"`)).toHaveLength(2)
      if (project.demo) {
        expect(archive).toContain(`href="${demoPlayerPath(project.demo.experienceId)}"`)
      }
    }
  })

  it('does not render the phone number or email address in the site footer', () => {
    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const footer = readFileSync(
      `${sourceRoot}/components/layout/SiteFooter.tsx`,
      'utf8',
    )

    expect(footer).not.toContain('profile.contact.phone')
    expect(footer).not.toContain('profile.contact.email')
    expect(footer).not.toContain('mailto:')
    expect(footer).not.toContain('tel:')
  })

  it('supports complete English content and a persistent language preference', () => {
    expect(
      resolvePreferredLanguage({ stored: 'en', browserLanguages: ['zh-CN'] }),
    ).toBe('en')
    expect(
      resolvePreferredLanguage({ stored: null, browserLanguages: ['zh-CN', 'en'] }),
    ).toBe('zh')
    expect(
      resolvePreferredLanguage({ stored: null, browserLanguages: ['en-US'] }),
    ).toBe('en')

    const englishProjects = getLocalizedProjects(portfolioProjects, 'en')
    const englishProfile = getLocalizedProfile('en')

    expect(englishProjects.map((project) => project.slug)).toEqual(
      portfolioProjects.map((project) => project.slug),
    )
    for (const [index, project] of englishProjects.entries()) {
      expect(project.chapters.map((chapter) => chapter.id), project.slug).toEqual(
        portfolioProjects[index].chapters.map((chapter) => chapter.id),
      )
      expect(JSON.stringify(project), project.slug).not.toMatch(/[\p{Script=Han}]/u)
    }
    expect(JSON.stringify(englishProfile)).not.toMatch(/[\p{Script=Han}]/u)
    expect(siteCopy.en.home.steps).toEqual(['Search', 'Client', 'Meal plan'])
    expect(siteCopy.en.home.steps).toHaveLength(siteCopy.zh.home.steps.length)
    expect(siteCopy.zh.demo.player.startHere).toBe('建议体验时长')
    expect(siteCopy.en.demo.player.startHere).toBe('Start here')

    const englishHomeMeta = getLocalizedRouteMeta(resolveRoute('/'), 'en')
    expect(englishHomeMeta.title).toBe(
      'Chen Cheng | AI Agent Engineer · Frontend Tech Lead',
    )
    expect(englishHomeMeta.description).not.toHaveLength(0)
  })

  it('10. limits present-tense employment wording to the current role', () => {
    const [current, ...past] = profile.experience
    expect(current.end).toBe('至今')
    expect(JSON.stringify(past)).not.toMatch(/至今|现负责|现任/)
    expect(JSON.stringify({ ...profile, experience: [] })).not.toMatch(/至今|现负责|现任/)
  })

  it('11. derives the Agent demo source from the Lab products route and player registry', () => {
    expect(layeredAgentProject.demo).toBeDefined()

    const source = new URL(layeredAgentProject.demo!.source)
    expect(source.pathname).toBe('/products')
    expect(source.searchParams.get('agent_demo')).toBe('1')
    expect(source.searchParams.get('embed')).toBe('1')
    expect(source.hash).toBe('')
    expect(layeredAgentProject.demo?.desktopPreferred).toBe(true)
    expect(layeredAgentProject.links).toBeUndefined()
    expect(
      layeredAgentProject.visuals?.find((visual) => visual.id === 'agent-action-graph'),
    ).toMatchObject({
      experienceId: 'layered-agent-action-graph',
      source: demoExperiences['layered-agent-action-graph'].source,
    })
  })

  it('12. gives the Poke demo real resize handles and a cancellable pointer gesture', () => {
    const assetPath = fileURLToPath(
      new URL('../src/assets/poke-editor-demo.html', import.meta.url),
    )
    const source = readFileSync(assetPath, 'utf8')

    expect(source).toContain("handle.className = 'resize-handle'")
    expect(source).toContain("['nw','n','ne','e','se','s','sw','w']")
    expect(source).toContain("mode:'resize'")
    expect(source).toContain("mode:'rotate'")
    expect(source).toContain('className = \'rotate-handle\'')
    expect(source).toContain('artboard.setPointerCapture(event.pointerId)')
    expect(source).toContain('gesture.pointerId !== event.pointerId')
    expect(source).toContain("artboard.addEventListener('pointercancel'")
    expect(source).toContain("artboard.addEventListener('lostpointercapture'")
    expect(source).toContain('MIN_RESIZE_SIZE = 16')
    expect(source).not.toMatch(/\.selected::(?:before|after)/)
  })

  it('12a. snaps drag and resize geometry to element and canvas anchors', () => {
    const assetPath = fileURLToPath(
      new URL('../src/assets/poke-editor-demo.html', import.meta.url),
    )
    const source = readFileSync(assetPath, 'utf8')

    expect(source).toContain('const SNAP_DISTANCE = 8')
    expect(source).toContain('function createSnapTargets(movingItems)')
    expect(source).toContain('function bestAxisSnap(')
    expect(source).toContain('function snapBoundsForMove(')
    expect(source).toContain('function snapBoundsForResize(')
    expect(source).toContain('function renderSnapGuides()')
    expect(source).toContain("line.className = 'snap-guide ' + guide.axis")
    expect(source).toContain("marker.className = 'snap-distance-marker ' + distance.axis")
    expect(source).toContain('gesture.snapResult = snapBoundsForMove(')
    expect(source).toContain('gesture.snapResult = snapBoundsForResize(')
    expect(source).toContain("targets.push(snapRect({id:'__canvas__'")
  })

  it('12b. serializes the edited Poke document into a QR preview with real runtime controls', () => {
    const assetPath = fileURLToPath(
      new URL('../src/assets/poke-editor-demo.html', import.meta.url),
    )
    const source = readFileSync(assetPath, 'utf8')
    const renderCss = readFileSync(
      fileURLToPath(new URL('../src/styles/poke-render.css', import.meta.url)),
      'utf8',
    )

    expect(source).toContain("new URL('/poke/render', 'https://me.azlar.cc')")
    expect(source).toContain("new CompressionStream('gzip')")
    expect(source).toContain('compactPreviewProject(project)')
    expect(source).toContain("data:'c.' + bytesToBase64Url(compressed)")
    expect(source).toContain("version:3")
    expect(source).toContain('elementActions:[]')
    expect(source).toContain('pageAction:null')
    expect(source).toContain('data-element-state=')
    expect(source).toContain('本页面元素')
    expect(source).toContain("message.type === 'poke:qr-ready'")
    expect(source).toMatch(/\.canvas-wrap \{[^}]*overflow: auto/)
    expect(source).toContain('.workspace.interaction-open .canvas-wrap')
    expect(source).toContain('selectInteractionDraftTarget(target)')
    expect(source).toContain("setInteractionPanelOpen(true)")
    expect(source).toContain('id="beginElementInteraction"')
    expect(source).toContain('id="interactionMaskTitle"')
    expect(source).toContain('function selectInteractionDraftTarget(target)')
    expect(source).toContain('function commitElementInteractionDraft()')
    expect(source).toContain('classList.add(\'state-link-svg\')')
    expect(source).not.toMatch(
      /\.canvas-element\.interaction-candidate:hover\s*\{[^}]*z-index/,
    )
    expect(source).toContain('id="undo"')
    expect(source).toContain('id="redo"')
    expect(source).toContain('function undoDocument()')
    expect(source).toContain("document.querySelector('#undo').addEventListener('click', undoDocument)")
    expect(source).toContain("commandHeld && commandKey === 'z'")
    expect(source.indexOf("commandHeld && commandKey === 'z'")).toBeLessThan(
      source.indexOf('if (editable) return;'),
    )
    expect(renderCss).toContain('html.poke-qr-document')
    expect(renderCss).toContain('width: min(188px, calc(100vw - 24px))')
    expect(source).toContain('data-event-type="swipeLeft"')
    expect(source).toContain('data-event-type="touch"')
    expect(source).toContain("item.type === 'status-bar'")
    expect(source).toContain("item.type === 'tab-bar'")
    expect(source).toContain('data-tabbar-color="selectedColor"')
    expect(source).toContain('data-tab-prop="pageId"')
    expect(source).toContain('id="previewQrFrame"')
    expect(source).toContain('id="previewLiveFrame"')
    expect(source).toMatch(/id="previewUrl"[^>]*readonly hidden/)
    expect(source).not.toContain('id="previewCta"')
  })

  it('13. retains every source-backed legacy demo asset as non-empty HTML', () => {
    const demoAssets = [
      'bezier-picker-lab.html',
      'dataview-observatory-demo.html',
      'operations-agent-actiongraph.html',
      'operations-agent-architecture.html',
      'poke-editor-architecture.html',
      'poke-editor-demo.html',
      'turntable-motion-lab.html',
      'irregular-shape-layout-lab.html',
    ]

    for (const asset of demoAssets) {
      const assetPath = fileURLToPath(
        new URL(`../src/assets/${asset}`, import.meta.url),
      )
      expect(statSync(assetPath).size, asset).toBeGreaterThan(0)
      expect(readFileSync(assetPath, 'utf8'), asset).toMatch(/<!doctype html|<html/i)
    }
  })

  it('14. keeps mobile demos focused, legible, and explicit about desktop-only interaction', () => {
    const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))
    const player = readFileSync(`${sourceRoot}/pages/DemoPlayerPage.tsx`, 'utf8')
    const sidebar = readFileSync(
      `${sourceRoot}/components/layout/Sidebar.tsx`,
      'utf8',
    )
    const playerCss = readFileSync(`${sourceRoot}/styles/demo-player.css`, 'utf8')
    const irregular = readFileSync(
      `${sourceRoot}/assets/irregular-shape-layout-lab.html`,
      'utf8',
    )
    const turntable = readFileSync(
      `${sourceRoot}/assets/turntable-motion-lab.html`,
      'utf8',
    )
    const poke = readFileSync(`${sourceRoot}/assets/poke-editor-demo.html`, 'utf8')
    const dataview = readFileSync(
      `${sourceRoot}/assets/dataview-observatory-demo.html`,
      'utf8',
    )
    const bezier = readFileSync(`${sourceRoot}/assets/bezier-picker-lab.html`, 'utf8')

    expect(player).toContain('activePath={experience.casePath}')
    expect(player).toContain('if (dismissed) return null')
    expect(playerCss).toContain('color: var(--text)')
    expect(playerCss).toContain('background: var(--surface)')
    expect(sidebar).toContain('archiveProjects.filter((project) => Boolean(project.demo))')
    expect(sidebar).toContain('className="nav-projects-toggle"')
    expect(sidebar).toContain('className="nav-demo"')
    expect(sidebar).toContain('to={demoPlayerPath(demo.experienceId)}')

    expect(irregular).toContain('开始计算 element-${elementNumber} 与 element-1（中心元素）位置…')
    expect(irregular).toContain('开始移动 element-${elementNumber} 至目标位置…')
    expect(irregular).toContain('计算结束 · ${state.shapes.length} 个元素已定位')
    expect(irregular).toContain("workspace.scrollIntoView({")
    expect(irregular).toContain("workspace.focus({ preventScroll: true })")

    expect(turntable).toMatch(
      /@media \(max-width: 760px\)[\s\S]*?\.panel \{[\s\S]*?position: absolute[\s\S]*?\.controls \{ grid-template-columns: repeat\(3/,
    )
    expect(turntable).toContain('id="equalize"')
    expect(turntable).toContain('id="randomSpace"')
    expect(turntable).toContain('function equalize()')
    expect(turntable).toContain('function randomizeSpace()')
    expect(turntable).toContain('id="speedRange"')
    expect(turntable).toContain('id="speedRate"')
    expect(turntable).toContain('function setPlaybackRate(value)')
    expect(turntable).toContain("speedRange.addEventListener('input'")
    expect(turntable).toContain('const dt = Math.min(32, now-last) / 1000 * playbackRate')
    expect(turntable).not.toContain('id="slowButton"')
    expect(turntable).not.toContain('function setSlow(')
    expect(turntable).toContain('color: colors[nextColorIndex++ % colors.length]')
    expect(turntable).toContain('function removeSlice(index)')
    expect(turntable).toContain('const midpoint = (removed.start+removed.end)/2')
    expect(turntable).toContain('right.targetStart = removed.start')
    expect(poke).toContain('id="mobilePreview"')
    expect(poke).toContain('class="mobile-pc-notice"')

    expect(dataview).toContain('const tourTimeline = [')
    expect(dataview).toContain("querySelector('#runTour').addEventListener('click',runTour)")
    expect(dataview).toContain("{view:'flow',label:'归档完成',flowStep:3}")
    expect(dataview).toContain('class="mobile-pan-viewport"')
    expect(dataview).toContain('touch-action: pan-x')
    expect(bezier).toMatch(
      /@media \(max-width: 560px\)[\s\S]*?\.shell \{[^}]*overflow-x: hidden/,
    )
    expect(bezier).toMatch(/\.board-card svg \{[^}]*touch-action: pan-y/)
    expect(bezier).toMatch(/\.handle \{[^}]*touch-action: none/)
  })
})
