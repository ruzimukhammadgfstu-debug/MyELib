import { useState } from 'react'
import {
  ArrowLeft,
  BookOpenText,
  Heart,
  MessageCircle,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/dashboard/BookCover'
import BookAIChatModal from '../components/library/BookAIChatModal'
import BookImage from '../components/library/BookImage'
import { Badge, Button, EmptyState, Input, ProgressBar } from '../components/ui'
import { useAuth } from '../contexts/auth-context'
import { useLibrary } from '../contexts/library-context'
import type { Book } from '../types/library'

interface BookDetailsProps {
  book: Book
}

function BookDetails({ book }: BookDetailsProps) {
  const { deleteBook, saveBook, shelves } = useLibrary()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [aiChatOpen, setAiChatOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(String(book.currentPage))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const progress = book.totalPages
    ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
    : 0

  async function saveProgress() {
    const page = Number(currentPage)
    if (!Number.isInteger(page) || page < 0 || page > book.totalPages) {
      setError('Sahifa kitob hajmi oralig‘ida bo‘lishi kerak.')
      return
    }

    setBusy(true)
    setError('')
    try {
      await saveBook({
        ...book,
        currentPage: page,
        status: page >= book.totalPages ? 'read' : page > 0 ? 'reading' : 'unread',
      })
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Jarayonni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function toggleFavorite() {
    setBusy(true)
    setError('')
    try {
      await saveBook({ ...book, favorite: !book.favorite })
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'O‘zgarishni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function removeBook() {
    if (!window.confirm(`“${book.title}” kitobini kutubxonadan o‘chirasizmi?`)) {
      return
    }
    setBusy(true)
    setError('')
    try {
      await deleteBook(book)
      navigate('/katalog', { replace: true })
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : 'Kitobni o‘chirib bo‘lmadi.',
      )
      setBusy(false)
    }
  }

  return (
    <article className="book-detail-page">
      <Link className="library-back-link" to="/katalog">
        <ArrowLeft size={15} /> Kutubxonam
      </Link>
      <div className="book-detail">
        <div className="book-detail__cover">
          <BookCover book={book} size="large" />
          {book.coverUrl && (
            <BookImage
              alt={`${book.title} muqovasi`}
              className="book-detail__real-cover"
              src={book.coverUrl}
            />
          )}
          {(book.frontCoverUrl || book.spineCoverUrl || book.backCoverUrl) && (
            <div className="book-detail__scan-gallery" aria-label="Skanerlangan kitob rasmlari">
              {book.frontCoverUrl && (
                <BookImage alt="Old muqova" src={book.frontCoverUrl} />
              )}
              {book.spineCoverUrl && (
                <BookImage alt="Kitob umurtqasi" src={book.spineCoverUrl} />
              )}
              {book.backCoverUrl && (
                <BookImage alt="Orqa muqova" src={book.backCoverUrl} />
              )}
            </div>
          )}
        </div>
        <div className="book-detail__content">
          <p className="library-eyebrow">SHAXSIY KUTUBXONA</p>
          <div className="book-detail__title-row">
            <div>
              <h1>{book.title}</h1>
              <p className="book-detail__author">{book.author}</p>
            </div>
            <Badge variant={book.status === 'read' ? 'success' : 'forest'}>
              {book.status === 'read'
                ? 'O‘qilgan'
                : book.status === 'reading'
                  ? 'O‘qilmoqda'
                  : 'O‘qilmagan'}
            </Badge>
          </div>
          <p className="book-detail__description">
            {book.description || 'Bu asar uchun tavsif hali kiritilmagan.'}
          </p>
          <div className="book-detail__facts">
            <span>
              <small>Sahifalar</small>
              <strong>{book.totalPages}</strong>
            </span>
            {book.isbn && (
              <span>
                <small>ISBN</small>
                <strong>{book.isbn}</strong>
              </span>
            )}
            <span>
              <small>Qo‘shilgan sana</small>
              <strong>
                {new Intl.DateTimeFormat('uz-UZ', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }).format(new Date(book.createdAt))}
              </strong>
            </span>
          </div>
          {shelves.length > 0 && (
            <div className="book-detail__shelves">
              <small>Javonlar</small>
              <span>
                {shelves
                  .filter((shelf) => book.shelfIds.includes(shelf.id))
                  .map((shelf) => shelf.name)
                  .join(', ') || 'Umumiy javon'}
              </span>
            </div>
          )}
          <div className="book-detail__progress">
            <ProgressBar
              label={`O‘qish jarayoni · ${book.currentPage}/${book.totalPages} sahifa`}
              value={progress}
            />
            <div className="book-detail__progress-update">
              <Input
                label="Hozirgi sahifa"
                max={book.totalPages}
                min={0}
                onChange={(event) => setCurrentPage(event.target.value)}
                type="number"
                value={currentPage}
              />
              <Button
                disabled={busy || Number(currentPage) === book.currentPage}
                onClick={() => void saveProgress()}
                size="small"
              >
                Jarayonni saqlash
              </Button>
            </div>
          </div>
          {error && <p className="library-form-error" role="alert">{error}</p>}
          <div className="book-detail__actions">
            <Button
              className="book-ai-chat-trigger"
              onClick={() => setAiChatOpen(true)}
            >
              <MessageCircle size={16} />
              AI bilan suhbat
            </Button>
            {book.attachmentType && (
              <Link className="library-primary-link" to={`/kitob/${book.id}/oqish`}>
                <BookOpenText size={15} /> Mutolaa qilish
              </Link>
            )}
            <Button disabled={busy} onClick={() => void toggleFavorite()} variant="secondary">
              <Heart fill={book.favorite ? 'currentColor' : 'none'} size={15} />
              {book.favorite ? 'Sevimlidan olish' : 'Sevimlilarga qo‘shish'}
            </Button>
            <Link
              className="library-primary-link"
              to={`/kitob/${book.id}/tahrirlash`}
            >
              <Pencil size={14} /> Tahrirlash
            </Link>
            <Button disabled={busy} onClick={() => void removeBook()} variant="danger">
              <Trash2 size={15} /> O‘chirish
            </Button>
          </div>
        </div>
      </div>
      {aiChatOpen && (
        <BookAIChatModal
          book={book}
          onClose={() => setAiChatOpen(false)}
          open={aiChatOpen}
          userId={user?.uid ?? ''}
        />
      )}
    </article>
  )
}

function BookDetailsPage() {
  const { bookId } = useParams()
  const { books, loading } = useLibrary()

  if (loading) return <div className="library-loading">Kitob ochilmoqda…</div>
  const book = books.find((item) => item.id === bookId)

  if (!book) {
    return (
      <EmptyState
        description="Kitob o‘chirilgan yoki kutubxonangizda mavjud emas."
        title="Kitob topilmadi"
      />
    )
  }

  return <BookDetails book={book} key={`${book.id}-${book.updatedAt}`} />
}

export default BookDetailsPage
