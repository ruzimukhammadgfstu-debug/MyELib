import { useState } from 'react'
import {
  Copy,
  Download,
  Heart,
  Share2,
  Trash2,
} from 'lucide-react'
import { Button, EmptyState, Select } from '../ui'
import { useLibrary } from '../../contexts/library-context'
import type { BookQuote } from '../../types/library'

type QuoteTheme = 'parchment' | 'emerald' | 'amber' | 'midnight'

const themeLabels: Record<QuoteTheme, string> = {
  parchment: 'Pergament',
  emerald: 'Zumrad',
  amber: 'Qahrabo',
  midnight: 'Tun',
}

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
    parchment: { background: '#f5ebd6', foreground: '#24372f', accent: '#a77c35' },
    emerald: { background: '#112e21', foreground: '#f5ebd6', accent: '#d4af37' },
    amber: { background: '#693b1c', foreground: '#fff4df', accent: '#f0ce84' },
    midnight: { background: '#0a1912', foreground: '#ede5d7', accent: '#b99a61' },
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

interface DiaryQuoteCardsProps {
  books: ReturnType<typeof useLibrary>['books']
}

function DiaryQuoteCards({ books }: DiaryQuoteCardsProps) {
  const { deleteQuote, quotes, saveQuote } = useLibrary()
  const [bookId, setBookId] = useState('')
  const [quoteId, setQuoteId] = useState('')
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [theme, setTheme] = useState<QuoteTheme>('parchment')
  const [favorite, setFavorite] = useState(true)
  const [showCard, setShowCard] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const book = books.find((item) => item.id === bookId) ?? books[0]
  const selectedQuote = quotes.find((item) => item.id === quoteId)

  function chooseQuote(id: string) {
    setQuoteId(id)
    setError('')
    setNotice('')
    const quote = quotes.find((item) => item.id === id)
    if (!quote) {
      setText('')
      setNote('')
      setFavorite(true)
      return
    }
    setBookId(quote.bookId)
    setText(quote.text)
    setNote(quote.note)
    setFavorite(quote.favorite)
    setShowCard(true)
  }

  async function saveFavorite() {
    if (!book) {
      setError('Iqtibosni biriktirish uchun avval kitob tanlang.')
      return
    }
    if (!text.trim()) {
      setError('Kitobdan iqtibos yoki o‘zingizning qaydingizni kiriting.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const saved = await saveQuote({
        ...(selectedQuote ? { id: selectedQuote.id, createdAt: selectedQuote.createdAt } : {}),
        bookId: book.id,
        text: text.trim(),
        note: note.trim(),
        favorite,
      })
      setQuoteId(saved.id)
      setShowCard(true)
      setNotice(favorite ? 'Iqtibos sevimlilarga saqlandi.' : 'Iqtibos qayd etildi.')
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
    if (!book || !text.trim()) return
    try {
      await navigator.clipboard.writeText(`“${text.trim()}”\n— ${book.author}, ${book.title}`)
      setNotice('Iqtibos matni nusxalandi.')
      setError('')
    } catch {
      setError('Nusxalab bo‘lmadi. Brauzer clipboard ruxsatini tekshiring.')
    }
  }

  async function shareQuote() {
    if (!book || !text.trim()) return
    const textContent = `“${text.trim()}”\n— ${book.author}, ${book.title}`
    const shareData = {
      title: book.title,
      text: textContent,
    }
    if (navigator.share) {
      try {
        const file = new File(
          [quoteSvg(text.trim(), book.author, book.title, theme)],
          `elib-iqtibos-${book.id}.svg`,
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
    if (!book || !text.trim()) return
    const svg = quoteSvg(text.trim(), book.author, book.title, theme)
    const objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = `elib-iqtibos-${book.id}.svg`
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    setNotice('Iqtibos kartochkasi SVG sifatida yuklandi.')
    setError('')
  }

  if (!books.length) {
    return (
      <section aria-labelledby="diary-quotes-title" className="diary-quotes">
        <h2 id="diary-quotes-title">Iqtiboslar va qaydlar</h2>
        <EmptyState
          description="Iqtiboslarni kitoblaringizga bog‘lash uchun avval kutubxonaga kitob qo‘shing."
          title="Iqtiboslar uchun kitob kerak"
        />
      </section>
    )
  }

  return (
    <section aria-labelledby="diary-quotes-title" className="diary-quotes">
      <header className="diary-quotes__heading">
        <div>
          <p className="library-eyebrow">ESDA QOLGAN SATRLAR</p>
          <h2 id="diary-quotes-title">Iqtiboslar va qaydlar</h2>
          <p>Sevimli satrlaringizdan o‘zingizga xos kartochka yarating.</p>
        </div>
        {quotes.length > 0 && (
          <Select
            aria-label="Saqlangan iqtibosni tanlash"
            className="diary-quotes__saved-select"
            label="Saqlangan iqtibos"
            onChange={(event) => chooseQuote(event.target.value)}
            value={quoteId}
          >
            <option value="">Yangi iqtibos</option>
            {quotes.map((quote) => {
              const linkedBook = books.find((item) => item.id === quote.bookId)
              return (
                <option key={quote.id} value={quote.id}>
                  {quote.favorite ? '♥ ' : ''}{quote.text.slice(0, 40)} · {linkedBook?.title ?? 'Kitob'}
                </option>
              )
            })}
          </Select>
        )}
      </header>

      <div className="diary-quotes__layout">
        <div className="diary-quotes__editor">
          <Select
            label="Kitob va muallif"
            onChange={(event) => {
              setBookId(event.target.value)
              setQuoteId('')
            }}
            value={book?.id ?? ''}
          >
            {books.map((item) => (
              <option key={item.id} value={item.id}>{item.author} — {item.title}</option>
            ))}
          </Select>
          <label className="book-editor__description">
            <span>Iqtibos yoki qayd</span>
            <textarea
              maxLength={700}
              onChange={(event) => setText(event.target.value)}
              placeholder="Sizga ta’sir qilgan satrlarni yozing…"
              rows={5}
              value={text}
            />
            <small>{text.length} / 700</small>
          </label>
          <label className="book-editor__description">
            <span>Shaxsiy izoh (ixtiyoriy)</span>
            <textarea
              maxLength={400}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Bu satr sizga nimani eslatadi?"
              rows={3}
              value={note}
            />
          </label>
          <Select
            label="Kartochka foni"
            onChange={(event) => setTheme(event.target.value as QuoteTheme)}
            value={theme}
          >
            {(Object.keys(themeLabels) as QuoteTheme[]).map((value) => (
              <option key={value} value={value}>{themeLabels[value]}</option>
            ))}
          </Select>
          <label className="diary-quotes__favorite">
            <input
              checked={favorite}
              onChange={(event) => setFavorite(event.target.checked)}
              type="checkbox"
            />
            <Heart fill={favorite ? 'currentColor' : 'none'} size={15} />
            Sevimli iqtiboslarimga qo‘shish
          </label>
          <div className="diary-quotes__actions">
            <Button disabled={busy} loading={busy} onClick={() => void saveFavorite()}>
              <Heart fill={favorite ? 'currentColor' : 'none'} size={15} />
              Saqlash
            </Button>
            <Button
              disabled={!text.trim()}
              onClick={() => setShowCard(true)}
              variant="secondary"
            >
              Kartochka yaratish
            </Button>
          </div>
          {error && <p className="library-form-error" role="alert">{error}</p>}
          {notice && <p className="library-form-success" role="status">{notice}</p>}
        </div>

        <div className="diary-quotes__preview-column">
          {showCard && text.trim() && book ? (
            <article aria-label="Iqtibos kartochkasi ko‘rinishi" className={`quote-art quote-art--${theme}`}>
              <span className="quote-art__ornament">“</span>
              <blockquote>{text.trim()}</blockquote>
              <footer>
                <strong>{book.author}</strong>
                <span>{book.title}</span>
                {note.trim() && <small>{note.trim()}</small>}
                <em>eLIB · MUTOLAA OLAMI</em>
              </footer>
            </article>
          ) : (
            <div className="diary-quotes__placeholder">
              <span>“</span>
              <p>Iqtibosni yozing — kartochka shu yerda jonlanadi.</p>
            </div>
          )}
          {showCard && text.trim() && book && (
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

      {quotes.length > 0 && (
        <div aria-label="Saqlangan iqtiboslar" className="diary-quotes__collection">
          <h3>Saqlangan iqtiboslar <span>{quotes.length}</span></h3>
          <div className="diary-quotes__list">
            {quotes.map((quote) => {
              const linkedBook = books.find((item) => item.id === quote.bookId)
              return (
                <article className="diary-quote-entry" key={quote.id}>
                  <button
                    className="diary-quote-entry__select"
                    onClick={() => chooseQuote(quote.id)}
                    type="button"
                  >
                    <span><Heart fill={quote.favorite ? 'currentColor' : 'none'} size={13} /></span>
                    <strong>{quote.text}</strong>
                    <small>{linkedBook?.author} · {linkedBook?.title}</small>
                  </button>
                  {quote.note && <p>{quote.note}</p>}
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
        </div>
      )}
    </section>
  )
}

export default DiaryQuoteCards
