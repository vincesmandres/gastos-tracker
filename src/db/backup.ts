import { getAllExpenses, bulkReplaceAll } from "./expenses"
import type { Expense } from "@/lib/types"

interface BackupFile {
  app: "gastos-tracker"
  version: 1
  exportedAt: string
  expenses: Expense[]
}

export async function exportJSON(): Promise<void> {
  const expenses = await getAllExpenses()
  const payload: BackupFile = {
    app: "gastos-tracker",
    version: 1,
    exportedAt: new Date().toISOString(),
    expenses,
  }
  download(
    JSON.stringify(payload, null, 2),
    `gastos-backup-${new Date().toISOString().slice(0, 10)}.json`,
    "application/json",
  )
}

export async function exportCSV(): Promise<void> {
  const expenses = await getAllExpenses()
  const header = "fecha,monto,categoria,descripcion,origen"
  const rows = expenses.map((e) =>
    [e.date, e.amount, e.category, csvCell(e.description), e.source].join(","),
  )
  download(
    [header, ...rows].join("\n"),
    `gastos-${new Date().toISOString().slice(0, 10)}.csv`,
    "text/csv",
  )
}

export async function importJSON(file: File): Promise<number> {
  const text = await file.text()
  const data = JSON.parse(text) as Partial<BackupFile>
  if (data.app !== "gastos-tracker" || !Array.isArray(data.expenses)) {
    throw new Error("El archivo no es un respaldo válido de Gastos.")
  }
  await bulkReplaceAll(data.expenses)
  return data.expenses.length
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

function download(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
