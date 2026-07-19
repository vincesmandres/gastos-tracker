export interface Category {
  id: string
  label: string
  emoji: string
  /** Tailwind color for charts/badges (hex). */
  color: string
}

export const CATEGORIES: Category[] = [
  { id: "comida", label: "Comida", emoji: "🍔", color: "#f97316" },
  { id: "transporte", label: "Transporte", emoji: "🚗", color: "#3b82f6" },
  { id: "hogar", label: "Hogar", emoji: "🏠", color: "#8b5cf6" },
  { id: "servicios", label: "Servicios", emoji: "💡", color: "#eab308" },
  { id: "salud", label: "Salud", emoji: "💊", color: "#ef4444" },
  { id: "ocio", label: "Ocio", emoji: "🎮", color: "#ec4899" },
  { id: "compras", label: "Compras", emoji: "🛍️", color: "#14b8a6" },
  { id: "educacion", label: "Educación", emoji: "📚", color: "#6366f1" },
  { id: "otros", label: "Otros", emoji: "📦", color: "#64748b" },
]

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
)

export function getCategory(id: string): Category {
  return CATEGORY_MAP[id] ?? CATEGORY_MAP.otros
}
