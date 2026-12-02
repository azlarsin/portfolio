import { useId } from 'react'
import type { Language } from '../../i18n/LanguageContext'

// Show the blocked case first, then the two automated continuations.
const round = 15
const handoff = { failed: 2.8, review: 3, depart: 4, arrive: 6, resolved: 7.6, return: 8, loop: 9.8, assign: 11, resume: 12.6 }
const external = { failed: 7.05, request: 8.35, waiting: 10.35 }
const outcomes = ['Human', 'Astra', 'Sol'] as const
type Outcome = typeof outcomes[number]
const cycle = round * outcomes.length
type Frame = readonly [second: number, value: string | number]
type Point = readonly [x: number, y: number]
type Owner = 'Sol' | 'Astra'

function Timeline({ attribute, frames }: { attribute: string; frames: Frame[] | ((outcome: Outcome) => Frame[]) }) {
  const sequence = outcomes.flatMap((outcome, i) => {
    const local = typeof frames === 'function' ? frames(outcome) : frames
    return local.map(([time, value]): Frame => [time + i * round, value])
  })
  sequence.push([cycle, sequence[0][1]])
  return <animate attributeName={attribute} values={sequence.map(([, value]) => value).join(';')}
    keyTimes={sequence.map(([time]) => time / cycle).join(';')} calcMode="discrete" dur={`${cycle}s`} repeatCount="indefinite" />
}

const rowSpacing = 34
const cellStart = { Sol: 37, Astra: 327, loop: 280 }
const rowY = { Sol: 231, Astra: 231, loop: 65 }
const checkpoint = 3
const tile = (owner: Owner | 'loop', index: number): Point => [
  cellStart[owner] + (owner === 'loop' ? 18 : rowSpacing) * index, rowY[owner],
]
const sol = tile('Sol', checkpoint)
const astra = tile('Astra', checkpoint)
const loop = tile('loop', checkpoint)

// Use the same points for the track and the parcel. Timing is proportional
// to distance along each leg, including the round-trip route to the loop.
const delegate: Point[] = [sol, [sol[0], 308], [astra[0], 308], astra]
const result: Point[] = [astra, [astra[0], 125], [loop[0], 125], loop]
const inbox: Point = [467, 383]
const toHuman: Point[] = [astra, [astra[0], 276], [inbox[0], 276], inbox]
function assignment(owner: Owner): Point[] {
  const end = tile(owner, checkpoint)
  const viaX = owner === 'Sol' ? 65 : 490
  return [loop, [loop[0], 87], [viaX, 87], [viaX, 159], [end[0], 159], end]
}
function path(points: Point[]) {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
}

function parcelTravel() {
  const times: number[] = []
  const positions: string[] = []
  function record(time: number, point: Point) {
    times.push(time / cycle)
    positions.push(point.join(' '))
  }
  function move(points: Point[], start: number, end: number) {
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
    const total = lengths.reduce((sum, v) => sum + v, 0)
    let distance = 0
    record(start, points[0])
    lengths.forEach((length, index) => {
      distance += length
      record(start + (end - start) * distance / total, points[index + 1])
    })
  }
  outcomes.forEach((owner, i) => {
    const offset = round * i
    record(offset, sol)
    move(delegate, offset + handoff.depart, offset + handoff.arrive)
    if (owner === 'Human') {
      move(toHuman, offset + external.request, offset + external.waiting)
      record(offset + round - .02, inbox)
      return
    }
    move(result, offset + handoff.return, offset + handoff.loop)
    move(assignment(owner), offset + handoff.assign, offset + handoff.resume)
    record(offset + round - .02, tile(owner, checkpoint))
  })
  record(cycle, sol)
  return { times: times.join(';'), positions: positions.join(';') }
}
const travel = parcelTravel()

// Seconds within one assignment round. Sol stops partway through cell 04.
// Astra starts a fresh processing pass when the delegated cell arrives.
const workWindows: readonly (readonly [number, number])[] = [
  [.05, .65], [.73, 1.33], [1.41, 2.01], [2.4, handoff.review],
  [handoff.resume, 13.2], [13.25, 13.85],
]

function ProgressRing({ index, owner }: { index: number; owner: Owner }) {
  const fails = index === checkpoint && owner === 'Sol'
  const escalated = index === checkpoint && owner === 'Astra'
  const [start, end] = escalated ? [handoff.arrive, handoff.resolved] : workWindows[index]
  const [x, y] = tile(owner, index)
  const sweeps: Frame[] = [[0, 0]]
  const visibility: Frame[] = [[0, 0]]

  for (const [i, next] of outcomes.entries()) {
    const active = index < checkpoint ? owner === 'Sol' : index === checkpoint || owner === next
    if (!active) continue
    const offset = i * round
    const blocked = escalated && next === 'Human'
    const stop = blocked ? external.failed : end
    const holdUntil = blocked ? external.request : fails ? handoff.depart : stop + .02
    const hide = offset + holdUntil
    const progress = fails || blocked ? .65 : 1
    sweeps.push([offset + start, 0], [offset + stop, progress], [hide, progress])
    visibility.push([offset + start, 1], [hide, 0])
  }
  if (visibility.length === 1) return null
  sweeps.push([cycle, 0])
  visibility.push([cycle, 0])
  const keyTimes = sweeps.map(([time]) => time / cycle).join(';')

  const sweep = <animate attributeName="stroke-dashoffset" keyTimes={keyTimes}
    values={sweeps.map(([, progress]) => 1 - Number(progress)).join(';')} dur={`${cycle}s`} repeatCount="indefinite" />
  return <g transform={`translate(${x} ${y})`} className="handoff-live" opacity="0">
    <animate attributeName="opacity" calcMode="discrete" dur={`${cycle}s`} repeatCount="indefinite"
      keyTimes={visibility.map(([time]) => time / cycle).join(';')} values={visibility.map(([, value]) => value).join(';')} />
    <circle r="17" transform="rotate(-90)" className={escalated ? 'handoff-processing handoff-processing--red' : 'handoff-processing'}
      pathLength="1" strokeDasharray="1" strokeDashoffset="1">
      {sweep}
    </circle>
    {!escalated && <rect x="-12" y="-12" width="24" height="24" rx="3" className="handoff-cell" />}
    {fails && <>
      <text x="0" y="4" className="handoff-number">04</text>
      <g opacity="0">
        <Timeline attribute="opacity" frames={[[0, 0], [handoff.failed, 1], [handoff.depart, 0]]} />
        <circle r="17" transform="rotate(-90)" className="handoff-processing handoff-processing--red"
          pathLength="1" strokeDasharray="1" strokeDashoffset="1">{sweep}</circle>
      </g>
    </>}
  </g>
}

function cells(owner: Owner | 'loop', index: number, next: Outcome): Frame[] {
  const frames: Frame[] = [[0, 0]]
  if (index === checkpoint) return frames // The parcel occupies this socket.
  if (index < checkpoint) {
    if (owner === 'Sol') frames.push([workWindows[index][1], 1])
    if (owner === 'loop' && next !== 'Human') frames.push([handoff.loop, 1])
    if (owner === 'Astra' && next === 'Astra') frames.push([handoff.resume, 1])
  } else if (owner === next) {
    frames.push([workWindows[index][1], 1])
  }
  return frames
}

function TaskRow({ owner }: { owner: Owner | 'loop' }) {
  const size = owner === 'loop' ? 14 : 24
  return Array.from({ length: 6 }, (_, index) => {
    const [x, y] = tile(owner, index)
    return <g key={index} transform={`translate(${x - size / 2} ${y - size / 2})`}>
      <rect width={size} height={size} rx="3" className="handoff-socket" />
      <rect width={size} height={size} rx="3" className="handoff-cell" opacity="0">
        <Timeline attribute="opacity" frames={outcome => cells(owner, index, outcome)} />
      </rect>
    </g>
  })
}

function Parcel({ showResolution = true }: { showResolution?: boolean }) {
  return <>
    <rect x="-12" y="-12" width="24" height="24" rx="3" className="handoff-parcel" />
    <path d="M-7 -12v24 M-12 -7h24" className="handoff-ribbon" />
    <text x="2" y="5" className="handoff-number">04</text>
    {showResolution && <g opacity="0">
      <Timeline attribute="opacity" frames={outcome => outcome === 'Human' ? [[0, 0]] : [[0, 0], [handoff.resolved, 1]]} />
      <circle cx="10" cy="-10" r="6" className="handoff-seal" />
      <path d="m7 -10 2 2 4 -5" className="handoff-check" />
    </g>}
  </>
}

export function TaskHandoff({ language }: { language: Language }) {
  const id = useId()
  const zh = language === 'zh'
  const t = (cn: string, en: string) => zh ? cn : en
  type Caption = readonly [start: number, end: number, zh: string, en: string, branches?: readonly Outcome[]]
  const success = ['Astra', 'Sol'] as const
  const captions: Caption[] = [
    [0, handoff.failed, 'Sol 逐格执行', 'Sol works through the task'],
    [handoff.failed, handoff.review, '第 04 格执行失败', 'Cell 04 failed'],
    [handoff.review, handoff.depart, '第 04 格执行失败 · Jev 复核', 'Cell 04 failed · Jev review'],
    [handoff.depart, handoff.arrive, '第 04 格委派给 Astra', 'Delegate cell 04 to Astra'],
    [handoff.arrive, handoff.resolved, 'Astra 处理第 04 格', 'Astra processes cell 04', success],
    [handoff.arrive, external.failed, 'Astra 处理第 04 格', 'Astra processes cell 04', ['Human']],
    [external.failed, external.request, 'Astra 处理失败', 'Astra could not resolve cell 04', ['Human']],
    [external.request, external.waiting, '申请人工介入', 'Requesting human intervention', ['Human']],
    [external.waiting, round, '等待人工接手 · 后续任务暂停', 'Awaiting a person · remaining tasks paused', ['Human']],
    [handoff.resolved, handoff.loop, '第 04 格已处理 · 携带结果返回', 'Return cell 04 with its result', success],
    [handoff.loop, handoff.assign, '顶层循环评估余下两格', 'The loop assigns the two remaining cells', success],
    [handoff.assign, round, 'Astra 继续完成余下两格', 'Astra completes the remaining cells', ['Astra']],
    [handoff.assign, round, '交回 Sol 完成余下两格', 'Sol completes the remaining cells', ['Sol']],
  ]
  const title = t('执行与委派', 'Execution and delegation')
  return <svg className="route-graph handoff-graph" viewBox="0 0 550 478" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
    <title id={`${id}-title`}>{title}</title>
    <desc id={`${id}-desc`}>{t('Sol 执行六格任务。第 04 格执行中变红，进度停在半途。Jev 复核后将该格委派给 Astra。Astra 完成后带着该格返回顶层循环，再决定自行完成余下两格或交回 Sol。若 Astra 也处理失败，04 将转交外部，等待人工接手。', 'Sol fills a six-cell task. Cell 04 turns red during execution and its progress stops. Jev reviews the failure and delegates the cell to Astra. Astra returns the resolved cell to the top-level loop, which assigns the remaining cells to Astra or Sol. If Astra also fails, cell 04 goes outside the loop and waits for a person.')}</desc>

    <path d="M108 47H163" className="handoff-track" />
    <path d="m156 43 6 4-6 4" className="handoff-track" />
    <text x="15" y="52" className="handoff-label">{t('Jev 入口', 'Jev entry')}</text>
    {[assignment('Sol'), assignment('Astra'), result].map((points, i) => <path key={i} d={path(points)} className="handoff-track" />)}
    <rect x="165" y="14" width="228" height="76" rx="8" className="handoff-panel" />
    <text x="181" y="44" className="handoff-title">{t('顶层循环', 'Task loop')}</text>
    <text x="181" y="70" className="handoff-small">{t('任务进度', 'Progress')}</text>
    <TaskRow owner="loop" />
    <text x="19" y="120" className="handoff-small">{t('交回 Sol', 'Return to Sol')}</text>
    <text x="543" textAnchor="end" y="120" className="handoff-small">{t('Astra 继续', 'Astra keeps task')}</text>

    {(['Sol', 'Astra'] as const).map((owner, i) => (
      <g key={owner}>
        <rect x={12 + i * 290} y="155" width="225" height="104" rx="8" className="handoff-panel" />
        <text x={25 + i * 290} y="185" className="handoff-title">{i ? 'Astra' : 'Sonnet / Sol'}</text>
        <text x={25 + i * 290} y="205" className="handoff-small">{i ? t('支援模型', 'Supporting agent') : t('执行任务', 'Task execution')}</text>
        <TaskRow owner={owner} />
      </g>
    ))}
    <path d={path(delegate)} className="handoff-track handoff-transfer" />
    <path d="m271 304 6 4-6 4" className="handoff-transfer handoff-track" />
    <text x="283" y="298" className="handoff-rail-label">{t('Jev 复核 · 委派', 'Jev review · delegate')}</text>

    <path d={path(toHuman)} className="handoff-track handoff-external-track" />
    <path d="m462 333 5 5 5-5" className="handoff-track handoff-external-track" />
    <rect x="12" y="350" width="515" height="66" rx="8" className="handoff-panel handoff-inbox" />
    <text x="26" y="389" className="handoff-title">{t('外部人工介入', 'Human intervention')}</text>
    <rect x={inbox[0] - 14} y={inbox[1] - 14} width="28" height="28" rx="4" className="handoff-socket" />

    <g className="handoff-live">
      {(['Sol', 'Astra'] as const).map(owner => workWindows.map((_, index) => (
        <ProgressRing key={`${owner}-${index}`} owner={owner} index={index} />
      )))}
      <g opacity="0">
        <Timeline attribute="opacity" frames={[[0, 0], [handoff.failed, 1], [round - .05, 0]]} />
        <animateTransform attributeName="transform" type="translate" calcMode="linear" keyTimes={travel.times} values={travel.positions} repeatCount="indefinite" dur={`${cycle}s`} />
        <Parcel />
      </g>
      {captions.map(([start, end, cn, en, branches]) => (
        <text key={cn + end} x="275" y="452" opacity="0" className="handoff-caption">
          <Timeline attribute="opacity" frames={outcome => {
            if (branches && !branches.includes(outcome)) return [[0, 0]]
            const active: Frame[] = [[0, start === 0 ? 1 : 0]]
            if (start > 0) active.push([start, 1])
            if (end < round) active.push([end, 0])
            return active
          }} />
          {t(cn, en)}
        </text>
      ))}
    </g>
    <g className="handoff-static">
      <g transform={`translate(${inbox[0]} ${inbox[1]})`}><Parcel showResolution={false} /></g>
      <text x="275" y="452" className="handoff-caption">{t('Astra 处理失败 · 等待人工接手', 'Astra could not resolve cell 04 · awaiting a person')}</text>
    </g>
  </svg>
}
