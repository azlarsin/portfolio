import { Menu } from 'lucide-react'
import type { RefObject } from 'react'
import type { ResolvedRoute } from '../../app/router'
import { AppLink } from '../common/AppLink'
import { LanguageToggle } from '../common/LanguageToggle'
import { ThemeToggle } from '../common/ThemeToggle'
import { getLocalizedProfile } from '../../data/localized'
import { useLanguage } from '../../i18n/LanguageContext'
import { CompanionStyleSwitch } from '../companion/CompanionPreference'
import { PUBLIC_COMPANION_ENABLED } from '../companion/companionConfig'

export function Topbar({
  route,
  menuButtonRef,
  expanded,
  onOpen,
}: {
  route: ResolvedRoute
  menuButtonRef: RefObject<HTMLButtonElement | null>
  expanded: boolean
  onOpen: () => void
}) {
  const { copy, language } = useLanguage()
  const links = [
    {
      to: '/#selected-work',
      label: copy.navigation.selectedWork,
      active: route.pathname === '/' || route.pathname.startsWith('/work/'),
    },
    {
      to: '/archive',
      label: copy.navigation.projects,
      active: route.pathname.startsWith('/archive'),
    },
    {
      to: '/experience',
      label: copy.navigation.experience,
      active: route.pathname === '/experience',
    },
    {
      to: '/resume#pdf-preview',
      label: copy.navigation.resume,
      active: route.pathname === '/resume',
    },
  ]

  return (
    <header className="site-topbar">
      <div className="topbar-inner" data-companion-home={PUBLIC_COMPANION_ENABLED ? route.pathname === '/' : undefined}>
        <AppLink to="/" className="site-wordmark" aria-label={copy.shell.home}>
          <svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor" aria-hidden="true">
            <path d="M1 8 16 1l15 7-15 7zM1 13l15 7 15-7v5l-15 7L1 18zM1 22l15 7 15-7v3L16 32 1 25z" />
          </svg>
          azlar
          <span>{getLocalizedProfile(language).name} <i>/</i> {copy.navigation.role}</span>
        </AppLink>
        {PUBLIC_COMPANION_ENABLED && <span className="companion-dock-slot" data-companion-slot="dock" aria-hidden="true" />}
        {PUBLIC_COMPANION_ENABLED && route.pathname === '/' ? <CompanionStyleSwitch compact /> : null}
        <nav className="topbar-navigation" aria-label={copy.navigation.label}>
          {links.map(({ to, label, active }) => (
            <AppLink
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
            >
              {label}
            </AppLink>
          ))}
        </nav>
        <div className="topbar-preferences">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          className="icon-button menu-trigger"
          aria-label={copy.shell.openNavigation}
          title={copy.shell.openNavigation}
          aria-controls="site-navigation"
          aria-expanded={expanded}
          onClick={onOpen}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
