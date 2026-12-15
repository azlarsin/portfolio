import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { labSourceAtLocation, normalizeLabLocation } from '../app/labPlayerLocation'
import {
  getDemoExperience,
  type DemoExperience,
} from '../data/demoExperiences'
import { AppLink } from '../components/common/AppLink'
import { useLanguage } from '../i18n/LanguageContext'
import type { ResolvedRoute } from '../app/router'
import {
  DemoNavigationDrawer,
  useDesktopGuidePosition,
} from '../components/layout/Sidebar'

interface FullscreenDocument extends Document {
  webkitExitFullscreen?: () => Promise<void> | void
  webkitFullscreenElement?: Element | null
  webkitFullscreenEnabled?: boolean
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void
}

function activeFullscreenElement() {
  const fullscreenDocument = document as FullscreenDocument
  return (
    document.fullscreenElement ||
    fullscreenDocument.webkitFullscreenElement ||
    null
  )
}

function playerExperience(route: ResolvedRoute) {
  return getDemoExperience(new URLSearchParams(route.search).get('experience'))
}

function experienceLabel(experience: DemoExperience, language: 'zh' | 'en') {
  return experience.name[language]
}

function ExperienceGuide({
  experience,
  dismissed,
  onDismiss,
}: {
  experience: DemoExperience
  dismissed: boolean
  onDismiss: () => void
}) {
  const { language, copy } = useLanguage()
  const { guideRef, position, dragHandlers } = useDesktopGuidePosition(
    !dismissed,
    experience.id,
  )
  const guide = experience.guide[language]

  if (dismissed) return null

  return (
    <aside
      ref={guideRef}
      className="demo-experience-guide"
      aria-label={copy.demo.player.guide}
      style={{ '--guide-x': `${position.x}px`, '--guide-y': `${position.y}px` } as CSSProperties}
    >
      <header className="demo-guide-titlebar">
        <div className="demo-guide-drag-handle" {...dragHandlers}>
          <span>{copy.demo.player.guide}</span>
          <strong>{experienceLabel(experience, language)}</strong>
        </div>
        <button
          type="button"
          className="demo-guide-close"
          aria-label={copy.demo.player.closeGuide}
          onClick={onDismiss}
        >
          ×
        </button>
      </header>
      <div className="demo-guide-body">
        <p className="demo-guide-start">
          {copy.demo.player.startHere} · {guide.duration} {copy.demo.player.minutes}
        </p>
        <p>{guide.summary}</p>
        <ol>
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <details className="demo-guide-boundary">
          <summary>{copy.demo.player.boundary}</summary>
          <p>{guide.boundary}</p>
        </details>
      </div>
    </aside>
  )
}

function UnavailableDemo({ route }: { route: ResolvedRoute }) {
  const { copy } = useLanguage()
  const requestedId = new URLSearchParams(route.search).get('experience')

  return (
    <main className="demo-player-safe-state">
      <div>
        <p className="eyebrow">SAFE DEMO PLAYER</p>
        <h1>{copy.demo.player.unavailableTitle}</h1>
        <p>{copy.demo.player.unavailableBody}</p>
        {requestedId ? <code>experience={requestedId}</code> : null}
        <AppLink className="button button-primary" to="/archive">
          {copy.demo.player.openCase}
        </AppLink>
      </div>
    </main>
  )
}

export function DemoPlayerPage({ route }: { route: ResolvedRoute }) {
  const { language, copy } = useLanguage()
  const experience = playerExperience(route)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [guideDismissed, setGuideDismissed] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenSupported, setFullscreenSupported] = useState(false)
  const playerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  const wasDrawerOpen = useRef(false)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const isLab = experience?.id === 'layered-route-agent' || experience?.id === 'layered-agent-action-graph'
  const [labLocation, setLabLocation] = useState(() => normalizeLabLocation(new URLSearchParams(route.search).get('lab')) || '/products')
  const [frameSource] = useState(() => {
    if (!experience || !isLab) return experience?.source
    const source = new URL(labSourceAtLocation(experience.source, labLocation))
    if (experience.id === 'layered-route-agent' && new URLSearchParams(route.search).get('view') === 'layers') {
      source.searchParams.delete('agent_demo')
    }
    return source.toString()
  })
  const [shareStatus, setShareStatus] = useState('')
  const [shareFallback, setShareFallback] = useState('')

  useEffect(() => {
    if (!isLab || !experience) return
    const origin = new URL(experience.source, window.location.href).origin
    const receive = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow || event.origin !== origin || event.data?.type !== 'portfolio:lab-location') return
      const next = normalizeLabLocation(event.data.location)
      if (!next) return
      setLabLocation(next)
      setShareStatus('')
      setShareFallback('')
      const url = new URL(window.location.href)
      if (url.searchParams.get('lab') === next) return
      url.searchParams.set('lab', next)
      window.history.replaceState(window.history.state, '', url)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [isLab, experience])

  useEffect(() => {
    setDrawerOpen(false)
    setGuideDismissed(true)
    setLoaded(false)
    setTimedOut(false)
    setAttempt(0)
  }, [experience?.id])

  useEffect(() => {
    if (!drawerOpen) {
      if (wasDrawerOpen.current) menuButtonRef.current?.focus()
      wasDrawerOpen.current = false
      return
    }

    wasDrawerOpen.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusFrame = window.requestAnimationFrame(() => firstLinkRef.current?.focus())
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.cancelAnimationFrame(focusFrame)
      window.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [drawerOpen])

  useEffect(() => {
    if (!experience?.source || loaded || timedOut) return
    const timeout = window.setTimeout(() => setTimedOut(true), 12_000)
    return () => window.clearTimeout(timeout)
  }, [attempt, experience?.source, loaded, timedOut])

  useEffect(() => {
    const fullscreenDocument = document as FullscreenDocument
    const syncFullscreenState = () => {
      setFullscreen(activeFullscreenElement() === playerRef.current)
    }
    setFullscreenSupported(
      Boolean(
        document.fullscreenEnabled ||
          fullscreenDocument.webkitFullscreenEnabled ||
          playerRef.current?.requestFullscreen ||
          (playerRef.current as FullscreenElement | null)?.webkitRequestFullscreen,
      ),
    )
    syncFullscreenState()
    document.addEventListener('fullscreenchange', syncFullscreenState)
    document.addEventListener('webkitfullscreenchange', syncFullscreenState)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenState)
      document.removeEventListener('webkitfullscreenchange', syncFullscreenState)
    }
  }, [])

  if (!experience?.source) return <UnavailableDemo route={route} />

  const retry = () => {
    setLoaded(false)
    setTimedOut(false)
    setAttempt((value) => value + 1)
  }

  const title = experienceLabel(experience, language)
  const standaloneSource = isLab ? labSourceAtLocation(experience.source, labLocation, true) : experience.source
  const copyCurrentPage = async () => {
    const url = new URL(window.location.href)
    if (isLab) url.searchParams.set('lab', labLocation)
    try {
      await navigator.clipboard.writeText(url.toString())
      setShareStatus(copy.demo.player.copied)
      setShareFallback('')
    } catch {
      setShareStatus(copy.demo.player.copyManually)
      setShareFallback(url.toString())
    }
  }
  const fullscreenLabel = fullscreen
    ? copy.demo.player.exitFullscreen
    : copy.demo.player.enterFullscreen
  const toggleFullscreen = async () => {
    const fullscreenDocument = document as FullscreenDocument
    const player = playerRef.current as FullscreenElement | null
    try {
      if (activeFullscreenElement()) {
        const exit =
          document.exitFullscreen?.bind(document) ||
          fullscreenDocument.webkitExitFullscreen?.bind(fullscreenDocument)
        await exit?.()
        return
      }
      const request =
        player?.requestFullscreen?.bind(player) ||
        player?.webkitRequestFullscreen?.bind(player)
      await request?.()
    } catch {
      setFullscreen(false)
    }
  }

  return (
    <main ref={playerRef} className="demo-player-page">
      <div className="demo-player-content" inert={drawerOpen ? true : undefined}>
        <section className="demo-player-stage">
          <iframe
            ref={frameRef}
            key={attempt}
            src={frameSource}
            title={title}
            allow={experience.allow}
            sandbox={experience.sandbox}
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => {
              setLoaded(true)
              setTimedOut(false)
              if (isLab) frameRef.current?.contentWindow?.postMessage({ type: 'portfolio:lab-request-location' }, new URL(experience.source).origin)
            }}
            onError={() => setTimedOut(true)}
          />
          {!loaded ? (
            <div className={`demo-player-load-state ${timedOut ? 'is-error' : ''}`} aria-live="polite">
              <strong>{timedOut ? copy.demo.player.timeout : copy.demo.player.loading}</strong>
              {timedOut ? (
                <button type="button" className="button button-primary" onClick={retry}>
                  {copy.demo.player.retry}
                </button>
              ) : null}
            </div>
          ) : null}
        </section>

        <header className="demo-player-chrome">
          <button
            ref={menuButtonRef}
            type="button"
            className="demo-player-menu"
            aria-label={copy.demo.player.menu}
            aria-controls="demo-navigation"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="demo-player-title">
            <strong>{title}</strong>
          </div>
          <div className="demo-player-actions">
            {isLab ? <button type="button" className="demo-player-share" aria-label={copy.demo.player.sharePage} onClick={() => void copyCurrentPage()}><span aria-hidden="true">⧉</span><span className="demo-player-share-label">{copy.demo.player.sharePage}</span></button> : null}
            <a className="demo-player-open" href={standaloneSource} target="_blank" rel="noreferrer" aria-label={copy.demo.player.openSource}>↗ <span>{copy.demo.player.openSource}</span></a>
            <button
              type="button"
              className="demo-player-fullscreen"
              aria-label={fullscreenLabel}
              aria-pressed={fullscreen}
              disabled={!fullscreenSupported}
              onClick={() => void toggleFullscreen()}
            >
              <span className="demo-player-fullscreen-icon" aria-hidden="true">
                ⛶
              </span>
              <span className="demo-player-fullscreen-label">{fullscreenLabel}</span>
            </button>
            <button
              type="button"
              className="demo-guide-toggle"
              aria-label={copy.demo.player.guide}
              onClick={() => setGuideDismissed(false)}
            >
              <span className="demo-guide-toggle-label">{copy.demo.player.guide}</span>
              <span className="demo-guide-toggle-icon" aria-hidden="true">?</span>
            </button>
            <AppLink className="demo-player-back" to={experience.casePath}>
              ← {copy.demo.player.backToCase}
            </AppLink>
          </div>
        </header>

        {shareStatus ? <div className="demo-player-share-result" role="status">
          <span>{shareStatus}</span>
          {shareFallback ? <input aria-label={copy.demo.player.sharePage} readOnly value={shareFallback} onFocus={(event) => event.currentTarget.select()} /> : null}
          <button type="button" aria-label={copy.demo.player.dismissMessage} onClick={() => { setShareStatus(''); setShareFallback('') }}>×</button>
        </div> : null}

        <ExperienceGuide
          experience={experience}
          dismissed={guideDismissed}
          onDismiss={() => setGuideDismissed(true)}
        />

        {timedOut ? (
          <a
            className="demo-player-source"
            href={experience.source}
            target="_blank"
            rel="noreferrer"
          >
            {copy.demo.player.openSource}
          </a>
        ) : null}
      </div>

      <DemoNavigationDrawer
        route={route}
        activePath={experience.casePath}
        open={drawerOpen}
        firstLinkRef={firstLinkRef}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  )
}
