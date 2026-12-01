import type { BookAttachmentType } from '../types/library'

const DATABASE_NAME = 'elib-local-files'
const DATABASE_VERSION = 2
const STORE_NAME = 'bookAttachments'
const IMAGE_STORE_NAME = 'bookImages'
let databasePromise: Promise<IDBDatabase> | undefined

export interface StoredBookAttachment {
  id: string
  blob: Blob
  name: string
  type: BookAttachmentType
  updatedAt: number
}

function attachmentId(uid: string, bookId: string) {
  return `${uid}:${bookId}`
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Bu brauzer IndexedDB xotirasini qo‘llab-quvvatlamaydi.'))
  }

  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
        if (!request.result.objectStoreNames.contains(IMAGE_STORE_NAME)) {
          request.result.createObjectStore(IMAGE_STORE_NAME, { keyPath: 'id' })
        }
      }
      request.onsuccess = () => {
        request.result.onversionchange = () => {
          request.result.close()
          databasePromise = undefined
        }
        resolve(request.result)
      }
      request.onerror = () => {
        databasePromise = undefined
        reject(request.error ?? new Error('Brauzer fayl xotirasini ochib bo‘lmadi.'))
      }
      request.onblocked = () => {
        databasePromise = undefined
        reject(new Error('Brauzer fayl xotirasi boshqa tabda band.'))
      }
    })
  }
  return databasePromise
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Brauzer xotira amali bajarilmadi.'))
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Brauzer xotira amali bekor qilindi.'))
  })
}

function storageError(error: unknown): Error {
  if (error instanceof DOMException && error.name === 'QuotaExceededError') {
    return new Error('Brauzer xotirasida joy yetarli emas. Boshqa fayl tanlang yoki joy bo‘shating.')
  }
  return error instanceof Error
    ? error
    : new Error('Faylni brauzer xotirasiga saqlab bo‘lmadi.')
}

export async function getLocalBookAttachment(
  uid: string,
  bookId: string,
): Promise<StoredBookAttachment | null> {
  const database = await openDatabase()
  const transaction = database.transaction(STORE_NAME, 'readonly')
  const done = transactionComplete(transaction)
  const request = transaction
    .objectStore(STORE_NAME)
    .get(attachmentId(uid, bookId)) as IDBRequest<StoredBookAttachment | undefined>

  try {
    const requestResult = new Promise<StoredBookAttachment | undefined>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () =>
        reject(request.error ?? new Error('Brauzer xotirasidagi faylni o‘qib bo‘lmadi.'))
    })
    const [attachment] = await Promise.all([requestResult, done])
    return attachment ?? null
  } catch (error) {
    throw storageError(error)
  }
}

export async function putLocalBookAttachment(
  uid: string,
  bookId: string,
  attachment: Pick<StoredBookAttachment, 'blob' | 'name' | 'type'>,
): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(STORE_NAME, 'readwrite')
  const done = transactionComplete(transaction)

  try {
    transaction.objectStore(STORE_NAME).put({
      ...attachment,
      id: attachmentId(uid, bookId),
      updatedAt: Date.now(),
    } satisfies StoredBookAttachment)
    await done
  } catch (error) {
    throw storageError(error)
  }
}

export async function deleteLocalBookAttachment(
  uid: string,
  bookId: string,
): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(STORE_NAME, 'readwrite')
  const done = transactionComplete(transaction)

  try {
    transaction.objectStore(STORE_NAME).delete(attachmentId(uid, bookId))
    await done
  } catch (error) {
    throw storageError(error)
  }
}
