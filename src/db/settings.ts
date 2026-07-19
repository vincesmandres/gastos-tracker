import { db } from "./db"

export async function getSetting(key: string): Promise<string | undefined> {
  const row = await db.settings.get(key)
  return row?.value
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value })
}

export async function getCurrency(): Promise<string> {
  return (await getSetting("currency")) ?? "USD"
}

export async function setCurrency(code: string): Promise<void> {
  await setSetting("currency", code)
}
