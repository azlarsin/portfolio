import { Check, Play, RotateCcw, Soup, ReceiptText, Undo2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { mealCases, type MealCase } from './mealScenarios'

const icons = { menu: Soup, total: ReceiptText, refund: Undo2 }

export function PlayMenu({ selected, started, onPlay }: {
  selected: MealCase
  started: boolean
  onPlay: (id: MealCase) => void
}) {
  const { copy: { home } } = useLanguage()
  const [mode, setMode] = useState<'hover' | 'selected' | null>(null)
  const open = mode !== null
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const PlayIcon = started ? RotateCcw : Play

  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setMode(null)
    }
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (root.current?.contains(document.activeElement)) trigger.current?.focus()
      setMode(null)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  function play(item: MealCase) {
    if (menu.current?.contains(document.activeElement)) trigger.current?.focus()
    setMode(null)
    onPlay(item)
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    if (!menu.current) return
    setMode('selected')
    const items = Array.from(menu.current.querySelectorAll('button'))
    const current = items.findIndex(item => item === document.activeElement)
    const last = items.length - 1
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? last
      : event.key === 'ArrowDown' ? (current + 1) % items.length
      : current <= 0 ? last : current - 1
    requestAnimationFrame(() => items[target]?.focus())
  }

  return (
    <div
      className="play-picker"
      ref={root}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse' && !open) setMode('hover')
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && mode === 'hover') setMode(null)
      }}
      onKeyDown={navigate}
    >
      <div className="play-split">
        <button type="button" className="play-current" onClick={() => play(selected)}>
          <PlayIcon size={15} fill={started ? 'none' : 'currentColor'} aria-hidden="true" />
          {started ? home.replay : home.play}
        </button>
        <button
          ref={trigger}
          type="button"
          className="play-toggle"
          aria-label={home.meal.switch}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setMode(mode === 'selected' ? null : 'selected')}
        >
          <svg width="12" height="8" viewBox="0 0 12 8" fill="currentColor" aria-hidden="true">
            <path d="M.5 1h11L6 7z" />
          </svg>
        </button>
      </div>
      <div className="play-options" hidden={!open} id={id} ref={menu} role="group" aria-label={home.meal.switch}>
        {mealCases.map(item => {
          const Symbol = icons[item]
          return (
            <button
              type="button"
              key={item}
              aria-pressed={selected === item}
              onClick={() => play(item)}
            >
              <Symbol size={17} aria-hidden="true" />
              {home.meal.cases[item].question}
              {selected === item && <Check size={16} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
