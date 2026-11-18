import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BookOpenText,
  Layers3,
  Palette,
  Plus,
  Sparkles,
  X,
  ArrowUpRight,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import BookCover from '../components/dashboard/BookCover'
import {
  ShelfOrnamentIllustration,
  ShelfSpineEmblem,
} from '../components/library/ShelfOrnaments'
import ShelfManagerModal from '../components/library/ShelfManagerModal'
import {
  defaultShelfCustomization,
  shelfOrnaments,
  shelfSlots,
  shelfThemes,
} from '../components/library/shelf-design'
import type {
  ShelfCustomization,
  ShelfOrnamentKind,
  ShelfSlot,
  ShelfTheme,
} from '../components/library/shelf-design'
import { ProgressBar } from '../components/ui'
import { useAuth } from '../contexts/auth-context'
import { useLibrary } from '../contexts/library-context'
import type { Book } from '../types/library'

const CUSTOMIZATION_STORAGE_PREFIX = 'elib:shelf-customization:'

interface ShelfOption {
  id: string
  name: string
  plaque: string
  books: Book[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isShelfTheme(value: unknown): value is ShelfTheme {
  return shelfThemes.some((theme) => theme.id === value)
}

function isShelfOrnament(value: unknown): value is ShelfOrnamentKind {
  return shelfOrnaments.some((ornament) => ornament.id === value)
}

function readShelfCustomizations(value: string | null): Record<string, ShelfCustomization> {
  if (!value) return {}
  const parsed: unknown = JSON.parse(value)
  if (!isRecord(parsed)) throw new Error('Javon sozlamalari noto‘g‘ri formatda saqlangan.')

  const customizations: Record<string, ShelfCustomization> = {}
  for (const [shelfId, item] of Object.entries(parsed)) {
    if (!isRecord(item) || !isShelfTheme(item.theme) || !isRecord(item.ornaments)) {
      throw new Error('Javon sozlamalaridan birini o‘qib bo‘lmadi.')
    }

    const ornaments = {} as ShelfCustomization['ornaments']
    for (const slot of shelfSlots) {
      const kind = item.ornaments[slot.id] ?? null
      if (kind !== null && !isShelfOrnament(kind)) {
        throw new Error('Javon bezaklaridan birini o‘qib bo‘lmadi.')
      }
      ornaments[slot.id] = kind
    }
    customizations[shelfId] = { theme: item.theme, ornaments }
  }
  return customizations
}

function ShelfDecorationSlot({
  customizerOpen,
  kind,
  onRemove,
  onSelect,
  selectedOrnament,
  slot,
}: {
  customizerOpen: boolean
  kind: ShelfOrnamentKind | null
  onRemove: () => void
  onSelect: () => void
  selectedOrnament: ShelfOrnamentKind | null
  slot: (typeof shelfSlots)[number]
}) {
  const ornamentName = shelfOrnaments.find((ornament) => ornament.id === kind)?.name

  if (!kind) {
    return (
      <button
        aria-label={
          selectedOrnament
            ? `${slot.name}ga ${shelfOrnaments.find((item) => item.id === selectedOrnament)?.name} joylashtirish`
            : `${slot.name}, hozircha bo‘sh`
        }
        className={`bookshelf-decoration-slot bookshelf-decoration-slot--empty${customizerOpen ? ' bookshelf-decoration-slot--editable' : ''}`}
        disabled={!customizerOpen || !selectedOrnament}
        onClick={onSelect}
        type="button"
      >
        <Plus aria-hidden="true" size={16} />
        <span>{selectedOrnament && customizerOpen ? 'Joylashtirish' : 'Bo‘sh joy'}</span>
      </button>
    )
  }

  return (
    <div className="bookshelf-decoration-slot bookshelf-decoration-slot--placed">
      <div aria-label={ornamentName} className="bookshelf-decoration-slot__art" role="img">
        <ShelfOrnamentIllustration kind={kind} />
      </div>
      <span className="bookshelf-decoration-slot__name">{ornamentName}</span>
      {customizerOpen && (
        <button
          aria-label={`${ornamentName} bezagini olib tashlash`}
          className="bookshelf-decoration-slot__remove"
          onClick={onRemove}
          type="button"
        >
          <X aria-hidden="true" size={12} />
          Olib tashlash
        </button>
      )}
    </div>
  )
}

function BookshelfPage() {
  const { user } = useAuth()
  const { books, loading, shelves } = useLibrary()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null)
  const [customizations, setCustomizations] = useState<
    Record<string, ShelfCustomization>
  >({})
  const [customizationsLoading, setCustomizationsLoading] = useState(true)
  const [customizationError, setCustomizationError] = useState('')
  const [customizerOpen, setCustomizerOpen] = useState(false)
  const [shelfManagerOpen, setShelfManagerOpen] = useState(false)
  const [selectedOrnament, setSelectedOrnament] = useState<ShelfOrnamentKind | null>(null)
  const shelfScrollRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const userId = user?.uid

  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => {
      try {
        const saved = userId
          ? window.localStorage.getItem(`${CUSTOMIZATION_STORAGE_PREFIX}${userId}`)
          : null
        const next = readShelfCustomizations(saved)
        if (active) {
          setCustomizations(next)
          setCustomizationError('')
        }
      } catch (error) {
        if (active) {
          setCustomizations({})
          setCustomizationError(
            error instanceof Error
              ? `Javon bezaklari yuklanmadi: ${error.message}`
              : 'Javon bezaklarini brauzer xotirasidan o‘qib bo‘lmadi.',
          )
        }
      } finally {
        if (active) setCustomizationsLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [userId])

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
  const currentCustomization =
    customizations[activeShelf.id] ?? defaultShelfCustomization
  const selectedBook = activeShelf.books.find((book) => book.id === selectedBookId) ?? null

  function chooseShelf(shelfId: string) {
    setSelectedBookId(null)
    setSelectedOrnament(null)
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

  function saveCustomization(nextCustomization: ShelfCustomization) {
    const next = { ...customizations, [activeShelf.id]: nextCustomization }
    setCustomizations(next)
    try {
      if (!userId) throw new Error('Javon sozlamalarini saqlash uchun tizimga kiring.')
      window.localStorage.setItem(
        `${CUSTOMIZATION_STORAGE_PREFIX}${userId}`,
        JSON.stringify(next),
      )
      setCustomizationError('')
    } catch (error) {
      setCustomizationError(
        error instanceof Error
          ? `Javon sozlamalari saqlanmadi: ${error.message}`
          : 'Javon sozlamalarini brauzer xotirasiga saqlab bo‘lmadi.',
      )
    }
  }

  function setShelfTheme(theme: ShelfTheme) {
    saveCustomization({ ...currentCustomization, theme })
  }

  function placeOrRemoveOrnament(slot: ShelfSlot) {
    const ornaments = { ...currentCustomization.ornaments }
    ornaments[slot] = selectedOrnament
    saveCustomization({ ...currentCustomization, ornaments })
  }

  function removeOrnament(slot: ShelfSlot) {
    const ornaments = { ...currentCustomization.ornaments, [slot]: null }
    saveCustomization({ ...currentCustomization, ornaments })
  }

  function chooseOrnament(kind: ShelfOrnamentKind) {
    setSelectedOrnament((current) => (current === kind ? null : kind))
    window.requestAnimationFrame(() => {
      const shelfRow = shelfScrollRef.current
      shelfRow?.scrollTo({
        left: shelfRow.scrollWidth,
        behavior: reduceMotion ? 'auto' : 'smooth',
      })
    })
  }

  if (loading || customizationsLoading) {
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
          <button
            aria-controls="bookshelf-customizer"
            aria-expanded={customizerOpen}
            className="bookshelf-customizer-toggle"
            onClick={() => setCustomizerOpen((open) => !open)}
            type="button"
          >
            <Palette aria-hidden="true" size={15} />
            Javon dizayni
          </button>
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

      {customizerOpen && (
        <section
          aria-label="Javon materiali va yodgorliklarini tanlash"
          className="bookshelf-customizer"
          id="bookshelf-customizer"
        >
          <div className="bookshelf-customizer__heading">
            <div>
              <p className="library-eyebrow">SHAXSIY MUHIT</p>
              <h2>Javoningizni bezang</h2>
            </div>
            <button
              aria-label="Bezaklar panelini yopish"
              className="bookshelf-customizer__close"
              onClick={() => {
                setCustomizerOpen(false)
                setSelectedOrnament(null)
              }}
              type="button"
            >
              <X size={15} />
            </button>
          </div>

          <div aria-label="Javon materiali" className="bookshelf-theme-picker" role="group">
            {shelfThemes.map((theme) => (
              <button
                aria-pressed={currentCustomization.theme === theme.id}
                className={`bookshelf-theme-choice bookshelf-theme-choice--${theme.id}`}
                key={theme.id}
                onClick={() => setShelfTheme(theme.id)}
                type="button"
              >
                <span aria-hidden="true" className="bookshelf-theme-choice__swatch" />
                <span>
                  <strong>{theme.name}</strong>
                  <small>{theme.description}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="bookshelf-ornament-picker">
            <div>
              <h3>Javon yodgorliklari</h3>
              <p>Avval bezakni tanlang, so‘ng javon oxiridagi bo‘sh joyga joylang.</p>
            </div>
            <div aria-label="Yodgorlikni tanlang" className="bookshelf-ornament-picker__items" role="group">
              {shelfOrnaments.map((ornament) => (
                <button
                  aria-pressed={selectedOrnament === ornament.id}
                  className="bookshelf-ornament-choice"
                  key={ornament.id}
                  onClick={() => chooseOrnament(ornament.id)}
                  type="button"
                >
                  <span className="bookshelf-ornament-choice__art">
                    <ShelfOrnamentIllustration kind={ornament.id} />
                  </span>
                  <span>{ornament.name}</span>
                </button>
              ))}
            </div>
          </div>
          {customizationError && (
            <p className="library-form-error" role="alert">{customizationError}</p>
          )}
        </section>
      )}

      <div className={`bookshelf-stage-layout${selectedBook ? ' bookshelf-stage-layout--selected' : ''}`}>
        <motion.div className="bookshelf-stage" layout>
          <section
            aria-label={`${activeShelf.name} javoni`}
            className={`bookshelf-room bookshelf-room--${currentCustomization.theme}`}
          >
            <div aria-hidden="true" className="bookshelf-room__light" />
            <div className="bookshelf-room__top-ornament">
              <Sparkles aria-hidden="true" size={14} />
              <span>HAR BIR KITOB — YANGI OLAM</span>
              <Sparkles aria-hidden="true" size={14} />
            </div>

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
                <span>{activeShelf.books.length} ta asar</span>
              </div>
              <div className="bookshelf-row">
                <div className="bookshelf-row__books" ref={shelfScrollRef}>
                  {activeShelf.books.map((book, bookIndex) => {
                    const height = Math.max(156, Math.min(228, 158 + book.totalPages * 0.1))
                    const width = Math.max(43, Math.min(79, 37 + book.totalPages * 0.035))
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
                        {book.coverUrl && (
                          <img alt="" className="bookshelf-book__image" src={book.coverUrl} />
                        )}
                        <span className="bookshelf-book__spine" />
                        <ShelfSpineEmblem />
                        <span className="bookshelf-book__title">{book.title}</span>
                        <span className="bookshelf-book__author">{book.author}</span>
                        <span aria-hidden="true" className="bookshelf-book__pages" />
                      </motion.button>
                    )
                  })}
                  <div aria-label="Javon bezaklari" className="bookshelf-decoration-spots">
                    {shelfSlots.map((slot) => (
                      <ShelfDecorationSlot
                        customizerOpen={customizerOpen}
                        key={slot.id}
                        kind={currentCustomization.ornaments[slot.id]}
                        onRemove={() => removeOrnament(slot.id)}
                        onSelect={() => placeOrRemoveOrnament(slot.id)}
                        selectedOrnament={selectedOrnament}
                        slot={slot}
                      />
                    ))}
                  </div>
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
