import Dexie, { type EntityTable } from "dexie"
import type { Expense, Settings } from "@/lib/types"

const db = new Dexie("gastos-db") as Dexie & {
  expenses: EntityTable<Expense, "id">
  settings: EntityTable<Settings, "key">
}

db.version(1).stores({
  expenses: "id, date, category, source, emailId, createdAt",
  settings: "key",
})

export { db }
