import { useState } from 'react'
import { ArrowRight, BookOpen, Flame, Heart, LibraryBig, Plus, Quote } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BookCover from '../components/dashboard/BookCover'
import DashboardPageSkeleton from '../components/dashboard/DashboardPageSkeleton'
import LiveReadingTimer from '../components/dashboard/LiveReadingTimer'
import QuoteCardsModal from '../components/dashboard/QuoteCardsModal'
import ReadingAchievements from '../components/dashboard/ReadingAchievements'
import ReadingActivity from '../components/dashboard/ReadingActivity'
import { Badge, Button, EmptyState, ProgressBar } from '../components/ui'
import { useAuth } from '../contexts/auth-context'
import { useLibrary } from '../contexts/library-context'
import { deriveDashboardData } from '../types/dashboard'

function DashboardPage() {
  const [quoteOpen, setQuoteOpen] = useState(false)
  const { user } = useAuth()
  const { books, error, loading, profile, refresh, sessions } = useLibrary()
  const navigate = useNavigate()
  const dashboard = deriveDashboardData(
    books,
    sessions,
    profile?.displayName ?? user?.displayName ?? 'Kitobxon',
    profile?.dailyGoalMinutes ?? 30,
  )

  if (loading) return <DashboardPageSkeleton />

  if (error) {
    return (
      <section className="dashboard-error" role="alert">
        <h1>Ma’lumotlarni yuklab bo‘lmadi</h1>
        <p>{error.message}</p>
        <Button onClick={() => void refresh().catch(() => undefined)} size="small">
          Qayta urinish
        </Button>
      </section>
    )
  }

  const stats = [
    { label: 'Jami kitoblar', value: dashboard.stats.totalBooks, icon: LibraryBig },
    { label: 'O‘qilgan', value: dashboard.stats.readBooks, icon: BookOpen },
    { label: 'O‘qilmoqda', value: dashboard.stats.readingBooks, icon: BookOpen },
    { label: 'O‘qilmagan', value: dashboard.stats.unreadBooks, icon: BookOpen },
    { label: 'Sevimlilar', value: dashboard.stats.favoriteBooks, icon: Heart },
  ]
  const today = new Intl.DateTimeFormat('uz-UZ', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
    year: 'numeric',
  }).format(new Date())
  const todayMinutes =
    dashboard.readingActivity.at(-1)?.minutes ?? 0

  return (
    <div className="dashboard">
      <section aria-labelledby="dashboard-greeting" className="dashboard-intro">
        <div>
          <p className="dashboard-eyebrow">{today}</p>
          <h1 className="dashboard-intro__title" id="dashboard-greeting">
            Xush kelibsiz, <em>{dashboard.readerName}</em>
          </h1>
          <p className="dashboard-intro__description">
            Bugun mutolaa uchun o‘zingizga bir oz vaqt ajrating.
          </p>
        </div>
        <div className="dashboard-streak">
          <span aria-hidden="true" className="dashboard-streak__icon">
            <Flame size={17} />
          </span>
          <span>
            <strong>{dashboard.readingStreak} kun</strong>
            <small>uzluksiz mutolaa</small>
          </span>
        </div>
      </section>

      <section aria-label="Kutubxona ko‘rsatkichlari" className="dashboard-stats">
        {stats.map(({ icon: Icon, label, value }) => (
          <div className="dashboard-stat" key={label}>
            <span aria-hidden="true" className="dashboard-stat__icon">
              <Icon size={16} strokeWidth={1.7} />
            </span>
            <strong className="dashboard-stat__value">{value}</strong>
            <span className="dashboard-stat__label">{label}</span>
          </div>
        ))}
      </section>

      <ReadingAchievements
        badges={dashboard.readingBadges}
        currentStreak={dashboard.readingStreak}
        longestStreak={dashboard.longestReadingStreak}
      />

      <section aria-label="Bugungi o‘qish rejasi" className="dashboard-daily-plan">
        <div>
          <p className="dashboard-eyebrow">BUGUNGI NIYAT</p>
          <h2>Har kuni bir necha sahifa — katta sayohatning boshlanishi.</h2>
        </div>
        <ProgressBar
          className="dashboard-daily-plan__progress"
          label={`${todayMinutes} / ${dashboard.dailyGoalMinutes} daqiqa`}
          value={todayMinutes}
          max={dashboard.dailyGoalMinutes}
        />
      </section>
      {user && <LiveReadingTimer key={user.uid} userId={user.uid} />}

      <section aria-labelledby="reading-title" className="dashboard-reading">
        <div className="dashboard-section-heading">
          <div>
            <p className="dashboard-eyebrow">DAVOM ETING</p>
            <h2 className="dashboard-section-title" id="reading-title">
              Hozir o‘qilayotgan
            </h2>
          </div>
          <Link className="dashboard-text-link" to="/javon">
            Kitob javoni <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </div>

        {dashboard.currentlyReading.length ? (
          <div className="dashboard-reading__books">
            {dashboard.currentlyReading.map((book, index) => (
              <article
                className={`dashboard-reading-book${index === 0 ? ' dashboard-reading-book--featured' : ''}`}
                key={book.id}
              >
                <BookCover book={book} size={index === 0 ? 'large' : 'small'} />
                <div className="dashboard-reading-book__details">
                  <div className="dashboard-reading-book__meta">
                    <span>{index === 0 ? 'ASOSIY MUTOLAA' : 'JARAYONDA'}</span>
                    {book.favorite && (
                      <Heart
                        aria-label="Sevimli kitob"
                        className="dashboard-reading-book__heart"
                        fill="currentColor"
                        size={13}
                      />
                    )}
                  </div>
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                  <ProgressBar
                    className="dashboard-reading-book__progress"
                    label={`${book.currentPage} / ${book.totalPages} sahifa`}
                    showValue={false}
                    value={book.progress}
                  />
                  <span className="dashboard-reading-book__percent">
                    {book.progress}% o‘qildi
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            action={
              <Button onClick={() => navigate('/kitob-qoshish')} size="small">
                <Plus aria-hidden="true" size={14} /> Kitob qo‘shish
              </Button>
            }
            description="Mutolaa qilayotgan kitobingizni qo‘shsangiz, jarayon shu yerda ko‘rinadi."
            title="Hozircha mutolaa yo‘q"
          />
        )}
      </section>

      <div className="dashboard-lower">
        <ReadingActivity days={dashboard.readingActivity} />

        <section aria-labelledby="recent-title" className="dashboard-recent">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">JAVONGIZGA YANGI</p>
              <h2 className="dashboard-section-title" id="recent-title">
                Yaqinda qo‘shilgan
              </h2>
            </div>
            <Link
              aria-label="Kutubxonadagi barcha kitoblar"
              className="dashboard-icon-link"
              to="/katalog"
            >
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          {dashboard.recentlyAdded.length ? (
            <div className="dashboard-recent__books">
              {dashboard.recentlyAdded.map((book) => (
                <Link
                  className="dashboard-recent-book"
                  key={book.id}
                  to={`/kitob/${book.id}`}
                >
                  <BookCover book={book} />
                  <div className="dashboard-recent-book__info">
                    <h3>{book.title}</h3>
                    <p>{book.author}</p>
                    <time dateTime={new Date(book.createdAt).toISOString()}>
                      {new Intl.DateTimeFormat('uz-UZ', {
                        day: 'numeric',
                        month: 'long',
                      }).format(new Date(book.createdAt))}
                    </time>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              description="Yangi kitoblar qo‘shganingizda ular shu yerda paydo bo‘ladi."
              title="Javon hali bo‘sh"
            />
          )}
        </section>
      </div>

      <section aria-label="Mutolaa va umumiy jarayon" className="dashboard-reading-summary">
        <div>
          <span>Kitoblaringizdagi o‘rtacha jarayon</span>
          <strong>{dashboard.stats.averageProgress}%</strong>
        </div>
        <ProgressBar
          showValue={false}
          value={dashboard.stats.averageProgress}
        />
        <Badge variant="forest">
          {dashboard.stats.readBooks} ta asar yakunlangan
        </Badge>
      </section>

      <nav aria-label="Tezkor amallar" className="dashboard-actions">
        <span className="dashboard-actions__label">Tezkor amal</span>
        <Button onClick={() => navigate('/kitob-qoshish')} size="small">
          <Plus aria-hidden="true" size={15} /> Kitob qo‘shish
        </Button>
        <Link className="dashboard-action-link" to="/kundalik">
          <BookOpen aria-hidden="true" size={15} />
          Mutolaani qayd etish
        </Link>
        <Link className="dashboard-action-link" to="/sevimlilar">
          <Heart aria-hidden="true" size={15} />
          Sevimlilar ({dashboard.stats.favoriteBooks})
        </Link>
        <Button onClick={() => setQuoteOpen(true)} size="small" variant="secondary">
          <Quote aria-hidden="true" size={15} />
          Iqtiboslar
        </Button>
      </nav>
      <QuoteCardsModal onClose={() => setQuoteOpen(false)} open={quoteOpen} />
    </div>
  )
}

export default DashboardPage
