import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORIES } from "@/lib/categories"
import { addExpense, updateExpense } from "@/db/expenses"
import { todayISO } from "@/lib/stats"
import type { Expense } from "@/lib/types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When set, the form edits this expense instead of creating a new one. */
  expense?: Expense | null
}

export function ExpenseForm({ open, onOpenChange, expense }: Props) {
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("comida")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState(todayISO())
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setAmount(expense ? String(expense.amount) : "")
      setCategory(expense?.category ?? "comida")
      setDescription(expense?.description ?? "")
      setDate(expense?.date ?? todayISO())
      setError("")
    }
  }, [open, expense])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = Number(amount.replace(",", "."))
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Ingresa un monto válido mayor a 0.")
      return
    }
    if (expense) {
      await updateExpense(expense.id, {
        amount: parsed,
        category,
        description: description.trim(),
        date,
      })
    } else {
      await addExpense({
        amount: parsed,
        category,
        description: description.trim(),
        date,
        source: "manual",
      })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{expense ? "Editar gasto" : "Nuevo gasto"}</DialogTitle>
          <DialogDescription>
            Registra cuánto gastaste y en qué categoría.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="amount">Monto</Label>
            <Input
              id="amount"
              inputMode="decimal"
              autoFocus
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="category">Categoría</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.emoji} {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="description">Descripción (opcional)</Label>
            <Input
              id="description"
              placeholder="Ej. Almuerzo"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="date">Fecha</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full">
            {expense ? "Guardar cambios" : "Agregar gasto"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
