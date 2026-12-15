import { ArrowUpRight } from 'lucide-react'
import type { PortfolioProject } from '../../data'
import { AppLink } from '../common/AppLink'
import { CaseCover } from './CaseCover'

export function FeaturedCase({ project, compact = false }: {
  project: PortfolioProject
  compact?: boolean
}) {
  return (
    <li>
      <AppLink className={compact ? 'project-row' : 'project-tile'} to={`/work/${project.slug}`}>
        {compact ? (
          <span className="project-number">{String(project.order).padStart(2, '0')}</span>
        ) : <CaseCover slug={project.slug} />}
        <h3>{project.shortTitle}</h3>
        <p>{project.summary ?? project.impact[0]}</p>
        <ArrowUpRight className="project-arrow" size={18} aria-hidden="true" />
      </AppLink>
    </li>
  )
}
