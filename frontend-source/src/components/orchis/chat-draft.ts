import { createContext, type RefObject } from 'react'
export interface ChatDraft {
  chatDraft: string
  setChatDraft: (s: string) => void
  chatDraftRevision: RefObject<number>
  chatPending: boolean
  setChatPending: (b: boolean) => void
}
export const ChatDraftContext = createContext<ChatDraft | null>(null)
