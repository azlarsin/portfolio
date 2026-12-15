import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Pause, Play, RotateCcw } from 'lucide-react'
import { layeredAgentProject } from '../../data'
import { demoPlayerPath } from '../../data/demoExperiences'
import { useLanguage } from '../../i18n/LanguageContext'
import { AppLink } from '../common/AppLink'
import { useMediaQuery } from '../common/useMediaQuery'
import { CompanionHomeSlot } from '../companion/RouteCompanion'
import { PUBLIC_COMPANION_ENABLED } from '../companion/companionConfig'
import { LayerScene } from './LayerScene'

export function HomeHero() {
  const { copy } = useLanguage()
  const { steps } = copy.home
  const manual = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [step, setStep] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const finished = step === steps.length - 1

  useEffect(() => {
    if (paused || manual || step === null || finished) return
    const timer = window.setTimeout(() => setStep(step + 1), 1250)
    return () => window.clearTimeout(timer)
  }, [step, manual, finished, paused])

  const running = !manual && !paused && step !== null && !finished
  const { play, replay, next, pause, resume } = copy.home
  const label = finished ? replay : step === null ? play : manual ? next : running ? pause : resume
  const Control = finished ? RotateCcw : running ? Pause : Play

  function togglePlayback() {
    if (step === null || finished) {
      setPaused(false)
      setStep(0)
    } else if (manual) {
      setStep(step + 1)
    } else {
      setPaused(!paused)
    }
  }

  return (
    <section className="home-hero" id="selected-work" aria-labelledby="home-title">
      <div className="home-hero-content">
        <p className="hero-kicker">{copy.home.kicker}</p>
        <h1 id="home-title">Layered Route <span><b>×</b> Agent</span></h1>
        <p className="home-hero-copy">{copy.home.intro}</p>
        <div className="hero-actions">
          <button
            type="button"
            className="button button-primary"
            onClick={togglePlayback}
          >
            <Control size={15} fill={finished ? 'none' : 'currentColor'} aria-hidden="true" />
            {label}
          </button>
          <AppLink to={`/work/${layeredAgentProject.slug}`}>
            {copy.home.readCase} <ArrowRight size={15} aria-hidden="true" />
          </AppLink>
          <AppLink to={demoPlayerPath(layeredAgentProject.demo.experienceId)}>
            {copy.home.openAgentDemo} <ArrowUpRight size={15} aria-hidden="true" />
          </AppLink>
        </div>
        <span className="scene-status" role="status">
          {step === null ? '' : `${step + 1} / ${steps.length} · ${steps[step]}`}
        </span>
      </div>
      {PUBLIC_COMPANION_ENABLED ? <CompanionHomeSlot /> : <LayerScene step={step ?? undefined} />}
    </section>
  )
}
