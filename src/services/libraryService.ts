import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import type { DocumentData } from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage'
import { getFirebaseServices } from './firebase'
import {
  deleteLocalBookAttachment,
  getLocalBookAttachment,
  putLocalBookAttachment,
} from './localBookFiles'
import type {
  Book,
  BookAttachmentType,
  BookCoverTone,
  BookQuote,
  NewBook,
  ReaderProfile,
  ReadingSession,
  Shelf,
} from '../types/library'

function parseBook(id: string, value: DocumentData): Book {
  if (
    typeof value.title !== 'string' ||
    typeof value.author !== 'string' ||
    typeof value.totalPages !== 'number' ||
    typeof value.currentPage !== 'number' ||
    !['unread', 'reading', 'read'].includes(value.status)
  ) {
    throw new Error(`Kutubxonadagi ${id} kitob ma’lumoti noto‘g‘ri saqlangan.`)
  }

  const tones: BookCoverTone[] = ['forest', 'walnut', 'midnight', 'sage', 'wine']
  return {
    id,
    title: value.title,
    author: value.author,
    totalPages: value.totalPages,
    currentPage: value.currentPage,
    status: value.status,
    favorite: value.favorite === true,
    description: typeof value.description === 'string' ? value.description : '',
    isbn: typeof value.isbn === 'string' ? value.isbn : '',
    coverUrl: typeof value.coverUrl === 'string' ? value.coverUrl : '',
    coverPath: typeof value.coverPath === 'string' ? value.coverPath : '',
    coverTone: tones.includes(value.coverTone) ? value.coverTone : 'forest',
    shelfIds: Array.isArray(value.shelfIds)
      ? value.shelfIds.filter((item: unknown): item is string => typeof item === 'string')
      : [],
    attachmentUrl: typeof value.attachmentUrl === 'string' ? value.attachmentUrl : '',
    attachmentPath: typeof value.attachmentPath === 'string' ? value.attachmentPath : '',
    attachmentName: typeof value.attachmentName === 'string' ? value.attachmentName : '',
    attachmentType:
      value.attachmentType === 'pdf' || value.attachmentType === 'epub'
        ? value.attachmentType
        : '',
    readerBookmark: typeof value.readerBookmark === 'string' ? value.readerBookmark : '',
    readerFontSize:
      typeof value.readerFontSize === 'number' &&
      value.readerFontSize >= 12 &&
      value.readerFontSize <= 32
        ? value.readerFontSize
        : 18,
    readerTheme: value.readerTheme === 'dark' ? 'dark' : 'light',
    createdAt: typeof value.createdAt === 'number' ? value.createdAt : 0,
    updatedAt: typeof value.updatedAt === 'number' ? value.updatedAt : 0,
  }
}

async function userCollection(uid: string, name: string) {
  const { db } = await getFirebaseServices()
  return collection(db, 'users', uid, name)
}

export async function listBooks(uid: string): Promise<Book[]> {
  const booksQuery = query(await userCollection(uid, 'books'), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(booksQuery)
  return snapshot.docs.map((item) => parseBook(item.id, item.data()))
}

export async function getBook(uid: string, bookId: string): Promise<Book | null> {
  const { db } = await getFirebaseServices()
  const snapshot = await getDoc(doc(db, 'users', uid, 'books', bookId))
  return snapshot.exists() ? parseBook(snapshot.id, snapshot.data()) : null
}

export async function saveBook(
  uid: string,
  input: NewBook,
  coverFile?: File,
  attachmentFile?: File,
  removeAttachment = false,
): Promise<Book> {
  const { db, storage } = await getFirebaseServices()
  const bookId = input.id ?? crypto.randomUUID()
  const now = Date.now()
  let detectedAttachmentType: BookAttachmentType | undefined
  if (attachmentFile) {
    const extension = attachmentFile.name.split('.').pop()?.toLowerCase()
    if (extension !== 'pdf' && extension !== 'epub') {
      throw new Error('Kitob fayli PDF yoki EPUB formatida bo‘lishi kerak.')
    }
    detectedAttachmentType = extension
    const mimeMatches =
      detectedAttachmentType === 'pdf'
        ? ['', 'application/pdf', 'application/octet-stream'].includes(attachmentFile.type)
        : ['', 'application/epub+zip', 'application/zip', 'application/octet-stream'].includes(
            attachmentFile.type,
          )
    if (!mimeMatches) {
      throw new Error('Fayl kengaytmasi va turi bir-biriga mos emas.')
    }
    const maxBytes =
      detectedAttachmentType === 'pdf' ? 50 * 1024 * 1024 : 30 * 1024 * 1024
    if (attachmentFile.size > maxBytes) {
      throw new Error(
        `Kitob fayli ${detectedAttachmentType === 'pdf' ? '50' : '30'} MB dan oshmasligi kerak.`,
      )
    }
  }
  let coverUrl = input.coverUrl ?? ''
  let coverPath = input.coverPath ?? ''
  let attachmentUrl = input.attachmentUrl ?? ''
  let attachmentPath = input.attachmentPath ?? ''
  let attachmentName = input.attachmentName ?? ''
  let attachmentType: BookAttachmentType | '' = input.attachmentType ?? ''
  let previousLocalAttachment: Awaited<ReturnType<typeof getLocalBookAttachment>> = null
  let localAttachmentChanged = false

  if (coverFile) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(coverFile.type)) {
      throw new Error('Muqova uchun JPG, PNG yoki WebP rasm tanlang.')
    }
    if (coverFile.size > 5 * 1024 * 1024) {
      throw new Error('Muqova hajmi 5 MB dan oshmasligi kerak.')
    }
  }

  if (attachmentFile) {
    if (!detectedAttachmentType) {
      throw new Error('Kitob fayli turi aniqlanmadi.')
    }
    try {
      previousLocalAttachment = await getLocalBookAttachment(uid, bookId)
      await putLocalBookAttachment(uid, bookId, {
        blob: attachmentFile,
        name: attachmentFile.name,
        type: detectedAttachmentType,
      })
      localAttachmentChanged = true
    } catch (error) {
      throw error instanceof Error
        ? error
        : new Error('Kitob faylini brauzer xotirasiga saqlab bo‘lmadi.')
    }
    attachmentUrl = ''
    attachmentPath = ''
    attachmentName = attachmentFile.name
    attachmentType = detectedAttachmentType
  } else if (removeAttachment) {
    attachmentUrl = ''
    attachmentPath = ''
    attachmentName = ''
    attachmentType = ''
  }

  let uploadedCoverPath = ''
  let book: Book
  try {
    if (coverFile) {
      const newCoverPath = `users/${uid}/covers/${bookId}/${crypto.randomUUID()}`
      const coverRef = ref(storage, newCoverPath)
      await uploadBytes(coverRef, coverFile, { contentType: coverFile.type })
      uploadedCoverPath = newCoverPath
      coverPath = newCoverPath
      coverUrl = await getDownloadURL(coverRef)
    }

    book = {
      ...input,
      id: bookId,
      coverUrl,
      coverPath,
      attachmentUrl,
      attachmentPath,
      attachmentName,
      attachmentType,
      readerBookmark: input.readerBookmark ?? '',
      readerFontSize: input.readerFontSize ?? 18,
      readerTheme: input.readerTheme ?? 'light',
      createdAt: input.createdAt ?? now,
      updatedAt: now,
    }

    await setDoc(doc(db, 'users', uid, 'books', bookId), book)
  } catch (error) {
    const cleanupTasks: Promise<unknown>[] = []
    if (uploadedCoverPath) {
      cleanupTasks.push(deleteObject(ref(storage, uploadedCoverPath)))
    }
    if (localAttachmentChanged) {
      cleanupTasks.push(
        previousLocalAttachment
          ? putLocalBookAttachment(uid, bookId, previousLocalAttachment)
          : deleteLocalBookAttachment(uid, bookId),
      )
    }
    const cleanupResults = await Promise.allSettled(cleanupTasks)
    const cleanupErrors = cleanupResults.flatMap((result) =>
      result.status === 'rejected' ? [result.reason] : [],
    )
    if (cleanupErrors.length) {
      throw new AggregateError(
        [error, ...cleanupErrors],
        'Kitob saqlanmadi va ayrim yangi fayllarni tozalab bo‘lmadi.',
        { cause: error },
      )
    }
    throw error
  }

  if (removeAttachment) {
    await deleteLocalBookAttachment(uid, bookId)
  }
  if (coverFile && input.coverPath && input.coverPath !== coverPath) {
    await deleteObject(ref(storage, input.coverPath))
  }
  if (
    (attachmentFile || removeAttachment) &&
    input.attachmentPath &&
    input.attachmentPath !== attachmentPath
  ) {
    await deleteObject(ref(storage, input.attachmentPath))
  }
  return book
}

export async function deleteBook(uid: string, book: Book): Promise<void> {
  const { db, storage } = await getFirebaseServices()
  await deleteDoc(doc(db, 'users', uid, 'books', book.id))
  const paths = [book.coverPath, book.attachmentPath].filter(Boolean)
  const cleanupTasks = [
    deleteLocalBookAttachment(uid, book.id),
    ...paths.map((path) => deleteObject(ref(storage, path))),
  ]
  const results = await Promise.allSettled(cleanupTasks)
  const errors = results.flatMap((result) =>
    result.status === 'rejected' ? [result.reason] : [],
  )
  if (errors.length) {
    throw new AggregateError(errors, 'Kitob o‘chirildi, lekin ayrim fayllarni tozalab bo‘lmadi.', {
      cause: errors[0],
    })
  }
}

export async function listBookQuotes(uid: string): Promise<BookQuote[]> {
  const snapshot = await getDocs(
    query(await userCollection(uid, 'quotes'), orderBy('createdAt', 'desc')),
  )
  return snapshot.docs.map((item) => {
    const value = item.data()
    if (
      typeof value.bookId !== 'string' ||
      typeof value.text !== 'string' ||
      typeof value.note !== 'string' ||
      typeof value.createdAt !== 'number'
    ) {
      throw new Error(`Iqtibos ${item.id} ma’lumoti noto‘g‘ri saqlangan.`)
    }
    return {
      id: item.id,
      bookId: value.bookId,
      text: value.text,
      note: value.note,
      favorite: value.favorite === true,
      createdAt: value.createdAt,
    }
  })
}

export async function saveBookQuote(
  uid: string,
  quote: Omit<BookQuote, 'id' | 'createdAt'> & {
    id?: string
    createdAt?: number
  },
): Promise<BookQuote> {
  const text = quote.text.trim()
  const note = quote.note.trim()
  if (!quote.bookId || text.length === 0 || text.length > 700 || note.length > 400) {
    throw new Error('Iqtibos matni yoki izohi ruxsat etilgan hajmga mos emas.')
  }
  const { db } = await getFirebaseServices()
  const savedQuote: BookQuote = {
    ...quote,
    text,
    note,
    id: quote.id ?? crypto.randomUUID(),
    createdAt: quote.createdAt ?? Date.now(),
  }
  await setDoc(doc(db, 'users', uid, 'quotes', savedQuote.id), savedQuote)
  return savedQuote
}

export async function deleteBookQuote(uid: string, quoteId: string): Promise<void> {
  const { db } = await getFirebaseServices()
  await deleteDoc(doc(db, 'users', uid, 'quotes', quoteId))
}

export async function listShelves(uid: string): Promise<Shelf[]> {
  const snapshot = await getDocs(
    query(await userCollection(uid, 'shelves'), orderBy('createdAt', 'asc')),
  )
  return snapshot.docs.map((item) => {
    const value = item.data()
    if (typeof value.name !== 'string' || typeof value.plaque !== 'string') {
      throw new Error(`Javon ${item.id} ma’lumoti noto‘g‘ri saqlangan.`)
    }
    return {
      id: item.id,
      name: value.name,
      plaque: value.plaque,
      createdAt: typeof value.createdAt === 'number' ? value.createdAt : 0,
    }
  })
}

export async function saveShelf(
  uid: string,
  shelf: Omit<Shelf, 'createdAt'> & { createdAt?: number },
): Promise<Shelf> {
  const { db } = await getFirebaseServices()
  const savedShelf: Shelf = {
    ...shelf,
    createdAt: shelf.createdAt ?? Date.now(),
  }
  await setDoc(doc(db, 'users', uid, 'shelves', shelf.id), savedShelf)
  return savedShelf
}

export async function deleteShelf(uid: string, shelfId: string): Promise<void> {
  const { db } = await getFirebaseServices()
  const books = await getDocs(collection(db, 'users', uid, 'books'))
  const affectedBooks = books.docs.flatMap((book) => {
    const shelfIds: unknown = book.data().shelfIds
    if (!Array.isArray(shelfIds) || !shelfIds.includes(shelfId)) return []
    return [{ book, shelfIds: shelfIds.filter((id): id is string => typeof id === 'string') }]
  })

  await Promise.all(
    affectedBooks.map(({ book, shelfIds }) =>
      updateDoc(book.ref, {
        shelfIds: shelfIds.filter((id) => id !== shelfId),
        updatedAt: Date.now(),
      }),
    ),
  )
  await deleteDoc(doc(db, 'users', uid, 'shelves', shelfId))
}

export async function listReadingSessions(uid: string): Promise<ReadingSession[]> {
  const snapshot = await getDocs(
    query(await userCollection(uid, 'readingSessions'), orderBy('date', 'desc')),
  )
  return snapshot.docs.map((item) => {
    const value = item.data()
    if (
      typeof value.bookId !== 'string' ||
      typeof value.date !== 'number' ||
      typeof value.minutes !== 'number' ||
      typeof value.pagesRead !== 'number'
    ) {
      throw new Error(`Mutolaa qaydi ${item.id} ma’lumoti noto‘g‘ri saqlangan.`)
    }
    return {
      id: item.id,
      bookId: value.bookId,
      date: value.date,
      minutes: value.minutes,
      pagesRead: value.pagesRead,
      note: typeof value.note === 'string' ? value.note : '',
    }
  })
}

export async function saveReadingSession(
  uid: string,
  session: Omit<ReadingSession, 'id' | 'date'> & {
    id?: string
    date?: number
  },
): Promise<ReadingSession> {
  const { db } = await getFirebaseServices()
  const savedSession = {
    ...session,
    date: session.date ?? Date.now(),
    id: session.id ?? crypto.randomUUID(),
  }
  const bookRef = doc(db, 'users', uid, 'books', savedSession.bookId)
  const sessionRef = doc(db, 'users', uid, 'readingSessions', savedSession.id)
  await runTransaction(db, async (transaction) => {
    const bookSnapshot = await transaction.get(bookRef)
    if (!bookSnapshot.exists()) {
      throw new Error('Mutolaa qilinayotgan kitob kutubxonada topilmadi.')
    }

    const book = parseBook(bookSnapshot.id, bookSnapshot.data())
    if (
      !Number.isInteger(savedSession.minutes) ||
      savedSession.minutes < 1 ||
      !Number.isInteger(savedSession.pagesRead) ||
      savedSession.pagesRead < 0 ||
      savedSession.pagesRead > book.totalPages - book.currentPage
    ) {
      throw new Error('Mutolaa qaydi kitobning qolgan sahifalari yoki vaqtiga mos emas.')
    }
    const currentPage = Math.min(
      book.totalPages,
      book.currentPage + savedSession.pagesRead,
    )
    transaction.set(sessionRef, savedSession)
    transaction.update(bookRef, {
      currentPage,
      status: currentPage >= book.totalPages ? 'read' : 'reading',
      updatedAt: Date.now(),
    })
  })
  return savedSession
}

export async function getReaderProfile(uid: string): Promise<ReaderProfile | null> {
  const { db } = await getFirebaseServices()
  const snapshot = await getDoc(doc(db, 'users', uid, 'profile', 'main'))
  if (!snapshot.exists()) return null
  const value = snapshot.data()
  if (
    typeof value.displayName !== 'string' ||
    typeof value.email !== 'string' ||
    typeof value.dailyGoalMinutes !== 'number'
  ) {
    throw new Error('Profil ma’lumoti noto‘g‘ri saqlangan.')
  }
  return {
    displayName: value.displayName,
    email: value.email,
    dailyGoalMinutes: value.dailyGoalMinutes,
    bio: typeof value.bio === 'string' ? value.bio : '',
  }
}

export async function saveReaderProfile(
  uid: string,
  profile: ReaderProfile,
): Promise<void> {
  const { db } = await getFirebaseServices()
  await setDoc(doc(db, 'users', uid, 'profile', 'main'), profile, { merge: true })
}
