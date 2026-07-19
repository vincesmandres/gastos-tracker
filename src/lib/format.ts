import { getCurrency } from "@/db/settings"

let currencyCode = "USD"

export function setCurrencyCode(code: string) {
  currencyCode = code
}

export async function initCurrency() {
  currencyCode = await getCurrency()
}

export function formatMoney(amount: number): string {
  try {
    return new Intl.NumberFormat("es", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currencyCode}`
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00")
  return new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d)
}
