import { ArrowUpRight } from 'lucide-react'
import type { PortfolioProject } from '../../data'
import { AppLink } from '../common/AppLink'
import { ProvenanceBadge } from '../common/ProvenanceBadge'
import { useLanguage } from '../../i18n/LanguageContext'
import { CaseCover } from './CaseCover'

export type FeaturedCaseVariant = 'lead' | 'standard' | 'compact'

export function FeaturedCase({
  project,
  index,
  variant = 'standard',
}: {
  project: PortfolioProject
  index: number
  variant?: FeaturedCaseVariant
}) {
  const { copy } = useLanguage()
  const keywordCount = variant === 'lead' ? 6 : variant === 'compact' ? 3 : 4

  return (
    <article
      className={`featured-case featured-case--${project.slug} featured-case--${variant}`}
    >
      {variant === 'compact' ? null : (
        <AppLink
          className="featured-case-cover"
          to={`/work/${project.slug}`}
          aria-label={`${copy.home.viewCase}: ${project.shortTitle}`}
        >
          <CaseCover project={project} index={index} />
        </AppLink>
      )}
      <div className="featured-case-copy">
        <div className="featured-case-meta">
          <ProvenanceBadge
            provenance={project.provenance}
            displayOverride={project.provenanceDisplay}
          />
          <span>
            {variant === 'compact' ? `${String(index).padStart(2, '0')} · ` : ''}
            {project.period.split('·')[0].trim()}
          </span>
        </div>
        <h3>
          <AppLink to={`/work/${project.slug}`}>
            {project.shortTitle}
            <ArrowUpRight size={variant === 'compact' ? 18 : 22} aria-hidden="true" />
          </AppLink>
        </h3>
        <p className="featured-case-role">{project.role}</p>
        <p>{project.summary || project.impact[0]}</p>
        {variant === 'lead' ? (
          <ul className="featured-case-impact">
            {project.impact.slice(1).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        <ul
          className="case-keywords"
          aria-label={copy.caseStudy.technologyKeywords}
        >
          {(project.technologies || []).slice(0, keywordCount).map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}
