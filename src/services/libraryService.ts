import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import type { DocumentData } from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage'
import type { FirebaseStorage } from 'firebase/storage'
import { getFirebaseServices } from './firebase'
import {
  deleteLocalBookAttachment,
  getLocalBookAttachment,
  putLocalBookAttachment,
} from './localBookFiles'
import { estimateBookDimensions } from '../utils/bookDimensions'
import {
  deleteLocalBookImage,
  isLocalBookImageReference,
  saveLocalBookImage,
} from './localBookImages'
import type {
  Book,
  BookAttachmentType,
  BookCoverTone,
  BookQuote,
  NewBook,
  PublicQuoteComment,
  ReaderProfile,
  ReadingSession,
  Shelf,
} from '../types/library'

async function deleteStoragePath(storage: FirebaseStorage, path: string): Promise<void> {
  try {
    await deleteObject(ref(storage, path))
  } catch (error) {
    console.warn('Firebase Storage faylini keyinroq tozalash kerak:', path, error)
  }
}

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
  const pages =
    typeof value.pages === 'number' &&
    Number.isFinite(value.pages) &&
    value.pages > 0
      ? value.pages
      : value.totalPages
  const estimatedDimensions = estimateBookDimensions(pages, id)
  return {
    id,
    title: value.title,
    author: value.author,
    pages,
    totalPages: value.totalPages,
    spineWidth:
      typeof value.spineWidth === 'number' &&
      Number.isFinite(value.spineWidth) &&
      value.spineWidth > 0
        ? value.spineWidth
        : estimatedDimensions.width,
    spineHeight:
      typeof value.spineHeight === 'number' &&
      Number.isFinite(value.spineHeight) &&
      value.spineHeight > 0
        ? value.spineHeight
        : estimatedDimensions.height,
    dimensionsOverridden: value.dimensionsOverridden === true,
    currentPage: value.currentPage,
    status: value.status,
    favorite: value.favorite === true,
    description: typeof value.description === 'string' ? value.description : '',
    isbn: typeof value.isbn === 'string' ? value.isbn : '',
    coverUrl: typeof value.coverUrl === 'string' ? value.coverUrl : '',
    coverPath: typeof value.coverPath === 'string' ? value.coverPath : '',
    frontCoverUrl: typeof value.frontCoverUrl === 'string' ? value.frontCoverUrl : '',
    frontCoverPath: typeof value.frontCoverPath === 'string' ? value.frontCoverPath : '',
    spineCoverUrl: typeof value.spineCoverUrl === 'string' ? value.spineCoverUrl : '',
    spineCoverPath: typeof value.spineCoverPath === 'string' ? value.spineCoverPath : '',
    backCoverUrl: typeof value.backCoverUrl === 'string' ? value.backCoverUrl : '',
    backCoverPath: typeof value.backCoverPath === 'string' ? value.backCoverPath : '',
    publisher: typeof value.publisher === 'string' ? value.publisher : '',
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
  scanImages?: { front?: File; spine?: File; back?: File },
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
  let frontCoverUrl = input.frontCoverUrl ?? ''
  let frontCoverPath = input.frontCoverPath ?? ''
  let spineCoverUrl = input.spineCoverUrl ?? ''
  let spineCoverPath = input.spineCoverPath ?? ''
  let backCoverUrl = input.backCoverUrl ?? ''
  let backCoverPath = input.backCoverPath ?? ''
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
  const newLocalImageReferences: string[] = []
  let book: Book
  try {
    if (coverFile && scanImages?.front === coverFile) {
      frontCoverUrl = await saveLocalBookImage(uid, bookId, 'front', coverFile)
      newLocalImageReferences.push(frontCoverUrl)
      frontCoverPath = ''
      coverUrl = frontCoverUrl
      coverPath = ''
    } else if (coverFile) {
      const newCoverPath = `users/${uid}/covers/${bookId}/${crypto.randomUUID()}`
      try {
        const coverRef = ref(storage, newCoverPath)
        await uploadBytes(coverRef, coverFile, { contentType: coverFile.type })
        uploadedCoverPath = newCoverPath
        coverPath = newCoverPath
        coverUrl = await getDownloadURL(coverRef)
      } catch {
        if (uploadedCoverPath) {
          await deleteStoragePath(storage, uploadedCoverPath)
          uploadedCoverPath = ''
        }
        coverUrl = await saveLocalBookImage(uid, bookId, 'cover', coverFile)
        newLocalImageReferences.push(coverUrl)
        coverPath = ''
      }
    }

    for (const scan of [
      { kind: 'front', file: scanImages?.front },
      { kind: 'spine', file: scanImages?.spine },
      { kind: 'back', file: scanImages?.back },
    ] as const) {
      if (!scan.file) continue
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(scan.file.type)) {
        throw new Error(`${scan.kind} skan rasmi JPG, PNG yoki WebP bo‘lishi kerak.`)
      }
      if (scan.file.size > 8 * 1024 * 1024) {
        throw new Error(`${scan.kind} skan rasmining hajmi 8 MB dan oshmasligi kerak.`)
      }
      const localReference =
        scan.kind === 'front' && scan.file === coverFile && frontCoverUrl
          ? frontCoverUrl
          : await saveLocalBookImage(uid, bookId, scan.kind, scan.file)
      if (localReference !== frontCoverUrl || scan.kind !== 'front') {
        newLocalImageReferences.push(localReference)
      }
      const downloadUrl = localReference
      if (scan.kind === 'front') {
        frontCoverUrl = downloadUrl
        frontCoverPath = ''
      } else if (scan.kind === 'spine') {
        spineCoverUrl = downloadUrl
        spineCoverPath = ''
      } else {
        backCoverUrl = downloadUrl
        backCoverPath = ''
      }
    }

    book = {
      ...input,
      id: bookId,
      coverUrl,
      coverPath,
      frontCoverUrl,
      frontCoverPath,
      spineCoverUrl,
      spineCoverPath,
      backCoverUrl,
      backCoverPath,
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
    for (const imageReference of newLocalImageReferences) {
      cleanupTasks.push(deleteLocalBookImage(imageReference))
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
  if (
    coverFile &&
    input.coverPath &&
    input.coverPath !== coverPath &&
    !isLocalBookImageReference(input.coverPath)
  ) {
    await deleteStoragePath(storage, input.coverPath)
  }
  const previousLocalImageReferences = [input.coverUrl].filter(
    (value): value is string =>
      typeof value === 'string' &&
      isLocalBookImageReference(value) &&
      ![coverUrl, frontCoverUrl, spineCoverUrl, backCoverUrl].includes(value),
  )
  for (const reference of previousLocalImageReferences) {
    await deleteLocalBookImage(reference)
  }
  const previousScanPaths = [
    input.frontCoverPath,
    input.spineCoverPath,
    input.backCoverPath,
  ].filter((path): path is string => !!path)
  const retainedScanPaths = new Set([frontCoverPath, spineCoverPath, backCoverPath])
  for (const oldPath of previousScanPaths) {
    if (!retainedScanPaths.has(oldPath)) {
      await deleteStoragePath(storage, oldPath)
    }
  }
  const retainedScanUrls = new Set([frontCoverUrl, spineCoverUrl, backCoverUrl])
  for (const oldUrl of [input.frontCoverUrl, input.spineCoverUrl, input.backCoverUrl]) {
    if (
      oldUrl &&
      isLocalBookImageReference(oldUrl) &&
      !retainedScanUrls.has(oldUrl)
    ) {
      await deleteLocalBookImage(oldUrl)
    }
  }
  if (
    (attachmentFile || removeAttachment) &&
    input.attachmentPath &&
    input.attachmentPath !== attachmentPath
  ) {
    await deleteStoragePath(storage, input.attachmentPath)
  }
  return book
}

export async function deleteBook(uid: string, book: Book): Promise<void> {
  const { db, storage } = await getFirebaseServices()
  await deleteDoc(doc(db, 'users', uid, 'books', book.id))
  const paths = [
    book.coverPath,
    book.attachmentPath,
    book.frontCoverPath,
    book.spineCoverPath,
    book.backCoverPath,
  ].filter(
    (path): path is string => !!path && !isLocalBookImageReference(path),
  )
  const localImages = [
    book.coverUrl,
    book.frontCoverUrl,
    book.spineCoverUrl,
    book.backCoverUrl,
  ].filter(
    (reference): reference is string =>
      typeof reference === 'string' && isLocalBookImageReference(reference),
  )
  const cleanupTasks = [
    deleteLocalBookAttachment(uid, book.id),
    ...localImages.map((reference) => deleteLocalBookImage(reference)),
    ...paths.map((path) => deleteStoragePath(storage, path)),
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
      typeof value.text !== 'string' ||
      typeof value.createdAt !== 'number'
    ) {
      throw new Error(`Iqtibos ${item.id} ma’lumoti noto‘g‘ri saqlangan.`)
    }
    return {
      id: item.id,
      bookId: typeof value.bookId === 'string' ? value.bookId : '',
      bookTitle: typeof value.bookTitle === 'string' ? value.bookTitle : '',
      bookAuthor: typeof value.bookAuthor === 'string' ? value.bookAuthor : '',
      text: value.text,
      tags: normalizeQuoteTags(value.tags),
      note: typeof value.note === 'string' ? value.note : '',
      favorite: value.favorite === true,
      createdAt: value.createdAt,
      visibility: value.visibility === 'public' ? 'public' : 'private',
      pageNumber:
        typeof value.pageNumber === 'number' && value.pageNumber > 0
          ? value.pageNumber
          : undefined,
      presentation: value.presentation === 'journal' ? 'journal' : 'card',
      ownerId: typeof value.ownerId === 'string' ? value.ownerId : uid,
      ownerName: typeof value.ownerName === 'string' ? value.ownerName : '',
    }
  })
}

export async function listPublicBookQuotes(uid: string): Promise<BookQuote[]> {
  const { db } = await getFirebaseServices()
  const snapshot = await getDocs(
    query(collection(db, 'publicQuotes'), where('visibility', '==', 'public')),
  )
  const publicQuotes = await Promise.all(
    snapshot.docs.map(async (item) => {
      const value = item.data()
      if (
        typeof value.text !== 'string' ||
        typeof value.createdAt !== 'number'
      ) {
        throw new Error(`Ommaviy iqtibos ${item.id} ma’lumoti noto‘g‘ri saqlangan.`)
      }
      const reactions = collection(db, 'publicQuotes', item.id, 'reactions')
      const [reactionCount, myReaction] = await Promise.all([
        getCountFromServer(reactions),
        getDoc(doc(reactions, uid)),
      ])
      return {
        id: item.id,
        bookId: typeof value.bookId === 'string' ? value.bookId : '',
        bookTitle: typeof value.bookTitle === 'string' ? value.bookTitle : '',
        bookAuthor: typeof value.bookAuthor === 'string' ? value.bookAuthor : '',
        text: value.text,
        tags: normalizeQuoteTags(value.tags),
        note: typeof value.note === 'string' ? value.note : '',
        favorite: value.favorite === true,
        createdAt: value.createdAt,
        visibility: 'public' as const,
        pageNumber:
          typeof value.pageNumber === 'number' && value.pageNumber > 0
            ? value.pageNumber
            : undefined,
        presentation: value.presentation === 'journal' ? 'journal' as const : 'card' as const,
        ownerId: typeof value.ownerId === 'string' ? value.ownerId : '',
        ownerName: typeof value.ownerName === 'string' ? value.ownerName : 'Kitobxon',
        likeCount: reactionCount.data().count,
        likedByMe: myReaction.exists(),
      }
    }),
  )
  return publicQuotes.sort((left, right) => right.createdAt - left.createdAt)
}

function normalizeQuoteTags(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const tags = new Map<string, string>()
  for (const candidate of value) {
    if (typeof candidate !== 'string') continue
    const tag = candidate.trim().replace(/^#+/, '').slice(0, 32)
    if (!tag) continue
    const key = tag.toLowerCase()
    if (!tags.has(key)) tags.set(key, key)
    if (tags.size === 12) break
  }
  return [...tags.values()]
}

export async function saveBookQuote(
  uid: string,
  quote: Omit<BookQuote, 'id' | 'createdAt'> & {
    id?: string
    createdAt?: number
  },
  ownerName = 'Kitobxon',
): Promise<BookQuote> {
  const text = quote.text.trim()
  const note = typeof quote.note === 'string' ? quote.note.trim() : ''
  if (
    text.length === 0 ||
    text.length > 700 ||
    note.length > 400 ||
    (quote.pageNumber !== undefined &&
      (!Number.isInteger(quote.pageNumber) || quote.pageNumber < 1))
  ) {
    throw new Error('Iqtibos matni yoki izohi ruxsat etilgan hajmga mos emas.')
  }
  const { db } = await getFirebaseServices()
  const id = quote.id ?? crypto.randomUUID()
  const savedQuote: BookQuote = {
    id,
    bookId: quote.bookId ?? '',
    bookTitle: quote.bookTitle?.trim() ?? '',
    bookAuthor: quote.bookAuthor?.trim() ?? '',
    text,
    tags: normalizeQuoteTags(quote.tags),
    note,
    createdAt: quote.createdAt ?? Date.now(),
    favorite: quote.favorite === true,
    visibility: quote.visibility === 'public' ? 'public' : 'private',
    ...(quote.pageNumber !== undefined ? { pageNumber: quote.pageNumber } : {}),
    presentation: quote.presentation === 'journal' ? 'journal' : 'card',
    ownerId: uid,
    ownerName,
  }
  const batch = writeBatch(db)
  batch.set(doc(db, 'users', uid, 'quotes', savedQuote.id), savedQuote)
  const publicQuoteRef = doc(db, 'publicQuotes', savedQuote.id)
  if (savedQuote.visibility === 'public') {
    batch.set(publicQuoteRef, { ...savedQuote, note: '', favorite: false })
  } else {
    batch.delete(publicQuoteRef)
  }
  await batch.commit()
  return savedQuote
}

export async function deleteBookQuote(uid: string, quoteId: string): Promise<void> {
  const { db } = await getFirebaseServices()
  const batch = writeBatch(db)
  batch.delete(doc(db, 'users', uid, 'quotes', quoteId))
  batch.delete(doc(db, 'publicQuotes', quoteId))
  await batch.commit()
}

export async function togglePublicQuoteReaction(
  uid: string,
  quoteId: string,
): Promise<{ liked: boolean; likeCount: number }> {
  const { db } = await getFirebaseServices()
  const quoteRef = doc(db, 'publicQuotes', quoteId)
  const reactionRef = doc(db, 'publicQuotes', quoteId, 'reactions', uid)
  const liked = await runTransaction(db, async (transaction) => {
    const [quoteSnapshot, reactionSnapshot] = await Promise.all([
      transaction.get(quoteRef),
      transaction.get(reactionRef),
    ])
    if (!quoteSnapshot.exists() || quoteSnapshot.data().visibility !== 'public') {
      throw new Error('Bu iqtibos ommaviy emas yoki o‘chirilgan.')
    }
    if (reactionSnapshot.exists()) {
      transaction.delete(reactionRef)
      return false
    }
    transaction.set(reactionRef, { uid, createdAt: Date.now() })
    return true
  })
  const count = await getCountFromServer(
    collection(db, 'publicQuotes', quoteId, 'reactions'),
  )
  return { liked, likeCount: count.data().count }
}

export async function listPublicQuoteComments(
  quoteId: string,
): Promise<PublicQuoteComment[]> {
  const { db } = await getFirebaseServices()
  const snapshot = await getDocs(
    query(
      collection(db, 'publicQuotes', quoteId, 'comments'),
      orderBy('createdAt', 'asc'),
    ),
  )
  return snapshot.docs.map((item) => {
    const value = item.data()
    if (
      typeof value.authorId !== 'string' ||
      typeof value.authorName !== 'string' ||
      typeof value.text !== 'string' ||
      typeof value.createdAt !== 'number'
    ) {
      throw new Error(`Iqtibos izohi ${item.id} ma’lumoti noto‘g‘ri saqlangan.`)
    }
    return {
      id: item.id,
      quoteId,
      authorId: value.authorId,
      authorName: value.authorName,
      text: value.text,
      parentId: typeof value.parentId === 'string' ? value.parentId : undefined,
      createdAt: value.createdAt,
    }
  })
}

export async function addPublicQuoteComment(
  uid: string,
  ownerName: string,
  quoteId: string,
  text: string,
  parentId?: string,
): Promise<PublicQuoteComment> {
  const normalizedText = text.trim()
  if (!normalizedText || normalizedText.length > 500) {
    throw new Error('Izoh 1 dan 500 belgigacha bo‘lishi kerak.')
  }
  const { db } = await getFirebaseServices()
  const quoteRef = doc(db, 'publicQuotes', quoteId)
  const quoteSnapshot = await getDoc(quoteRef)
  if (!quoteSnapshot.exists() || quoteSnapshot.data().visibility !== 'public') {
    throw new Error('Bu iqtibos ommaviy emas yoki o‘chirilgan.')
  }
  const comment: PublicQuoteComment = {
    id: crypto.randomUUID(),
    quoteId,
    authorId: uid,
    authorName: ownerName || 'Kitobxon',
    text: normalizedText,
    ...(parentId ? { parentId } : {}),
    createdAt: Date.now(),
  }
  const commentData: Omit<PublicQuoteComment, 'id'> = {
    quoteId: comment.quoteId,
    authorId: comment.authorId,
    authorName: comment.authorName,
    text: comment.text,
    ...(comment.parentId ? { parentId: comment.parentId } : {}),
    createdAt: comment.createdAt,
  }
  await setDoc(doc(db, 'publicQuotes', quoteId, 'comments', comment.id), commentData)
  return comment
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
