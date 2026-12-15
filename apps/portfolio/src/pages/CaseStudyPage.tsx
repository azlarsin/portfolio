import type { PortfolioProject } from '../data'
import { DeferredFrame } from '../components/common/DeferredFrame'
import { TagList } from '../components/common/TagList'
import { CaseChapter } from '../components/case-study/CaseChapter'
import { CaseHero } from '../components/case-study/CaseHero'
import { CaseToc } from '../components/case-study/CaseToc'
import { CaseVisual } from '../components/case-study/CaseVisual'
import { NextCase } from '../components/case-study/NextCase'
import { useLanguage } from '../i18n/LanguageContext'

export function CaseStudyPage({ project, pathname }: { project: PortfolioProject; pathname: string }) {
  const { copy } = useLanguage()
  const frames = project.visuals?.filter(visual => visual.kind === 'html-frame') ?? []
  const demoLivesInChapter = project.chapters.some(chapter => chapter.id === 'demo')

  return (
    <main className="page case-page">
      <CaseHero project={project} />
      <details key={project.slug} className="case-facts">
        <summary>{copy.caseStudy.facts}</summary>
        <div>
          <p>{project.role}</p>
          {project.technologies?.length ? <TagList tags={project.technologies} /> : null}
          <ul className="outcome-summary">
            {project.impact.map(impact => <li key={impact}>{impact}</li>)}
          </ul>
          <h2>{copy.caseStudy.scope}</h2>
          <ul>{project.scope.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </details>
      <div className="case-body-layout">
        <article className="case-content">
          {project.chapters.map((chapter, index) => (
            <div key={chapter.id}>
              <CaseChapter chapter={chapter} index={index} />
              {index === 0 && (
                <div className="case-primary-visual">
                  <CaseVisual project={project} />
                </div>
              )}
              {chapter.id === 'demo' && project.demo && <DeferredFrame demo={project.demo} />}
            </div>
          ))}
          {project.demo && !demoLivesInChapter && (
            <section className="case-demo-section" aria-labelledby="case-demo-title">
              <h2 id="case-demo-title">{copy.caseStudy.demoTitle}</h2>
              <DeferredFrame demo={project.demo} />
            </section>
          )}
          {frames.map(visual => <DeferredFrame key={visual.id} visual={visual} />)}
          {project.links?.length ? (
            <nav className="case-links" aria-label={copy.caseStudy.externalLinks}>
              {project.links.map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                  {link.note ? <small>{link.note}</small> : null}
                  <b aria-hidden="true">↗</b>
                </a>
              ))}
            </nav>
          ) : null}
          {project.provenanceNote && (
            <aside className="provenance-note">
              <strong>{copy.caseStudy.publicNote}</strong>
              <p>{project.provenanceNote}</p>
            </aside>
          )}
          <NextCase project={project} />
        </article>
        <CaseToc key={project.slug} pathname={pathname} chapters={project.chapters} />
      </div>
    </main>
  )
}
