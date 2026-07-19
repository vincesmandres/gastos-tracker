import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
} from "date-fns"
import { es } from "date-fns/locale"
import type { Expense, Period } from "@/lib/types"
import { getCategory } from "@/lib/categories"

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd")
}

export interface PeriodRange {
  start: Date
  end: Date
  label: string
}

export function getPeriodRange(period: Period, ref: Date = new Date()): PeriodRange {
  if (period === "day") {
    return {
      start: new Date(ref.getFullYear(), ref.getMonth(), ref.getDate()),
      end: new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), 23, 59, 59),
      label: format(ref, "EEEE d 'de' MMMM", { locale: es }),
    }
  }
  if (period === "week") {
    const start = startOfWeek(ref, { weekStartsOn: 1 })
    const end = endOfWeek(ref, { weekStartsOn: 1 })
    return {
      start,
      end,
      label: `${format(start, "d MMM", { locale: es })} – ${format(end, "d MMM", { locale: es })}`,
    }
  }
  return {
    start: startOfMonth(ref),
    end: endOfMonth(ref),
    label: format(ref, "MMMM yyyy", { locale: es }),
  }
}

export function filterByRange(expenses: Expense[], range: PeriodRange): Expense[] {
  return expenses.filter((e) => {
    const d = parseISO(e.date)
    return d >= range.start && d <= range.end
  })
}

export function sumAmount(expenses: Expense[]): number {
  return expenses.reduce((acc, e) => acc + e.amount, 0)
}

export interface CategoryTotal {
  categoryId: string
  label: string
  color: string
  total: number
}

export function totalsByCategory(expenses: Expense[]): CategoryTotal[] {
  const map = new Map<string, number>()
  for (const e of expenses) {
    map.set(e.category, (map.get(e.category) ?? 0) + e.amount)
  }
  return [...map.entries()]
    .map(([categoryId, total]) => {
      const cat = getCategory(categoryId)
      return { categoryId, label: cat.label, color: cat.color, total }
    })
    .sort((a, b) => b.total - a.total)
}

export interface TrendPoint {
  key: string
  label: string
  total: number
}

/** Daily totals for the last N days (for the trend chart). */
export function dailyTrend(expenses: Expense[], days = 14): TrendPoint[] {
  const end = new Date()
  const start = subDays(end, days - 1)
  const allDays = eachDayOfInterval({ start, end })
  const byDay = new Map<string, number>()
  for (const e of expenses) {
    byDay.set(e.date, (byDay.get(e.date) ?? 0) + e.amount)
  }
  return allDays.map((d) => {
    const key = format(d, "yyyy-MM-dd")
    return {
      key,
      label: format(d, "d MMM", { locale: es }),
      total: byDay.get(key) ?? 0,
    }
  })
}
