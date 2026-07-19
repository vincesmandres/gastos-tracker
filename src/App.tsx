import { lazy, Suspense, useEffect, useMemo, useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { Moon, Plus, Settings, Sun, Wallet } from "lucide-react"
import { db } from "@/db/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ExpenseForm } from "@/components/ExpenseForm"
import { ExpenseList } from "@/components/ExpenseList"
import { SettingsDialog } from "@/components/SettingsDialog"
import {
  dailyTrend,
  filterByRange,
  getPeriodRange,
  sumAmount,
  totalsByCategory,
} from "@/lib/stats"
import { formatMoney, initCurrency } from "@/lib/format"
import { captureTokenFromUrl } from "@/lib/gmailClient"
import type { Expense, Period } from "@/lib/types"

const CategoryChart = lazy(() =>
  import("@/components/CategoryChart").then((m) => ({ default: m.CategoryChart })),
)
const TrendChart = lazy(() =>
  import("@/components/TrendChart").then((m) => ({ default: m.TrendChart })),
)

function ChartFallback() {
  return <div className="h-40 animate-pulse rounded-md bg-muted" />
}

function useTheme() {
  const [dark, setDark] = useState(
    () =>
      localStorage.getItem("theme") === "dark" ||
      (!localStorage.getItem("theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches),
  )
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    localStorage.setItem("theme", dark ? "dark" : "light")
  }, [dark])
  return { dark, toggle: () => setDark((d) => !d) }
}

export default function App() {
  const [period, setPeriod] = useState<Period>("day")
  const [formOpen, setFormOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const [ready, setReady] = useState(false)
  const [, forceRefresh] = useState(0)
  const { dark, toggle } = useTheme()

  const expenses = useLiveQuery(
    () => db.expenses.orderBy("date").reverse().toArray(),
    [],
    [] as Expense[],
  )

  useEffect(() => {
    void (async () => {
      await initCurrency()
      await captureTokenFromUrl()
      setReady(true)
    })()
  }, [])

  const range = useMemo(() => getPeriodRange(period), [period])
  const periodExpenses = useMemo(
    () => filterByRange(expenses ?? [], range),
    [expenses, range],
  )
  const total = sumAmount(periodExpenses)
  const byCategory = useMemo(
    () => totalsByCategory(periodExpenses),
    [periodExpenses],
  )
  const trend = useMemo(() => dailyTrend(expenses ?? [], 14), [expenses])

  function openNew() {
    setEditing(null)
    setFormOpen(true)
  }
  function openEdit(expense: Expense) {
    setEditing(expense)
    setFormOpen(true)
  }

  if (!ready) return null

  return (
    <div className="min-h-full pb-28">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="container flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Gastos</h1>
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={toggle}
              aria-label="Cambiar tema"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setSettingsOpen(true)}
              aria-label="Ajustes"
            >
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container space-y-4 py-4">
        <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="day">Día</TabsTrigger>
            <TabsTrigger value="week">Semana</TabsTrigger>
            <TabsTrigger value="month">Mes</TabsTrigger>
          </TabsList>
        </Tabs>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium capitalize text-muted-foreground">
              {range.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold tracking-tight tabular-nums">
              {formatMoney(total)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {periodExpenses.length} movimiento(s)
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-sm">Por categoría</CardTitle>
            </CardHeader>
            <CardContent className="pt-3">
              <Suspense fallback={<ChartFallback />}>
                <CategoryChart data={byCategory} />
              </Suspense>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-sm">Últimos 14 días</CardTitle>
            </CardHeader>
            <CardContent className="pt-3">
              <Suspense fallback={<ChartFallback />}>
                <TrendChart data={trend} />
              </Suspense>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground">
            Movimientos
          </h2>
          <ExpenseList expenses={periodExpenses} onEdit={openEdit} />
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 pointer-events-none">
        <div className="container flex justify-end pb-6">
          <Button
            size="lg"
            className="pointer-events-auto h-14 w-14 rounded-full shadow-lg"
            onClick={openNew}
            aria-label="Agregar gasto"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      </div>

      <ExpenseForm
        open={formOpen}
        onOpenChange={setFormOpen}
        expense={editing}
      />
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        onChanged={() => forceRefresh((n) => n + 1)}
      />
    </div>
  )
}
