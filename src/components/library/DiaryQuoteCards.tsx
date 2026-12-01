import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  Copy,
  Download,
  Globe2,
  Heart,
  LockKeyhole,
  MessageCircle,
  NotebookPen,
  Quote as QuoteIcon,
  Reply,
  RotateCcw,
  Search,
  Share2,
  Trash2,
} from 'lucide-react'
import { Button, Input, Select } from '../ui'
import { useLibrary } from '../../contexts/library-context'
import { useAuth } from '../../contexts/auth-context'
import type { BookQuote, PublicQuoteComment } from '../../types/library'

type QuoteTheme = 'parchment' | 'emerald' | 'amber' | 'midnight'
type QuotePresentation = 'card' | 'journal'
type QuoteVisibility = 'private' | 'public'

const themeLabels: Record<QuoteTheme, string> = {
  parchment: 'Pergament',
  emerald: 'Zumrad',
  amber: 'Qahrabo',
  midnight: 'Tun',
}

const suggestedQuoteTags = ['falsafa', 'jamiyat', 'umid']

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => {
    const entities: Record<string, string> = {
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      "'": '&apos;',
      '"': '&quot;',
    }
    return entities[character] ?? character
  })
}

function wrapQuote(text: string, lineLength = 35) {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    if (line && `${line} ${word}`.length > lineLength) {
      lines.push(line)
      line = word
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  if (line) lines.push(line)
  return lines
}

function quoteSvg(text: string, author: string, title: string, theme: QuoteTheme) {
  const colors: Record<QuoteTheme, { background: string; foreground: string; accent: string }> = {
    parchment: { background: '#263322', foreground: '#f5ebd6', accent: '#d4af37' },
    emerald: { background: '#1f2a1c', foreground: '#f5ebd6', accent: '#d4af37' },
    amber: { background: '#1c140e', foreground: '#f5ebd6', accent: '#e0ad55' },
    midnight: { background: '#141b13', foreground: '#f5ebd6', accent: '#d4af37' },
  }
  const palette = colors[theme]
  const lines = wrapQuote(text)
  const quoteY = 350
  const lineHeight = 62
  const quoteText = lines
    .map(
      (line, index) =>
        `<tspan x="120" dy="${index === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`,
    )
    .join('')
  const attributionY = quoteY + lines.length * lineHeight + 68
  const footerY = Math.max(1160, attributionY + 180)
  const height = footerY + 145

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}" viewBox="0 0 1080 ${height}"><rect width="1080" height="${height}" fill="${palette.background}"/><rect x="34" y="34" width="1012" height="${height - 68}" rx="18" fill="none" stroke="${palette.accent}" stroke-opacity=".62" stroke-width="2"/><circle cx="910" cy="210" r="152" fill="${palette.accent}" fill-opacity=".08"/><text x="120" y="210" fill="${palette.accent}" font-size="66" font-family="Georgia,serif">“</text><text x="120" y="${quoteY}" fill="${palette.foreground}" font-size="49" font-style="italic" font-family="Georgia,serif">${quoteText}</text><text x="120" y="${attributionY}" fill="${palette.accent}" font-size="26" font-family="Arial,sans-serif">${escapeXml(author)}</text><text x="120" y="${attributionY + 45}" fill="${palette.foreground}" fill-opacity=".72" font-size="22" font-family="Arial,sans-serif">${escapeXml(title)}</text><path d="M120 ${footerY - 50}h840" stroke="${palette.accent}" stroke-opacity=".55"/><text x="120" y="${footerY}" fill="${palette.foreground}" fill-opacity=".68" font-size="20" letter-spacing="5" font-family="Arial,sans-serif">eLIB · MUTOLAA OLAMI</text></svg>`
}

interface QuoteTagListProps {
  tags: string[]
  onSelect?: (tag: string) => void
  selectedTag?: string
}

function QuoteTagList({ onSelect, selectedTag, tags }: QuoteTagListProps) {
  if (!tags.length) return null
  return (
    <div className="quote-tag-list" aria-label="Iqtibos teglari">
      {tags.map((tag) =>
        onSelect ? (
          <button
            aria-pressed={selectedTag === tag.toLowerCase()}
            className="quote-tag"
            key={tag}
            onClick={() => onSelect(tag)}
            type="button"
          >
            {tag}
          </button>
        ) : (
          <span className="quote-tag" key={tag}>{tag}</span>
        ),
      )}
    </div>
  )
}

interface DiaryQuoteCardsProps {
  books: ReturnType<typeof useLibrary>['books']
}

function DiaryQuoteCards({ books }: DiaryQuoteCardsProps) {
  const {
    addQuoteComment,
    deleteQuote,
    listQuoteComments,
    publicQuotes,
    quotes,
    saveQuote,
    toggleQuoteReaction,
  } = useLibrary()
  const { user } = useAuth()
  const [bookId, setBookId] = useState(books[0]?.id ?? '')
  const [bookTitle, setBookTitle] = useState(books[0]?.title ?? '')
  const [bookAuthor, setBookAuthor] = useState(books[0]?.author ?? '')
  const [quoteId, setQuoteId] = useState('')
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [pageNumber, setPageNumber] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagDraft, setTagDraft] = useState('')
  const [theme, setTheme] = useState<QuoteTheme>('parchment')
  const [presentation, setPresentation] = useState<QuotePresentation>('card')
  const [visibility, setVisibility] = useState<QuoteVisibility>('private')
  const [quoteFilter, setQuoteFilter] = useState<
    'all' | QuoteVisibility | 'favorites'
  >('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [tagFilter, setTagFilter] = useState('all')
  const [dailyQuoteId, setDailyQuoteId] = useState('')
  const [favorite, setFavorite] = useState(true)
  const [showCard, setShowCard] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [openCommentsFor, setOpenCommentsFor] = useState('')
  const [comments, setComments] = useState<PublicQuoteComment[]>([])
  const [commentText, setCommentText] = useState('')
  const [replyTo, setReplyTo] = useState<PublicQuoteComment | null>(null)
  const [commentBusy, setCommentBusy] = useState(false)
  const selectedQuote = quotes.find((item) => item.id === quoteId)
  const availableTags = [...new Set(quotes.flatMap((quote) => quote.tags ?? []))]
  const suggestedTags = [...new Set([...availableTags, ...suggestedQuoteTags])]
    .filter((tag) => !tags.some((current) => current.toLowerCase() === tag.toLowerCase()))
    .slice(0, 6)
  const normalizedSearch = searchQuery.trim().toLowerCase()
  const visibleQuotes = quotes.filter((quote) => {
    const matchesStatus =
      quoteFilter === 'all' ||
      (quoteFilter === 'favorites'
        ? quote.favorite
        : (quote.visibility ?? 'private') === quoteFilter)
    const matchesTag =
      tagFilter === 'all' ||
      (quote.tags ?? []).some((tag) => tag.toLowerCase() === tagFilter)
    const searchableText = [
      quote.text,
      quote.bookTitle ?? '',
      quote.bookAuthor ?? '',
      ...(quote.tags ?? []),
    ]
      .join(' ')
      .toLowerCase()
    return (
      matchesStatus &&
      matchesTag &&
      (!normalizedSearch || searchableText.includes(normalizedSearch))
    )
  })
  const dailyQuote = quotes.find((quote) => quote.id === dailyQuoteId) ?? quotes[0]

  function addTagValues(value: string) {
    const nextTags = value
      .split(/[,\n]/)
      .map((tag) => tag.trim().replace(/^#+/, '').slice(0, 32))
      .filter(Boolean)
    if (nextTags.length) {
      setTags((current) => {
        const merged = [...current]
        for (const tag of nextTags) {
          if (!merged.some((currentTag) => currentTag.toLowerCase() === tag.toLowerCase())) {
            merged.push(tag)
          }
        }
        return merged.slice(0, 12)
      })
    }
    setTagDraft('')
  }

  function removeTag(tagToRemove: string) {
    setTags((current) =>
      current.filter((tag) => tag.toLowerCase() !== tagToRemove.toLowerCase()),
    )
  }

  function selectTagFilter(tag: string) {
    setTagFilter(tag.toLowerCase())
    setQuoteFilter('all')
  }

  function resetQuoteFilters() {
    setSearchQuery('')
    setQuoteFilter('all')
    setTagFilter('all')
  }

  function showAnotherDailyQuote() {
    if (!dailyQuote || quotes.length < 2) return
    const alternatives = quotes.filter((quote) => quote.id !== dailyQuote.id)
    const nextQuote = alternatives[Math.floor(Math.random() * alternatives.length)]
    if (nextQuote) setDailyQuoteId(nextQuote.id)
  }

  function chooseQuote(id: string) {
    setQuoteId(id)
    setError('')
    setNotice('')
    const quote = quotes.find((item) => item.id === id)
    if (!quote) {
      setText('')
      setNote('')
      setPageNumber('')
      setTags([])
      setTagDraft('')
      setBookId(books[0]?.id ?? '')
      setBookTitle(books[0]?.title ?? '')
      setBookAuthor(books[0]?.author ?? '')
      setVisibility('private')
      setPresentation('card')
      setFavorite(true)
      return
    }
    const linkedBook = books.find((item) => item.id === quote.bookId)
    setBookId(quote.bookId)
    setBookTitle(quote.bookTitle || linkedBook?.title || '')
    setBookAuthor(quote.bookAuthor || linkedBook?.author || '')
    setText(quote.text)
    setNote(quote.note)
    setPageNumber(quote.pageNumber ? String(quote.pageNumber) : '')
    setTags(quote.tags ?? [])
    setTagDraft('')
    setVisibility(quote.visibility ?? 'private')
    setPresentation(quote.presentation ?? 'card')
    setFavorite(quote.favorite)
    setShowCard(true)
  }

  async function saveCurrentQuote() {
    if (!text.trim()) {
      setError('Iqtibos matnini kiriting.')
      return
    }
    if (pageNumber && (!Number.isInteger(Number(pageNumber)) || Number(pageNumber) < 1)) {
      setError('Sahifa raqami 1 yoki undan katta butun son bo‘lishi kerak.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    const pendingTags = tagDraft
      .split(/[,\n]/)
      .map((tag) => tag.trim().replace(/^#+/, '').slice(0, 32))
      .filter(Boolean)
    const tagsToSave = [...tags]
    for (const tag of pendingTags) {
      if (!tagsToSave.some((current) => current.toLowerCase() === tag.toLowerCase())) {
        tagsToSave.push(tag)
      }
    }
    const normalizedTags = tagsToSave.slice(0, 12)
    try {
      const saved = await saveQuote({
        ...(selectedQuote ? { id: selectedQuote.id, createdAt: selectedQuote.createdAt } : {}),
        bookId,
        bookTitle: bookTitle.trim(),
        bookAuthor: bookAuthor.trim(),
        text: text.trim(),
        tags: normalizedTags,
        note: note.trim(),
        favorite,
        visibility,
        presentation,
        ...(pageNumber ? { pageNumber: Number(pageNumber) } : {}),
      })
      setQuoteId(saved.id)
      setTags(saved.tags)
      setTagDraft('')
      setShowCard(true)
      setNotice(
        visibility === 'public'
          ? 'Iqtibos ommaviy sahifaga joylandi.'
          : 'Iqtibos shaxsiy kundalikka saqlandi.',
      )
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Iqtibosni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function removeQuote(quote: BookQuote) {
    setBusy(true)
    setError('')
    try {
      await deleteQuote(quote.id)
      if (quoteId === quote.id) chooseQuote('')
      setNotice('Iqtibos kundalikdan o‘chirildi.')
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : 'Iqtibosni o‘chirib bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function copyQuote() {
    if (!text.trim()) return
    try {
      await navigator.clipboard.writeText(
        `“${text.trim()}”\n— ${bookAuthor.trim()}${bookTitle.trim() ? `, ${bookTitle.trim()}` : ''}`,
      )
      setNotice('Iqtibos matni nusxalandi.')
      setError('')
    } catch {
      setError('Nusxalab bo‘lmadi. Brauzer clipboard ruxsatini tekshiring.')
    }
  }

  async function shareQuote() {
    if (!text.trim()) return
    const textContent = `“${text.trim()}”\n— ${bookAuthor.trim()}${bookTitle.trim() ? `, ${bookTitle.trim()}` : ''}`
    const shareData = {
      title: bookTitle || 'eLIB iqtibosi',
      text: textContent,
    }
    if (navigator.share) {
      try {
        const file = new File(
          [quoteSvg(text.trim(), bookAuthor, bookTitle, theme)],
          `elib-iqtibos-${bookId || 'shaxsiy'}.svg`,
          { type: 'image/svg+xml' },
        )
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ ...shareData, files: [file] })
        } else {
          await navigator.share(shareData)
        }
        setNotice('Iqtibos ulashish oynasi ochildi.')
        setError('')
      } catch (shareError) {
        if (shareError instanceof Error && shareError.name === 'AbortError') return
        setError(
          shareError instanceof Error
            ? shareError.message
            : 'Iqtibosni ulashib bo‘lmadi.',
        )
      }
      return
    }
    await copyQuote()
  }

  function downloadCard() {
    if (!text.trim()) return
    const svg = quoteSvg(text.trim(), bookAuthor, bookTitle, theme)
    const objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = `elib-iqtibos-${bookId || 'shaxsiy'}.svg`
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    setNotice('Iqtibos kartochkasi SVG sifatida yuklandi.')
    setError('')
  }

  async function toggleReaction(quote: BookQuote) {
    try {
      await toggleQuoteReaction(quote.id)
    } catch (reactionError) {
      setError(
        reactionError instanceof Error
          ? reactionError.message
          : 'Reaksiyani saqlab bo‘lmadi.',
      )
    }
  }

  async function toggleFavoriteQuote(quote: BookQuote) {
    try {
      await saveQuote({ ...quote, favorite: !quote.favorite })
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Sevimli holatini saqlab bo‘lmadi.',
      )
    }
  }

  async function toggleComments(quoteId: string) {
    if (openCommentsFor === quoteId) {
      setOpenCommentsFor('')
      setReplyTo(null)
      return
    }
    setOpenCommentsFor(quoteId)
    setReplyTo(null)
    setCommentBusy(true)
    setError('')
    try {
      setComments(await listQuoteComments(quoteId))
    } catch (commentError) {
      setError(
        commentError instanceof Error
          ? commentError.message
          : 'Izohlarni yuklab bo‘lmadi.',
      )
    } finally {
      setCommentBusy(false)
    }
  }

  async function postComment(event: FormEvent<HTMLFormElement>, quoteId: string) {
    event.preventDefault()
    if (!commentText.trim()) return
    setCommentBusy(true)
    setError('')
    try {
      const savedComment = await addQuoteComment(
        quoteId,
        commentText,
        replyTo?.id,
      )
      setComments((current) => [...current, savedComment])
      setCommentText('')
      setReplyTo(null)
    } catch (commentError) {
      setError(
        commentError instanceof Error
          ? commentError.message
          : 'Izohni joylab bo‘lmadi.',
      )
    } finally {
      setCommentBusy(false)
    }
  }

  return (
    <section aria-labelledby="diary-quotes-title" className="diary-quotes">
      <section aria-labelledby="daily-quote-title" className="daily-quote">
        <header className="daily-quote__header">
          <div>
            <p className="library-eyebrow">BIR LAHZA TO‘XTANG</p>
            <h3 id="daily-quote-title">Bugungi iqtibos</h3>
          </div>
          <Button
            disabled={quotes.length < 2}
            onClick={showAnotherDailyQuote}
            size="small"
            variant="secondary"
          >
            <RotateCcw size={14} /> Boshqa iqtibos
          </Button>
        </header>
        {dailyQuote ? (
          <>
            <blockquote>{dailyQuote.text}</blockquote>
            <p className="daily-quote__byline">
              {dailyQuote.bookAuthor || 'Muallif ko‘rsatilmagan'}
              {dailyQuote.bookTitle ? ` · ${dailyQuote.bookTitle}` : ''}
              {dailyQuote.pageNumber ? ` · ${dailyQuote.pageNumber}-sahifa` : ''}
            </p>
            <QuoteTagList
              onSelect={selectTagFilter}
              selectedTag={tagFilter}
              tags={dailyQuote.tags ?? []}
            />
            <button
              className="daily-quote__edit"
              onClick={() => chooseQuote(dailyQuote.id)}
              type="button"
            >
              Iqtibosni ochish <ArrowRight aria-hidden="true" size={14} />
            </button>
          </>
        ) : (
          <p className="daily-quote__empty">
            Saqlangan iqtiboslaringizdan biri shu yerda qayta uchraydi. Birinchi
            iqtibosingizni yozib, uni kundalikka saqlang.
          </p>
        )}
      </section>

      <header className="diary-quotes__heading">
        <div>
          <p className="library-eyebrow">ESDA QOLGAN SATRLAR</p>
          <h2 id="diary-quotes-title">Yon iqtiboslar va kundalik</h2>
          <p>O‘zingiz uchun saqlang yoki kitobxonlar bilan bo‘lishing.</p>
        </div>
        {quotes.length > 0 && (
          <Select
            aria-label="Tahrirlash uchun iqtibos tanlash"
            className="diary-quotes__saved-select"
            label="Mening iqtiboslarim"
            onChange={(event) => chooseQuote(event.target.value)}
            value={quoteId}
          >
            <option value="">Yangi iqtibos</option>
            {quotes.map((quote) => {
              return (
                <option key={quote.id} value={quote.id}>
                  {(quote.visibility ?? 'private') === 'public' ? 'Ommaviy · ' : 'Shaxsiy · '}
                  {quote.text.slice(0, 34)}
                </option>
              )
            })}
          </Select>
        )}
      </header>

      <div className="diary-quotes__layout">
        <div className="diary-quotes__editor">
          <Select
            label="Kutubxonadan kitob tanlash (ixtiyoriy)"
            onChange={(event) => {
              const nextBookId = event.target.value
              const nextBook = books.find((item) => item.id === nextBookId)
              setBookId(nextBookId)
              if (nextBook) {
                setBookTitle(nextBook.title)
                setBookAuthor(nextBook.author)
              } else {
                setBookTitle('')
                setBookAuthor('')
              }
              setQuoteId('')
            }}
            value={bookId}
          >
            <option value="">Kitobga bog‘lamaslik</option>
            {books.map((item) => (
              <option key={item.id} value={item.id}>{item.author} — {item.title}</option>
            ))}
          </Select>
          <div className="diary-quotes__book-fields">
            <Input
              label="Asar nomi"
              onChange={(event) => setBookTitle(event.target.value)}
              placeholder="Asar nomi"
              value={bookTitle}
            />
            <Input
              label="Muallif"
              onChange={(event) => setBookAuthor(event.target.value)}
              placeholder="Muallif ismi"
              value={bookAuthor}
            />
          </div>
          <label className="book-editor__description">
            <span>Iqtibos matni</span>
            <textarea
              maxLength={700}
              onChange={(event) => setText(event.target.value)}
              placeholder="Sizga ta’sir qilgan satrlarni yozing…"
              rows={5}
              value={text}
            />
            <small>{text.length} / 700</small>
          </label>
          <div className="diary-quotes__book-fields">
            <Input
              label="Sahifa (ixtiyoriy)"
              min={1}
              onChange={(event) => setPageNumber(event.target.value)}
              placeholder="Masalan, 42"
              step={1}
              type="number"
              value={pageNumber}
            />
            <label className="book-editor__description">
              <span>Shaxsiy izoh (ixtiyoriy)</span>
              <input
                maxLength={400}
                onChange={(event) => setNote(event.target.value)}
                placeholder="O‘zingiz uchun qayd"
                value={note}
              />
            </label>
          </div>
          <div className="diary-quotes__tag-editor">
            <label className="book-editor__description">
              <span>Teglar (ixtiyoriy)</span>
              <input
                aria-describedby="quote-tag-help"
                aria-label="Iqtibosga teg qo‘shish"
                maxLength={160}
                onChange={(event) => setTagDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ',') {
                    event.preventDefault()
                    addTagValues(tagDraft)
                  }
                }}
                placeholder="Masalan, falsafa"
                value={tagDraft}
              />
              <small id="quote-tag-help">Vergul yoki Enter bilan qo‘shing. 12 taggacha.</small>
            </label>
            {tags.length > 0 && (
              <div aria-label="Tanlangan teglar" className="quote-tag-list quote-tag-list--editor">
                {tags.map((tag) => (
                  <button
                    aria-label={`${tag} tegini olib tashlash`}
                    className="quote-tag quote-tag--selected"
                    key={tag}
                    onClick={() => removeTag(tag)}
                    type="button"
                  >
                    {tag} <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}
            <div aria-label="Tavsiya etilgan teglar" className="quote-tag-list quote-tag-list--suggestions">
              {suggestedTags.map((tag) => (
                <button
                  className="quote-tag quote-tag--suggestion"
                  key={tag}
                  onClick={() => addTagValues(tag)}
                  type="button"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
          <label className="book-editor__description">
            <span>Taqdimot uslubi</span>
          </label>
          <div aria-label="Iqtibos ko‘rinishi" className="diary-quotes__mode" role="group">
            <button
              aria-pressed={presentation === 'card'}
              onClick={() => setPresentation('card')}
              type="button"
            >
              <QuoteIcon size={15} /> Kartochka
            </button>
            <button
              aria-pressed={presentation === 'journal'}
              onClick={() => setPresentation('journal')}
              type="button"
            >
              <NotebookPen size={15} /> Kundalik
            </button>
          </div>
          <div aria-label="Iqtibos maxfiyligi" className="diary-quotes__privacy" role="group">
            <button
              aria-pressed={visibility === 'private'}
              onClick={() => setVisibility('private')}
              type="button"
            >
              <LockKeyhole size={14} /> Shaxsiy
            </button>
            <button
              aria-pressed={visibility === 'public'}
              onClick={() => setVisibility('public')}
              type="button"
            >
              <Globe2 size={14} /> Ommaviy
            </button>
          </div>
          {presentation === 'card' && (
            <Select
              label="Kartochka foni"
              onChange={(event) => setTheme(event.target.value as QuoteTheme)}
              value={theme}
            >
              {(Object.keys(themeLabels) as QuoteTheme[]).map((value) => (
                <option key={value} value={value}>{themeLabels[value]}</option>
              ))}
            </Select>
          )}
          <label className="diary-quotes__favorite">
            <input
              checked={favorite}
              onChange={(event) => setFavorite(event.target.checked)}
              type="checkbox"
            />
            <Heart fill={favorite ? 'currentColor' : 'none'} size={15} />
            Shaxsiy sevimlilarimga qo‘shish
          </label>
          <div className="diary-quotes__actions">
            <Button disabled={busy} loading={busy} onClick={() => void saveCurrentQuote()}>
              {visibility === 'public' ? <Globe2 size={15} /> : <LockKeyhole size={15} />}
              {visibility === 'public' ? 'Nashr etish / saqlash' : 'Shaxsiy saqlash'}
            </Button>
            <Button
              disabled={!text.trim()}
              onClick={() => setShowCard(true)}
              variant="secondary"
            >
              Ko‘rinishni ko‘rish
            </Button>
          </div>
          {error && <p className="library-form-error" role="alert">{error}</p>}
          {notice && <p className="library-form-success" role="status">{notice}</p>}
        </div>

        <div className="diary-quotes__preview-column">
          {showCard && text.trim() ? presentation === 'card' ? (
            <article aria-label="Iqtibos kartochkasi ko‘rinishi" className={`quote-art quote-art--${theme}`}>
              <span className="quote-art__ornament">“</span>
              <blockquote>{text.trim()}</blockquote>
              <footer>
                <strong>{bookAuthor || 'Muallif ko‘rsatilmagan'}</strong>
                <span>{bookTitle || 'Mustaqil iqtibos'}</span>
                {pageNumber && <small>{pageNumber}-sahifa</small>}
                {note.trim() && <small>{note.trim()}</small>}
                <QuoteTagList
                  onSelect={selectTagFilter}
                  selectedTag={tagFilter}
                  tags={tags}
                />
                <em>eLIB · MUTOLAA OLAMI</em>
              </footer>
            </article>
          ) : (
            <article aria-label="Iqtibos kundaligi ko‘rinishi" className="quote-journal">
              <header>
                <span>
                  {selectedQuote
                    ? new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'long' }).format(
                        new Date(selectedQuote.createdAt),
                      )
                    : 'Bugun'}
                </span>
                <NotebookPen aria-hidden="true" size={16} />
              </header>
              <p className="quote-journal__book">
                {bookTitle || 'Mustaqil iqtibos'}
                {bookAuthor && <span> · {bookAuthor}</span>}
              </p>
              <blockquote>{text.trim()}</blockquote>
              {(pageNumber || note.trim() || tags.length > 0) && (
                <footer>
                  {pageNumber && <span>{pageNumber}-sahifa</span>}
                  {note.trim() && <p>{note.trim()}</p>}
                  <QuoteTagList
                    onSelect={selectTagFilter}
                    selectedTag={tagFilter}
                    tags={tags}
                  />
                </footer>
              )}
            </article>
          ) : (
            <div className="diary-quotes__placeholder">
              <span>“</span>
              <p>Iqtibosni yozing — tanlangan uslubda oldindan ko‘ring.</p>
            </div>
          )}
          {showCard && text.trim() && (
            <div className="diary-quotes__share">
              <Button onClick={() => void copyQuote()} size="small" variant="secondary">
                <Copy size={14} /> Nusxalash
              </Button>
              <Button onClick={() => void shareQuote()} size="small" variant="secondary">
                <Share2 size={14} /> Ulashish
              </Button>
              <Button onClick={downloadCard} size="small" variant="secondary">
                <Download size={14} /> SVG yuklash
              </Button>
            </div>
          )}
        </div>
      </div>

      <section aria-label="Saqlangan iqtiboslar" className="diary-quotes__collection">
        <header className="diary-quotes__collection-heading">
          <h3>Mening iqtiboslarim <span>{visibleQuotes.length}</span></h3>
        </header>
        <div aria-label="Iqtiboslarni qidirish va filtrlash" className="quote-filters">
          <label className="quote-search">
            <Search aria-hidden="true" size={16} />
            <input
              aria-label="Iqtibos matni, kitob, muallif yoki teg bo‘yicha qidirish"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Iqtibos, kitob, muallif yoki teg..."
              type="search"
              value={searchQuery}
            />
          </label>
          <Select
            aria-label="Iqtiboslarni holat bo‘yicha filtrlash"
            label="Holat"
            onChange={(event) => setQuoteFilter(event.target.value as typeof quoteFilter)}
            value={quoteFilter}
          >
            <option value="all">Barchasi</option>
            <option value="private">Shaxsiy</option>
            <option value="public">Ommaviy</option>
            <option value="favorites">Sevimlilar</option>
          </Select>
          <Select
            aria-label="Iqtiboslarni teg bo‘yicha filtrlash"
            label="Teg"
            onChange={(event) => setTagFilter(event.target.value)}
            value={tagFilter}
          >
            <option value="all">Barcha teglar</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag.toLowerCase()}>{tag}</option>
            ))}
          </Select>
          <Button
            disabled={!normalizedSearch && quoteFilter === 'all' && tagFilter === 'all'}
            onClick={resetQuoteFilters}
            size="small"
            variant="secondary"
          >
            <RotateCcw size={14} /> Tozalash
          </Button>
        </div>
        {visibleQuotes.length ? (
          <div className="diary-quotes__list">
            {visibleQuotes.map((quote) => {
              const linkedBook = books.find((item) => item.id === quote.bookId)
              return (
                <article className="diary-quote-entry" key={quote.id}>
                  <button
                    className="diary-quote-entry__select"
                    onClick={() => chooseQuote(quote.id)}
                    type="button"
                  >
                    <span>
                      {(quote.visibility ?? 'private') === 'public'
                        ? <Globe2 size={13} />
                        : <LockKeyhole size={13} />}
                    </span>
                    <strong>{quote.text}</strong>
                    <small>
                      {quote.bookAuthor || linkedBook?.author || 'Muallif ko‘rsatilmagan'}
                      {quote.bookTitle || linkedBook?.title
                        ? ` · ${quote.bookTitle || linkedBook?.title}`
                        : ''}
                    </small>
                  </button>
                  {quote.note && <p>{quote.note}</p>}
                  <QuoteTagList
                    onSelect={selectTagFilter}
                    selectedTag={tagFilter}
                    tags={quote.tags ?? []}
                  />
                  <Button
                    aria-label={
                      quote.favorite
                        ? 'Iqtibosni sevimlilardan olib tashlash'
                        : 'Iqtibosni sevimlilarga qo‘shish'
                    }
                    disabled={busy}
                    onClick={() => void toggleFavoriteQuote(quote)}
                    size="small"
                    variant="ghost"
                  >
                    <Heart fill={quote.favorite ? 'currentColor' : 'none'} size={14} />
                  </Button>
                  <Button
                    aria-label="Iqtibosni o‘chirish"
                    disabled={busy}
                    onClick={() => void removeQuote(quote)}
                    size="small"
                    variant="ghost"
                  >
                    <Trash2 size={14} />
                  </Button>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="quote-filter-empty">
            <h4>{quotes.length ? 'Mos iqtibos topilmadi' : 'Iqtiboslar hali yo‘q'}</h4>
            <p>
              {quotes.length
                ? 'Qidiruv yoki filtrlarni o‘zgartiring.'
                : 'Yozgan iqtiboslaringiz shu yerda saqlanadi.'}
            </p>
            <Button onClick={resetQuoteFilters} size="small" variant="secondary">
              <RotateCcw size={14} /> Filtrlarni tiklash
            </Button>
          </div>
        )}
      </section>

      <section aria-label="Ommaviy iqtiboslar" className="public-quotes">
        <header className="diary-quotes__collection-heading">
          <div>
            <p className="library-eyebrow">KITOBXONLAR JAMOASI</p>
            <h3>Ommaviy iqtiboslar <span>{publicQuotes.length}</span></h3>
          </div>
        </header>
        {publicQuotes.length === 0 ? (
          <p className="public-quotes__empty">Hozircha ommaviy iqtibos yo‘q. Birinchi bo‘lib o‘zingiznikini ulasha olasiz.</p>
        ) : (
          <div className="public-quotes__list">
            {publicQuotes.map((quote) => (
              <article className="public-quote" key={quote.id}>
                <blockquote>{quote.text}</blockquote>
                <p className="public-quote__byline">
                  {quote.bookAuthor || 'Muallif ko‘rsatilmagan'}
                  {quote.bookTitle ? ` · ${quote.bookTitle}` : ''}
                  {quote.pageNumber ? ` · ${quote.pageNumber}-sahifa` : ''}
                </p>
                <QuoteTagList tags={quote.tags ?? []} />
                <div className="public-quote__footer">
                  <span>
                    {quote.ownerId === user?.uid ? 'Siz' : quote.ownerName || 'Kitobxon'}
                    {' · '}
                    {new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'medium' }).format(
                      new Date(quote.createdAt),
                    )}
                  </span>
                  <div>
                    <button
                      aria-pressed={quote.likedByMe === true}
                      className="public-quote__action"
                      onClick={() => void toggleReaction(quote)}
                      type="button"
                    >
                      <Heart fill={quote.likedByMe ? 'currentColor' : 'none'} size={15} />
                      {quote.likeCount ?? 0}
                    </button>
                    <button
                      aria-expanded={openCommentsFor === quote.id}
                      className="public-quote__action"
                      onClick={() => void toggleComments(quote.id)}
                      type="button"
                    >
                      <MessageCircle size={15} /> Izohlar
                    </button>
                  </div>
                </div>
                {openCommentsFor === quote.id && (
                  <div className="public-quote__comments">
                    {commentBusy && <p role="status">Izohlar yuklanmoqda…</p>}
                    {!commentBusy && comments.length === 0 && (
                      <p className="public-quote__no-comments">Birinchi izohni siz qoldiring.</p>
                    )}
                    {comments
                      .filter((comment) => !comment.parentId)
                      .map((comment) => (
                        <div className="public-quote__comment-thread" key={comment.id}>
                          <article className="public-quote__comment">
                            <strong>{comment.authorName}</strong>
                            <p>{comment.text}</p>
                            <button
                              onClick={() => setReplyTo(comment)}
                              type="button"
                            >
                              <Reply size={12} /> Javob berish
                            </button>
                          </article>
                          {comments
                            .filter((reply) => reply.parentId === comment.id)
                            .map((reply) => (
                              <article className="public-quote__comment public-quote__comment--reply" key={reply.id}>
                                <strong>{reply.authorName}</strong>
                                <p>{reply.text}</p>
                              </article>
                            ))}
                        </div>
                      ))}
                    <form
                      className="public-quote__comment-form"
                      onSubmit={(event) => void postComment(event, quote.id)}
                    >
                      {replyTo && (
                        <p>
                          {replyTo.authorName} ga javob
                          <button onClick={() => setReplyTo(null)} type="button">Bekor</button>
                        </p>
                      )}
                      <textarea
                        aria-label="Ommaviy iqtibosga izoh yozish"
                        maxLength={500}
                        onChange={(event) => setCommentText(event.target.value)}
                        placeholder="Fikr yoki javob yozing…"
                        value={commentText}
                      />
                      <Button disabled={commentBusy || !commentText.trim()} size="small" type="submit">
                        Yuborish
                      </Button>
                    </form>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}

export default DiaryQuoteCards
