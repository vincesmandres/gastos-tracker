import type { ApiRequest, ApiResponse } from "../_lib/http"
import { readString } from "../_lib/http"
import { makeOAuthClient } from "../_lib/gmail"

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const code = readString(req.query.code)
  const error = readString(req.query.error)
  if (error) {
    res.redirect(`/?gmail=error&message=${encodeURIComponent(error)}`)
    return
  }
  if (!code) {
    res.redirect("/?gmail=error&message=missing_code")
    return
  }
  try {
    const host = req.headers.host as string | undefined
    const client = makeOAuthClient(host)
    const { tokens } = await client.getToken(code)
    if (!tokens.refresh_token) {
      res.redirect("/?gmail=error&message=no_refresh_token")
      return
    }
    // The refresh token travels back to the client via the URL fragment and is
    // stored locally (IndexedDB). The server keeps no state.
    res.redirect(`/#gmail_token=${encodeURIComponent(tokens.refresh_token)}`)
  } catch (err) {
    res.redirect(
      `/?gmail=error&message=${encodeURIComponent((err as Error).message)}`,
    )
  }
}
