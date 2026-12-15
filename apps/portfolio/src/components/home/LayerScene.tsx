import { useId, type ReactNode } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'

const panels = [
  [0, 1, 2, 3].map(n => (
    <g key={n} transform={`translate(0 ${n * 31})`}>
      <circle cx="74" cy="52" r="7" fill="currentColor" />
      <path d="M90 52h45m24 0h22m20 0h20" strokeWidth="4" />
      <path d="M60 67h172" opacity=".45" />
    </g>
  )),
  <>
    <circle cx="87" cy="61" r="16" />
    <path d="M118 53h70M118 65h46" strokeWidth="5" />
    <path d="M64 93h172m-171 0h48" strokeWidth="2" />
    <rect x="65" y="107" width="74" height="46" rx="4" />
    <rect x="150" y="107" width="81" height="46" rx="4" />
  </>,
  <>
    <path d="M69 50h76" strokeWidth="7" />
    <rect x="190" y="42" width="40" height="16" rx="3" fill="currentColor" />
    <rect x="68" y="74" width="162" height="82" rx="4" />
    <path d="M68 93h162M68 114h162M68 135h162M108 74v82m41 0V74m40 0v82" opacity=".55" />
    <path d="M115 103h26m14 20h26m15-20h26" strokeWidth="6" />
  </>,
]

export function LayerScene({ step = 2 }: { step?: number }) {
  const gradient = useId()
  const { copy } = useLanguage()
  const labels = copy.home.steps

  return (
    <figure className="layer-scene">
      <svg viewBox="0 0 600 457" role="img" aria-label={labels.join(' → ')}>
        <defs>
          <SceneGradient gradient={gradient} />
        </defs>
        <g stroke="var(--text-tertiary)" strokeDasharray="4 5" opacity=".55" fill="none">
          <path d="M52 116v250M302 12v232M482 110v226M232 223v231" />
          <path d="M4 323 261 444M407 348 185 452" />
        </g>
        {labels.map((label, i) => (
          <g key={i} transform={`translate(0 ${(2 - i) * 99})`}>
            <g className={`scene-layer ${i === step ? 'is-lit' : i > step ? 'is-dim' : ''}`}>
              <SceneWindow activeFill={i === step ? `url(#${gradient})` : undefined}>
                {panels[i]}
              </SceneWindow>
              <g className="layer-label" fill="currentColor">
                <circle cx="479" cy="115" r="3" />
                <path d="M480 115h23l14-14h69" fill="none" stroke="currentColor" />
                <text x="587" y="91" textAnchor="end">{label}</text>
              </g>
            </g>
          </g>
        ))}
      </svg>
    </figure>
  )
}

export function SceneGradient({ gradient }: { gradient: string }) {
  return (
    <linearGradient id={gradient} x1="0" x2=".9" y1="1" y2="0">
      <stop stopColor="#ff6019" />
      <stop offset=".64" stopColor="#ff7635" stopOpacity=".84" />
      <stop offset="1" stopColor="#ed531e" stopOpacity=".73" />
    </linearGradient>
  )
}

export function SceneWindow({ activeFill, children }: { activeFill?: string; children: ReactNode }) {
  return (
    <g transform="matrix(1 -.47 1 .47 52 148)" strokeWidth="1.4" strokeLinejoin="round">
      <rect className="layer-edge" x="-7" y="7" width="250" height="180" rx="9" />
      <rect width="250" height="180" rx="9" stroke="currentColor" fill="var(--scene-sheet)" />
      {activeFill && <rect className="window-tint" width="250" height="180" rx="9" fill={activeFill} />}
      <g stroke="currentColor" fill="none">
        <path d="M0 26h250M48 26v154" />
        <circle cx="14" cy="13" r="2.8" fill="currentColor" />
        <circle cx="25" cy="13" r="2.8" />
        <circle cx="36" cy="13" r="2.8" />
        <path d="M14 49h21M14 65h16M14 81h21M14 98h14" strokeWidth="4" opacity=".8" />
        {children}
      </g>
    </g>
  )
}
