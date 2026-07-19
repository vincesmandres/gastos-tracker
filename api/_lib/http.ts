// Minimal request/response typings compatible with Vercel's Node.js runtime,
// so we don't need to pull in the heavy (and vuln-prone) @vercel/node dev types.

export interface ApiRequest {
  method?: string
  query: Record<string, string | string[] | undefined>
  body: unknown
  headers: Record<string, string | string[] | undefined>
}

export interface ApiResponse {
  status(code: number): ApiResponse
  json(body: unknown): void
  send(body: string): void
  setHeader(name: string, value: string): void
  redirect(url: string): void
  redirect(status: number, url: string): void
}

export function readString(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0]
  return value ?? undefined
}
