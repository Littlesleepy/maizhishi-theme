import type { ReactNode } from 'react'

export interface WorkbenchExample {
  id: string
  name: string
  category: string
  source: string
  description: string
  states: { id: string; label: string; render: () => ReactNode }[]
  pages?: string[]
  assets?: string[]
  styles?: string[]
}
