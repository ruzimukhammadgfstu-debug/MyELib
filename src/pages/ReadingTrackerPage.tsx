import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpenCheck, Clock3, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import DiaryQuoteCards from '../components/library/DiaryQuoteCards'
import { Button, EmptyState, Input, Select } from '../components/ui'
import { useLibrary } from '../contexts/library-context'

function ReadingTrackerPage() {
  const { books, loading, saveSession, sessions } = useLibrary()
  const readingBooks = books.filter(
    (book) => book.status === 'reading' || book.status === 'unread',
  )
  const [bookId, setBookId] = useState('')
  const [minutes, setMinutes] = useState('')
  const [pagesRead, setPagesRead] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const selectedBook =
    readingBooks.find((book) => book.id === bookId) ?? readingBooks[0]

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => b.date - a.date),
    [sessions],
  )
  const bookNames = new Map(books.map((book) => [book.id, book.title]))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const minuteCount = Number(minutes)
    const pageCount = Number(pagesRead)
    if (!selectedBook || !Number.isInteger(minuteCount) || minuteCount < 1) {
      setError('Kitobni tanlab, mutolaa vaqtini daqiqalarda kiriting.')
      return
    }
    if (!Number.isInteger(pageCount) || pageCount < 0) {
      setError('O‘qilgan sahifalar 0 yoki undan katta butun son bo‘lishi kerak.')
      return
    }
    if (selectedBook && pageCount > selectedBook.totalPages - selectedBook.currentPage) {
      setError('Kiritilgan sahifalar kitobda qolgan sahifalardan oshmasligi kerak.')
      return
    }

    setBusy(true)
    try {
      await saveSession({
        bookId: selectedBook.id,
        minutes: minuteCount,
        pagesRead: pageCount,
        note: note.trim(),
      })
      setMinutes('')
      setPagesRead('')
      setNote('')
      setNotice('Mutolaa qaydi saqlandi, kitob jarayoni yangilandi.')
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Mutolaa qaydini saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="library-loading">Kundalik ochilmoqda…</div>

  return (
    <div className="tracker-page">
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">MUTOLAADAN QOLGAN IZLAR</p>
          <h1 className="library-page__title">O‘qish kundaligi</h1>
          <p className="library-page__description">
            Har bir o‘qilgan sahifa — o‘zingizga bergan va’dangiz.
          </p>
        </div>
      </header>

      <DiaryQuoteCards books={books} />

      <div className="tracker-layout">
        <section className="tracker-entry">
          <p className="library-eyebrow">BUGUNGI MUTOLAA</p>
          <h2>Qayd qoldiring</h2>
          {readingBooks.length ? (
            <form className="tracker-form" onSubmit={(event) => void handleSubmit(event)}>
              <Select
                label="O‘qigan kitobingiz"
                onChange={(event) => setBookId(event.target.value)}
                required
                value={selectedBook?.id ?? ''}
              >
                {readingBooks.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title}
                  </option>
                ))}
              </Select>
              <div className="book-editor__two-columns">
                <Input
                  label="Daqiqalar"
                  min={1}
                  onChange={(event) => setMinutes(event.target.value)}
                  placeholder="25"
                  required
                  type="number"
                  value={minutes}
                />
                <Input
                  label="O‘qilgan sahifalar"
                  min={0}
                  max={selectedBook ? selectedBook.totalPages - selectedBook.currentPage : undefined}
                  onChange={(event) => setPagesRead(event.target.value)}
                  placeholder="12"
                  required
                  type="number"
                  value={pagesRead}
                />
              </div>
              <label className="book-editor__description">
                <span>Qisqa qayd (ixtiyoriy)</span>
                <textarea
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Bugungi taassurot…"
                  rows={3}
                  value={note}
                />
              </label>
              {error && <p className="library-form-error" role="alert">{error}</p>}
              {notice && <p className="library-form-success" role="status">{notice}</p>}
              <Button disabled={busy} type="submit">
                <Plus size={15} /> {busy ? 'Saqlanmoqda…' : 'Mutolaani qayd etish'}
              </Button>
            </form>
          ) : (
            <EmptyState
              action={
                <Link className="library-primary-link" to="/kitob-qoshish">
                  <Plus size={15} /> Kitob qo‘shish
                </Link>
              }
              description="Mutolaa jarayonidagi kitobingiz bo‘lsa, kundalikni yuritishni boshlashingiz mumkin."
              title="Qayd uchun kitob yo‘q"
            />
          )}
        </section>

        <section aria-labelledby="tracker-history-title" className="tracker-history">
          <div className="library-section-heading">
            <div>
              <p className="library-eyebrow">SIZNING YO‘LINGIZ</p>
              <h2 id="tracker-history-title">So‘nggi qaydlar</h2>
            </div>
            <span className="tracker-history__total">{sessions.length} qayd</span>
          </div>
          {sortedSessions.length ? (
            <div className="tracker-history__list">
              {sortedSessions.map((session) => (
                <article className="tracker-record" key={session.id}>
                  <span className="tracker-record__date">
                    <BookOpenCheck size={17} />
                  </span>
                  <div className="tracker-record__info">
                    <strong>{bookNames.get(session.bookId) ?? 'O‘chirilgan kitob'}</strong>
                    <span>
                      {new Intl.DateTimeFormat('uz-UZ', {
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit',
                      }).format(new Date(session.date))}
                    </span>
                    {session.note && <p>{session.note}</p>}
                  </div>
                  <span className="tracker-record__duration">
                    <Clock3 size={13} />
                    {session.minutes} daq.
                    {session.pagesRead > 0 && ` · ${session.pagesRead} sah.`}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              description="Mutolaa qaydlaringiz vaqt bo‘yicha shu yerda jamlanadi."
              title="Kundalik hali bo‘sh"
            />
          )}
        </section>
      </div>
    </div>
  )
}

export default ReadingTrackerPage
