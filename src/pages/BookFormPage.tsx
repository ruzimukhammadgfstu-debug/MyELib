import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, BookOpenText, Camera, FilePlus2, ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/dashboard/BookCover'
import { Badge, Button, EmptyState, Input, Select } from '../components/ui'
import { useLibrary } from '../contexts/library-context'
import type { Book, BookCoverTone, BookStatus } from '../types/library'
import {
  estimateBookDimensions,
  estimateBookDimensionsForCategory,
  getBookSizeCategory,
} from '../utils/bookDimensions'
import type { BookSizeCategory } from '../utils/bookDimensions'
import BookScannerModal from '../components/library/BookScannerModal'
import type { BookScanParts } from '../components/library/BookScannerModal'
import { analyzeScannedBook } from '../services/bookScanService'
import type { ScannedBookMetadata } from '../services/bookScanService'

const coverTones: BookCoverTone[] = ['forest', 'walnut', 'midnight', 'sage', 'wine']
const sizeCategoryLabels: Record<BookSizeCategory, string> = {
  small: 'Kichik',
  medium: 'O‘rtacha',
  large: 'Katta',
  'extra-large': 'Juda katta',
}
const sizeCategories: BookSizeCategory[] = ['small', 'medium', 'large', 'extra-large']

const ISBN_DEBOUNCE_MS = 600
const OPEN_LIBRARY_API = 'https://openlibrary.org/api/books'

interface OpenLibraryBook {
  title?: string
  authors?: Array<{ name: string }>
  number_of_pages?: number
  cover?: { large?: string; medium?: string; small?: string }
  description?: string | { value: string }
}

async function fetchBookByISBN(isbn: string): Promise<Partial<Book> | null> {
  const cleanISBN = isbn.replace(/[-\s]/g, '')
  if (cleanISBN.length < 10) return null
  try {
    const response = await fetch(`${OPEN_LIBRARY_API}?bibkeys=ISBN:${cleanISBN}&format=json&jscmd=data`)
    if (!response.ok) return null
    const data = await response.json()
    const bookData = data[`ISBN:${cleanISBN}`] as OpenLibraryBook | undefined
    if (!bookData) return null
    return {
      title: bookData.title ?? '',
      author: bookData.authors?.map((a) => a.name).join(', ') ?? '',
      totalPages: bookData.number_of_pages ?? 0,
      coverUrl: bookData.cover?.large ?? bookData.cover?.medium ?? bookData.cover?.small ?? '',
      description: typeof bookData.description === 'string' ? bookData.description : bookData.description?.value ?? '',
    }
  } catch {
    return null
  }
}

interface BookEditorProps {
  initialBook?: Book
}

function BookEditor({ initialBook }: BookEditorProps) {
  const { saveBook, shelves } = useLibrary()
  const navigate = useNavigate()
  const [bookId] = useState(initialBook?.id ?? crypto.randomUUID())
  const [title, setTitle] = useState(initialBook?.title ?? '')
  const [author, setAuthor] = useState(initialBook?.author ?? '')
  const [totalPages, setTotalPages] = useState(
    String(initialBook?.pages ?? initialBook?.totalPages ?? ''),
  )
  const initialDimensions = estimateBookDimensions(
    initialBook?.pages ?? initialBook?.totalPages ?? 300,
    bookId,
  )
  const [dimensionsOverridden, setDimensionsOverridden] = useState(
    initialBook?.dimensionsOverridden === true,
  )
  const [manualSizeCategory, setManualSizeCategory] = useState<
    BookSizeCategory | 'custom'
  >(
    initialBook?.dimensionsOverridden
      ? 'custom'
      : getBookSizeCategory(initialBook?.pages ?? initialBook?.totalPages ?? 300),
  )
  const [spineWidth, setSpineWidth] = useState(
    initialBook?.spineWidth ?? initialDimensions.width,
  )
  const [spineHeight, setSpineHeight] = useState(
    initialBook?.spineHeight ?? initialDimensions.height,
  )
  const [currentPage, setCurrentPage] = useState(String(initialBook?.currentPage ?? 0))
  const [status, setStatus] = useState<BookStatus>(initialBook?.status ?? 'unread')
  const [description, setDescription] = useState(initialBook?.description ?? '')
  const [isbn, setIsbn] = useState(initialBook?.isbn ?? '')
  const [coverTone, setCoverTone] = useState<BookCoverTone>(
    initialBook?.coverTone ?? 'forest',
  )
  const [favorite, setFavorite] = useState(initialBook?.favorite ?? false)
  const [shelfIds, setShelfIds] = useState<string[]>(initialBook?.shelfIds ?? [])
  const [cover, setCover] = useState<File>()
  const [coverPreview, setCoverPreview] = useState(initialBook?.coverUrl ?? '')
  const [scanFiles, setScanFiles] = useState<BookScanParts>({})
  const [scannerOpen, setScannerOpen] = useState(false)
  const [scanPublisher, setScanPublisher] = useState(initialBook?.publisher ?? '')
  const [attachment, setAttachment] = useState<File>()
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [isbnLookup, setIsbnLookup] = useState<{ status: 'found' | 'not-found'; data?: Partial<Book> } | null>(null)
  const isbnDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cleanIsbn = isbn.replace(/[-\s]/g, '')
  const hasValidIsbnLength = cleanIsbn.length >= 10
  const isIsbnLookupPending = hasValidIsbnLength && isbnLookup === null

  useEffect(() => {
    return () => {
      if (coverPreview.startsWith('blob:')) URL.revokeObjectURL(coverPreview)
      if (isbnDebounceRef.current) clearTimeout(isbnDebounceRef.current)
    }
  }, [coverPreview])

  useEffect(() => {
    if (!hasValidIsbnLength) return
    if (isbnDebounceRef.current) clearTimeout(isbnDebounceRef.current)
    isbnDebounceRef.current = setTimeout(async () => {
      const data = await fetchBookByISBN(cleanIsbn)
      if (data) {
        setIsbnLookup({ status: 'found', data })
      } else {
        setIsbnLookup({ status: 'not-found' })
      }
    }, ISBN_DEBOUNCE_MS)
    return () => {
      if (isbnDebounceRef.current) clearTimeout(isbnDebounceRef.current)
    }
  }, [cleanIsbn, hasValidIsbnLength])

  function applyISBNData(data: Partial<Book>) {
    if (data.title && !title) setTitle(data.title)
    if (data.author && !author) setAuthor(data.author)
    if (data.totalPages && !totalPages) setTotalPages(String(data.totalPages))
    if (data.coverUrl && !cover && !coverPreview) setCoverPreview(data.coverUrl)
    if (data.description && !description) setDescription(data.description)
    const pages = Number(totalPages || data.totalPages || 300)
    if (!dimensionsOverridden) {
      const dimensions = estimateBookDimensions(pages, bookId)
      setSpineWidth(dimensions.width)
      setSpineHeight(dimensions.height)
      setManualSizeCategory(getBookSizeCategory(pages))
    }
  }

  function applyScanMetadata(metadata: ScannedBookMetadata) {
    if (metadata.title) setTitle(metadata.title)
    if (metadata.author) setAuthor(metadata.author)
    if (metadata.isbn) setIsbn(metadata.isbn)
    if (metadata.publisher) setScanPublisher(metadata.publisher)
    if (metadata.description) setDescription(metadata.description)
    if (metadata.totalPages > 0) {
      setTotalPages(String(metadata.totalPages))
      if (!dimensionsOverridden) {
        const dimensions = estimateBookDimensions(metadata.totalPages, bookId)
        setSpineWidth(dimensions.width)
        setSpineHeight(dimensions.height)
        setManualSizeCategory(getBookSizeCategory(metadata.totalPages))
      }
    }
  }

  function completeScanner(files: BookScanParts, metadata: ScannedBookMetadata) {
    setScanFiles(files)
    if (files.front) {
      setCover(files.front)
      setCoverPreview(URL.createObjectURL(files.front))
    }
    applyScanMetadata(metadata)
    setScannerOpen(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const pageCount = Number(totalPages)
    const page = Number(currentPage)
    if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 5000) {
      setError('Sahifalar soni 1 dan 5000 gacha bo‘lgan butun son bo‘lishi kerak.')
      return
    }
    if (!Number.isInteger(page) || page < 0 || page > pageCount) {
      setError('O‘qilgan sahifalar 0 dan kitob sahifalari sonigacha bo‘lishi kerak.')
      return
    }

    setBusy(true)
    try {
      const dimensions = dimensionsOverridden
        ? { width: spineWidth, height: spineHeight }
        : estimateBookDimensions(pageCount, bookId)
      const saved = await saveBook(
        {
          id: bookId,
          ...(initialBook
            ? {
                createdAt: initialBook.createdAt,
                coverUrl: initialBook.coverUrl,
                coverPath: initialBook.coverPath,
                attachmentUrl: initialBook.attachmentUrl,
                attachmentPath: initialBook.attachmentPath,
                attachmentName: initialBook.attachmentName,
                attachmentType: initialBook.attachmentType,
                readerBookmark: initialBook.readerBookmark,
                readerFontSize: initialBook.readerFontSize,
                readerTheme: initialBook.readerTheme,
                frontCoverUrl: initialBook.frontCoverUrl,
                frontCoverPath: initialBook.frontCoverPath,
                spineCoverUrl: initialBook.spineCoverUrl,
                spineCoverPath: initialBook.spineCoverPath,
                backCoverUrl: initialBook.backCoverUrl,
                backCoverPath: initialBook.backCoverPath,
                publisher: initialBook.publisher,
              }
            : {}),
          title: title.trim(),
          author: author.trim(),
          pages: pageCount,
          totalPages: pageCount,
          spineWidth: dimensions.width,
          spineHeight: dimensions.height,
          dimensionsOverridden,
          currentPage: page,
          status,
          favorite,
          description: description.trim(),
          isbn: isbn.trim(),
          publisher: scanPublisher.trim(),
          coverTone,
          shelfIds,
        },
        cover,
        attachment,
        removeAttachment,
        scanFiles,
      )
      navigate(`/kitob/${saved.id}`, { replace: true })
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Kitobni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  const previewBook = {
    title: title || 'Kitob nomi',
    author: author || 'Muallif',
    coverTone,
    coverUrl: coverPreview,
  }

  return (
    <div className="book-editor-page">
      <Link className="library-back-link" to={initialBook ? `/kitob/${initialBook.id}` : '/katalog'}>
        <ArrowLeft size={15} /> Kutubxonaga qaytish
      </Link>
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">SHAXSIY KUTUBXONA</p>
          <h1 className="library-page__title">
            {initialBook ? 'Kitobni tahrirlash' : 'Yangi kitob'}
          </h1>
          <p className="library-page__description">
            Kitob ma’lumotlari va muqova rasmini kiriting.
          </p>
        </div>
        <Badge variant="gold">Ma’lumotlar Firebase’da · skan rasmlar brauzerda saqlanadi</Badge>
      </header>

      <form className="book-editor" onSubmit={(event) => void handleSubmit(event)}>
        <div className="book-editor__preview">
          <BookCover book={previewBook} size="large" />
          <Button
            onClick={() => setScannerOpen(true)}
            size="small"
            type="button"
            variant="secondary"
          >
            <Camera size={16} /> Real kitobni skanerlash
          </Button>
          <label className="book-editor__upload">
            <ImagePlus size={16} />
            <span>Muqova yuklash</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (coverPreview.startsWith('blob:')) URL.revokeObjectURL(coverPreview)
                setCover(file)
                setCoverPreview(file ? URL.createObjectURL(file) : '')
              }}
              type="file"
            />
          </label>
          <small>JPG, PNG yoki WebP · 5 MB gacha</small>
          {initialBook?.coverUrl && !cover && (
            <small>Mavjud muqova saqlanadi</small>
          )}
          <div className="book-file-upload">
            <label className="book-editor__upload">
              <FilePlus2 size={16} />
              <span>{attachment ? 'Boshqa fayl tanlash' : 'PDF / EPUB biriktirish'}</span>
              <input
                accept=".pdf,.epub,application/pdf,application/epub+zip"
                onChange={(event) => {
                  setAttachment(event.target.files?.[0])
                  setRemoveAttachment(false)
                }}
                type="file"
              />
            </label>
            <small>
              {attachment
                ? `${attachment.name} · ${(attachment.size / (1024 * 1024)).toFixed(1)} MB`
                : initialBook?.attachmentType && !removeAttachment
                  ? `Biriktirilgan ${initialBook.attachmentType.toUpperCase()} · ${initialBook.attachmentName || 'brauzer xotirasida'}`
                  : 'PDF · 50 MB gacha / EPUB · 30 MB gacha · brauzer xotirasida'}
            </small>
            {initialBook?.attachmentType && !removeAttachment && !attachment && (
              <Button
                onClick={() => setRemoveAttachment(true)}
                size="small"
                type="button"
                variant="ghost"
              >
                <Trash2 size={13} /> Faylni olib tashlash
              </Button>
            )}
            {removeAttachment && (
              <small className="book-file-upload__removed">Saqlashda mavjud fayl olib tashlanadi</small>
            )}
            {initialBook?.attachmentType && !removeAttachment && !attachment && (
              <Link className="book-file-upload__reader-link" to={`/kitob/${initialBook.id}/oqish`}>
                <BookOpenText size={13} /> O‘qishni davom ettirish
              </Link>
            )}
          </div>
        </div>

        <div className="book-editor__fields">
          <Input
            autoComplete="off"
            label="Kitob nomi"
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Asar nomi"
            required
            value={title}
          />
          <Input
            autoComplete="off"
            label="Muallif"
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Muallifning ism-familiyasi"
            required
            value={author}
          />
          <div className="book-editor__two-columns">
            <Input
              label="Sahifalar soni"
              max={5000}
              min={1}
              onChange={(event) => {
                const value = event.target.value
                setTotalPages(value)
                const pages = Number(value)
                if (!dimensionsOverridden && Number.isFinite(pages) && pages > 0) {
                  const dimensions = estimateBookDimensions(pages, bookId)
                  setSpineWidth(dimensions.width)
                  setSpineHeight(dimensions.height)
                  setManualSizeCategory(getBookSizeCategory(pages))
                }
              }}
              required
              type="number"
              value={totalPages}
            />
            <Input
              label="O‘qilgan sahifalar"
              min={0}
              onChange={(event) => setCurrentPage(event.target.value)}
              required
              type="number"
              value={currentPage}
            />
          </div>
          <div className="book-dimensions">
            <div className="book-dimensions__heading">
              <strong>O‘lcham tavsiyasi</strong>
              <Badge variant={dimensionsOverridden ? 'gold' : 'success'}>
                {dimensionsOverridden ? 'Qo‘lda sozlangan' : 'Avtomatik tavsiya'}
              </Badge>
            </div>
            <div className="book-dimensions__preview">
              <span
                aria-hidden="true"
                className="book-dimensions__spine"
                style={{
                  height: `${spineHeight * 0.45}px`,
                  width: `${spineWidth * 0.45}px`,
                }}
              />
              <span>
                Tavsiya: {sizeCategoryLabels[getBookSizeCategory(Number(totalPages))]} ·
                {' '}joriy: ~{spineWidth} × {spineHeight} px
              </span>
            </div>
            <p className="book-dimensions__note">
              Sahifa soniga asoslangan mahalliy taxmin; haqiqiy kitob o‘lchami va
              qog‘oz qalinligini aniqlamaydi.
            </p>
            <label className="book-dimensions__toggle">
              <input
                checked={dimensionsOverridden}
                onChange={(event) => {
                  const overridden = event.target.checked
                  setDimensionsOverridden(overridden)
                  if (!overridden) {
                    const dimensions = estimateBookDimensions(Number(totalPages), bookId)
                    setSpineWidth(dimensions.width)
                    setSpineHeight(dimensions.height)
                    setManualSizeCategory(getBookSizeCategory(Number(totalPages)))
                  } else {
                    setManualSizeCategory(getBookSizeCategory(Number(totalPages)))
                  }
                }}
                type="checkbox"
              />
              Qo‘lda sozlash
            </label>
            {dimensionsOverridden && (
              <>
                <Select
                  label="O‘lcham kategoriyasi"
                  onChange={(event) => {
                    const category = event.target.value as BookSizeCategory | 'custom'
                    setManualSizeCategory(category)
                    if (category !== 'custom') {
                      const dimensions = estimateBookDimensionsForCategory(category, bookId)
                      setSpineWidth(dimensions.width)
                      setSpineHeight(dimensions.height)
                    }
                  }}
                  value={manualSizeCategory}
                >
                  {sizeCategories.map((category) => (
                    <option key={category} value={category}>
                      {sizeCategoryLabels[category]}
                    </option>
                  ))}
                  <option value="custom">Maxsus o‘lcham</option>
                </Select>
                <div className="book-editor__two-columns book-dimensions__controls">
                  <label>
                    <span>Qalinligi · {spineWidth} px</span>
                    <input
                      max={76}
                      min={24}
                      onChange={(event) => {
                        setSpineWidth(Number(event.target.value))
                        setManualSizeCategory('custom')
                      }}
                      type="range"
                      value={spineWidth}
                    />
                  </label>
                  <label>
                    <span>Bo‘yi · {spineHeight} px</span>
                    <input
                      max={235}
                      min={165}
                      onChange={(event) => {
                        setSpineHeight(Number(event.target.value))
                        setManualSizeCategory('custom')
                      }}
                      type="range"
                      value={spineHeight}
                    />
                  </label>
                </div>
                <Button
                  onClick={() => {
                    const dimensions = estimateBookDimensions(Number(totalPages), bookId)
                    setSpineWidth(dimensions.width)
                    setSpineHeight(dimensions.height)
                    setManualSizeCategory(getBookSizeCategory(Number(totalPages)))
                    setDimensionsOverridden(false)
                  }}
                  size="small"
                  type="button"
                  variant="secondary"
                >
                  Tavsiya etilgan o‘lchamni tiklash
                </Button>
              </>
            )}
          </div>
          <div className="book-editor__two-columns">
            <Select
              label="Mutolaa holati"
              onChange={(event) => setStatus(event.target.value as BookStatus)}
              value={status}
            >
              <option value="unread">O‘qilmagan</option>
              <option value="reading">O‘qilmoqda</option>
              <option value="read">O‘qilgan</option>
            </Select>
            <Select
              label="Muqova rangi"
              onChange={(event) =>
                setCoverTone(event.target.value as BookCoverTone)
              }
              value={coverTone}
            >
              {coverTones.map((tone) => (
                <option key={tone} value={tone}>
                  {tone === 'forest'
                    ? 'O‘rmon yashili'
                    : tone === 'walnut'
                      ? 'Yong‘oq rang'
                      : tone === 'midnight'
                        ? 'Tun moviysi'
                        : tone === 'sage'
                          ? 'Yumshoq sage'
                          : 'To‘q bordo'}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="ISBN (ixtiyoriy)"
            onChange={(event) => setIsbn(event.target.value)}
            placeholder="ISBN raqami"
            value={isbn}
            trailingIcon={isIsbnLookupPending && <Loader2 className="ui-input-spinner" size={16} />}
          />
          <Input
            label="Nashriyot"
            onChange={(event) => setScanPublisher(event.target.value)}
            placeholder="Nashriyot nomi"
            value={scanPublisher}
          />
          {isbnLookup?.status === 'found' && isbnLookup.data && (
            <div className="isbn-lookup-result">
              <p className="isbn-lookup-result__message">Kitob topildi: <strong>{isbnLookup.data.title}</strong> — {isbnLookup.data.author}</p>
              <Button size="small" type="button" variant="secondary" onClick={() => applyISBNData(isbnLookup.data!)}>
                Ma’lumotlarni avtomatik to‘ldirish
              </Button>
            </div>
          )}
          {isbnLookup?.status === 'not-found' && (
            <p className="isbn-lookup-result isbn-lookup-result--not-found">Open Library bazasida bu ISBN topilmadi.</p>
          )}
          <label className="book-editor__description">
            <span>Asar haqida</span>
            <textarea
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Qisqacha tavsif yoki o‘zingiz uchun qayd…"
              rows={4}
              value={description}
            />
          </label>
          {shelves.length > 0 && (
            <fieldset className="book-editor__shelves">
              <legend>Javonlarga joylash</legend>
              <div>
                {shelves.map((shelf) => (
                  <label key={shelf.id}>
                    <input
                      checked={shelfIds.includes(shelf.id)}
                      onChange={(event) =>
                        setShelfIds((current) =>
                          event.target.checked
                            ? [...current, shelf.id]
                            : current.filter((id) => id !== shelf.id),
                        )
                      }
                      type="checkbox"
                    />
                    {shelf.name}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <label className="book-editor__favorite">
            <input
              checked={favorite}
              onChange={(event) => setFavorite(event.target.checked)}
              type="checkbox"
            />
            Sevimlilarimga qo‘shish
          </label>
          {error && (
            <p className="library-form-error" role="alert">
              {error}
            </p>
          )}
          <div className="book-editor__actions">
            <Button disabled={busy} type="submit">
              {busy ? 'Saqlanmoqda…' : initialBook ? 'O‘zgarishlarni saqlash' : 'Kitobni saqlash'}
            </Button>
            <Button
              disabled={busy}
              onClick={() => navigate(-1)}
              type="button"
              variant="ghost"
            >
              Bekor qilish
            </Button>
          </div>
        </div>
      </form>
      <BookScannerModal
        analyze={analyzeScannedBook}
        onClose={() => setScannerOpen(false)}
        onComplete={completeScanner}
        open={scannerOpen}
      />
    </div>
  )
}

function BookFormPage() {
  const { bookId } = useParams()
  const { books, loading } = useLibrary()

  if (loading) return <div className="library-loading">Kutubxona ochilmoqda…</div>

  const book = bookId ? books.find((item) => item.id === bookId) : undefined
  if (bookId && !book) {
    return (
      <EmptyState
        description="Bu kitob o‘chirilgan yoki sizning kutubxonangizda mavjud emas."
        title="Kitob topilmadi"
      />
    )
  }

  return <BookEditor initialBook={book} key={book?.id ?? 'new-book'} />
}

export default BookFormPage
