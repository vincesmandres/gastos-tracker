import type { ApiRequest, ApiResponse } from "../_lib/http"
import { fetchBankExpenses } from "../_lib/gmail"

interface Body {
  refreshToken?: string
  query?: string
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" })
    return
  }
  const body: Body =
    typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body as Body) ?? {}
  const refreshToken = body.refreshToken
  const query =
    body.query?.trim() ||
    "(banco OR compra OR cargo OR consumo OR pago) newer_than:30d"

  if (!refreshToken) {
    res.status(400).json({ error: "Falta el token de acceso a Gmail." })
    return
  }

  try {
    const host = req.headers.host as string | undefined
    const expenses = await fetchBankExpenses({ refreshToken, query, host })
    res.status(200).json({ expenses })
  } catch (err) {
    res.status(500).json({ error: (err as Error).message })
  }
}
