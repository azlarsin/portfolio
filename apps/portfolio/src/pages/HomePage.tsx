import { ArrowRight } from 'lucide-react'
import { agentProjects, foundationProjects } from '../data'
import { getLocalizedProjects } from '../data/localized'
import { AppLink } from '../components/common/AppLink'
import { FeaturedCase } from '../components/home/FeaturedCase'
import { HomeHero } from '../components/home/HomeHero'
import { useLanguage } from '../i18n/LanguageContext'

export function HomePage() {
  const { language, copy } = useLanguage()
  const others = getLocalizedProjects(agentProjects.slice(1), language)
  const engineering = getLocalizedProjects(foundationProjects, language)

  return (
    <main className="page page-home">
      <HomeHero />
      <section className="home-section" aria-labelledby="agent-work-title">
        <h2 id="agent-work-title">{copy.home.selectedTitle}</h2>
        <ul className="project-grid">
          {others.map(project => <FeaturedCase key={project.slug} project={project} />)}
        </ul>
      </section>
      <section className="home-section" id="engineering-work" aria-labelledby="engineering-work-title">
        <h2 id="engineering-work-title">{copy.home.foundationTitle}</h2>
        <ul className="project-list">
          {engineering.map(project => <FeaturedCase key={project.slug} project={project} compact />)}
        </ul>
      </section>
      <AppLink className="text-link archive-link" to="/archive">
        {copy.home.allProjects} <ArrowRight size={16} aria-hidden="true" />
      </AppLink>
    </main>
  )
}
