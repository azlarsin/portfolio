import { behaviorManifest } from '../../../../../layered-route-lab/src/agent/generated/behaviorManifest'
import operationsAgentArchitecture from '../../assets/operations-agent-architecture.html?url'
import { demoExperiences } from '../demoExperiences'
import type { PortfolioProject } from '../types'

const operationsAgentDemoUrl = demoExperiences['layered-route-agent'].source

export const layeredAgentManifestStats = {
  routeSchemas: behaviorManifest.routeSchemas.length,
  routeNodes: behaviorManifest.routeInstances.length,
  surfaces: behaviorManifest.surfaces.length,
  actions: behaviorManifest.actions.length,
  sources: behaviorManifest.generatedFrom.length,
  sourceHash: behaviorManifest.sourceHash,
  runtimeExploredPages:
    behaviorManifest.analysisMode === 'route-ast+source-feature-scan' ? 0 : null,
} as const

const manifestSummary = [
  `${layeredAgentManifestStats.routeSchemas} 个路由模板`,
  `${layeredAgentManifestStats.routeNodes} 个路由节点`,
  `${layeredAgentManifestStats.surfaces} 类界面层`,
  `${layeredAgentManifestStats.actions} 个动作`,
].join(' · ')

export const layeredAgentProject = {
  slug: 'layered-agent',
  order: 1,
  tier: 'featured',
  provenance: 'production',
  title: 'Layered Route × Agent：运营后台的自然语言操作 Agent',
  shortTitle: 'Layered Route × Agent',
  summary: '输入自然语言指令，Agent 在客户端完成多步操作。',
  eyebrow: 'MEICAN AGENT PROTOTYPE / PUBLIC RECONSTRUCTION',
  thesis: '用户在 ⌘K 命令面板中输入自然语言指令。Agent 根据当前页面和操作图谱规划步骤，由客户端依次执行。',
  period: '2026.03 · 美餐内部原型',
  role: '方案设计 · 核心开发 · 内部技术分享',
  status: '已在沙箱环境验证，未全量上线。公开演示使用合成订单。',
  technologies: [
    'LLM Structured Output',
    'ActionGraph',
    'Puppeteer',
    'Prompt Caching',
    'React',
    'TypeScript',
    'E2E Automation',
    'Route AST',
  ],
  impact: [
    '在 Cmd+K 中输入一句自然语言，即可完成搜索客户、区分系统版本、切换 Tab 与逐层打开叠层页面的多步操作。',
    '前端向模型提供可执行的页面动作与目标路径。模型结合用户意图生成 JSON 指令，执行器在当前页面完成导航、切换标签或打开叠层。',
    '从操作图谱生成自然语言指令与预期动作，在浏览器中验证实际操作。图谱更新后，回归用例可随页面路径重新生成。',
  ],
  scope: [
    '离线：Agent 驱动浏览器爬取，生成两个系统版本的 ActionGraph',
    '在线：Cmd+K 命令面板、受约束的模型输出、Prompt Caching 与页面上下文注入',
    '执行器：叠层作用域、文本寻址、跨页面指令与无路由页面的分享链接',
    '质量：由图谱生成用例、浏览器自动化回归与截图对比',
    '公开重建：分层路由、Behavior Manifest、受约束规划与结果验证',
  ],
  facts: [
    { label: '阶段', value: '美餐内部原型（2026.03）· 沙箱环境验证 · 内部技术分享' },
    { label: '动作执行', value: '模型生成 JSON 动作 · 前端提供并执行页面操作' },
    { label: 'E2E', value: '图谱生成用例 · 浏览器回归验证' },
    { label: '公开 Manifest', value: manifestSummary },
  ],
  demo: {
    experienceId: 'layered-route-agent',
    source: operationsAgentDemoUrl,
    title: 'Operations Agent × Layered Route Lab',
    description:
      '输入自然语言任务后，可观察行为检索、计划生成、逐步执行与结果检查。Demo 为公开重建，使用合成数据，不连接美餐或其他真实业务系统。',
    provenanceLabel: 'PUBLIC RESEARCH DEMO · SYNTHETIC DATA',
    statusLabel: 'ROUTE AST · LOCAL PLANNER · TYPED BRIDGE',
    toolbar: 'Layered Route Lab · Agent Demo',
    height: 760,
    posterVariant: 'agent-console',
    ctaLabel: '加载交互 Demo',
    desktopPreferred: true,
  },
  visuals: [
    {
      id: 'agent-architecture',
      source: operationsAgentArchitecture,
      kind: 'html-frame',
      title: '页面行为的两类采集方式',
      description:
        '内部原型由 Agent 通过浏览器与 DOM 探索运行态页面；源码可读时，公开实验直接从路由 AST 与界面特征提取动作。两类结果都汇入同一份结构化行为清单。',
      provenanceLabel: 'RESEARCH ARCHITECTURE · NOT A PRODUCTION SCREENSHOT',
    },
    {
      id: 'agent-action-graph',
      experienceId: 'layered-agent-action-graph',
      source: demoExperiences['layered-agent-action-graph'].source,
      kind: 'html-frame',
      title: '行为图：页面状态与可执行动作',
      description:
        '直接读取公开 Lab 的 Behavior Manifest。选择节点可查看父子关系，并打开对应页面。',
      provenanceLabel: 'GENERATED FROM PUBLIC LAB · SYNTHETIC DATA',
    },
  ],
  chapters: [
    {
      id: 'problem',
      title: '地址没变，怎么找到下一层？',
      paragraphs: [
        '从客户详情点进用餐计划，地址栏没变。新页面叠在旧页面上，底下的按钮也还在。只看网址，助手不知道已经到了哪一步。',
        '我想在不改业务页面的前提下解决两个问题。助手得知道下一步能点什么，点完还得能判断自己有没有走对。',
      ],
      phase: '美餐 · 2026.03',
    },
    {
      id: 'action-graph',
      title: '把页面和点击顺序记成图',
      paragraphs: [
        '我最初用截图和 OCR 做了一张文字表。它能读出“设置”，却分不清这个按钮属于哪个标签或弹层。后来我用 Puppeteer 遍历页面，把每次点击和它打开的页面连成一张操作图谱（ActionGraph）。',
        '我给 Agent 定好探索规则，由它判断页面何时加载完成。遇到弹层挡住操作、请求超时或内存不足，我再回看现场，补充规则。',
      ],
      bullets: [
        '页面节点：有路由变化，记录 URL 模板与子节点',
        '叠层节点：无路由，记录从基础 URL 出发的点击序列，由爬虫在运行时提取',
        '加载时规范化 URL 模板，并过滤由兄弟 Tab 名拼接产生的伪 Tab',
      ],
      phase: '离线阶段',
    },
    {
      id: 'constrained-llm',
      title: 'Cmd+K 与受约束的模型输出',
      paragraphs: [
        '命令面板先做本地模糊搜索；无法命中本地结果时，才携带由 ActionGraph 生成的系统提示词请求模型。模型结合当前页面与用户意图动态生成 JSON 动作，动作名称和目标路径取自图谱，由前端执行。',
        '能用规则判定的部分不交给模型推断，例如按 ID 长度区分两个系统版本的客户。请求同时注入当前激活的 Tab、可用 Tab 与叠层深度，避免重复点击。系统提示词使用 Prompt Caching，以图谱生成时间作为缓存版本，重新爬取后自动失效；流式响应用请求序号丢弃过期结果。',
      ],
      phase: '在线阶段',
    },
    {
      id: 'executor',
      title: '只在最上层找按钮',
      paragraphs: [
        '叠层页面不会销毁下层 DOM，被遮盖的元素仍有真实布局尺寸，按 CSS 选择器或元素尺寸过滤都会命中旧页面。执行器先把作用域限定在最顶层叠层，再用 TreeWalker 扫描可见文本，找到目标后向上回溯到首次设置 cursor:pointer 的可点击容器。',
        '跨页面操作把指令序列化到 URL 参数，目标页由命令执行器解析、执行并清理参数。等待渲染时同时使用 MutationObserver 与轮询，以 settled 标志避免两条路径重复点击。',
      ],
      bullets: [
        'Tab 点击优先按标签文本精确匹配，避免选择器命中第一个 Tab',
        '日期按页面实际渲染格式补充匹配，例如 M.D',
        '没有叠层时依次回退到页面主体容器滚动，避免误滚侧栏',
      ],
      phase: '执行层',
    },
    {
      id: 'share-url',
      title: '让分享链接重走一遍',
      paragraphs: [
        '深层叠层没有 URL，无法直接分享。分享时读取当前各层标题，在 ActionGraph 中反查得到“基础 URL + 点击序列”，编码为附带指令的链接；接收方打开后，由执行器逐步回放到目标页面。',
        '这一流程同样纳入 E2E：生成链接、在新页面加载、等待执行完成并截图对比。',
      ],
      phase: '已实现',
    },
    {
      id: 'e2e',
      title: '从图谱生成回归测试',
      paragraphs: [
        '生成器读取操作图谱中的页面路径与目标动作，为切换标签、打开浮层、进入深层设置等操作生成自然语言指令和预期动作。测试运行器在浏览器中打开对应页面，通过 Cmd+K 输入指令，执行后记录结果和前后截图。',
        '当实际页面与预期不一致时，根据截图和执行结果复查动作定位与爬取路径。补全遗漏节点或修正路径后，从更新的图谱重新生成用例并回归，让测试覆盖随后台页面一起演进。',
      ],
      phase: '自动化验证',
    },
    {
      id: 'lessons',
      title: '为什么搁置自动学习',
      paragraphs: [
        '方案经历 PageMap（OCR）→ Action System → ActionGraph → 模型接入 → 多步动作 → 分享链接六个阶段。“用户操作后自动提交 Skill”的学习机制实现了提交与人工审核服务，但操作路径缺乏规律、难以自动整理，最终搁置。',
        '图谱、提示词、命令面板、界面与测试代码的大部分由 AI 编码工具生成；方案调整、模型约束设计、边缘用例审核与优先级由我决定。例如工具最初建议按元素尺寸过滤隐藏元素，在叠层页面中无效，问题出在搜索范围。',
      ],
      phase: '复盘',
    },
    {
      id: 'route-model',
      title: '公开实验里的页面恢复',
      summary: 'URL 同时记录目标页面及可恢复的父子路径。',
      paragraphs: [
        '公开仓库中的 Layered Route Lab 以合成数据重建了这类问题。Lab 使用声明式路由树解析集合、实体、关系、记录和动作页面；刷新深链时，服务端按当前路径直接渲染完整父链，查询条件按路由模板保存。',
        'Route Presenter 可从 URL 恢复；同 URL Presenter 与 Modal 通过 history state 表示临时层级。触发浏览器返回时，应用先关闭顶层 Modal 或 Presenter，再判断是否切换路由。',
      ],
      phase: '公开重建',
    },
    {
      id: 'behavior-manifest',
      title: '从源码生成 Behavior Manifest',
      paragraphs: [
        `内部原型通过爬取运行态页面生成图谱；公开实验在源码可读时，直接从路由声明与界面特征提取动作，当前输出 ${manifestSummary}。源文件数量和 source hash 同样直接来自 behaviorManifest，避免案例文案与实现不一致。`,
        'Manifest 记录路由参数、父子关系、界面层与动作来源，检索、规划、页面展示和测试均使用同一份数据。',
      ],
      bullets: behaviorManifest.generatedFrom.map((source) => `源码入口：${source}`),
      phase: '构建时生成',
    },
    {
      id: 'planning',
      title: '从指令到页面操作',
      paragraphs: [
        '本地索引先按实体、路由和动作缩小候选范围，再根据 Manifest 生成计划；公开 Demo 的主要流程不依赖在线模型。模型可辅助理解语义，但不能绕过参数与前置条件检查。',
        'Agent 不直接修改业务组件，也不伪造键盘事件，只发送 route.navigate、presenter.advance、modal.open 和 inspection.set 等类型化命令，由宿主按自身状态模型执行并返回结果。',
      ],
      phase: '已实现 / 持续研究',
    },
    {
      id: 'verification',
      title: '执行结果验证',
      paragraphs: [
        '每一步执行后检查 URL、顶层界面、层级数量与数据结果，再决定继续、重试或报告失败。',
        '同一份 Manifest 还用于检查父链完整性、动作来源、深链 SSR 和交互约定，不仅用于 Demo 配置。',
      ],
      phase: '自动化验证',
    },
    {
      id: 'demo',
      title: '公开 Demo',
      paragraphs: [
        'Demo 覆盖页面导航、跨实体查找、数据整理、Presenter / Modal 操作与检查模式。商品、订单、员工和任务结果均为虚构数据。',
        '交互内容按需加载。移动端支持案例阅读，完整操作与堆叠检查以桌面端为主。',
      ],
      phase: '公开演示',
    },
    {
      id: 'boundaries',
      title: '原型验证到了哪一步',
      paragraphs: [
        '美餐部分只描述本人负责的方案与工程结果，不展示内部页面、客户数据、接口或环境地址；内部原型未全量上线。公开 Demo 与行为图不连接美餐或任何真实系统。',
        '接入真实系统仍需处理权限、审计、写操作确认、失败补偿与模型成本。浏览器探索和 OCR 可以作为补充信息来源，但不能替代可验证的结构化行为清单。',
      ],
      phase: '说明',
    },
  ],
  provenanceNote:
    '美餐部分来自本人负责的内部原型与技术分享，已脱敏。交互 Demo、行为图与统计来自公开实验，数据全部为合成数据。',
} satisfies PortfolioProject
