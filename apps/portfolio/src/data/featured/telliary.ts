import type { PortfolioProject } from '../types'

export const telliaryProject = {
  slug: 'telliary',
  order: 3,
  tier: 'featured',
  provenance: 'personal-product',
  title: 'Telliary：基于 LLM 的语音记录与问答应用',
  shortTitle: 'Telliary',
  summary:
    '独立开发的 iPhone / Mac / Watch 应用：语音或文字输入由模型解析为结构化记录与提醒；提问时基于已有记录回答，并列出来源。',
  eyebrow: 'PERSONAL PRODUCT',
  thesis:
    'Telliary 将语音或文字输入解析为可检索的结构化记录，包括消费、待办提醒、日程、物品位置、人物偏好、健康与想法等。产品设计、iOS / macOS / watchOS 客户端与 LLM 网关均由本人独立开发，日常开发通过 Agent 任务、审查与测试流程进行。',
  period: '2026.05 起 · 个人产品',
  role: '产品设计 · 客户端与服务端 · 独立开发',
  status: 'TestFlight 测试中 · App Store 首次上架准备中',
  technologies: [
    'SwiftUI',
    'Gemini API',
    'Embeddings',
    'Apple Speech',
    'SQLite + CloudKit',
    'StoreKit 2',
    'Node.js',
    'Claude Code / Codex',
  ],
  impact: [
    '语音或文字输入由模型解析为 10 类结构化记忆；离线、未授权或额度用尽时，由本地规则解析中英文输入，原始输入始终保留。',
    '问答先分类为金额汇总、提醒安排、物品查找、一般回忆等意图；金额由本地按币种精确求和，模型负责组织语言并附上来源记录。',
    '研发流程：TODO 任务队列、/develop 批量实现、Codex 审查、子代理运行测试；评审、TestFlight 上传与发布由本人执行。',
  ],
  scope: [
    'iPhone 语音主页、记录卡片、提醒与日历、Pro 订阅',
    'Mac 工作区：收件箱草稿、日记、财务导出与备份',
    'Apple Watch、桌面小组件、控制中心与实时活动',
    '混合解析、意图问答、向量检索与关键词回退',
    '自建 LLM 网关：模型路由、会话鉴权与异步任务',
    'Agent 驱动的研发流程：任务队列、审查门与测试代理',
  ],
  facts: [
    { label: '平台', value: 'iOS 17+ · macOS 14.6+ · watchOS 10+' },
    { label: '模型', value: 'Gemini（解析 / 问答 / Embedding），经自建网关' },
    { label: '研发方式', value: '独立开发 · Claude Code / Codex 工作流' },
    { label: '状态', value: 'TestFlight · 首次上架准备中' },
  ],
  chapters: [
    {
      id: 'product',
      title: '产品定义',
      paragraphs: [
        '用户用语音或文字记下一件事，例如“蚂蚁药放在书房架子最上层的盒子里”，应用分类、提取字段并保存；之后询问“蚂蚁药在哪”，回答引用原始记录。',
        '记忆类型包括消费、待办提醒、日程、物品位置、人物偏好、人生事件、健康、关系、个人事实与想法。提醒与日程分别接入系统通知与 EventKit。',
      ],
      phase: '个人产品',
    },
    {
      id: 'capture',
      title: '采集与混合解析',
      paragraphs: [
        '语音使用 Apple Speech 整段识别，最长约两分钟；正式版本不把原始录音上传到自己的服务或第三方转写服务。文字进入混合解析：优先请求模型输出结构化字段，网络不可用、未同意 AI 使用或额度用尽时，由本地规则解析中英文输入，其他语言交给模型。',
        '解析结果可以追问澄清并重新分析；用户确认前的草稿可以恢复，取消或关闭不会丢失原始输入。',
      ],
      phase: '已实现',
    },
    {
      id: 'ask',
      title: '基于个人记录的问答',
      paragraphs: [
        '问题先按意图分类：金额汇总、提醒安排、物品查找、一般回忆与一般问题。时间范围过滤与金额求和在本地完成，按币种用 Decimal 分别汇总，不把不同币种相加，也不把未解析的金额当作零。',
        '检索用 gemini-embedding-001 生成向量，以余弦相似度召回，失败时回退到关键词匹配。候选数量与正文长度都有预算；范围过大时，回答注明使用了本地回退。回答附上来源记录。',
      ],
      phase: '已实现',
    },
    {
      id: 'privacy',
      title: '隐私、授权与降级',
      paragraphs: [
        '使用远程 AI 前需要用户同意。记录可以设置敏感级别，受保护的内容不会发送给远程模型，编辑或删除也不会隐式解除保护。客户端不内置长期密钥，使用服务端签发的短期匿名或 Pro 会话。',
        '本地录入、编辑与本地搜索离线可用；远程能力不可用时界面说明降级状态，并保留用户输入。',
      ],
      phase: '已实现',
    },
    {
      id: 'gateway',
      title: '自建 LLM 网关',
      paragraphs: [
        '客户端请求经自建的 Node.js 网关转发到 Gemini 或 OpenAI。网关统一处理鉴权、额度与模型选择，为解析、问答与 Embedding 提供独立接口；耗时较长的处理以异步任务和轮询返回。',
      ],
      phase: '已实现',
    },
    {
      id: 'platforms',
      title: '多端与同步',
      paragraphs: [
        'iPhone 与 Mac 共用 SQLite 存储结构，通过私有 CloudKit 同步；写入使用条件更新与发件箱，冲突以计数呈现。Mac 端提供收件箱草稿、日记、财务 CSV 导出与版本化备份；Watch 与小组件提供快速录入、任务列表与实时活动。',
        '订阅使用 StoreKit 2，Mac 的免费额度与 iOS 付费权益分开计算。界面语言覆盖中文、英文、日文、韩文与西班牙文。',
      ],
      phase: '已实现',
    },
    {
      id: 'agent-workflow',
      title: 'Agent 驱动的研发流程',
      paragraphs: [
        '日常开发组织为可追踪的 Agent 流程：问题与计划以 B / P 编号记入 TODO；/develop 在一次提交中实现一批任务，并同步编写测试；Codex 审查门检查差异、状态处理与本地化；/agent-review 把测试运行委派给 Haiku 或 Sonnet 子代理，从结果文件核验后再标记。',
        '最终的 reviewed 判断、TestFlight 上传与发布始终由我执行。claude-dispatch 用来在 Codex 中调用 Claude Code 的同一套技能，便于对比两种工具的结果；定期的工程、设计与运维全面评审以中英文文档归档。',
      ],
      phase: '研发方式',
    },
    {
      id: 'status',
      title: '状态与边界',
      paragraphs: [
        'iOS 与 macOS 已通过 TestFlight 分发测试版本，目前在准备 1.0.1 与 App Store 首次上架。页面不包含用户量、收入或留存数据，示意图不代表 App 实际截图。',
      ],
      phase: '进行中',
    },
  ],
  provenanceNote:
    '内容来自 Telliary 仓库、设计文档与能力验收矩阵。功能描述以已实现为准；已实现不代表已全部测试或上架。',
} satisfies PortfolioProject
