import { google } from "googleapis"
import { extractAmount, extractMerchant, type ParsedExpense } from "./parse"

export const GMAIL_SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]

export function getRedirectUri(host?: string): string {
  if (process.env.GOOGLE_REDIRECT_URI) return process.env.GOOGLE_REDIRECT_URI
  const base = host ? `https://${host}` : "http://localhost:3000"
  return `${base}/api/gmail/callback`
}

export function makeOAuthClient(host?: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    throw new Error(
      "Faltan GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET en las variables de entorno.",
    )
  }
  return new google.auth.OAuth2(clientId, clientSecret, getRedirectUri(host))
}

function decodeBody(data?: string | null): string {
  if (!data) return ""
  return Buffer.from(data, "base64").toString("utf-8")
}

function collectText(payload: unknown): string {
  const p = payload as {
    mimeType?: string
    body?: { data?: string | null }
    parts?: unknown[]
  }
  if (!p) return ""
  let text = ""
  if (p.mimeType === "text/plain" || p.mimeType === "text/html") {
    text += " " + decodeBody(p.body?.data)
  }
  if (Array.isArray(p.parts)) {
    for (const part of p.parts) text += " " + collectText(part)
  }
  return text.replace(/<[^>]+>/g, " ")
}

export interface FetchOptions {
  refreshToken: string
  query: string
  host?: string
  max?: number
}

/** Query Gmail with the user's filter and return parsed expense candidates. */
export async function fetchBankExpenses(
  opts: FetchOptions,
): Promise<ParsedExpense[]> {
  const auth = makeOAuthClient(opts.host)
  auth.setCredentials({ refresh_token: opts.refreshToken })
  const gmail = google.gmail({ version: "v1", auth })

  const list = await gmail.users.messages.list({
    userId: "me",
    q: opts.query,
    maxResults: Math.min(opts.max ?? 25, 50),
  })

  const messages = list.data.messages ?? []
  const results: ParsedExpense[] = []

  for (const msg of messages) {
    if (!msg.id) continue
    const full = await gmail.users.messages.get({
      userId: "me",
      id: msg.id,
      format: "full",
    })
    const headers = full.data.payload?.headers ?? []
    const subject =
      headers.find((h) => h.name?.toLowerCase() === "subject")?.value ?? ""
    const from =
      headers.find((h) => h.name?.toLowerCase() === "from")?.value ?? ""
    const bodyText = collectText(full.data.payload)
    const haystack = `${subject} ${bodyText}`

    const amount = extractAmount(haystack)
    if (amount == null) continue

    const internalDate = full.data.internalDate
      ? new Date(Number(full.data.internalDate))
      : new Date()
    const date = internalDate.toISOString().slice(0, 10)

    results.push({
      amount,
      description: extractMerchant(haystack, subject || from || "Cargo bancario"),
      date,
      emailId: msg.id,
    })
  }

  return results
}
