import { useState, type ReactNode } from 'react'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import type { PortfolioProject } from '../../data'
import { useLanguage } from '../../i18n/LanguageContext'
import { AppLink } from '../common/AppLink'
import { useMediaQuery } from '../common/useMediaQuery'
import { CaseCover } from './CaseCover'

function ProjectPreview({ title, children }: { title: string; children: ReactNode }) {
  const { copy: { home } } = useLanguage()
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [playback, setPlayback] = useState<'hover' | 'manual' | null>(null)
  const playing = playback === 'manual' || (playback === 'hover' && !reduced)
  const Icon = playing ? Pause : Play
  const action = playing ? home.pausePreview : home.playPreview

  return (
    <li
      className="project-preview"
      data-playing={playing}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse' && !reduced) setPlayback('hover')
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') setPlayback(null)
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPlayback(null)
      }}
    >
      {children}
      <button
        type="button"
        className="cover-control"
        aria-label={`${action} · ${title}`}
        title={action}
        onClick={() => setPlayback(playing ? null : 'manual')}
      >
        <Icon size={14} fill="currentColor" aria-hidden="true" />
      </button>
    </li>
  )
}

export function FeaturedCase({ project, compact = false }: {
  project: PortfolioProject
  compact?: boolean
}) {
  const link = (
    <AppLink className={compact ? 'project-row' : 'project-tile'} to={`/work/${project.slug}`}>
      {compact ? (
        <span className="project-number">{String(project.order).padStart(2, '0')}</span>
      ) : <CaseCover slug={project.slug} />}
      <h3>{project.shortTitle}</h3>
      <p>{project.summary ?? project.impact[0]}</p>
      <ArrowUpRight className="project-arrow" size={18} aria-hidden="true" />
    </AppLink>
  )
  return compact ? <li>{link}</li> : <ProjectPreview title={project.shortTitle}>{link}</ProjectPreview>
}
