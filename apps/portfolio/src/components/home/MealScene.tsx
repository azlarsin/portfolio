import { useId, type CSSProperties } from 'react'
import { SceneGradient, SceneWindow } from './LayerScene'
import { AgentPointer, MealPanel, MealReceipt } from './MealLayers'
import type { MealLayer, MealScenario } from './mealScenarios'

const center = 246
const pageSpacing = 162

type LayerProps = {
  layer: MealLayer
  demo: MealScenario
  activeFill?: string
  playing: boolean
}

// The projected window is centered at (267, 132). Pages slide as one row,
// then the chosen window expands about that same center in the stack.
function PageRow({ layer, demo, activeFill, playing }: LayerProps) {
  const browsing = playing && layer.siblings
  const target = layer.siblings?.target ?? 0
  const titles = browsing ? browsing.titles : [layer.label]
  return (
    <g className={browsing ? 'page-track' : undefined}
      style={{ '--travel': `${target * pageSpacing}px` } as CSSProperties}>
      {titles.map((title, i) => {
        const page = browsing ? i : target
        const selected = page === target
        return (
          <g key={page} transform={`translate(${(page - target) * pageSpacing} 0)`}
            className={selected ? 'page-target' : 'page-neighbor'}>
            {browsing && <text className="page-title" y="-53" textAnchor="middle">{title}</text>}
            <g className="page-size">
              <g transform="translate(-267 -132)">
                <SceneWindow activeFill={selected ? activeFill : undefined}>
                  <MealPanel layer={layer} demo={demo} page={page} />
                </SceneWindow>
                {playing && selected && <AgentPointer layer={layer} demo={demo} />}
              </g>
            </g>
          </g>
        )
      })}
    </g>
  )
}

function LayerLabel({ layer, detail, edge }: { layer: MealLayer; detail: string; edge: number }) {
  const { siblings } = layer
  return (
    <g className="layer-label" fill="currentColor">
      <g className="layer-connector">
        <circle cx={edge} cy="-16" r="3" />
        <path d={`M${edge} -16H502l14-14`} fill="none" stroke="currentColor" />
      </g>
      <path d="M516 -30h71" stroke="currentColor" />
      <text x="587" y="-40" textAnchor="end">{layer.label}</text>
      <text className="layer-value" x="587" y="-5" textAnchor="end">
        {siblings ? `${siblings.target + 1} / ${siblings.titles.length}` : detail}
      </text>
    </g>
  )
}

export function MealScene({ demo, step, playing, finished }: {
  demo: MealScenario
  step: number
  playing: boolean
  finished: boolean
}) {
  const id = useId()
  const { layers } = demo
  const depth = layers.length
  const pitch = depth === 2 ? 150 : depth === 3 ? 104 : 76
  const scale = depth === 4 ? .88 : .97
  const bottom = 228 + (depth - 1) * pitch / 2
  const top = bottom - (depth - 1) * pitch
  const left = center - 215 * scale
  const right = center + 215 * scale
  const browsing = playing && layers[step]?.siblings
  const routeY = bottom - step * pitch + 10

  return (
    <figure className="layer-scene meal-scene" style={{ '--sheet-scale': scale } as CSSProperties}>
      <svg viewBox="0 0 600 457" role="img" aria-label={layers.map(layer => layer.label).join(' → ')}>
        <defs>
          <SceneGradient gradient={id} />
          <linearGradient id={`${id}-edges`}>
            <stop stopColor="white" stopOpacity="0" />
            <stop stopColor="white" offset=".055" />
            <stop stopColor="white" offset=".945" />
            <stop stopColor="white" offset="1" stopOpacity="0" />
          </linearGradient>
          <mask id={`${id}-viewport`} maskUnits="userSpaceOnUse" x={-center} y="-130" width={2 * center} height="260">
            <rect x={-center} y="-130" width={2 * center} height="260" fill={`url(#${id}-edges)`} />
          </mask>
        </defs>
        <g stroke="var(--text-tertiary)" strokeDasharray="4 5" opacity=".5" fill="none">
          <path d={`M${left} ${top}V${bottom + 41}M${right} ${top - 24}V${bottom + 8}`} />
          <path d={`M${center + 35 * scale} ${top - 109}V${bottom - 101}M${center - 35 * scale} ${top + 101}V${bottom + 118}`} />
        </g>
        {step >= 0 && playing && (
          <g className="scene-route" key={step}>
            <path d={`M${left} ${bottom + 16}V${routeY}`} pathLength="1" fill="none" />
            <circle cx={left} cy={routeY} r="5" />
          </g>
        )}
        {layers.map((layer, index) => {
          const active = step === index
          const sliding = active && browsing
          const detail = layer.name === 'employee' ? demo.employeeCode : demo.status
          return (
            <g key={layer.name} transform={`translate(0 ${bottom - index * pitch})`}>
              <g className={`scene-layer ${active ? 'is-lit' : index > step ? 'is-dim' : ''}`}>
                <g transform={`translate(${center} 0)`} mask={sliding ? `url(#${id}-viewport)` : undefined}>
                  <PageRow layer={layer} demo={demo} playing={active && playing}
                    activeFill={active ? `url(#${id})` : undefined} />
                </g>
                <LayerLabel layer={layer} detail={active || index < step ? detail : ''} edge={right} />
              </g>
            </g>
          )
        })}
      </svg>
      {finished && <MealReceipt demo={demo} />}
    </figure>
  )
}
