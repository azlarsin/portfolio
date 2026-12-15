import { ArrowRight } from 'lucide-react'
import { AppLink } from '../components/common/AppLink'
import { getLocalizedProfile } from '../data/localized'
import { useLanguage } from '../i18n/LanguageContext'

type ExperienceCaseLinkKey =
  | 'viewWorkspaceCase'
  | 'viewAgentCase'
  | 'viewPlatformCase'
  | 'viewMapCase'
  | 'viewEditorCase'

/** Keyed by start date so the Chinese and English profiles share the same links. */
const caseLinksByStart: Record<string, Array<{ to: string; label: ExperienceCaseLinkKey }>> = {
  '2026.09': [{ to: '/work/intelligent-workspace', label: 'viewWorkspaceCase' }],
  '2019.11': [
    { to: '/work/layered-agent', label: 'viewAgentCase' },
    { to: '/work/meican-platform', label: 'viewPlatformCase' },
  ],
  '2017.11': [
    { to: '/work/baidu-map-workbench', label: 'viewMapCase' },
    { to: '/work/baijiahao-editor', label: 'viewEditorCase' },
  ],
}

export function ExperiencePage() {
  const { language, copy } = useLanguage()
  const profile = getLocalizedProfile(language)

  return (
    <main className="page page-standard experience-page">
      <header className="page-intro">
        <h1>{copy.experience.title}</h1>
        <AppLink className="text-link" to="/resume#pdf-preview">{copy.navigation.resume} <ArrowRight size={16} aria-hidden="true" /></AppLink>
      </header>

      <section className="career-timeline" aria-label={copy.experience.timelineLabel}>
        {profile.experience.map((experience) => {
          const caseLinks = caseLinksByStart[experience.start] || []
          return (
            <article key={`${experience.company}-${experience.start}`}>
              <div className="timeline-period">{experience.period}</div>
              <div className="timeline-content">
                <header>
                  <h2>{experience.company}</h2>
                  <p>{experience.role}</p>
                </header>
                {experience.overview ? <p>{experience.overview}</p> : null}
                {experience.demoLink && (
                  <AppLink className="timeline-case-link" to={experience.demoLink.path}>
                    {experience.demoLink.label} <span aria-hidden="true">→</span>
                  </AppLink>
                )}
                {caseLinks.length ? (
                  <div className="timeline-case-links">
                    {caseLinks.map((link) => (
                      <AppLink key={link.to} className="timeline-case-link" to={link.to}>
                        {copy.experience[link.label]} <span aria-hidden="true">→</span>
                      </AppLink>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
