import { createContext, useContext } from 'react'
import type {
  Book,
  BookQuote,
  NewBook,
  ReaderProfile,
  ReadingSession,
  Shelf,
} from '../types/library'

export interface LibraryContextValue {
  books: Book[]
  shelves: Shelf[]
  sessions: ReadingSession[]
  quotes: BookQuote[]
  profile: ReaderProfile | null
  loading: boolean
  error: Error | null
  refresh: () => Promise<void>
  saveBook: (
    book: NewBook,
    cover?: File,
    attachment?: File,
    removeAttachment?: boolean,
  ) => Promise<Book>
  deleteBook: (book: Book) => Promise<void>
  saveShelf: (shelf: Omit<Shelf, 'createdAt'> & { createdAt?: number }) => Promise<void>
  deleteShelf: (shelfId: string) => Promise<void>
  saveSession: (
    session: Omit<ReadingSession, 'id' | 'date'> & { id?: string; date?: number },
  ) => Promise<void>
  saveQuote: (
    quote: Omit<BookQuote, 'id' | 'createdAt'> & {
      id?: string
      createdAt?: number
    },
  ) => Promise<BookQuote>
  deleteQuote: (quoteId: string) => Promise<void>
  saveProfile: (profile: ReaderProfile) => Promise<void>
}

export const LibraryContext = createContext<LibraryContextValue | null>(null)

export function useLibrary() {
  const context = useContext(LibraryContext)
  if (!context) {
    throw new Error('useLibrary LibraryProvider ichida ishlatilishi kerak.')
  }
  return context
}
