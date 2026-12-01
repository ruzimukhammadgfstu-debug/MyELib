const DATABASE_NAME = 'elib-local-files'
const DATABASE_VERSION = 2
const STORE_NAME = 'bookImages'
const REFERENCE_PREFIX = 'elib-local-image://'
let databasePromise: Promise<IDBDatabase> | undefined

interface StoredBookImage {
  id: string
  blob: Blob
  updatedAt: number
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Bu brauzer IndexedDB xotirasini qo‘llab-quvvatlamaydi.'))
  }
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains('bookAttachments')) {
          request.result.createObjectStore('bookAttachments', { keyPath: 'id' })
        }
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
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
        reject(request.error ?? new Error('Rasm xotirasini ochib bo‘lmadi.'))
      }
      request.onblocked = () => {
        databasePromise = undefined
        reject(new Error('Rasm xotirasi boshqa tabda band.'))
      }
    })
  }
  return databasePromise
}

function normalizeStorageError(error: unknown): Error {
  if (error instanceof DOMException && error.name === 'QuotaExceededError') {
    return new Error('Brauzer xotirasida joy yetarli emas. Rasmni qayta qirqib ko‘ring.')
  }
  return error instanceof Error ? error : new Error('Rasmni lokal saqlab bo‘lmadi.')
}

export async function saveLocalBookImage(
  uid: string,
  bookId: string,
  kind: 'cover' | 'front' | 'spine' | 'back',
  image: Blob,
): Promise<string> {
  const id = `${REFERENCE_PREFIX}${encodeURIComponent(uid)}/${encodeURIComponent(bookId)}/${kind}/${crypto.randomUUID()}`
  try {
    const database = await openDatabase()
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const done = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onerror = () =>
        reject(transaction.error ?? new Error('Rasmni yozib bo‘lmadi.'))
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('Rasmni saqlash bekor qilindi.'))
    })
    transaction.objectStore(STORE_NAME).put({ id, blob: image, updatedAt: Date.now() })
    await done
    return id
  } catch (error) {
    throw normalizeStorageError(error)
  }
}

export function isLocalBookImageReference(value: string): boolean {
  return value.startsWith(REFERENCE_PREFIX)
}

export async function getLocalBookImage(reference: string): Promise<Blob | null> {
  if (!isLocalBookImageReference(reference)) return null
  try {
    const database = await openDatabase()
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(reference) as IDBRequest<
      StoredBookImage | undefined
    >
    return await new Promise<Blob | null>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result?.blob ?? null)
      request.onerror = () =>
        reject(request.error ?? new Error('Lokal rasmni o‘qib bo‘lmadi.'))
    })
  } catch (error) {
    throw normalizeStorageError(error)
  }
}

export async function deleteLocalBookImage(reference: string): Promise<void> {
  if (!isLocalBookImageReference(reference)) return
  try {
    const database = await openDatabase()
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(reference)
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onerror = () =>
        reject(transaction.error ?? new Error('Lokal rasmni o‘chirib bo‘lmadi.'))
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('Lokal rasmni o‘chirish bekor qilindi.'))
    })
  } catch (error) {
    throw normalizeStorageError(error)
  }
}
