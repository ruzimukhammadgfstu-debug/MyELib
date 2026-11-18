import type { Book } from '../../types/library'

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'coverTone' | 'coverUrl'>
  size?: 'small' | 'large'
}

function BookCover({ book, size = 'small' }: BookCoverProps) {
  return (
    <div
      aria-label={`${book.title}, ${book.author}`}
      className={`dashboard-cover dashboard-cover--${book.coverTone} dashboard-cover--${size}`}
      role="img"
    >
      {book.coverUrl && (
        <img alt="" className="dashboard-cover__image" src={book.coverUrl} />
      )}
      <span aria-hidden="true" className="dashboard-cover__frame">
        <span className="dashboard-cover__ornament">✳</span>
        <span className="dashboard-cover__title">{book.title}</span>
        <span className="dashboard-cover__author">{book.author}</span>
        <span className="dashboard-cover__publisher">E L I B   N A S H R I</span>
      </span>
    </div>
  )
}

export default BookCover
