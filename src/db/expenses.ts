import { db } from "./db"
import type { Expense } from "@/lib/types"

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export type NewExpense = Omit<Expense, "id" | "createdAt">

export async function addExpense(input: NewExpense): Promise<Expense> {
  const expense: Expense = { ...input, id: uid(), createdAt: Date.now() }
  await db.expenses.add(expense)
  return expense
}

export async function updateExpense(
  id: string,
  changes: Partial<NewExpense>,
): Promise<void> {
  await db.expenses.update(id, changes)
}

export async function deleteExpense(id: string): Promise<void> {
  await db.expenses.delete(id)
}

export async function getAllExpenses(): Promise<Expense[]> {
  return db.expenses.orderBy("date").reverse().toArray()
}

/** Insert email-imported expenses, skipping any whose emailId already exists. */
export async function importEmailExpenses(items: NewExpense[]): Promise<number> {
  let inserted = 0
  await db.transaction("rw", db.expenses, async () => {
    for (const item of items) {
      if (item.emailId) {
        const existing = await db.expenses
          .where("emailId")
          .equals(item.emailId)
          .count()
        if (existing > 0) continue
      }
      await db.expenses.add({ ...item, id: uid(), createdAt: Date.now() })
      inserted++
    }
  })
  return inserted
}

export async function bulkReplaceAll(items: Expense[]): Promise<void> {
  await db.transaction("rw", db.expenses, async () => {
    await db.expenses.clear()
    await db.expenses.bulkAdd(items)
  })
}
