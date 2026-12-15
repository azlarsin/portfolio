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
  summary: '我给 Codex 写了个模型路由器。小改动直接做，遇到迁移或回滚，先换一个模型做规划。',
  thesis: '我把任务和验收条件写进项目的 TODO。模型读完代码后，局部改动直接做，迁移或回滚先交给另一个模型规划，再切回来实现和验证。',
  period: '2026.10 · 个人项目',
  role: '独立设计与开发',
  status: '自用，准备开放',
  technologies: ['Codex CLI', 'Python', 'Jev', 'Magpie'],
  impact: ['我起初把开发任务拆成树，分给不同的模型。用了一阵发现，大多数改动只需要一个模型，频繁交接反而多了一道工序。'],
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
