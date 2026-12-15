import { ArrowUpRight } from 'lucide-react'
import { demoPlayerPath, type PortfolioProject } from '../../data'
import { projectPreviews } from '../../data/projectPreviews'
import { useLanguage } from '../../i18n/LanguageContext'
import { AppLink } from './AppLink'

export function DemoDirectory({ projects }: { projects: readonly PortfolioProject[] }) {
  const { copy } = useLanguage()

  return (
    <section className="demo-directory" aria-labelledby="demo-directory-title">
      <h2 id="demo-directory-title">{copy.archive.demoTitle}</h2>
      <div className="demo-directory-grid">
        {projects.map(project => project.demo && (
          <article key={project.slug}>
            <AppLink
              className="demo-directory-preview"
              to={demoPlayerPath(project.demo.experienceId)}
              aria-label={`${copy.demo.openDemo} · ${project.shortTitle}`}
            >
              <img
                src={projectPreviews[project.slug]} width={960} height={600}
                loading="lazy" decoding="async"
                alt={`${project.shortTitle} · ${copy.home.previewLabel}`}
              />
              <span>{copy.demo.openDemo} <ArrowUpRight size={16} aria-hidden="true" /></span>
            </AppLink>
            <h3>
              <AppLink to={`/archive/${project.slug}`}>
                {project.shortTitle} <ArrowUpRight size={18} aria-hidden="true" />
              </AppLink>
            </h3>
            <p>{project.summary}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
