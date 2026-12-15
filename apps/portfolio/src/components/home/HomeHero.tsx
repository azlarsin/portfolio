import { useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight, Check, CornerDownLeft, Pause, Play, Terminal } from 'lucide-react'
import { layeredAgentProject } from '../../data'
import { demoPlayerPath } from '../../data/demoExperiences'
import { useLanguage } from '../../i18n/LanguageContext'
import { AppLink } from '../common/AppLink'
import { useMediaQuery } from '../common/useMediaQuery'
import { CompanionHomeSlot } from '../companion/RouteCompanion'
import { PUBLIC_COMPANION_ENABLED } from '../companion/companionConfig'
import { MealScene } from './MealScene'
import { PlayMenu } from './PlayMenu'
import { mealScenario, type MealCase } from './mealScenarios'

export function HomeHero() {
  const { language, copy: { home } } = useLanguage()
  const manual = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [selected, setSelected] = useState<MealCase>('menu')
  const [run, setRun] = useState(0)
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const demo = mealScenario(selected, language)
  const { meal } = home
  const stages = [{ name: 'input', duration: 1350, caption: meal.input }, ...demo.layers]
  const finished = step === stages.length
  const stage = run === 0 ? 'idle' : finished ? 'result' : stages[step].name
  const active = run > 0 && !finished
  const controlLabel = manual ? home.next : paused ? home.resume : home.pause
  const skipInput = manual && step > 0 ? 1 : 0

  function play(id: MealCase) {
    setSelected(id)
    setStep(manual ? 1 : 0)
    setPaused(false)
    setRun(value => value + 1)
  }

  return (
    <section
      className="home-hero"
      id="selected-work"
      aria-labelledby="home-title"
      data-stage={stage}
      data-paused={paused && !manual}
      style={{ '--step-duration': `${stages[step]?.duration ?? 0}ms` } as CSSProperties}
    >
      <div className="home-hero-content">
        <p className="hero-kicker">{home.kicker}</p>
        <h1 id="home-title">Layered Route <span><b>×</b> Agent</span></h1>
        <p className="home-hero-copy">{home.intro}</p>

        <div className="demo-command" key={run}>
          <Terminal className="command-mark" size={18} aria-hidden="true" />
          <span className="command-text" style={{
            '--characters': demo.question.length,
          } as CSSProperties}>{demo.question}</span>
          {active ? (
            <button
              type="button"
              className="command-control"
              aria-label={controlLabel}
              title={controlLabel}
              onClick={() => manual ? setStep(step + 1) : setPaused(!paused)}
            >
              {manual ? <>{home.next} <ArrowRight size={14} /></> :
                paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            </button>
          ) : finished ? <Check className="command-mark" size={18} aria-hidden="true" /> : (
            <button
              type="button"
              className="command-control command-key"
              aria-label={meal.run}
              title={meal.run}
              onClick={() => play(selected)}
            >
              <CornerDownLeft size={16} aria-hidden="true" />
            </button>
          )}
          {run > 0 && (
            <span className="command-track" aria-hidden="true">
              {stages.map(({ name }, i) => (
                <i
                  hidden={i < skipInput}
                  key={name}
                  className={i < step ? 'done' : i === step ? 'current' : ''}
                  onAnimationEnd={() => { if (i === step && !manual) setStep(i + 1) }}
                />
              ))}
            </span>
          )}
        </div>
        <div className="hero-actions">
          <PlayMenu selected={selected} started={run > 0} onPlay={play} />
          <AppLink to={`/work/${layeredAgentProject.slug}`}>
            {home.readCase} <ArrowRight size={15} aria-hidden="true" />
          </AppLink>
          <AppLink to={demoPlayerPath(layeredAgentProject.demo.experienceId)}>
            {home.openAgentDemo} <ArrowUpRight size={15} aria-hidden="true" />
          </AppLink>
        </div>
        <span className="scene-status" role="status">
          {run > 0 && <>
            <span>{finished ? '✓' : `0${step + 1 - skipInput} / 0${stages.length - skipInput}`}</span>
            {finished ? meal.complete : stages[step].caption}
          </>}
        </span>
      </div>
      {PUBLIC_COMPANION_ENABLED ? <CompanionHomeSlot /> : (
        <MealScene
          key={run}
          demo={demo}
          step={active ? step - 1 : demo.layers.length - 1}
          playing={active}
          finished={finished}
        />
      )}
    </section>
  )
}
