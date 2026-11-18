import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import BookCover from '../dashboard/BookCover'
import type { Book } from '../../types/library'

interface LibraryBookCardProps {
  book: Book
  onToggleFavorite: (book: Book) => void
}

function LibraryBookCard({ book, onToggleFavorite }: LibraryBookCardProps) {
  const progress =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : 0

  return (
    <article className="library-book-card">
      <Link aria-label={`${book.title} — tafsilotlar`} className="library-book-card__cover" to={`/kitob/${book.id}`}>
        <BookCover book={book} size="large" />
      </Link>
      <button
        aria-label={book.favorite ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
        aria-pressed={book.favorite}
        className={`library-book-card__favorite${book.favorite ? ' is-active' : ''}`}
        onClick={() => onToggleFavorite(book)}
        type="button"
      >
        <Heart fill={book.favorite ? 'currentColor' : 'none'} size={17} />
      </button>
      <div className="library-book-card__info">
        <span className={`library-status library-status--${book.status}`}>
          {book.status === 'reading'
            ? 'O‘qilmoqda'
            : book.status === 'read'
              ? 'O‘qilgan'
              : 'O‘qilmagan'}
        </span>
        <Link className="library-book-card__title" to={`/kitob/${book.id}`}>
          {book.title}
        </Link>
        <p>{book.author}</p>
        <span className="library-book-card__pages">
          {book.status === 'reading'
            ? `${progress}% · ${book.currentPage}/${book.totalPages} sahifa`
            : `${book.totalPages} sahifa`}
        </span>
      </div>
    </article>
  )
}

export default LibraryBookCard
