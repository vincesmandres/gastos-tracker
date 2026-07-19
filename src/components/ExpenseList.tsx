import { Mail, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getCategory } from "@/lib/categories"
import { deleteExpense } from "@/db/expenses"
import { formatMoney } from "@/lib/format"
import type { Expense } from "@/lib/types"

interface Props {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
}

export function ExpenseList({ expenses, onEdit }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No hay gastos en este período. Toca el botón + para agregar uno.
      </div>
    )
  }

  return (
    <ul className="divide-y rounded-lg border">
      {expenses.map((e) => {
        const cat = getCategory(e.category)
        return (
          <li key={e.id} className="flex items-center gap-3 p-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
              style={{ backgroundColor: `${cat.color}22` }}
            >
              {cat.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate font-medium">
                  {e.description || cat.label}
                </p>
                {e.source === "email" && (
                  <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">{cat.label}</p>
            </div>
            <p className="shrink-0 font-semibold tabular-nums">
              {formatMoney(e.amount)}
            </p>
            <div className="flex shrink-0 gap-0.5">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => onEdit(e)}
                aria-label="Editar"
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive"
                onClick={() => void deleteExpense(e.id)}
                aria-label="Eliminar"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
