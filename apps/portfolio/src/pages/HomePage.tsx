import { agentProjects, foundationProjects } from '../data'
import { CapabilityList } from '../components/home/CapabilityList'
import { FeaturedCase } from '../components/home/FeaturedCase'
import { HomeHero } from '../components/home/HomeHero'
import { ProjectPlayground } from '../components/home/ProjectPlayground'
import { getLocalizedProjects } from '../data/localized'
import { useLanguage } from '../i18n/LanguageContext'

function countLabel(start: number, length: number) {
  const format = (value: number) => String(value).padStart(2, '0')
  return `${format(start)} — ${format(start + length - 1)}`
}

export function HomePage() {
  const { language, copy } = useLanguage()
  const agentWork = getLocalizedProjects(agentProjects, language)
  const foundationWork = getLocalizedProjects(foundationProjects, language)

  return (
    <main className="page page-home">
      <HomeHero />
      <section
        id="selected-work"
        className="home-section selected-work"
        aria-labelledby="agent-work-title"
      >
        <div className="section-heading section-heading--split">
          <div>
            <p className="eyebrow">{copy.home.selectedEyebrow}</p>
            <h2 id="agent-work-title">{copy.home.selectedTitle}</h2>
          </div>
          <span className="section-count">{countLabel(1, agentWork.length)}</span>
        </div>
        <div className="featured-work-list featured-work-list--agent">
          {agentWork.map((project, index) => (
            <FeaturedCase
              key={project.slug}
              project={project}
              index={index + 1}
              variant={index === 0 ? 'lead' : 'standard'}
            />
          ))}
        </div>
      </section>
      <section
        id="engineering-work"
        className="home-section selected-work"
        aria-labelledby="engineering-work-title"
      >
        <div className="section-heading section-heading--split">
          <div>
            <p className="eyebrow">{copy.home.foundationEyebrow}</p>
            <h2 id="engineering-work-title">{copy.home.foundationTitle}</h2>
          </div>
          <span className="section-count">
            {countLabel(agentWork.length + 1, foundationWork.length)}
          </span>
        </div>
        <div className="featured-work-list featured-work-list--compact">
          {foundationWork.map((project, index) => (
            <FeaturedCase
              key={project.slug}
              project={project}
              index={agentWork.length + index + 1}
              variant="compact"
            />
          ))}
        </div>
      </section>
      <ProjectPlayground />
      <CapabilityList />
    </main>
  )
}
