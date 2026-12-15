import { archiveProjects } from '../data'
import { AppLink } from '../components/common/AppLink'
import { DemoDirectory } from '../components/common/DemoDirectory'
import { getLocalizedProjects } from '../data/localized'
import { useLanguage } from '../i18n/LanguageContext'

export function ArchivePage() {
  const { language, copy } = useLanguage()
  const projects = getLocalizedProjects(archiveProjects, language)

  return (
    <main className="page page-standard archive-page">
      <header className="page-intro">
        <h1>{copy.archive.title}</h1>
        <p className="page-lead">{copy.archive.lead}</p>
      </header>
      <DemoDirectory projects={projects} />
      <section className="archive-list">
        <h2>{copy.archive.more}</h2>
        {projects.filter(project => !project.demo).map(project => (
          <AppLink key={project.slug} className="project-row" to={`/archive/${project.slug}`}>
            <span className="project-number">{project.period.split('·')[0].trim()}</span>
            <h3>{project.shortTitle}</h3>
            <p>{project.summary}</p>
            <span className="project-arrow" aria-hidden="true">↗</span>
          </AppLink>
        ))}
      </section>
    </main>
  )
}
