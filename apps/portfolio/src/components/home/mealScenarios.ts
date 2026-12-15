import {
  demoEmployees,
  demoOrders,
  queryDemoOrders,
  type DemoOrder,
} from '../../../../../layered-route-lab/src/agent/demoData'
import type { Language } from '../../i18n/LanguageContext'
import { siteCopy } from '../../i18n/copy'

export const mealCases = ['menu', 'total', 'refund'] as const
export type MealCase = typeof mealCases[number]

export type MealLayer = {
  name: 'employee' | 'filter' | 'order' | 'refund'
  duration: number
  label: string
  caption: string
  siblings?: { titles: readonly string[]; target: number }
}

// All examples share the Lab's simulated business day and synthetic orders.
const requests = {
  menu: { employeeCode: 'B-04', period: '午餐' },
  total: { employeeCode: 'A-17', period: '午餐' },
  refund: { employeeCode: 'D-09', period: '晚餐' },
} as const

const itemNames: Record<string, string> = {
  香草烩饭: 'Herb risotto',
  柠檬水: 'Lemonade',
  谷物能量碗: 'Grain bowl',
  时蔬套餐: 'Seasonal vegetables',
  晚餐套餐: 'Dinner set',
}
const orderStates: Record<DemoOrder['status'], string> = {
  已支付: 'Paid', 待处理: 'Pending', 已退款: 'Refunded',
}

export function mealScenario(id: MealCase, language: Language) {
  const copy = siteCopy[language].home.meal
  const { employeeCode, period } = requests[id]
  const orders = queryDemoOrders({ employeeCode, period, date: demoOrders[0].date })
  const total = orders.reduce((sum, order) => sum + order.amount, 0)
  const status = orders[0].status
  const { name, action } = copy.cases[id]
  const meal = period === '午餐' ? copy.lunch : copy.dinner
  const layers: MealLayer[] = [
    {
      name: 'employee', duration: 1550, label: copy.findStaff,
      caption: `${copy.findStaff} · ${name} / ${employeeCode}`,
    },
    {
      name: 'filter', duration: 3000, label: meal,
      caption: `${id === 'total' ? action : copy.filter} · ${meal}`,
      siblings: { titles: copy.periods, target: period === '午餐' ? 1 : 2 },
    },
  ]
  // The list already contains both amounts. Only item and refund queries open an order.
  if (id !== 'total') {
    const target = id === 'menu' ? 2 : 3
    layers.push({
      name: 'order', duration: 3450, label: copy.orderPages[target],
      caption: id === 'menu' ? action : copy.orderPages[target],
      siblings: { titles: copy.orderPages, target },
    })
  }
  if (id === 'refund') {
    layers.push({ name: 'refund', duration: 1450, label: copy.refundDetail, caption: action })
  }
  return {
    id,
    ...copy.cases[id],
    layers,
    employeeCode,
    employeeIndex: demoEmployees.findIndex(employee => employee.code === employeeCode),
    period: meal,
    total: `¥${total}`,
    status: language === 'zh' ? status : orderStates[status],
    orders: orders.map(order => ({
      id: order.id,
      dishes: order.items.map(({ name }) => language === 'zh' ? name : itemNames[name] ?? name)
        .join(language === 'zh' ? '、' : ', '),
      amount: `¥${order.amount}`,
    })),
  }
}

export type MealScenario = ReturnType<typeof mealScenario>
