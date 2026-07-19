export type ExpenseSource = "manual" | "email"

export interface Expense {
  id: string
  amount: number
  category: string
  description: string
  /** ISO date string (YYYY-MM-DD) of when the expense happened. */
  date: string
  source: ExpenseSource
  /** For email-imported expenses: the Gmail message id, to avoid duplicates. */
  emailId?: string
  createdAt: number
}

export interface Settings {
  key: string
  value: string
}

export type Period = "day" | "week" | "month"
