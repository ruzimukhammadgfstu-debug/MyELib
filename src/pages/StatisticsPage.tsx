import { BookCheck, BookOpen, Clock3, Heart } from 'lucide-react'
import { EmptyState, ProgressBar } from '../components/ui'
import { useLibrary } from '../contexts/library-context'
import ReadingActivity from '../components/dashboard/ReadingActivity'

function StatisticsPage() {
  const { books, loading, sessions } = useLibrary()
  if (loading) return <div className="library-loading">Statistika hisoblanmoqda…</div>

  const totalMinutes = sessions.reduce((sum, session) => sum + session.minutes, 0)
  const totalPages = sessions.reduce((sum, session) => sum + session.pagesRead, 0)
  const readCount = books.filter((book) => book.status === 'read').length
  const averageProgress = books.length
    ? Math.round(
        books.reduce(
          (sum, book) =>
            sum +
            (book.totalPages
              ? Math.min(100, (book.currentPage / book.totalPages) * 100)
              : 0),
          0,
        ) / books.length,
      )
    : 0
  const activity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - 6 + index)
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
    return {
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      day: new Intl.DateTimeFormat('uz-UZ', { weekday: 'short' })
        .format(date)
        .replace('.', ''),
      minutes: sessions
        .filter((session) => {
          const sessionDate = new Date(session.date)
          return `${sessionDate.getFullYear()}-${sessionDate.getMonth()}-${sessionDate.getDate()}` === key
        })
        .reduce((sum, session) => sum + session.minutes, 0),
    }
  })

  return (
    <div className="statistics-page">
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">SIZNING MUTOLAA YO‘LINGIZ</p>
          <h1 className="library-page__title">Kutubxona statistikasi</h1>
          <p className="library-page__description">
            Har bir sahifada to‘plangan tajribaning sokin manzarasi.
          </p>
        </div>
      </header>

      {!books.length ? (
        <EmptyState
          description="Kitob va mutolaa qaydlarini qo‘shganingizdan so‘ng statistika shakllanadi."
          title="Hali hisoblash uchun ma’lumot yo‘q"
        />
      ) : (
        <>
          <div className="statistics-summary">
            <article>
              <span><BookOpen size={17} /></span>
              <strong>{books.length}</strong>
              <small>jami kitob</small>
            </article>
            <article>
              <span><BookCheck size={17} /></span>
              <strong>{readCount}</strong>
              <small>yakunlangan asar</small>
            </article>
            <article>
              <span><Clock3 size={17} /></span>
              <strong>{Math.floor(totalMinutes / 60)} soat {totalMinutes % 60} daq.</strong>
              <small>mutolaa vaqti</small>
            </article>
            <article>
              <span><Heart size={17} /></span>
              <strong>{books.filter((book) => book.favorite).length}</strong>
              <small>sevimli kitob</small>
            </article>
          </div>

          <div className="statistics-content">
            <ReadingActivity days={activity} />
            <section className="statistics-progress">
              <p className="library-eyebrow">KUTUBXONA JARAYONI</p>
              <h2>Umumiy mutolaa</h2>
              <ProgressBar label="O‘rtacha o‘qilgan qism" value={averageProgress} />
              <p>{totalPages} sahifa mutolaa kundaligida qayd etilgan.</p>
            </section>
          </div>
        </>
      )}
    </div>
  )
}

export default StatisticsPage
