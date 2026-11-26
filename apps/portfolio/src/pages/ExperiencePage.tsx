import { flattenExperienceHighlights } from '../data/profile'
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

const highlightLimit = [5, 6, 4]

export function ExperiencePage() {
  const { language, copy } = useLanguage()
  const profile = getLocalizedProfile(language)

  return (
    <main className="page page-standard experience-page">
      <header className="page-intro">
        <p className="eyebrow">{copy.experience.eyebrow}</p>
        <h1>{copy.experience.title}</h1>
        <p className="page-lead">{copy.experience.lead}</p>
      </header>

      <ol className="growth-track" aria-label={copy.experience.growthLabel}>
        {copy.experience.growth.map(([period, title, text]) => (
          <li key={period}>
            <span>{period}</span>
            <strong>{title}</strong>
            <p>{text}</p>
          </li>
        ))}
      </ol>

      <section className="career-timeline" aria-label={copy.experience.timelineLabel}>
        {profile.experience.map((experience, index) => {
          const highlights = flattenExperienceHighlights(experience).slice(
            0,
            highlightLimit[index] ?? 3,
          )
          const caseLinks = caseLinksByStart[experience.start] || []
          return (
            <article key={`${experience.company}-${experience.start}`}>
              <div className="timeline-period">{experience.period}</div>
              <div className="timeline-marker" aria-hidden="true" />
              <div className="timeline-content">
                <header>
                  <div>
                    <h2>{experience.company}</h2>
                    <p>{experience.role}</p>
                  </div>
                </header>
                {experience.overview ? <p>{experience.overview}</p> : null}
                <ul>
                  {highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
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
