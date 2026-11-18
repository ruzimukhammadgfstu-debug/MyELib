import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, BookOpenText, Heart, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Modal, ProgressBar } from '../ui'
import BookCover from '../dashboard/BookCover'
import type { Book } from '../../types/library'

interface BookDetailsModalProps {
  book: Book | null
  onClose: () => void
  onDelete: (book: Book) => Promise<void>
  onToggleFavorite: (book: Book) => Promise<void>
}

function BookDetailsModalContent({
  book,
  onClose,
  onDelete,
  onToggleFavorite,
}: BookDetailsModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const reduceMotion = useReducedMotion()

  async function handleDelete() {
    if (!book) return
    setBusy(true)
    setError('')
    try {
      await onDelete(book)
      setConfirmDelete(false)
      onClose()
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : 'Kitobni o‘chirib bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleToggleFavorite() {
    if (!book) return
    setBusy(true)
    setError('')
    try {
      await onToggleFavorite(book)
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : 'Sevimlilar ro‘yxatini yangilab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  const progress = book?.totalPages
    ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
    : 0

  return (
    <>
      <Modal
        description={book?.author}
        onClose={onClose}
        open={Boolean(book) && !confirmDelete}
        title={book?.title ?? 'Kitob tafsilotlari'}
      >
        {book && (
          <div className="book-detail-modal">
            <motion.div
              className="book-detail-modal__cover"
              style={{ transformPerspective: 900, transformStyle: 'preserve-3d' }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              whileHover={reduceMotion ? undefined : { y: -5, rotateY: -9, rotateZ: -2 }}
            >
              <BookCover book={book} size="large" />
            </motion.div>
            <div className="book-detail-modal__body">
              <Badge variant={book.status === 'read' ? 'success' : 'forest'}>
                {book.status === 'reading'
                  ? 'O‘qilmoqda'
                  : book.status === 'read'
                    ? 'Yakunlangan'
                    : 'Javonda'}
              </Badge>
              <p>{book.description || 'Bu asar uchun tavsif kiritilmagan.'}</p>
              <p className="book-detail-modal__meta">
                {book.totalPages} sahifa
                {book.isbn ? ` · ISBN ${book.isbn}` : ''}
              </p>
              <ProgressBar
                label={`Mutolaa jarayoni · ${book.currentPage} / ${book.totalPages} sahifa`}
                value={progress}
              />
              {error && (
                <p className="library-form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="book-detail-modal__actions">
                <Link
                  className="book-detail-modal__action-link book-detail-modal__action-link--primary"
                  onClick={onClose}
                  to={
                    book.attachmentType
                      ? `/kitob/${book.id}/oqish`
                      : `/kitob/${book.id}/tahrirlash`
                  }
                >
                  <BookOpenText size={15} />
                  {book.attachmentType ? 'Mutolaa qilish' : 'Fayl biriktirish'}
                </Link>
                <Link
                  className="book-detail-modal__action-link"
                  onClick={onClose}
                  to={`/kitob/${book.id}`}
                >
                  Batafsil <ArrowRight size={14} />
                </Link>
                <Button
                  disabled={busy}
                  onClick={() => void handleToggleFavorite()}
                  variant="secondary"
                >
                  <Heart
                    fill={book.favorite ? 'currentColor' : 'none'}
                    size={15}
                  />
                  {book.favorite ? 'Sevimlidan olish' : 'Sevimlilarga'}
                </Button>
                <Link
                  aria-label="Kitobni tahrirlash"
                  className="book-detail-modal__icon-link"
                  to={`/kitob/${book.id}/tahrirlash`}
                  onClick={onClose}
                >
                  <Pencil size={15} />
                </Link>
                <Button
                  aria-label="Kitobni o‘chirish"
                  onClick={() => setConfirmDelete(true)}
                  variant="danger"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        description="Bu amalni qaytarib bo‘lmaydi."
        footer={
          <>
            <Button
              onClick={() => setConfirmDelete(false)}
              variant="secondary"
            >
              Bekor qilish
            </Button>
            <Button
              disabled={busy}
              onClick={() => void handleDelete()}
              variant="danger"
            >
              {busy ? 'O‘chirilmoqda…' : 'O‘chirish'}
            </Button>
          </>
        }
        onClose={() => setConfirmDelete(false)}
        open={confirmDelete}
        title="Kitobni javondan o‘chirish"
      >
        <p className="book-delete-confirm">
          “{book?.title}” va uning muqova rasmi kutubxonangizdan o‘chiriladi.
        </p>
      </Modal>
    </>
  )
}

function BookDetailsModal(props: BookDetailsModalProps) {
  return <BookDetailsModalContent key={props.book?.id ?? 'closed'} {...props} />
}

export default BookDetailsModal
