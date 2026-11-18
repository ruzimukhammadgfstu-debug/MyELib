export type BookChatMode = 'literary' | 'roleplay'

export interface BookChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
  status: 'sending' | 'sent' | 'failed' | 'waiting-for-ai'
}

export interface BookChat {
  id: string
  title: string
  mode: BookChatMode
  character: string
  createdAt: number
  updatedAt: number
  messages: BookChatMessage[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isChatMessage(value: unknown): value is BookChatMessage {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (value.role === 'user' || value.role === 'assistant') &&
    typeof value.content === 'string' &&
    typeof value.createdAt === 'number' &&
    (value.status === 'sending' ||
      value.status === 'sent' ||
      value.status === 'failed' ||
      value.status === 'waiting-for-ai') &&
    (value.role === 'user' || value.status === 'sent')
  )
}

function isBookChat(value: unknown): value is BookChat {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    (value.mode === 'literary' || value.mode === 'roleplay') &&
    typeof value.character === 'string' &&
    typeof value.createdAt === 'number' &&
    typeof value.updatedAt === 'number' &&
    Array.isArray(value.messages) &&
    value.messages.every(isChatMessage)
  )
}

function storageKey(userId: string, bookId: string) {
  return `elib:book-ai-chats:v1:${userId}:${bookId}`
}

export function readBookChats(userId: string, bookId: string): BookChat[] {
  const stored = window.localStorage.getItem(storageKey(userId, bookId))
  if (!stored) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch {
    throw new Error('Suhbatlar tarixi buzilgan formatda. Uni qayta saqlab bo‘lmadi.')
  }

  if (!Array.isArray(parsed) || !parsed.every(isBookChat)) {
    throw new Error('Suhbatlar tarixining formati yaroqsiz.')
  }

  return parsed.sort((a, b) => b.updatedAt - a.updatedAt)
}

export function writeBookChats(
  userId: string,
  bookId: string,
  chats: BookChat[],
) {
  window.localStorage.setItem(storageKey(userId, bookId), JSON.stringify(chats))
}
