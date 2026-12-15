import { ArrowUpRight } from 'lucide-react'
import { getLocalizedProfile } from '../../data/localized'
import { useLanguage } from '../../i18n/LanguageContext'
import { AppLink } from '../common/AppLink'

export function SiteFooter() {
  const { copy, language } = useLanguage()
  const profile = getLocalizedProfile(language)

  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <span className="footer-availability">{copy.navigation.availability}</span>
      <AppLink to="/resume">{copy.navigation.resume}</AppLink>
      <a href={profile.contact.github} target="_blank" rel="noreferrer">
        GitHub <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </footer>
  )
}
