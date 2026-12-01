import { GoogleGenerativeAI } from '@google/generative-ai'

export type ScannedBookMetadata = {
  isbn: string
  title: string
  author: string
  publisher: string
  description: string
  totalPages: number
}

export type ScanAnalysis = {
  data: ScannedBookMetadata
  source: 'ai' | 'barcode' | 'local'
}

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY?.trim() ?? ''

interface BarcodeDetectorResult {
  rawValue: string
}

interface BarcodeDetectorInstance {
  detect(source: ImageBitmapSource): Promise<BarcodeDetectorResult[]>
}

type BarcodeDetectorConstructor = new (options: {
  formats: string[]
}) => BarcodeDetectorInstance

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor
  }
}

function cleanIsbn(value: string): string {
  return value.replace(/[^0-9Xx]/g, '').toUpperCase()
}

function normalizeMetadata(value: unknown): ScannedBookMetadata {
  if (!value || typeof value !== 'object') {
    return { isbn: '', title: '', author: '', publisher: '', description: '', totalPages: 0 }
  }
  const record = value as Record<string, unknown>
  return {
    isbn: typeof record.isbn === 'string' ? cleanIsbn(record.isbn) : '',
    title: typeof record.title === 'string' ? record.title.trim() : '',
    author: typeof record.author === 'string' ? record.author.trim() : '',
    publisher:
      typeof record.publisher === 'string' ? record.publisher.trim() : '',
    description:
      typeof record.description === 'string' ? record.description.trim() : '',
    totalPages:
      typeof record.totalPages === 'number' && Number.isFinite(record.totalPages)
        ? Math.max(0, Math.floor(record.totalPages))
        : 0,
  }
}

async function detectBarcode(file: File): Promise<string> {
  if (!window.BarcodeDetector) return ''
  try {
    const bitmap = await createImageBitmap(file)
    const detector = new window.BarcodeDetector({
      formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'],
    })
    const matches = await detector.detect(bitmap)
    bitmap.close()
    const isbn = matches
      .map((match) => cleanIsbn(match.rawValue))
      .find((value) => value.length === 10 || value.length === 13)
    return isbn ?? ''
  } catch {
    return ''
  }
}

async function fileToInlineData(file: File): Promise<{ mimeType: string; data: string }> {
  const bytes = await file.arrayBuffer()
  const binary = new Uint8Array(bytes)
  let encoded = ''
  for (let index = 0; index < binary.length; index += 0x8000) {
    encoded += String.fromCharCode(...binary.subarray(index, index + 0x8000))
  }
  return { mimeType: file.type || 'image/jpeg', data: btoa(encoded) }
}

async function lookupOpenLibrary(isbn: string): Promise<Partial<ScannedBookMetadata>> {
  if (!isbn) return {}
  try {
    const response = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
    )
    if (!response.ok) return {}
    const payload = (await response.json()) as Record<
      string,
      {
        title?: string
        authors?: Array<{ name: string }>
        publishers?: Array<{ name: string }>
        number_of_pages?: number
        description?: string | { value: string }
      }
    >
    const book = payload[`ISBN:${isbn}`]
    if (!book) return {}
    return {
      title: book.title ?? '',
      author: book.authors?.map((item) => item.name).join(', ') ?? '',
      publisher: book.publishers?.map((item) => item.name).join(', ') ?? '',
      totalPages: book.number_of_pages ?? 0,
      description:
        typeof book.description === 'string'
          ? book.description
          : book.description?.value ?? '',
    }
  } catch {
    return {}
  }
}

export async function analyzeScannedBook(
  files: { front?: File; spine?: File; back?: File },
): Promise<ScanAnalysis> {
  const sourceFiles = [files.back, files.front, files.spine].filter(
    (file): file is File => !!file,
  )
  let barcodeIsbn = ''
  for (const file of sourceFiles) {
    barcodeIsbn = await detectBarcode(file)
    if (barcodeIsbn) break
  }

  let metadata = normalizeMetadata({
    isbn: barcodeIsbn,
  })

  if (API_KEY && sourceFiles.length) {
    try {
      const inlineImages = await Promise.all(
        sourceFiles.map((file) => fileToInlineData(file)),
      )
      const client = new GoogleGenerativeAI(API_KEY)
      const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' })
      const result = await model.generateContent([
        {
          text:
            'Ushbu rasm(lar)dagi kitobning ISBN, asar nomi, muallif, nashriyot, sahifalar soni va qisqa tavsifini aniqlang. Agar ma’lumot aniq bo‘lmasa, bo‘sh qoldiring. ISBN faqat raqam va X harfi sifatida qaytaring. Faqat JSON obyekt qaytarin; tashqi matn yo‘q. Kalitlar: isbn, title, author, publisher, totalPages, description.',
        },
        ...inlineImages.map((image) => ({
          inlineData: image,
        })),
      ])
      const text = result.response.text().trim()
      const jsonText = text.match(/\{[\s\S]*\}/)?.[0] ?? text
      metadata = normalizeMetadata(JSON.parse(jsonText))
    } catch {
      // The local ISBN detector and Open Library lookup remain available.
    }
  }

  if (barcodeIsbn && (!metadata.isbn || metadata.isbn !== barcodeIsbn)) {
    metadata.isbn = barcodeIsbn
  }

  const lookup = await lookupOpenLibrary(metadata.isbn)
  metadata = {
    ...metadata,
    title: metadata.title || lookup.title || '',
    author: metadata.author || lookup.author || '',
    publisher: metadata.publisher || lookup.publisher || '',
    totalPages: metadata.totalPages || lookup.totalPages || 0,
    description: metadata.description || lookup.description || '',
  }

  return {
    data: metadata,
    source: barcodeIsbn ? 'barcode' : metadata.title || metadata.author ? 'ai' : 'local',
  }
}
