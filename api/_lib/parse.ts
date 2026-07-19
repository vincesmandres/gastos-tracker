// Heuristic parser for bank notification emails. Bank formats vary a lot, so we
// extract a monetary amount and a likely merchant from the subject/body text.

export interface ParsedExpense {
  amount: number
  description: string
  date: string
  emailId: string
}

// Matches amounts like: $1,234.56 | USD 45.00 | 45,00 € | 1.234,56
const AMOUNT_REGEX =
  /(?:USD|EUR|MXN|COP|ARS|CLP|PEN|\$|€|£)\s?([0-9][0-9.,]*[0-9]|[0-9])/i

/** Normalize a locale-formatted number string into a JS number. */
export function parseAmount(raw: string): number | null {
  let s = raw.trim()
  const hasComma = s.includes(",")
  const hasDot = s.includes(".")
  if (hasComma && hasDot) {
    // The last separator is the decimal one.
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".")
    } else {
      s = s.replace(/,/g, "")
    }
  } else if (hasComma) {
    // Treat comma as decimal only when it looks like cents (2 trailing digits).
    s = /,\d{2}$/.test(s) ? s.replace(",", ".") : s.replace(/,/g, "")
  }
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function extractAmount(text: string): number | null {
  const m = text.match(AMOUNT_REGEX)
  if (!m) return null
  return parseAmount(m[1])
}

// Common patterns: "compra en COMERCIO", "en COMERCIO por", "Comercio: X"
const MERCHANT_REGEXES = [
  /(?:compra|pago|cargo|consumo)\s+(?:en|a)\s+([A-Za-z0-9&.\-\s]{3,40}?)(?:\s+por|\s+el|\s+por un|\.|,|$)/i,
  /comercio[:\s]+([A-Za-z0-9&.\-\s]{3,40}?)(?:\.|,|$)/i,
]

export function extractMerchant(text: string, fallback: string): string {
  for (const re of MERCHANT_REGEXES) {
    const m = text.match(re)
    if (m && m[1]) return m[1].trim().replace(/\s+/g, " ")
  }
  return fallback
}
