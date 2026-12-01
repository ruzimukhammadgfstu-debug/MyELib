import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from './auth-context'
import type {
  Book,
  BookQuote,
  NewBook,
  ReaderProfile,
  ReadingSession,
  Shelf,
} from '../types/library'
import { LibraryContext } from './library-context'

async function loadLibraryData(uid: string) {
  const service = await import('../services/libraryService')
  const [books, shelves, sessions, profile, quotes, publicQuotes] = await Promise.all([
    service.listBooks(uid),
    service.listShelves(uid),
    service.listReadingSessions(uid),
    service.getReaderProfile(uid),
    service.listBookQuotes(uid),
    service.listPublicBookQuotes(uid),
  ])
  return { books, shelves, sessions, profile, quotes, publicQuotes }
}

async function mutateAndRefresh<T>(
  mutation: () => Promise<T>,
  refresh: () => Promise<void>,
): Promise<T> {
  const outcome = await mutation().then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  )

  try {
    await refresh()
  } catch (refreshError) {
    if (!outcome.ok) {
      throw new AggregateError(
        [outcome.error, refreshError],
        'O‘zgarish bajarildi yoki bajarilmagan bo‘lishi mumkin; kutubxonani yangilab bo‘lmadi.',
        { cause: refreshError },
      )
    }
    throw refreshError
  }

  if (!outcome.ok) throw outcome.error
  return outcome.value
}

interface LibraryProviderProps {
  children: ReactNode
}

export function LibraryProvider({ children }: LibraryProviderProps) {
  const { user } = useAuth()
  const [books, setBooks] = useState<Book[]>([])
  const [shelves, setShelves] = useState<Shelf[]>([])
  const [sessions, setSessions] = useState<ReadingSession[]>([])
  const [quotes, setQuotes] = useState<BookQuote[]>([])
  const [publicQuotes, setPublicQuotes] = useState<BookQuote[]>([])
  const [profile, setProfile] = useState<ReaderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const refresh = useCallback(async () => {
    if (!user) {
      setBooks([])
      setShelves([])
      setSessions([])
      setQuotes([])
      setPublicQuotes([])
      setProfile(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await loadLibraryData(user.uid)
      setBooks(data.books)
      setShelves(data.shelves)
      setSessions(data.sessions)
      setQuotes(data.quotes)
      setPublicQuotes(data.publicQuotes)
      setProfile(data.profile)
    } catch (loadError) {
      const normalizedError =
        loadError instanceof Error
          ? loadError
          : new Error('Kutubxona ma’lumotlarini yuklab bo‘lmadi.')
      setError(normalizedError)
      throw normalizedError
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true

    async function load() {
      if (!user) {
        setBooks([])
        setShelves([])
        setSessions([])
        setQuotes([])
        setPublicQuotes([])
        setProfile(null)
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)
      try {
        const data = await loadLibraryData(user.uid)
        if (!active) return
        setBooks(data.books)
        setShelves(data.shelves)
        setSessions(data.sessions)
        setQuotes(data.quotes)
        setPublicQuotes(data.publicQuotes)
        setProfile(data.profile)
      } catch (loadError) {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError
            : new Error('Kutubxona ma’lumotlarini yuklab bo‘lmadi.'),
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [user])

  const saveBook = useCallback(
    async (
      book: NewBook,
      cover?: File,
      attachment?: File,
      removeAttachment = false,
      scanImages?: { front?: File; spine?: File; back?: File },
    ) => {
      if (!user) throw new Error('Kitobni saqlash uchun tizimga kiring.')
      const { saveBook: saveBookRecord } = await import('../services/libraryService')
      return mutateAndRefresh(
        () =>
          saveBookRecord(
            user.uid,
            book,
            cover,
            attachment,
            removeAttachment,
            scanImages,
          ),
        refresh,
      )
    },
    [refresh, user],
  )

  const deleteBook = useCallback(
    async (book: Book) => {
      if (!user) throw new Error('Kitobni o‘chirish uchun tizimga kiring.')
      const { deleteBook: deleteBookRecord } = await import('../services/libraryService')
      await mutateAndRefresh(
        () => deleteBookRecord(user.uid, book),
        refresh,
      )
    },
    [refresh, user],
  )

  const saveShelf = useCallback(
    async (shelf: Omit<Shelf, 'createdAt'> & { createdAt?: number }) => {
      if (!user) throw new Error('Javonni saqlash uchun tizimga kiring.')
      const { saveShelf: saveShelfRecord } = await import('../services/libraryService')
      await mutateAndRefresh(
        () => saveShelfRecord(user.uid, shelf),
        refresh,
      )
    },
    [refresh, user],
  )

  const deleteShelf = useCallback(
    async (shelfId: string) => {
      if (!user) throw new Error('Javonni o‘chirish uchun tizimga kiring.')
      const { deleteShelf: deleteShelfRecord } = await import('../services/libraryService')
      await mutateAndRefresh(
        () => deleteShelfRecord(user.uid, shelfId),
        refresh,
      )
    },
    [refresh, user],
  )

  const saveSession = useCallback(
    async (
      session: Omit<ReadingSession, 'id' | 'date'> & {
        id?: string
        date?: number
      },
    ) => {
      if (!user) throw new Error('Mutolaani qayd etish uchun tizimga kiring.')
      const { saveReadingSession } = await import('../services/libraryService')
      await mutateAndRefresh(
        () => saveReadingSession(user.uid, session),
        refresh,
      )
    },
    [refresh, user],
  )

  const saveProfile = useCallback(
    async (profile: ReaderProfile) => {
      if (!user) throw new Error('Profilni saqlash uchun tizimga kiring.')
      const { saveReaderProfile } = await import('../services/libraryService')
      await saveReaderProfile(user.uid, profile)
      setProfile(profile)
    },
    [user],
  )

  const saveQuote = useCallback(
    async (
      quote: Omit<BookQuote, 'id' | 'createdAt'> & {
        id?: string
        createdAt?: number
      },
    ) => {
      if (!user) throw new Error('Iqtibosni saqlash uchun tizimga kiring.')
      const { saveBookQuote } = await import('../services/libraryService')
      return mutateAndRefresh(
        () =>
          saveBookQuote(
            user.uid,
            quote,
            user.displayName?.trim() || user.email?.split('@')[0] || 'Kitobxon',
          ),
        refresh,
      )
    },
    [refresh, user],
  )

  const toggleQuoteReaction = useCallback(
    async (quoteId: string) => {
      if (!user) throw new Error('Reaksiya bildirish uchun tizimga kiring.')
      const { togglePublicQuoteReaction } = await import('../services/libraryService')
      const result = await togglePublicQuoteReaction(user.uid, quoteId)
      setPublicQuotes((current) =>
        current.map((quote) =>
          quote.id === quoteId
            ? { ...quote, likeCount: result.likeCount, likedByMe: result.liked }
            : quote,
        ),
      )
      return result
    },
    [user],
  )

  const listQuoteComments = useCallback(async (quoteId: string) => {
    const { listPublicQuoteComments } = await import('../services/libraryService')
    return listPublicQuoteComments(quoteId)
  }, [])

  const addQuoteComment = useCallback(
    async (quoteId: string, text: string, parentId?: string) => {
      if (!user) throw new Error('Izoh yozish uchun tizimga kiring.')
      const { addPublicQuoteComment } = await import('../services/libraryService')
      return addPublicQuoteComment(
        user.uid,
        user.displayName?.trim() || user.email?.split('@')[0] || 'Kitobxon',
        quoteId,
        text,
        parentId,
      )
    },
    [user],
  )

  const deleteQuote = useCallback(
    async (quoteId: string) => {
      if (!user) throw new Error('Iqtibosni o‘chirish uchun tizimga kiring.')
      const { deleteBookQuote } = await import('../services/libraryService')
      await mutateAndRefresh(
        () => deleteBookQuote(user.uid, quoteId),
        refresh,
      )
    },
    [refresh, user],
  )

  const value = useMemo(
    () => ({
      books,
      shelves,
      sessions,
      quotes,
      publicQuotes,
      profile,
      loading,
      error,
      refresh,
      saveBook,
      deleteBook,
      saveShelf,
      deleteShelf,
      saveSession,
      saveQuote,
      deleteQuote,
      toggleQuoteReaction,
      listQuoteComments,
      addQuoteComment,
      saveProfile,
    }),
    [
      books,
      quotes,
      publicQuotes,
      deleteBook,
      deleteShelf,
      error,
      loading,
      refresh,
      saveBook,
      saveProfile,
      saveSession,
      saveQuote,
      deleteQuote,
      toggleQuoteReaction,
      listQuoteComments,
      addQuoteComment,
      saveShelf,
      sessions,
      shelves,
      profile,
    ],
  )

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}
