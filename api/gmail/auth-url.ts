import type { ApiRequest, ApiResponse } from "../_lib/http"
import { GMAIL_SCOPES, makeOAuthClient } from "../_lib/gmail"

export default function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const host = req.headers.host as string | undefined
    const client = makeOAuthClient(host)
    const url = client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GMAIL_SCOPES,
    })
    res.status(200).json({ url })
  } catch (err) {
    res.status(500).json({ error: (err as Error).message })
  }
}
