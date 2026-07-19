import { getSetting, setSetting } from "@/db/settings"
import { importEmailExpenses } from "@/db/expenses"
import type { NewExpense } from "@/db/expenses"

const TOKEN_KEY = "gmail_refresh_token"
const QUERY_KEY = "gmail_query"

export const DEFAULT_GMAIL_QUERY =
  "(compra OR cargo OR consumo OR pago OR transacción) newer_than:30d"

export async function getGmailToken(): Promise<string | undefined> {
  return getSetting(TOKEN_KEY)
}

export async function setGmailToken(token: string): Promise<void> {
  await setSetting(TOKEN_KEY, token)
}

export async function getGmailQuery(): Promise<string> {
  return (await getSetting(QUERY_KEY)) ?? DEFAULT_GMAIL_QUERY
}

export async function setGmailQuery(query: string): Promise<void> {
  await setSetting(QUERY_KEY, query)
}

/** Capture a refresh token passed back in the URL fragment after OAuth. */
export async function captureTokenFromUrl(): Promise<boolean> {
  const hash = window.location.hash
  const match = hash.match(/gmail_token=([^&]+)/)
  if (!match) return false
  await setGmailToken(decodeURIComponent(match[1]))
  history.replaceState(null, "", window.location.pathname + window.location.search)
  return true
}

export async function startGmailAuth(): Promise<void> {
  const res = await fetch("/api/gmail/auth-url")
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "No se pudo iniciar la conexión con Gmail.")
  }
  const { url } = (await res.json()) as { url: string }
  window.location.href = url
}

interface ParsedExpense {
  amount: number
  description: string
  date: string
  emailId: string
}

/** Fetch bank emails via the serverless function and import new ones locally. */
export async function syncGmail(): Promise<number> {
  const refreshToken = await getGmailToken()
  if (!refreshToken) throw new Error("Gmail no está conectado.")
  const query = await getGmailQuery()
  const res = await fetch("/api/gmail/fetch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken, query }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || "Error al sincronizar con Gmail.")
  const parsed = (data.expenses ?? []) as ParsedExpense[]
  const items: NewExpense[] = parsed.map((p) => ({
    amount: p.amount,
    category: "otros",
    description: p.description,
    date: p.date,
    source: "email",
    emailId: p.emailId,
  }))
  return importEmailExpenses(items)
}
