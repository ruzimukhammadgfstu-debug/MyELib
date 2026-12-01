import { useMemo, useState } from 'react'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import LibraryBookCard from '../components/library/LibraryBookCard'
import { EmptyState, Input, Select } from '../components/ui'
import { useLibrary } from '../contexts/library-context'
import type { Book } from '../types/library'

function LibraryPage() {
  const { books, loading, saveBook } = useLibrary()
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const favoritesOnly = pathname === '/sevimlilar'
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('recent')
  const [error, setError] = useState('')

  const visibleBooks = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    const filtered = books.filter((book) => {
      const matchesTerm =
        !term ||
        `${book.title} ${book.author} ${book.isbn}`
          .toLocaleLowerCase()
          .includes(term)
      return (
        matchesTerm &&
        (!favoritesOnly || book.favorite) &&
        (status === 'all' || book.status === status)
      )
    })

    return filtered.sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title, 'uz')
      if (sort === 'pages') return b.totalPages - a.totalPages
      return b.createdAt - a.createdAt
    })
  }, [books, favoritesOnly, search, sort, status])

  async function toggleFavorite(book: Book) {
    setError('')
    try {
      await saveBook({ ...book, favorite: !book.favorite })
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'O‘zgarishni saqlab bo‘lmadi.',
      )
    }
  }

  const title = favoritesOnly ? 'Sevimli asarlar' : 'Shaxsiy kutubxonam'

  return (
    <div className="library-page">
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">JAVONINGIZDAGI ASARLAR</p>
          <h1 className="library-page__title">{title}</h1>
          <p className="library-page__description">
            {books.length} ta asar · o‘zingizning mutolaa olamingiz
          </p>
        </div>
        <Link className="library-primary-link" to="/kitob-qoshish">
          <Plus size={16} /> Kitob qo‘shish
        </Link>
      </header>

      <div className="library-toolbar">
        <Input
          aria-label="Kitoblarni izlash"
          className="library-search-input"
          label="Qidirish"
          onChange={(event) => {
            const value = event.target.value
            setSearchParams(
              (current) => {
                const next = new URLSearchParams(current)
                if (value) next.set('search', value)
                else next.delete('search')
                return next
              },
              { replace: true },
            )
          }}
          placeholder="Asar, muallif yoki ISBN"
          value={search}
          leadingIcon={<Search size={16} />}
        />
        <div className="library-toolbar__filters">
          <Select
            aria-label="Holat bo‘yicha filtrlash"
            label="Holat"
            onChange={(event) => setStatus(event.target.value)}
            value={status}
          >
            <option value="all">Barcha holatlar</option>
            <option value="unread">O‘qilmagan</option>
            <option value="reading">O‘qilmoqda</option>
            <option value="read">O‘qilgan</option>
          </Select>
          <Select
            aria-label="Kitoblarni saralash"
            label="Saralash"
            onChange={(event) => setSort(event.target.value)}
            value={sort}
          >
            <option value="recent">Yaqinda qo‘shilgan</option>
            <option value="title">Sarlavha bo‘yicha</option>
            <option value="pages">Sahifalar soni</option>
          </Select>
        </div>
      </div>

      {error && (
        <p className="library-form-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="library-loading">Kutubxona ochilmoqda…</div>
      ) : visibleBooks.length ? (
        <section aria-label={title} className="library-books-grid">
          {visibleBooks.map((book) => (
            <LibraryBookCard
              book={book}
              key={book.id}
              onToggleFavorite={(item) => void toggleFavorite(item)}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          action={
            !favoritesOnly && books.length === 0 ? (
              <Link className="library-primary-link" to="/kitob-qoshish">
                <Plus size={15} /> Birinchi kitobni qo‘shish
              </Link>
            ) : undefined
          }
          description={
            favoritesOnly
              ? 'Kitob yonidagi yurak belgisini tanlab, uni sevimlilaringizga qo‘shing.'
              : search || status !== 'all'
                ? 'Qidiruv yoki filtrlarga mos kitob topilmadi.'
                : 'Kutubxonangizga kitob qo‘shganingizdan so‘ng u shu yerda ko‘rinadi.'
          }
          icon={<SlidersHorizontal size={19} />}
          title={favoritesOnly ? 'Sevimli kitoblar hali yo‘q' : 'Javoningiz hali bo‘sh'}
        />
      )}

    </div>
  )
}

export default LibraryPage
