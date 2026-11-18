import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import ePub from 'epubjs'
import type { Rendition, Location } from 'epubjs'
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  Type,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button, EmptyState } from '../components/ui'
import { useAuth } from '../contexts/auth-context'
import { useLibrary } from '../contexts/library-context'
import { getLocalBookAttachment } from '../services/localBookFiles'
import type { Book, ReaderTheme } from '../types/library'

interface ReaderViewProps {
  book: Book
}

function ReaderView({ book }: ReaderViewProps) {
  const { saveBook } = useLibrary()
  const { user } = useAuth()
  const readerRef = useRef<HTMLDivElement>(null)
  const renditionRef = useRef<Rendition | null>(null)
  const [readerFileUrl, setReaderFileUrl] = useState(book.attachmentUrl)
  const [readerFileLoading, setReaderFileLoading] = useState(!book.attachmentUrl)
  const [readerFileError, setReaderFileError] = useState('')
  const [theme, setTheme] = useState<ReaderTheme>(book.readerTheme)
  const [fontSize, setFontSize] = useState(book.readerFontSize)
  const [epubLocation, setEpubLocation] = useState(book.readerBookmark)
  const [renditionVersion, setRenditionVersion] = useState(0)
  const [pdfPage, setPdfPage] = useState(() => {
    const savedPage = Number(book.readerBookmark)
    return Number.isInteger(savedPage) && savedPage > 0 ? savedPage : 1
  })
  const [pdfZoom, setPdfZoom] = useState(() =>
    Math.round(70 + ((book.readerFontSize - 12) / 20) * 90),
  )
  const [pdfPageInput, setPdfPageInput] = useState(String(pdfPage))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    let objectUrl = ''

    if (book.attachmentUrl) {
      void Promise.resolve().then(() => {
        if (!active) return
        setReaderFileUrl(book.attachmentUrl)
        setReaderFileLoading(false)
      })
    } else if (!user?.uid) {
      void Promise.resolve().then(() => {
        if (!active) return
        setReaderFileError('Faylni ochish uchun tizimga kiring.')
        setReaderFileLoading(false)
      })
    } else {
      void getLocalBookAttachment(user.uid, book.id).then(
        (stored) => {
          if (!active) return
          if (!stored) {
            setReaderFileError(
              'Fayl bu brauzer xotirasida topilmadi. U biriktirilgan qurilmada oching yoki kitobni tahrirlab faylni qayta biriktiring.',
            )
          } else {
            objectUrl = URL.createObjectURL(stored.blob)
            setReaderFileUrl(objectUrl)
          }
          setReaderFileLoading(false)
        },
        (fileError: unknown) => {
          if (!active) return
          setReaderFileError(
            fileError instanceof Error ? fileError.message : 'Kitob faylini ochib bo‘lmadi.',
          )
          setReaderFileLoading(false)
        },
      )
    }

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [book.id, book.attachmentUrl, user?.uid])

  function changeFontSize(delta: number) {
    const nextSize = Math.min(32, Math.max(12, fontSize + delta))
    setFontSize(nextSize)
    if (book.attachmentType === 'pdf') {
      setPdfZoom(Math.round(70 + ((nextSize - 12) / 20) * 90))
    }
  }

  useEffect(() => {
    if (book.attachmentType !== 'epub' || !readerFileUrl || !readerRef.current) return
    let active = true
    const epub = ePub(readerFileUrl)
    const savedBookmark = book.readerBookmark

    async function openEpub() {
      try {
        await epub.ready
        if (!active || !readerRef.current) return
        const rendition = epub.renderTo(readerRef.current, {
          width: '100%',
          height: '100%',
          flow: 'paginated',
          spread: 'none',
        })
        renditionRef.current = rendition
        rendition.themes.default({
          body: {
            'font-family': 'Georgia, serif',
            'line-height': '1.8',
            padding: '0 1rem',
          },
        })
        rendition.on('relocated', (location: Location) => {
          setEpubLocation(location.start.cfi)
        })
        await rendition.display(savedBookmark || undefined)
        if (active) setRenditionVersion((version) => version + 1)
      } catch (readerError) {
        if (active) {
          setError(
            readerError instanceof Error
              ? `EPUB faylini ochib bo‘lmadi: ${readerError.message}`
              : 'EPUB faylini ochib bo‘lmadi.',
          )
        }
      }
    }

    void openEpub()
    return () => {
      active = false
      renditionRef.current?.destroy()
      epub.destroy()
      renditionRef.current = null
    }
  }, [book.attachmentType, book.readerBookmark, readerFileUrl])

  useEffect(() => {
    const rendition = renditionRef.current
    if (!rendition || book.attachmentType !== 'epub') return
    const dark = theme === 'dark'
    rendition.themes.fontSize(`${fontSize}px`)
    rendition.themes.override('color', dark ? '#f2eadc' : '#26372e', true)
    rendition.themes.override('background', dark ? '#18231d' : '#fbf7ed', true)
  }, [book.attachmentType, fontSize, theme, renditionVersion])

  async function moveEpub(direction: 'next' | 'previous') {
    const rendition = renditionRef.current
    if (!rendition) return
    setError('')
    try {
      await (direction === 'next' ? rendition.next() : rendition.prev())
    } catch (readerError) {
      setError(
        readerError instanceof Error
          ? readerError.message
          : 'Kitob sahifasini almashtirib bo‘lmadi.',
      )
    }
  }

  async function saveBookmark() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await saveBook({
        ...book,
        readerBookmark: book.attachmentType === 'pdf' ? String(pdfPage) : epubLocation,
        readerFontSize: fontSize,
        readerTheme: theme,
      })
      setNotice('Xatcho‘p va o‘qish sozlamalari saqlandi.')
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Xatcho‘pni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  function submitPdfPage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const page = Number(pdfPageInput)
    if (!Number.isInteger(page) || page < 1) {
      setError('Sahifa raqami 1 yoki undan katta butun son bo‘lishi kerak.')
      return
    }
    setPdfPage(page)
    setError('')
  }

  return (
    <section className={`reader-page reader-page--${theme}`}>
      <header className="reader-toolbar">
        <div className="reader-toolbar__book">
          <Link aria-label="Kitob tafsilotlariga qaytish" className="reader-back" to={`/kitob/${book.id}`}>
            <ArrowLeft size={16} />
          </Link>
          <div>
            <p className="library-eyebrow">eLIB · MUTOLAA XONASI</p>
            <h1>{book.title}</h1>
            <span>{book.author} · {book.attachmentType.toUpperCase()}</span>
          </div>
        </div>
        <div aria-label="O‘qish sozlamalari" className="reader-controls">
          <div className="reader-font-controls">
            <Type aria-hidden="true" size={15} />
            <button
              aria-label="Shriftni kichraytirish"
              disabled={fontSize <= 12}
              onClick={() => changeFontSize(-2)}
              type="button"
            >
              A−
            </button>
            <span>{fontSize}</span>
            <button
              aria-label="Shriftni kattalashtirish"
              disabled={fontSize >= 32}
              onClick={() => changeFontSize(2)}
              type="button"
            >
              A+
            </button>
          </div>
          <Button
            aria-label={theme === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim'}
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            size="small"
            variant="secondary"
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </Button>
          <Button disabled={busy} loading={busy} onClick={() => void saveBookmark()} size="small">
            <Bookmark size={15} /> Xatcho‘p
          </Button>
        </div>
      </header>

      {book.attachmentType === 'epub' ? (
        <div className="reader-epub-shell">
          {readerFileLoading ? (
            <p className="library-loading">EPUB brauzer xotirasidan ochilmoqda…</p>
          ) : readerFileError ? (
            <div className="reader-file-error" role="alert">
              <p>{readerFileError}</p>
              <Link to={`/kitob/${book.id}/tahrirlash`}>Kitob faylini qayta biriktirish</Link>
            </div>
          ) : error ? (
            <p className="library-form-error" role="alert">{error}</p>
          ) : (
            <div aria-label={`${book.title} EPUB o‘quvchisi`} className="reader-epub" ref={readerRef} />
          )}
          <div className="reader-page-navigation">
            <Button onClick={() => void moveEpub('previous')} size="small" variant="secondary">
              <ChevronLeft size={15} /> Oldingi
            </Button>
            <span>Mutolaa davom etmoqda</span>
            <Button onClick={() => void moveEpub('next')} size="small" variant="secondary">
              Keyingi <ChevronRight size={15} />
            </Button>
          </div>
        </div>
      ) : (
        <div className="reader-pdf-shell">
          <form className="reader-pdf-navigation" onSubmit={submitPdfPage}>
            <label>
              <span>PDF sahifasi</span>
              <input
                min={1}
                onChange={(event) => setPdfPageInput(event.target.value)}
                type="number"
                value={pdfPageInput}
              />
            </label>
            <Button size="small" type="submit">Ochish</Button>
            <label>
              <span>Kattalashtirish</span>
              <input
                max={160}
                min={70}
                onChange={(event) => {
                  const zoom = Number(event.target.value)
                  setPdfZoom(zoom)
                  setFontSize(Math.round(12 + ((zoom - 70) / 90) * 20))
                }}
                type="range"
                value={pdfZoom}
              />
              <small>{pdfZoom}%</small>
            </label>
          </form>
          {error && <p className="library-form-error" role="alert">{error}</p>}
          {readerFileLoading ? (
            <p className="library-loading">PDF brauzer xotirasidan ochilmoqda…</p>
          ) : readerFileError ? (
            <div className="reader-file-error" role="alert">
              <p>{readerFileError}</p>
              <Link to={`/kitob/${book.id}/tahrirlash`}>Kitob faylini qayta biriktirish</Link>
            </div>
          ) : (
            <iframe
              className="reader-pdf"
              key={`${readerFileUrl}-${pdfPage}-${pdfZoom}`}
              src={`${readerFileUrl}#page=${pdfPage}&zoom=${pdfZoom}`}
              title={`${book.title} PDF o‘quvchisi`}
            />
          )}
        </div>
      )}
      {notice && <p className="library-form-success" role="status">{notice}</p>}
      {book.attachmentType === 'epub' && !book.readerBookmark && !epubLocation && !error && (
        <p className="reader-page__hint">Xatcho‘p tugmasi orqali istalgan vaqtda o‘qish joyingizni saqlang.</p>
      )}
    </section>
  )
}

function BookReaderPage() {
  const { bookId } = useParams()
  const { books, loading } = useLibrary()

  if (loading) return <div className="library-loading">O‘quvchi tayyorlanmoqda…</div>
  const book = books.find((item) => item.id === bookId)

  if (!book) {
    return (
      <EmptyState
        description="Kitob kutubxonangizda topilmadi."
        title="Kitob ochilmadi"
      />
    )
  }

  if (!book.attachmentType) {
    return (
      <EmptyState
        description="Kitob tafsilotlaridan PDF yoki EPUB fayl biriktiring."
        title="O‘qish fayli biriktirilmagan"
      />
    )
  }

  return <ReaderView book={book} key={`${book.id}-${book.attachmentUrl}`} />
}

export default BookReaderPage
