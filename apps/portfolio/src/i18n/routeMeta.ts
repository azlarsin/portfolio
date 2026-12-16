import type { ResolvedRoute, RouteId, RouteMeta } from '../app/router'
import { getDemoExperience } from '../data/demoExperiences'
import type { Language } from './LanguageContext'

const englishRouteMeta: Record<RouteId, RouteMeta> = {
  baby: { title: 'Little Universe | Family Album', description: 'A universe of little moments.' },
  home: {
    title: 'Chen Cheng | AI Agent Engineer · Frontend Tech Lead',
    description:
      'Chen Cheng, AI agent engineer and frontend tech lead. Cases include a natural-language operations agent for Meican’s console, a multi-agent conversation frontend and orchestration service, and the voice capture app Telliary.',
  },
  'meican-platform': {
    title: 'Enterprise Console Architecture | Chen Cheng Portfolio',
    description:
      'A production architecture case covering a common console host, independent business apps, embedded pages, and business SDKs.',
  },
  'baidu-map-workbench': {
    title: 'Baidu Maps Data Workbench | Chen Cheng Portfolio',
    description:
      'Complex SVG map operations, Python and PHP data services, and delivery leadership for a five-person frontend team.',
  },
  'baijiahao-editor': {
    title: 'Baijiahao Editor Evolution | Chen Cheng Portfolio',
    description:
      'Plugin development, core modularization, and internal open-source work on the Baijiahao editor.',
  },
  'layered-agent': {
    title: 'Layered Route × Agent: Console Operations Agent | Chen Cheng Portfolio',
    description:
      'A natural-language operations agent for Meican’s operations console—an action graph that constrains model output, a layered-page executor, and E2E regression—plus a public reconstruction on synthetic data.',
  },
  'intelligent-workspace': {
    title: 'General-Purpose Intelligent Workspace | Chen Cheng Portfolio',
    description:
      'A multi-agent conversation frontend and local orchestration service: layered SSE handling, sub-agent event merging, business cards, and resumable confirmation steps.',
  },
  telliary: {
    title: 'Telliary Voice Capture App | Chen Cheng Portfolio',
    description:
      'An independently built iOS, macOS, and watchOS app: LLM structured parsing, answers grounded in personal records, local fallbacks, and a self-hosted model gateway.',
  },
  'agent-model-router': {
    title: 'Agent Model Router | Chen Cheng Portfolio',
    description: 'A personal Codex tool for choosing a model after reading a task and carrying tool history through planning and implementation.',
  },
  elpis: {
    title: 'Elpis Personal Product | Personal Projects',
    description:
      'An independently designed and developed product for preserving children’s artwork, stories, and growth timelines.',
  },
  experience: {
    title: 'Experience | Chen Cheng Portfolio',
    description:
      'Chen Cheng’s work on travel commerce, Baidu Maps and spatial statistics, operations consoles at Meican, and AI agents.',
  },
  archive: {
    title: 'Personal Projects | Chen Cheng Portfolio',
    description:
      'Independent products, editors, data visualization, motion experiments, and reusable interaction components.',
  },
  'archive-coco-wallet': {
    title: 'Coco Wallet Cross-Platform Wallet | Project Archive',
    description:
      'As technical advisor to a startup in 2018, I built the wallet’s WebView shell and contributed to the DApp, backend and blockchain integration.',
  },
  'archive-poke-prototype-editor': {
    title: 'Poke High-Fidelity Prototype Editor | Project Archive',
    description:
      'A high-fidelity mobile prototyping editor with a shared desktop and browser core.',
  },
  'archive-dataview-observatory': {
    title: 'Ultra-Wide Real-Time Data Observatory | Project Archive',
    description:
      'A frontend-only 32:9 monitoring wall, graphic system, and linked interaction experiment.',
  },
  'archive-turntable-motion-lab': {
    title: 'Turntable Motion Lab | Project Archive',
    description:
      'A data-driven radial-motion experiment built with SVG geometry and spring interpolation.',
  },
  'archive-bezier-easing-picker': {
    title: 'Bezier Easing Picker | Project Archive',
    description:
      'A reusable visual editor and live preview for cubic-bezier easing parameters.',
  },
  'archive-merchant-commerce': {
    title: 'Mobile Commerce System | Independent Full-Stack Project Archive',
    description:
      'I delivered a Flutter Android app, React console and Go order service, including WeChat Pay, full and partial refunds, and Docker Compose deployment.',
  },
  'archive-irregular-shape-layout': {
    title: 'Irregular Shape Layout Lab | Project Archive',
    description:
      'A clean-room public reconstruction of sampled SVG-boundary geometry, bounded radial search, and neighboring-angle refinement.',
  },
  demo: {
    title: 'Project Demo | Chen Cheng Portfolio',
    description: 'A full-window player for registered public interactive experiences.',
  },
  'poke-render': {
    title: 'Poke Mobile Preview',
    description:
      'Open a Poke prototype from a QR code and run its page transitions and interactions on a phone.',
  },
  resume: {
    title: 'Résumé | Chen Cheng',
    description:
      'Chen Cheng’s résumé covers chat interfaces, multi-agent orchestration, task scheduling and enterprise applications. Read online or download the Chinese PDF.',
  },
  'not-found': {
    title: 'Page Not Found | Chen Cheng Portfolio',
    description: 'Return to the portfolio home page or continue through the navigation.',
  },
}

export function getLocalizedRouteMeta(
  route: ResolvedRoute,
  language: Language,
): RouteMeta {
  const meta = language === 'en' ? englishRouteMeta[route.id] : route.meta
  if (route.id !== 'demo') return meta

  const experience = getDemoExperience(new URLSearchParams(route.search).get('experience'))
  if (!experience) return meta

  const title = language === 'zh'
    ? `${experience.name.zh}｜陈成作品集`
    : `${experience.name.en} | Chen Cheng Portfolio`
  return { ...meta, title }
}
