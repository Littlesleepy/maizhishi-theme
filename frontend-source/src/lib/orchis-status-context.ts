import { createContext } from 'react'

export const OrchisStatusFlipContext = createContext<{
  flipped: boolean
  setFlipped: (value: boolean) => void
} | null>(null)
