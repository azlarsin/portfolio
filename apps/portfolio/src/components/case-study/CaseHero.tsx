import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { demoPlayerPath, type PortfolioProject } from '../../data'
import { useLanguage } from '../../i18n/LanguageContext'
import { AppLink } from '../common/AppLink'
import { ProvenanceBadge } from '../common/ProvenanceBadge'
import { CaseCover } from '../home/CaseCover'
import { LayerScene } from '../home/LayerScene'

export function CaseHero({ project }: { project: PortfolioProject }) {
  const { copy } = useLanguage()
  const archive = project.tier === 'archive'
  const isAgent = project.slug === 'layered-agent'
  const illustrated = isAgent || ['intelligent-workspace', 'telliary', 'agent-model-router'].includes(project.slug)

  return (
    <header className="case-hero">
      <AppLink className="case-breadcrumb" to={archive ? '/archive' : '/#selected-work'}>
        <ArrowLeft size={15} aria-hidden="true" />
        {archive ? copy.navigation.projects : copy.navigation.selectedWork}
      </AppLink>
      <div className={illustrated ? 'case-opening illustrated' : 'case-opening'}>
        <div>
          <div className="case-byline">
            <span>{project.period}</span>
            {project.showProvenanceBadge !== false && (
              <ProvenanceBadge
                provenance={project.provenance}
                displayOverride={project.provenanceDisplay}
              />
            )}
          </div>
          <h1>
            {isAgent ? <>Layered Route <span>× Agent</span></> :
              illustrated ? project.shortTitle : project.title}
          </h1>
          <p className="case-thesis">{project.thesis}</p>
          {project.demo && (
            <AppLink className="button button-primary" to={demoPlayerPath(project.demo.experienceId)}>
              {copy.demo.openDemo}
              <ArrowUpRight size={16} aria-hidden="true" />
            </AppLink>
          )}
          <p className="case-status">{project.status}</p>
        </div>
        {isAgent ? <LayerScene /> : illustrated ? <CaseCover slug={project.slug} /> : null}
      </div>
    </header>
  )
}
