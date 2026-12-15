import { Check, ReceiptText, Soup, Undo2 } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import type { MealLayer, MealScenario } from './mealScenarios'

function StaffList({ employeeIndex }: MealScenario) {
  return (
    <>
      <rect x="60" y="34" width="174" height="21" rx="4" fill="currentColor" opacity=".14" />
      <circle cx="72" cy="44" r="4" strokeWidth="2" />
      <path d="m75 47 4 4M86 44h55" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i} transform={`translate(0 ${i * 21})`}>
          {i === employeeIndex && (
            <rect className="matched-row" x="60" y="59" width="174" height="20" rx="4" />
          )}
          <circle cx="73" cy="69" r="5" fill="currentColor" />
          <path d={`M86 69h${35 + (i % 3) * 8}M153 69h23m23 0h20`} strokeWidth="3" />
        </g>
      ))}
      <path className="scan-row" d="M56 57H238" stroke="white" strokeWidth="3" />
    </>
  )
}

function MealFilter({ page, orders }: { page: number; orders: MealScenario['orders'] }) {
  return (
    <>
      <circle cx="78" cy="51" r="13" />
      <circle cx="78" cy="48" r="4" fill="currentColor" />
      <path d="M70 60q8-15 16 0M104 47h66m-66 9h38" strokeWidth="3" />
      <rect x="61" y="77" width="171" height="26" rx="4" />
      <g transform={`translate(${page * 57} 0)`}>
        <rect className="matched-row meal-tab" x="61" y="77" width="57" height="26" rx="4" />
      </g>
      <path d="M119 78v24m56-24v24M76 90h26m31 0h26m31 0h26" strokeWidth="3" />
      {orders.map((order, i) => (
        <g key={order.id} className="order-row" transform={`translate(0 ${i * 25})`}>
          <rect x="62" y="116" width="170" height="20" rx="3" />
          <path d="M72 126h43m30 0h22" strokeWidth="3" />
          <text x="222" y="131" textAnchor="end" fontSize="13" fill="currentColor" stroke="none">{order.amount}</text>
        </g>
      ))}
    </>
  )
}

function OrderCard({ page }: { page: number }) {
  return (
    <>
      <path d="M66 49h75" strokeWidth="6" />
      <rect x="67" y="67" width="74" height="78" rx="5" fill="currentColor" fillOpacity=".12" />
      <g strokeWidth="3" strokeLinecap="round">
        {page === 2 ? (
          <>
            <path d="M80 108h48q-4 20-24 20t-24-20Zm11 22h26" />
            <path className="steam" d="M93 100c6-6-5-10 0-16m11 16c6-6-5-10 0-16m11 16c6-6-5-10 0-16" />
          </>
        ) : page === 0 ? (
          <path d="M89 84h30v43l-7-4-8 4-8-4-7 4ZM96 95h16m-16 11h11" />
        ) : page === 1 ? (
          <path d="M82 90h44v32H82Zm0 11h44m-36 12h10" />
        ) : (
          <path d="M88 97h23a14 14 0 0 1 0 28h-16m4-39L88 97l11 11" />
        )}
      </g>
      <path d="M157 77h61m-61 14h45m-45 16h68" strokeWidth="4" />
      <rect className="matched-row" x="155" y="122" width="72" height="22" rx="5" />
      <path d="m184 133 5 5 10-10" strokeWidth="3" />
    </>
  )
}

function RefundDetail() {
  return (
    <>
      <path d="M66 49h70" strokeWidth="6" />
      <path d="M80 78v60" strokeWidth="2" />
      {[0, 1, 2].map(index => (
        <g key={index} transform={`translate(0 ${index * 30})`}>
          <circle cx="80" cy="78" r="7" fill="currentColor" />
          <path d="M97 78h50m18 0h35" strokeWidth="4" />
        </g>
      ))}
      <rect className="matched-row" x="66" y="126" width="151" height="24" rx="4" />
      <path d="M225 134l5 5 10-10" strokeWidth="3" />
    </>
  )
}

type PanelProps = { layer: MealLayer; demo: MealScenario }

export function MealPanel({ layer, demo, page }: PanelProps & { page: number }) {
  switch (layer.name) {
    case 'employee': return <StaffList {...demo} />
    case 'filter': return <MealFilter page={page} orders={page === layer.siblings?.target ? demo.orders : []} />
    case 'order': return <OrderCard page={page} />
    case 'refund': return <RefundDetail />
  }
}

export function AgentPointer({ layer, demo }: PanelProps) {
  // The pointer follows the same local projection as its window, at any stack depth.
  const [x, y] = {
    employee: [150, 69 + demo.employeeIndex * 21],
    filter: [90 + (layer.siblings?.target ?? 0) * 57, 90],
    order: [192, 133],
    refund: [176, 138],
  }[layer.name]
  return (
    <g transform={`translate(${52 + x + y} ${148 + .47 * (y - x)})`}>
      <circle className="scene-click" r="20" stroke="#fff" strokeWidth="2" fill="none" />
      <path className="scene-cursor" d="M0 0 7 31l6-10 8 12 5-4-8-11 12-2Z"
        stroke="#fff" strokeWidth="2" strokeLinejoin="round" fill="#1d1e20" />
    </g>
  )
}

export function MealReceipt({ demo }: { demo: MealScenario }) {
  const { copy } = useLanguage()
  const Icon = { menu: Soup, total: ReceiptText, refund: Undo2 }[demo.id]
  return (
    <figcaption className="meal-receipt" role="status">
      <div className="receipt-title">
        <Icon size={20} aria-hidden="true" />
        {demo.name} · {demo.period}
        <span><Check size={13} aria-hidden="true" />{demo.status}</span>
      </div>
      {demo.orders.map(order => (
        <div key={order.id} className="receipt-line">
          <strong>{order.dishes}</strong><span>{order.amount}</span>
        </div>
      ))}
      <div className="receipt-footer">
        <span>{copy.home.meal.sample} · {demo.employeeCode}</span>
        {demo.id === 'total' && <strong>{demo.action} {demo.total}</strong>}
      </div>
    </figcaption>
  )
}
