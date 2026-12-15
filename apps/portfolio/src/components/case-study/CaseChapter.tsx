import { ArrowRight } from 'lucide-react'
import type { CaseChapter as CaseChapterData } from '../../data'
import { AppLink } from '../common/AppLink'

export function CaseChapter({ chapter, index }: { chapter: CaseChapterData; index: number }) {
  return (
    <section className="case-chapter" id={chapter.id} data-case-section>
      <div className="chapter-number">{String(index + 1).padStart(2, '0')}</div>
      <div>
        <header>
          <h2>{chapter.title}</h2>
          {chapter.phase ? <span>{chapter.phase}</span> : null}
        </header>
        {chapter.summary ? <p className="chapter-summary">{chapter.summary}</p> : null}
        {chapter.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {chapter.bullets?.length ? (
          <ul>
            {chapter.bullets.map((bullet) => typeof bullet === 'string' ? (
              <li key={bullet}>{bullet}</li>
            ) : (
              <li key={bullet.title}>
                <strong>{bullet.title}</strong> {bullet.text}{' '}
                <AppLink className="chapter-demo-link" to={bullet.link.to}>
                  {bullet.link.label} <ArrowRight size={15} aria-hidden="true" />
                </AppLink>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
