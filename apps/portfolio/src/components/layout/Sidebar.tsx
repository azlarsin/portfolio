import {
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent,
  type RefObject,
} from 'react'
import { archiveProjects, demoPlayerPath } from '../../data'
import { getLocalizedProfile, getLocalizedProjects } from '../../data/localized'
import type { ResolvedRoute } from '../../app/router'
import { AppLink } from '../common/AppLink'
import { LanguageToggle } from '../common/LanguageToggle'
import { ThemeToggle } from '../common/ThemeToggle'
import { useLanguage } from '../../i18n/LanguageContext'

const agentWork = [
  { to: '/work/layered-agent', index: '01', labelIndex: 0 },
  { to: '/work/intelligent-workspace', index: '02', labelIndex: 1 },
  { to: '/work/telliary', index: '03', labelIndex: 2 },
  { to: '/work/agent-model-router', index: '04', labelIndex: 3 },
] as const

const foundationWork = [
  { to: '/work/meican-platform', index: '05', labelIndex: 4 },
  { to: '/work/baidu-map-workbench', index: '06', labelIndex: 5 },
  { to: '/work/baijiahao-editor', index: '07', labelIndex: 6 },
] as const

const selectedWorkClusters = [
  { id: 'agent', items: agentWork },
  { id: 'foundation', items: foundationWork },
] as const

function isCurrent(pathname: string, to: string) {
  if (to === '/archive') return pathname.startsWith('/archive')
  return pathname === to
}

export function PortfolioNavigationContent({
  route,
  activePath,
  firstLinkRef,
  onNavigate,
}: {
  route: ResolvedRoute
  activePath?: string
  firstLinkRef?: RefObject<HTMLAnchorElement | null>
  onNavigate: () => void
}) {
  const { copy, language } = useLanguage()
  const localizedProfile = getLocalizedProfile(language)
  const currentPath = activePath || route.pathname
  const [projectDemosOpen, setProjectDemosOpen] = useState(
    route.pathname === '/demo',
  )
  const currentExperienceId =
    route.pathname === '/demo'
      ? new URLSearchParams(route.search).get('experience')
      : null
  const demoProjects = getLocalizedProjects(
    archiveProjects.filter((project) => Boolean(project.demo)),
    language,
  )

  return (
    <>
      <div className="sidebar-identity">
        <AppLink to="/" onClick={onNavigate} ref={firstLinkRef}>
          <strong>{localizedProfile.name}</strong>
          <span>{copy.navigation.role}</span>
          <small>{copy.navigation.tagline}</small>
        </AppLink>
      </div>

      <nav className="site-nav" aria-label={copy.navigation.label}>
        <AppLink
          to="/"
          onClick={onNavigate}
          aria-current={isCurrent(currentPath, '/') ? 'page' : undefined}
          className="nav-primary"
        >
          {copy.navigation.overview}
        </AppLink>

        <div className="nav-cluster" aria-label={copy.navigation.selectedWork}>
          {selectedWorkClusters.map((cluster) => (
            <div key={cluster.id} className="nav-cluster-group">
              <span>
                {cluster.id === 'agent'
                  ? copy.navigation.agentWork
                  : copy.navigation.foundationWork}
              </span>
              {cluster.items.map((item) => (
                <AppLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  aria-current={
                    isCurrent(currentPath, item.to) ? 'page' : undefined
                  }
                  className="nav-case"
                >
                  <small>{item.index}</small>
                  <span>{copy.navigation.selectedCases[item.labelIndex]}</span>
                </AppLink>
              ))}
            </div>
          ))}
        </div>

        <AppLink
          to="/experience"
          onClick={onNavigate}
          aria-current={
            isCurrent(currentPath, '/experience') ? 'page' : undefined
          }
          className="nav-primary"
        >
          {copy.navigation.experience}
        </AppLink>
        <div className="nav-projects">
          <div className="nav-projects-heading">
            <AppLink
              to="/archive"
              onClick={onNavigate}
              aria-current={
                !currentExperienceId && isCurrent(currentPath, '/archive')
                  ? 'page'
                  : undefined
              }
              className="nav-primary"
            >
              {copy.navigation.projects}
            </AppLink>
            <button
              type="button"
              className="nav-projects-toggle"
              aria-label={copy.navigation.demoShortcuts}
              aria-expanded={projectDemosOpen}
              aria-controls="personal-project-demos"
              onClick={() => setProjectDemosOpen((value) => !value)}
            >
              <span aria-hidden="true" />
            </button>
          </div>
          {projectDemosOpen ? (
            <div className="nav-demo-list" id="personal-project-demos">
              <span>{copy.navigation.demos}</span>
              {demoProjects.map((project, index) => {
                const demo = project.demo
                if (!demo) return null
                const isActive = currentExperienceId === demo.experienceId
                return (
                  <AppLink
                    key={demo.experienceId}
                    to={demoPlayerPath(demo.experienceId)}
                    onClick={onNavigate}
                    aria-current={isActive ? 'page' : undefined}
                    className="nav-demo"
                  >
                    <small>{String(index + 1).padStart(2, '0')}</small>
                    <span>{project.shortTitle}</span>
                    <i aria-hidden="true">↗</i>
                  </AppLink>
                )
              })}
            </div>
          ) : null}
        </div>
        <AppLink
          to="/resume"
          onClick={onNavigate}
          aria-current={isCurrent(currentPath, '/resume') ? 'page' : undefined}
          className="nav-primary"
        >
          {copy.navigation.resume}
        </AppLink>
      </nav>

      <footer className="sidebar-footer">
        <p>
          <span aria-hidden="true" />
          {copy.navigation.availability}
        </p>
        <div className="sidebar-preferences">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </footer>
    </>
  )
}

interface GuidePosition {
  x: number
  y: number
}

function clampGuidePosition(
  position: GuidePosition,
  element: HTMLElement,
): GuidePosition {
  const margin = 16
  const maxX = Math.max(
    margin,
    window.innerWidth - element.offsetWidth - margin,
  )
  const maxY = Math.max(
    margin,
    window.innerHeight - element.offsetHeight - margin,
  )
  return {
    x: Math.min(Math.max(margin, position.x), maxX),
    y: Math.min(Math.max(margin, position.y), maxY),
  }
}

export function DemoNavigationDrawer({
  route,
  activePath,
  open,
  firstLinkRef,
  onClose,
}: {
  route: ResolvedRoute
  activePath: string
  open: boolean
  firstLinkRef: RefObject<HTMLAnchorElement | null>
  onClose: () => void
}) {
  const { copy } = useLanguage()

  return (
    <>
      <button
        type="button"
        className={`demo-drawer-backdrop ${open ? 'is-visible' : ''}`}
        aria-label={copy.demo.player.closeMenu}
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside
        id="demo-navigation"
        className={`demo-navigation-drawer ${open ? 'is-open' : ''}`}
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <PortfolioNavigationContent
          route={route}
          activePath={activePath}
          firstLinkRef={firstLinkRef}
          onNavigate={onClose}
        />
      </aside>
    </>
  )
}

interface GuideDrag {
  handle: HTMLElement
  pointerId: number
  offsetX: number
  offsetY: number
}

const defaultGuidePosition: GuidePosition = { x: 24, y: 78 }

function releaseGuidePointer(dragRef: MutableRefObject<GuideDrag | null>) {
  const drag = dragRef.current
  if (!drag) return
  dragRef.current = null
  if (!drag.handle.hasPointerCapture(drag.pointerId)) return
  try {
    drag.handle.releasePointerCapture(drag.pointerId)
  } catch {
    // The browser may release capture before a cancellation or unmount cleanup runs.
  }
}

export function useDesktopGuidePosition(active: boolean, experienceId: string) {
  const guideRef = useRef<HTMLElement>(null)
  const [position, setPosition] = useState<GuidePosition>(defaultGuidePosition)
  const dragRef = useRef<GuideDrag | null>(null)

  useEffect(() => {
    releaseGuidePointer(dragRef)
    setPosition(defaultGuidePosition)
  }, [experienceId])

  useEffect(() => {
    if (!active) {
      releaseGuidePointer(dragRef)
      setPosition(defaultGuidePosition)
      return
    }

    const clampToViewport = () => {
      const element = guideRef.current
      if (!element) return
      setPosition((current) => clampGuidePosition(current, element))
    }

    const element = guideRef.current
    if (!element) return
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(clampToViewport)
        : null
    observer?.observe(element)
    window.addEventListener('resize', clampToViewport)
    return () => {
      releaseGuidePointer(dragRef)
      observer?.disconnect()
      window.removeEventListener('resize', clampToViewport)
    }
  }, [active, experienceId])

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (
      !active ||
      event.button !== 0 ||
      !event.isPrimary ||
      event.pointerType === 'touch' ||
      window.matchMedia('(max-width: 760px)').matches
    ) {
      return
    }

    const guide = guideRef.current
    if (!guide) return

    const handle = event.currentTarget
    if (!handle.isConnected) return
    releaseGuidePointer(dragRef)
    const rect = guide.getBoundingClientRect()
    dragRef.current = {
      handle,
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    }
    try {
      handle.setPointerCapture(event.pointerId)
    } catch {
      dragRef.current = null
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    const element = guideRef.current
    if (
      !active ||
      !drag ||
      drag.handle !== event.currentTarget ||
      drag.pointerId !== event.pointerId ||
      !element ||
      !event.isPrimary
    ) {
      return
    }
    setPosition(
      clampGuidePosition(
        { x: event.clientX - drag.offsetX, y: event.clientY - drag.offsetY },
        element,
      ),
    )
  }

  const releasePointer = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (
      !drag ||
      drag.handle !== event.currentTarget ||
      drag.pointerId !== event.pointerId
    )
      return
    releaseGuidePointer(dragRef)
  }

  return {
    guideRef,
    position,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: releasePointer,
      onPointerCancel: releasePointer,
      onLostPointerCapture: releasePointer,
    },
  }
}
