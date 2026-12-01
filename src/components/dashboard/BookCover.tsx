import type { Book } from '../../types/library'
import BookImage from '../library/BookImage'

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'coverTone' | 'coverUrl'>
  size?: 'small' | 'large'
}

const coverToneGradients: Record<string, string> = {
  forest: 'linear-gradient(150deg, #31523d 0%, #112e21 100%)',
  walnut: 'linear-gradient(150deg, #9a6540 0%, #693b1c 100%)',
  midnight: 'linear-gradient(150deg, #374638 0%, #0a1912 100%)',
  sage: 'linear-gradient(145deg, #8b8152 0%, #47553a 100%)',
  wine: 'linear-gradient(145deg, #785340 0%, #462b22 100%)',
}

const coverToneSpines: Record<string, string> = {
  forest: 'linear-gradient(90deg, #112e21 0%, #31523d 50%, #112e21 100%)',
  walnut: 'linear-gradient(90deg, #693b1c 0%, #9a6540 50%, #693b1c 100%)',
  midnight: 'linear-gradient(90deg, #0a1912 0%, #374638 50%, #0a1912 100%)',
  sage: 'linear-gradient(90deg, #47553a 0%, #8b8152 50%, #47553a 100%)',
  wine: 'linear-gradient(90deg, #462b22 0%, #785340 50%, #462b22 100%)',
}

function BookCover({ book, size = 'small' }: BookCoverProps) {
  const hasCover = !!book.coverUrl
  const coverGradient = coverToneGradients[book.coverTone] ?? coverToneGradients.forest
  const spineGradient = coverToneSpines[book.coverTone] ?? coverToneSpines.forest

  return (
    <div
      aria-label={`${book.title}, ${book.author}`}
      className={`dashboard-cover dashboard-cover--${book.coverTone} dashboard-cover--${size}`}
      role="img"
      style={{ background: hasCover ? 'none' : coverGradient } as React.CSSProperties}
    >
      {hasCover && (
        <BookImage alt="" className="dashboard-cover__image" src={book.coverUrl} />
      )}
      <div className="dashboard-cover__spine" style={{ background: spineGradient } as React.CSSProperties} />
      <div className="dashboard-cover__pages" />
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
