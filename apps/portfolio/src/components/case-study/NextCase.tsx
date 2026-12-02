import type { PortfolioProject } from '../../data'
import { AppLink } from '../common/AppLink'
import { useLanguage } from '../../i18n/LanguageContext'

export function NextCase({ project }: { project: PortfolioProject }) {
  const { copy } = useLanguage()

  if (project.tier === 'archive') {
    return (
      <footer className="next-case">
        <span>{copy.caseStudy.continueBrowsing}</span>
        <AppLink to="/archive">{copy.caseStudy.returnToProjects} →</AppLink>
      </footer>
    )
  }

  const readingOrder: Record<string, { path: string; label: string }> = {
    'layered-agent': { path: '/work/intelligent-workspace', label: copy.caseStudy.nextWorkspace },
    'intelligent-workspace': { path: '/work/telliary', label: copy.caseStudy.nextTelliary },
    telliary: { path: '/work/agent-model-router', label: 'Agent Model Router' },
    'agent-model-router': { path: '/work/meican-platform', label: copy.caseStudy.nextPlatform },
    'meican-platform': { path: '/work/baidu-map-workbench', label: copy.caseStudy.nextMap },
    'baidu-map-workbench': { path: '/work/baijiahao-editor', label: copy.caseStudy.nextEditor },
  }
  const next = readingOrder[project.slug] || {
    path: '/experience',
    label: copy.caseStudy.nextExperience,
  }

  return (
    <footer className="next-case">
      <span>{copy.caseStudy.nextSection}</span>
      <AppLink to={next.path}>{next.label} →</AppLink>
    </footer>
  )
}
