import type { PortfolioProject } from '../types'

export const agentModelRouterProject = {
  slug: 'agent-model-router',
  order: 4,
  tier: 'featured',
  provenance: 'personal-product',
  provenanceDisplay: { label: '个人工具', description: '本地自用，准备开放。' },
  title: 'Agent Model Router',
  shortTitle: 'Agent Model Router',
  eyebrow: 'CODING AGENT TOOLING',
  summary: '自用的模型路由器，按开发阶段分配模型，覆盖我目前所有的项目。',
  thesis: '项目 TODO 记录任务和验收条件，换个会话也能继续。日常开发很少需要跨 Agent 交接，我把任务树简化为按阶段选择模型。',
  period: '2026.10 · 个人项目',
  role: '独立设计与开发',
  status: '自用，准备开放',
  technologies: ['Codex CLI', 'Python', 'Jev', 'Magpie'],
  impact: ['解决了当前订阅过多、无法有效利用和开发质量过低的问题，可主动嗅探 AI 降智。'],
  scope: ['模型路由', '开发工作流'],
  chapters: [
    { id: 'design', title: '最初的任务树', paragraphs: [] },
    { id: 'routing', title: '开发任务路由', paragraphs: [] },
  ],
  links: [{
    label: 'Erwin · How to Build a Multi-Agent Orchestrator from Scratch',
    url: 'https://x.com/erwinwu000/status/2127418399672463751',
    note: '关于执行树与会话交接的延伸阅读',
  }],
} satisfies PortfolioProject
