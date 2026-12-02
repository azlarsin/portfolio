import { TaskHandoff } from './TaskHandoff'
import { Pause, Play } from 'lucide-react'
import { useId, useState, type CSSProperties } from 'react'
import type { Language } from '../../i18n/LanguageContext'

type Text = readonly [zh: string, en: string]

interface ModelNode {
  id: string
  x: number
  y: number
  width: number
  name: string | Text
  detail?: Text
  decision?: boolean
}

interface Diagram {
  width: number
  height: number
  title: Text
  description: Text
  nodes: ModelNode[]
  routes: string[][]
}

const astra: Diagram = {
  width: 320, height: 340,
  title: ['手动指定 Astra', 'Manual selection of Astra'],
  description: ['Astra 判断自行执行或委派子任务。Luna 和 3.8 Flash 可承担底层执行。', 'Astra chooses whether to execute or delegate. Luna and 3.8 Flash can run delegated work.'],
  nodes: [
    { id: 'entry', x: 160, y: 38, width: 180, name: 'Astra', detail: ['入口 · 判断分工', 'Entry · assess task'], decision: true },
    { id: 'direct', x: 82, y: 126, width: 138, name: ['自行执行', 'Execute directly'] },
    { id: 'delegate', x: 238, y: 126, width: 138, name: 'Subagent', detail: ['接受委派', 'Delegated task'] },
    { id: 'executor', x: 238, y: 214, width: 138, name: ['底层执行器', 'Executor'] },
    { id: 'luna', x: 82, y: 302, width: 138, name: 'Luna' },
    { id: 'flash', x: 238, y: 302, width: 138, name: '3.8 Flash' },
  ],
  routes: [['entry', 'direct'], ['entry', 'delegate', 'executor', 'luna'], ['entry', 'delegate', 'executor', 'flash']],
}

const develop: Diagram = {
  width: 440, height: 342,
  title: ['开发任务路由', 'Development task routing'],
  description: ['Sol 读取 TODO 和代码。局部改动由 Sol 实现并验证。迁移或回滚由 Astra 规划，再交回 Sol 实现并验证。', 'Sol reads the TODO and code. Sol handles local changes. Astra plans migrations or rollbacks, then returns implementation and verification to Sol.'],
  nodes: [
    { id: 'todo', x: 220, y: 38, width: 194, name: '$develop <TODO>' },
    { id: 'assess', x: 220, y: 126, width: 194, name: 'Sol', detail: ['读取任务与代码', 'Read task and code'], decision: true },
    { id: 'local', x: 115, y: 214, width: 196, name: 'Sol', detail: ['局部改动 · 实现与验证', 'Local change · build and test'] },
    { id: 'plan', x: 325, y: 214, width: 196, name: 'Astra', detail: ['迁移或回滚 · 规划', 'Migration or rollback · plan'], decision: true },
    { id: 'implement', x: 325, y: 302, width: 196, name: 'Sol', detail: ['按方案实现并验证', 'Implement plan and test'] },
  ],
  routes: [['todo', 'assess', 'local'], ['todo', 'assess', 'plan', 'implement']],
}

const nodeHeight = 52
const stepSeconds = 1.4

function wirePath(from: ModelNode, to: ModelNode) {
  const start = from.y + nodeHeight / 2
  const end = to.y - nodeHeight / 2 - 4
  if (from.x === to.x) return `M${from.x} ${start} V${end}`
  return `M${from.x} ${start} V${(start + end) / 2} H${to.x} V${end}`
}

function Graph({ diagram, language }: { diagram: Diagram; language: Language }) {
  const marker = useId()
  const localize = (value: string | Text) => typeof value === 'string' ? value : value[language === 'zh' ? 0 : 1]
  const nodes = new Map(diagram.nodes.map((node) => [node.id, node]))
  const wires = new Set<string>()
  const hops = []
  let step = 0
  for (const route of diagram.routes) {
    for (let i = 1; i < route.length; i++) {
      const from = nodes.get(route[i - 1])!
      const to = nodes.get(route[i])!
      const path = wirePath(from, to)
      wires.add(path)
      hops.push({ path, from, to, step: step++ })
    }
    step += 1 // Hold the result before the next route starts.
  }
  const cycle = step * stepSeconds
  const title = localize(diagram.title)

  return (
    <svg className="route-graph" viewBox={`0 0 ${diagram.width} ${diagram.height}`} role="img" aria-labelledby={`${marker}-title ${marker}-desc`}>
      <title id={`${marker}-title`}>{title}</title>
      <desc id={`${marker}-desc`}>{localize(diagram.description)}</desc>
      <defs>
        <marker id={marker} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="m1 1 5 3-5 3" className="route-arrow" />
        </marker>
      </defs>
      {Array.from(wires, (path) => <path key={path} d={path} className="route-wire" markerEnd={`url(#${marker})`} />)}
      {diagram.nodes.map((node) => (
        <g key={node.id} className={node.decision ? 'route-node route-node--decision' : 'route-node'} transform={`translate(${node.x} ${node.y})`}>
          <rect x={-node.width / 2} y={-nodeHeight / 2} width={node.width} height={nodeHeight} rx="6" />
          <text y={node.detail ? -2 : 5}>{localize(node.name)}</text>
          {node.detail && <text y="16" className="route-detail">{localize(node.detail)}</text>}
        </g>
      ))}
      <g className="route-motion" aria-hidden="true">
        {hops.map(({ path, from, to, step }) => {
          // Each hop shares the same clock. The signal leaves the source, follows
          // the connector, then lights up the destination before the next hop.
          const start = (step * stepSeconds + .05) / cycle
          const arrival = start + .9 / cycle
          const finish = start + 1.32 / cycle
          const travelTimes = `0;${start};${arrival};1`
          return (
            <g key={step}>
              <circle r="3.2" opacity="0">
                <animateMotion path={path} dur={`${cycle}s`} repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes={travelTimes} />
                <animate attributeName="opacity" values="0;1;0;0" keyTimes={travelTimes} calcMode="discrete" dur={`${cycle}s`} repeatCount="indefinite" />
              </circle>
              {[from, to].map((node, index) => (
                <rect key={node.id} x={node.x - node.width / 2} y={node.y - nodeHeight / 2} width={node.width} height={nodeHeight} rx="6" opacity="0">
                  <animate attributeName="opacity" values="0;1;0;0" keyTimes={`0;${index ? arrival : start};${index ? finish : arrival};1`} calcMode="discrete" dur={`${cycle}s`} repeatCount="indefinite" />
                </rect>
              ))}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export function ModelRouterDiagram({ original, language }: { original?: boolean; language: Language }) {
  const diagrams = original ? [astra] : [develop]
  const [paused, setPaused] = useState(false)
  const zh = language === 'zh'
  const control = paused ? (zh ? '继续动画' : 'Resume animation') : (zh ? '暂停动画' : 'Pause animation')

  return (
    <div className={original ? 'route-board route-board--original' : 'route-board'}>
      <button className="route-playback" type="button" aria-label={control} title={control}
        onClick={(event) => {
          const svgs = event.currentTarget.parentElement!.querySelectorAll<SVGSVGElement>('svg.route-graph')
          svgs.forEach((svg) => paused ? svg.unpauseAnimations() : svg.pauseAnimations())
          setPaused(!paused)
        }}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
      {original && (
        <div className="route-panel handoff-panel-wrap">
          <h3>{zh ? 'Jev 路由与任务委派' : 'Jev routing and task delegation'}</h3>
          <TaskHandoff language={language} />
        </div>
      )}
      {diagrams.map((diagram) => (
        <div className="route-panel" key={diagram.title[0]} style={{ '--drawing-width': `${diagram.width}px` } as CSSProperties}>
          {original && <h3>{diagram.title[zh ? 0 : 1]}</h3>}
          <Graph diagram={diagram} language={language} />
        </div>
      ))}
    </div>
  )
}
