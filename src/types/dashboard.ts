import type { Book, ReadingSession } from './library'

export type DashboardBook = Book & { progress: number }

export interface ReadingActivityDay {
  day: string
  date: string
  minutes: number
}

export interface ReadingBadge {
  id: string
  title: string
  description: string
  icon: 'sparkles' | 'flame' | 'book' | 'pages'
  progress: number
  target: number
  earned: boolean
}

export interface DashboardData {
  readerName: string
  readingStreak: number
  longestReadingStreak: number
  readingBadges: ReadingBadge[]
  dailyGoalMinutes: number
  stats: {
    totalBooks: number
    readBooks: number
    readingBooks: number
    unreadBooks: number
    favoriteBooks: number
    averageProgress: number
  }
  currentlyReading: DashboardBook[]
  recentlyAdded: DashboardBook[]
  readingActivity: ReadingActivityDay[]
}

export function deriveDashboardData(
  books: Book[],
  sessions: ReadingSession[],
  readerName: string,
  dailyGoalMinutes = 30,
  now = new Date(),
): DashboardData {
  const withProgress = books.map((book) => ({
    ...book,
    progress:
      book.totalPages > 0
        ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
        : 0,
  }))
  const dayKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

  const readingActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index)
    const key = dayKey(date)
    return {
      date: key,
      day: new Intl.DateTimeFormat('uz-UZ', { weekday: 'short' })
        .format(date)
        .replace('.', ''),
      minutes: sessions
        .filter((session) => dayKey(new Date(session.date)) === key)
        .reduce((total, session) => total + session.minutes, 0),
    }
  })

  const activeDays = new Set(sessions.map((session) => dayKey(new Date(session.date))))
  let readingStreak = 0
  for (let offset = 0; offset < 366; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
    if (!activeDays.has(dayKey(date))) {
      if (offset === 0) continue
      break
    }
    readingStreak += 1
  }

  const sortedActiveDays = [...activeDays].sort()
  let longestReadingStreak = 0
  let consecutiveDays = 0
  let previousDay = -2
  for (const activeDay of sortedActiveDays) {
    const [year, month, day] = activeDay.split('-').map(Number)
    const dayNumber = Date.UTC(year, month - 1, day) / 86_400_000
    consecutiveDays = dayNumber === previousDay + 1 ? consecutiveDays + 1 : 1
    longestReadingStreak = Math.max(longestReadingStreak, consecutiveDays)
    previousDay = dayNumber
  }

  const readingBooks = withProgress.filter((book) => book.status === 'reading')
  const addedBooks = [...withProgress].sort((a, b) => b.createdAt - a.createdAt)
  const pagesRead = sessions.reduce((total, session) => total + session.pagesRead, 0)
  const finishedBooks = books.filter((book) => book.status === 'read').length
  const readingBadges: ReadingBadge[] = [
    {
      id: 'first-session',
      title: 'Ilk qadam',
      description: 'Birinchi mutolaa qaydini kiriting.',
      icon: 'sparkles',
      progress: sessions.length,
      target: 1,
      earned: sessions.length >= 1,
    },
    {
      id: 'three-day-streak',
      title: 'Uch kunlik odat',
      description: 'Uch kun ketma-ket mutolaa qiling.',
      icon: 'flame',
      progress: longestReadingStreak,
      target: 3,
      earned: longestReadingStreak >= 3,
    },
    {
      id: 'week-streak',
      title: 'Haftalik kitobxon',
      description: 'Yetti kunlik mutolaa izchilligiga erishing.',
      icon: 'flame',
      progress: longestReadingStreak,
      target: 7,
      earned: longestReadingStreak >= 7,
    },
    {
      id: 'first-book',
      title: 'Birinchi yakun',
      description: 'Kutubxonangizdagi ilk kitobni yakunlang.',
      icon: 'book',
      progress: finishedBooks,
      target: 1,
      earned: finishedBooks >= 1,
    },
    {
      id: 'five-books',
      title: 'Asarlar sayyohi',
      description: 'Beshta kitobni yakunlang.',
      icon: 'book',
      progress: finishedBooks,
      target: 5,
      earned: finishedBooks >= 5,
    },
    {
      id: 'hundred-pages',
      title: 'Yuz sahifa',
      description: 'Kundalikda yuz sahifalik mutolaani qayd eting.',
      icon: 'pages',
      progress: pagesRead,
      target: 100,
      earned: pagesRead >= 100,
    },
  ]

  return {
    readerName,
    readingStreak,
    longestReadingStreak,
    readingBadges,
    dailyGoalMinutes,
    stats: {
      totalBooks: books.length,
      readBooks: books.filter((book) => book.status === 'read').length,
      readingBooks: readingBooks.length,
      unreadBooks: books.filter((book) => book.status === 'unread').length,
      favoriteBooks: books.filter((book) => book.favorite).length,
      averageProgress: books.length
        ? Math.round(withProgress.reduce((sum, book) => sum + book.progress, 0) / books.length)
        : 0,
    },
    currentlyReading: readingBooks
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 3),
    recentlyAdded: addedBooks.slice(0, 4),
    readingActivity,
  }
}
