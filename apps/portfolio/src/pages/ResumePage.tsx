import { useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, FileText, GraduationCap, History, Rows3 } from 'lucide-react'
import type { ResolvedRoute } from '../app/router'
import { useMediaQuery } from '../components/common/useMediaQuery'
import { getLocalizedProfile } from '../data/localized'
import type { ProfileExperience } from '../data/profile'
import { resumeContent, resumeDocument } from '../data/resume'
import { useLanguage } from '../i18n/LanguageContext'

function Highlights({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item}>
          {item.split('**').map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}
        </li>
      ))}
    </ul>
  )
}

function Employer({ job }: { job: ProfileExperience }) {
  return (
    <header className="resume-entry">
      <h3>{job.company}</h3>
      <span>{job.role}</span>
      <span className="resume-period">{job.period}</span>
    </header>
  )
}

function Project({ project }: { project: {
  name: string
  role: string
  date?: string
  items: string[]
  architecture?: typeof resumeContent.zh.workspace.architecture
} }) {
  const { name, role, date, items, architecture } = project
  return (
    <div className="resume-project">
      <header className="resume-entry">
        {date ? <h3>{name}</h3> : <h4>{name}</h4>}
        <span>{role}</span>
        {date && <span className="resume-period">{date}</span>}
      </header>
      {architecture && (
        <div className="resume-architecture">
          <strong>{architecture.outcome}</strong>
          <dl>
            {architecture.protocols.map(([protocol, use]) => (
              <div key={protocol}><dt>{protocol}</dt><dd>{use}</dd></div>
            ))}
          </dl>
        </div>
      )}
      <Highlights items={items} />
    </div>
  )
}

export function ResumePage({ route }: { route: ResolvedRoute }) {
  const { language, copy: { resume: labels } } = useLanguage()
  const profile = getLocalizedProfile(language)
  const content = resumeContent[language]
  const education = profile.education[0]
  const [current, meican, baidu, ...earlier] = profile.experience
  const isMobile = useMediaQuery('(max-width: 760px)')
  const canEmbed = !isMobile && (typeof navigator === 'undefined' || navigator.pdfViewerEnabled !== false)
  const shouldExpandPreview = route.anchor === 'pdf-preview'
  const [isPreviewOpen, setIsPreviewOpen] = useState(shouldExpandPreview)
  const { previous } = resumeDocument

  useEffect(() => {
    setIsPreviewOpen(shouldExpandPreview)
  }, [shouldExpandPreview])

  return (
    <main className="page page-standard resume-page" id="pdf-preview">
      <header className="resume-intro">
        <p className="resume-kicker">{labels.eyebrow}</p>
        <h1>{profile.name}</h1>
        <p className="resume-title">{content.title}</p>
        <div className="resume-school">
          <GraduationCap size={18} aria-hidden="true" />
          <span>{education.school} · {education.degree}<br /><span>{education.major}</span></span>
        </div>
        <div className="resume-actions">
          <a
            className="button button-primary"
            href={resumeDocument.download}
            download={resumeDocument.fileName[language]}
            aria-describedby="resume-download-info"
          >
            <ArrowDownToLine size={17} aria-hidden="true" />
            {labels.downloadPdf}
          </a>
          <span id="resume-download-info">{labels.downloadDetails}</span>
          <a className="resume-previous" href={previous.download} download={previous.fileName[language]}>
            <History size={14} aria-hidden="true" />
            {labels.previous}
          </a>
        </div>
      </header>

      <div className="resume-reader">
        <div className="resume-toolbar">
          {!canEmbed ? (
            <span>{labels.webView}</span>
          ) : (
            <>
              <button type="button" aria-pressed={!isPreviewOpen}
                aria-controls="resume-text" onClick={() => setIsPreviewOpen(false)}>
                <Rows3 size={16} aria-hidden="true" /> {labels.webView}
              </button>
              <button type="button" aria-expanded={isPreviewOpen} aria-controls="pdf-preview-content"
                onClick={() => setIsPreviewOpen(open => !open)}>
                <FileText size={16} aria-hidden="true" /> {labels.pdfPreview}
              </button>
            </>
          )}
          <a href={resumeDocument.preview} target="_blank" rel="noreferrer">
            {isMobile ? labels.previewMobile : labels.previewWindow}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        {canEmbed && (
          <div id="pdf-preview-content" className="pdf-preview" hidden={!isPreviewOpen}>
            {isPreviewOpen ? (
              <object data={`${resumeDocument.preview}#zoom=page-width`} type="application/pdf"
                aria-label={labels.pdfAria}>
                <p>{labels.pdfFallback}{' '}
                  <a href={resumeDocument.preview} target="_blank" rel="noreferrer">{labels.pdfFallbackLink}</a>
                </p>
              </object>
            ) : null}
            <small>{labels.pdfDetails}</small>
          </div>
        )}

        <div id="resume-text" hidden={canEmbed && isPreviewOpen}>
          <section className="resume-summary" aria-label={labels.summary}>
            {content.intro.map(text => <p key={text}>{text}</p>)}
          </section>
          <section className="resume-html">
            <h2>{labels.experience}</h2>
            <article>
              <Employer job={current} />
              <Project project={content.workspace} />
            </article>
            <article>
              <Employer job={meican} />
              <Project project={content.agent} />
              <Project project={content.platform} />
            </article>
          </section>
          <section className="resume-skills">
            <h2>{labels.skills}</h2>
            <dl>
              {content.skills.map(([label, skills]) => (
                <div key={label}><dt>{label}</dt><dd>{skills}</dd></div>
              ))}
            </dl>
          </section>
          <section>
            <h2>{labels.projects}</h2>
            <Project project={content.telliary} />
            <Project project={content.router} />
          </section>
          <section className="resume-html">
            <h2>{labels.earlier}</h2>
            <article>
              <Employer job={baidu} />
              <Highlights items={content.baidu} />
            </article>
            {earlier.map((job, index) => (
              <article key={job.start}>
                <Employer job={job} />
                <Highlights items={[content.earlier[index]]} />
              </article>
            ))}
          </section>
          <section>
            <h2>{labels.other}</h2>
            <Project project={content.commerce} />
            <Project project={content.wallet} />
          </section>
          <div className="resume-website">
            {labels.website} <a href={profile.contact.website}>{profile.contact.website}</a>
          </div>
        </div>
      </div>
    </main>
  )
}
