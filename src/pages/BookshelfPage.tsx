import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BookOpenText,
  Layers3,
  Plus,
  X,
  ArrowUpRight,
  Pencil,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import BookCover from '../components/dashboard/BookCover'
import BookImage from '../components/library/BookImage'
import ShelfManagerModal from '../components/library/ShelfManagerModal'
import { ProgressBar } from '../components/ui'
import { useLibrary } from '../contexts/library-context'
import type { Book } from '../types/library'
import { estimateBookDimensions } from '../utils/bookDimensions'

type ShelfBookSort = 'recent' | 'title' | 'author' | 'pages'

interface ShelfOption {
  id: string
  name: string
  plaque: string
  books: Book[]
}

function BookshelfPage() {
  const { books, loading, shelves } = useLibrary()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [bookQuery, setBookQuery] = useState('')
  const [bookSort, setBookSort] = useState<ShelfBookSort>('recent')
  const [shelfManagerOpen, setShelfManagerOpen] = useState(false)
  const shelfScrollRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const shelfOptions: ShelfOption[] = [
    ...shelves.map((shelf) => ({
      id: shelf.id,
      name: shelf.name,
      plaque: shelf.plaque,
      books: books.filter((book) => book.shelfIds.includes(shelf.id)),
    })),
    {
      id: 'unassigned',
      name: shelves.length ? 'Yangi kelganlar' : 'Shaxsiy javon',
      plaque: 'E L I B   ·   S H A X S I Y   K U T U B X O N A',
      books: books.filter((book) => book.shelfIds.length === 0),
    },
  ]
  const requestedShelfId = searchParams.get('javon')
  const activeShelf =
    shelfOptions.find((shelf) => shelf.id === requestedShelfId) ??
    shelfOptions.find((shelf) => shelf.id === shelves[0]?.id) ??
    shelfOptions[shelfOptions.length - 1]
  const filteredBooks = activeShelf.books
    .filter((book) => statusFilter === 'all' || book.status === statusFilter)
    .filter((book) => {
      const query = bookQuery.trim().toLocaleLowerCase()
      return (
        !query ||
        book.title.toLocaleLowerCase().includes(query) ||
        book.author.toLocaleLowerCase().includes(query)
      )
    })
    .sort((left, right) => {
      if (bookSort === 'title') return left.title.localeCompare(right.title, 'uz')
      if (bookSort === 'author') return left.author.localeCompare(right.author, 'uz')
      if (bookSort === 'pages') return right.totalPages - left.totalPages
      return right.createdAt - left.createdAt
    })
  const selectedBook = filteredBooks.find((book) => book.id === selectedBookId) ?? null

  function chooseShelf(shelfId: string) {
    setSelectedBookId(null)
    setSearchParams({ javon: shelfId }, { replace: true })
    shelfScrollRef.current?.scrollTo({ left: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  function selectManagedShelf(shelfId: string) {
    chooseShelf(shelfId)
    setShelfManagerOpen(false)
  }

  function handleShelfDeleted(shelfId: string) {
    if (requestedShelfId !== shelfId) return
    const fallbackShelfId = shelves.find((shelf) => shelf.id !== shelfId)?.id ?? 'unassigned'
    setSelectedBookId(null)
    setSearchParams({ javon: fallbackShelfId }, { replace: true })
  }

  if (loading) {
    return <div className="library-loading">Javon ochilmoqda…</div>
  }

  return (
    <div className="bookshelf-page">
      <header className="library-page__header bookshelf-page__header">
        <div>
          <p className="library-eyebrow">SHAXSIY KITOB OLAMINGIZ</p>
          <h1 className="library-page__title">Kitob javoni</h1>
          <p className="library-page__description">
            Kitoblaringizni tanlang, qayta kashf eting va mutolaani davom ettiring.
          </p>
        </div>
        <div className="bookshelf-page__actions">
          <Link className="library-primary-link" to="/kitob-qoshish">
            <Plus size={16} /> Kitob qo‘shish
          </Link>
        </div>
      </header>

      <div aria-label="Javonni tanlang" className="bookshelf-switcher" role="group">
        {shelfOptions.map((shelf) => (
          <button
            aria-pressed={activeShelf.id === shelf.id}
            className="bookshelf-switcher__item"
            key={shelf.id}
            onClick={() => chooseShelf(shelf.id)}
            type="button"
          >
            <Layers3 aria-hidden="true" size={14} />
            <span>{shelf.name}</span>
            <small>{shelf.books.length}</small>
          </button>
        ))}
        <button
          className="bookshelf-switcher__manage"
          onClick={() => setShelfManagerOpen(true)}
          type="button"
        >
          <Plus aria-hidden="true" size={14} />
          Yangi javon qo‘shish
        </button>
      </div>

      <section className="bookshelf-tools" aria-label="Javon ko‘rinishini boshqarish">
        <div className="bookshelf-tools__filters">
          <label>
            <span>Kitoblarni izlash</span>
            <input
              onChange={(event) => {
                setBookQuery(event.target.value)
                setSelectedBookId(null)
              }}
              placeholder="Nom yoki muallif"
              type="search"
              value={bookQuery}
            />
          </label>
          <label>
            <span>Mutolaa holati</span>
            <select
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setSelectedBookId(null)
              }}
              value={statusFilter}
            >
              <option value="all">Barchasi</option>
              <option value="unread">O‘qilmagan</option>
              <option value="reading">O‘qilmoqda</option>
              <option value="read">O‘qilgan</option>
            </select>
          </label>
          <label>
            <span>Saralash</span>
            <select
              onChange={(event) => setBookSort(event.target.value as ShelfBookSort)}
              value={bookSort}
            >
              <option value="recent">Yaqinda qo‘shilgan</option>
              <option value="title">Asar nomi</option>
              <option value="author">Muallif</option>
              <option value="pages">Sahifalar soni</option>
            </select>
          </label>
        </div>
      </section>

      <div className={`bookshelf-stage-layout${selectedBook ? ' bookshelf-stage-layout--selected' : ''}`}>
        <motion.div className="bookshelf-stage" layout>
          <section
            aria-label={`${activeShelf.name} javoni`}
            className="bookshelf-room"
          >
            {activeShelf.books.length === 0 && (
              <div className="bookshelf-empty">
                <h2>{books.length ? 'Bu javon hozircha bo‘sh' : 'Bu javon hali yangi'}</h2>
                <p>
                  {books.length
                    ? 'Kitobni tahrirlash oynasidan shu javonga joylang yoki yangi asar qo‘shing.'
                    : 'Kitoblaringiz qo‘shilgach, haqiqiy muqovalari bilan shu javonda teriladi.'}
                </p>
                <Link className="bookshelf-empty__action" to={books.length ? '/katalog' : '/kitob-qoshish'}>
                  <Plus size={15} />
                  {books.length ? 'Kutubxonani ochish' : 'Javonga ilk kitobni qo‘shish'}
                </Link>
              </div>
            )}
            {activeShelf.books.length > 0 && filteredBooks.length === 0 && (
              <p className="bookshelf-filter-empty">
                Tanlangan qidiruv yoki filtrga mos kitob topilmadi.
              </p>
            )}

            <motion.section
              animate={{ opacity: 1, y: 0 }}
              aria-label={activeShelf.name}
              className="bookshelf-unit"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
              key={activeShelf.id}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
            >
              <div className="bookshelf-unit__label">
                <span>{activeShelf.name}</span>
                <span>
                  {filteredBooks.length}/{activeShelf.books.length} ta asar
                </span>
              </div>
              <div className="bookshelf-row">
                <div className="bookshelf-row__books" ref={shelfScrollRef}>
                  {filteredBooks.map((book, bookIndex) => {
                    const estimatedDimensions = estimateBookDimensions(
                      book.pages ?? book.totalPages,
                      book.id,
                    )
                    const height = book.spineHeight ?? estimatedDimensions.height
                    const width = book.spineWidth ?? estimatedDimensions.width
                    const progress = book.totalPages
                      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
                      : 0
                    const selected = selectedBookId === book.id

                    return (
                      <motion.button
                        animate={{
                          opacity: 1,
                          x: selected ? 15 : 0,
                          y: selected ? -6 : 0,
                          z: selected ? 30 : 0,
                          rotateY: selected ? -12 : 0,
                          rotateZ: selected ? -1 : 0,
                        }}
                        aria-label={`${book.title}, ${book.author}, ${progress}% o‘qilgan`}
                        aria-pressed={selected}
                        className={`bookshelf-book bookshelf-book--${book.coverTone}${selected ? ' bookshelf-book--selected' : ''}`}
                        initial={{ opacity: 0, y: reduceMotion ? 0 : 10, rotateY: reduceMotion ? 0 : -10 }}
                        key={book.id}
                        onClick={() => setSelectedBookId(selected ? null : book.id)}
                        style={{
                          height,
                          width,
                          transformStyle: 'preserve-3d',
                          transformOrigin: 'left bottom',
                        }}
                        type="button"
                        transition={{
                          type: 'spring',
                          stiffness: 270,
                          damping: 22,
                          delay: reduceMotion ? 0 : bookIndex * 0.025,
                        }}
                        whileHover={
                          reduceMotion
                            ? undefined
                            : {
                                x: selected ? 15 : 18,
                                y: -8,
                                z: 34,
                                rotateY: -17,
                                rotateZ: -1.5,
                                scale: 1.04,
                              }
                        }
                        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      >
                        {(book.spineCoverUrl || book.coverUrl) && (
                          <BookImage
                            alt=""
                            className="bookshelf-book__image"
                            src={book.spineCoverUrl || book.coverUrl}
                          />
                        )}
                        <span className="bookshelf-book__spine" />
                        <span className="bookshelf-book__title">{book.title}</span>
                        <span className="bookshelf-book__author">{book.author}</span>
                        <span aria-hidden="true" className="bookshelf-book__pages" />
                        <span
                          aria-label="Mutolaa jarayoni"
                          aria-valuemax={100}
                          aria-valuemin={0}
                          aria-valuenow={progress}
                          className="bookshelf-book__progress"
                          role="progressbar"
                        >
                          <span aria-hidden="true" style={{ width: `${progress}%` }} />
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
                <div aria-hidden="true" className="bookshelf-plaque">
                  {activeShelf.plaque}
                </div>
              </div>
            </motion.section>

            <div aria-hidden="true" className="bookshelf-room__foot">
              <span />
              <span />
              <span />
            </div>
          </section>
        </motion.div>

        <AnimatePresence initial={false}>
          {selectedBook && (
            <motion.aside
              aria-label={`${selectedBook.title} kitobining qisqacha ko‘rinishi`}
              className="bookshelf-preview"
              initial={{ opacity: 0, x: reduceMotion ? 0 : 26 }}
              key={selectedBook.id}
              layout
              transition={{ type: 'spring', stiffness: 260, damping: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduceMotion ? 0 : 18 }}
            >
              <button
                aria-label="Kitob ko‘rinishini yopish"
                className="bookshelf-preview__close"
                onClick={() => setSelectedBookId(null)}
                type="button"
              >
                <X aria-hidden="true" size={16} />
              </button>
              <div className="bookshelf-preview__cover">
                <BookCover book={selectedBook} size="large" />
              </div>
              <p className="library-eyebrow">JAVONDAN TANLANDI</p>
              <h2>{selectedBook.title}</h2>
              <p className="bookshelf-preview__author">{selectedBook.author}</p>
              <ProgressBar
                label={`${selectedBook.currentPage} / ${selectedBook.totalPages} sahifa · ${
                  selectedBook.totalPages
                    ? Math.min(
                        100,
                        Math.round((selectedBook.currentPage / selectedBook.totalPages) * 100),
                      )
                    : 0
                }%`}
                value={
                  selectedBook.totalPages
                    ? Math.min(
                        100,
                        Math.round((selectedBook.currentPage / selectedBook.totalPages) * 100),
                      )
                    : 0
                }
              />
              <Link
                className="bookshelf-preview__continue"
                to={
                  selectedBook.attachmentType
                    ? `/kitob/${selectedBook.id}/oqish`
                    : `/kitob/${selectedBook.id}`
                }
              >
                <BookOpenText aria-hidden="true" size={16} />
                Mutolaani davom ettirish
              </Link>
              <Link className="bookshelf-preview__details" to={`/kitob/${selectedBook.id}`}>
                Kitob tafsilotlari <ArrowRight aria-hidden="true" size={14} />
              </Link>
              <Link
                className="bookshelf-preview__edit"
                to={`/kitob/${selectedBook.id}/tahrirlash`}
              >
                <Pencil aria-hidden="true" size={13} /> Kitobni tahrirlash
              </Link>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      <div className="bookshelf-footer">
        <span>{activeShelf.books.length} ta kitob · {books.length} ta jami javonda</span>
        <button
          className="bookshelf-footer__manage"
          onClick={() => setShelfManagerOpen(true)}
          type="button"
        >
          Javonlarni boshqarish <ArrowUpRight aria-hidden="true" size={14} />
        </button>
      </div>

      <ShelfManagerModal
        onClose={() => setShelfManagerOpen(false)}
        onSelectShelf={selectManagedShelf}
        onShelfDeleted={handleShelfDeleted}
        open={shelfManagerOpen}
      />
    </div>
  )
}

export default BookshelfPage
