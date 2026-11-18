import { useEffect, useState } from 'react'
import { BookOpenCheck, CirclePause, CirclePlay, RotateCcw, Timer } from 'lucide-react'
import { Button, Input, Modal, Select } from '../ui'
import { useLibrary } from '../../contexts/library-context'

type TimerStatus = 'idle' | 'running' | 'paused' | 'complete'

interface TimerState {
  status: TimerStatus
  bookId: string
  durationMinutes: number
  endsAt: number | null
  remainingSeconds: number
}

interface PersistedTimerState {
  timer: TimerState
  error: string
}

function isTimerState(value: unknown): value is TimerState {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    ['running', 'paused', 'complete'].includes(String(value.status)) &&
    'bookId' in value &&
    typeof value.bookId === 'string' &&
    'durationMinutes' in value &&
    typeof value.durationMinutes === 'number' &&
    Number.isInteger(value.durationMinutes) &&
    value.durationMinutes >= 1 &&
    'endsAt' in value &&
    (value.endsAt === null || typeof value.endsAt === 'number') &&
    'remainingSeconds' in value &&
    typeof value.remainingSeconds === 'number' &&
    Number.isInteger(value.remainingSeconds) &&
    value.remainingSeconds >= 0 &&
    value.remainingSeconds <= 60 * 60 &&
    value.durationMinutes <= 60 &&
    (
      (value.status === 'running' && typeof value.endsAt === 'number') ||
      (value.status !== 'running' && value.endsAt === null)
    )
  )
}

const idleTimer: TimerState = {
  status: 'idle',
  bookId: '',
  durationMinutes: 25,
  endsAt: null,
  remainingSeconds: 0,
}

function restoreTimer(userId: string): PersistedTimerState {
  try {
    const saved = sessionStorage.getItem(`elib:reading-timer:${userId}`)
    if (!saved) return { timer: idleTimer, error: '' }
    const value: unknown = JSON.parse(saved)
    if (!isTimerState(value)) {
      throw new Error('Saqlangan taymer holati yaroqsiz.')
    }
    const parsed = value
    if (parsed.status === 'running' && parsed.endsAt !== null && parsed.endsAt <= Date.now()) {
      return {
        timer: { ...parsed, status: 'complete', endsAt: null, remainingSeconds: 0 },
        error: '',
      }
    }
    return { timer: parsed, error: '' }
  } catch (error) {
    return {
      timer: idleTimer,
      error:
        error instanceof Error
          ? `Oldingi taymer holatini tiklab bo‘lmadi: ${error.message}`
          : 'Oldingi taymer holatini tiklab bo‘lmadi.',
    }
  }
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

interface LiveReadingTimerProps {
  userId: string
}

function LiveReadingTimer({ userId }: LiveReadingTimerProps) {
  const { books, saveSession } = useLibrary()
  const [restored] = useState(() => restoreTimer(userId))
  const [timer, setTimer] = useState(restored.timer)
  const [selectedBookId, setSelectedBookId] = useState(restored.timer.bookId)
  const [secondsLeft, setSecondsLeft] = useState(restored.timer.remainingSeconds)
  const [storageError, setStorageError] = useState(restored.error)
  const [pagesRead, setPagesRead] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const availableBooks = books.filter(
    (book) => book.status === 'reading' || book.status === 'unread',
  )
  const chosenBook =
    availableBooks.find((book) => book.id === selectedBookId) ?? availableBooks[0]
  const activeBook = timer.bookId
    ? books.find((book) => book.id === timer.bookId)
    : chosenBook

  function persistTimer(next: TimerState) {
    try {
      if (next.status === 'idle') {
        sessionStorage.removeItem(`elib:reading-timer:${userId}`)
      } else {
        sessionStorage.setItem(`elib:reading-timer:${userId}`, JSON.stringify(next))
      }
      setStorageError('')
    } catch (storageFailure) {
      setStorageError(
        storageFailure instanceof Error
          ? `Taymer holatini saqlab bo‘lmadi: ${storageFailure.message}`
          : 'Taymer holatini saqlab bo‘lmadi.',
      )
    }
    setTimer(next)
  }

  useEffect(() => {
    if (timer.status !== 'running' || timer.endsAt === null) return
    const endsAt = timer.endsAt

    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining === 0) {
        const completed: TimerState = {
          ...timer,
          status: 'complete',
          endsAt: null,
          remainingSeconds: 0,
        }
        try {
          sessionStorage.setItem(`elib:reading-timer:${userId}`, JSON.stringify(completed))
        } catch (storageFailure) {
          setStorageError(
            storageFailure instanceof Error
              ? `Taymer holatini saqlab bo‘lmadi: ${storageFailure.message}`
              : 'Taymer holatini saqlab bo‘lmadi.',
          )
        }
        setTimer(completed)
      }
    }, 250)

    return () => window.clearInterval(interval)
  }, [timer, userId])

  function startTimer(now: number) {
    if (!chosenBook) {
      setError('Avval mutolaa qilmoqchi bo‘lgan kitobingizni tanlang.')
      return
    }
    const next: TimerState = {
      status: 'running',
      bookId: chosenBook.id,
      durationMinutes: timer.durationMinutes || 25,
      endsAt: now + (timer.remainingSeconds || timer.durationMinutes * 60) * 1000,
      remainingSeconds: timer.remainingSeconds || timer.durationMinutes * 60,
    }
    setSecondsLeft(next.remainingSeconds)
    setError('')
    persistTimer(next)
  }

  function pauseTimer() {
    if (!timer.endsAt) return
    const remainingSeconds = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000))
    const next: TimerState = {
      ...timer,
      status: 'paused',
      endsAt: null,
      remainingSeconds,
    }
    setSecondsLeft(remainingSeconds)
    persistTimer(next)
  }

  function cancelTimer() {
    persistTimer(idleTimer)
    setSecondsLeft(0)
    setPagesRead('')
    setNote('')
    setError('')
  }

  async function saveCompletedSession() {
    const pageCount = Number(pagesRead)
    if (!activeBook) {
      setError('Mutolaa qilingan kitob kutubxonada topilmadi.')
      return
    }
    if (
      pagesRead === '' ||
      !Number.isInteger(pageCount) ||
      pageCount < 0 ||
      pageCount > activeBook.totalPages - activeBook.currentPage
    ) {
      setError('O‘qilgan sahifalar sonini kitobda qolgan sahifalar oralig‘ida kiriting.')
      return
    }

    setBusy(true)
    setError('')
    try {
      await saveSession({
        bookId: activeBook.id,
        minutes: timer.durationMinutes,
        pagesRead: pageCount,
        note: note.trim(),
      })
      cancelTimer()
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Mutolaa qaydini saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section aria-label="Jonli mutolaa taymeri" className="live-reading-timer">
        <div className="live-reading-timer__intro">
          <span className="live-reading-timer__icon"><Timer aria-hidden="true" size={17} /></span>
          <div>
            <p className="dashboard-eyebrow">DIQQATNI JAMLANG</p>
            <h2>Jonli mutolaa sessiyasi</h2>
          </div>
        </div>

        <div className="live-reading-timer__controls">
          <Select
            aria-label="Taymer uchun kitob"
            disabled={timer.status === 'running' || timer.status === 'complete'}
            label="Kitob"
            onChange={(event) => setSelectedBookId(event.target.value)}
            value={chosenBook?.id ?? ''}
          >
            {availableBooks.map((book) => (
              <option key={book.id} value={book.id}>{book.title}</option>
            ))}
          </Select>
          <Select
            aria-label="Mutolaa davomiyligi"
            disabled={timer.status === 'running' || timer.status === 'complete'}
            label="Davomiyligi"
            onChange={(event) =>
              setTimer((current) => ({ ...current, durationMinutes: Number(event.target.value) }))
            }
            value={String(timer.durationMinutes)}
          >
            {[10, 15, 25, 30, 45, 60].map((minutes) => (
              <option key={minutes} value={minutes}>{minutes} daqiqa</option>
            ))}
          </Select>
          <div aria-live="polite" className={`live-reading-timer__clock${timer.status === 'running' ? ' live-reading-timer__clock--active' : ''}`}>
            {formatTime(timer.status === 'idle' ? timer.durationMinutes * 60 : secondsLeft)}
          </div>
          {timer.status === 'running' ? (
            <Button onClick={pauseTimer} size="small" variant="secondary">
              <CirclePause size={15} /> Tanaffus
            </Button>
          ) : timer.status === 'paused' ? (
            <Button onClick={() => startTimer(Date.now())} size="small">
              <CirclePlay size={15} /> Davom etish
            </Button>
          ) : timer.status === 'complete' ? (
            <Button onClick={() => setPagesRead('')} size="small">
              <BookOpenCheck size={15} /> Sahifalarni qayd etish
            </Button>
          ) : (
            <Button
              disabled={!availableBooks.length}
              onClick={() => startTimer(Date.now())}
              size="small"
            >
              <CirclePlay size={15} /> Mutolaani boshlash
            </Button>
          )}
          {(timer.status === 'running' || timer.status === 'paused') && (
            <Button onClick={cancelTimer} size="small" variant="ghost">Bekor qilish</Button>
          )}
        </div>

        <p className="live-reading-timer__caption">
          {timer.status === 'running'
            ? `“${activeBook?.title ?? 'Kitob'}” bilan sokin mutolaa.`
            : timer.status === 'paused'
              ? 'Taymer pauzada — tayyor bo‘lsangiz davom eting.'
              : timer.status === 'complete'
                ? 'Ajoyib! O‘qigan sahifalaringizni qayd eting.'
                : 'Sessiya tugagach, o‘qilgan sahifalar kitob jarayoniga qo‘shiladi.'}
        </p>
        {storageError && <p className="library-form-error" role="alert">{storageError}</p>}
        {error && timer.status !== 'complete' && <p className="library-form-error" role="alert">{error}</p>}
      </section>

      <Modal
        description={`“${activeBook?.title ?? 'Kitob'}” mutolaasi yakunlandi. Necha sahifa o‘qidingiz?`}
        onClose={() => {
          if (!busy) setError('')
        }}
        open={timer.status === 'complete'}
        title="Mutolaa sessiyasi tugadi"
      >
        <div className="reading-complete-form">
          <Input
            autoFocus
            label="O‘qilgan sahifalar"
            max={activeBook ? activeBook.totalPages - activeBook.currentPage : undefined}
            min={0}
            onChange={(event) => setPagesRead(event.target.value)}
            placeholder="Necha sahifa o‘qidingiz?"
            type="number"
            value={pagesRead}
          />
          <label className="book-editor__description">
            <span>Qisqa qayd (ixtiyoriy)</span>
            <textarea
              onChange={(event) => setNote(event.target.value)}
              placeholder="Bugungi mutolaadan taassurot…"
              rows={3}
              value={note}
            />
          </label>
          {error && <p className="library-form-error" role="alert">{error}</p>}
          <div className="reading-complete-form__actions">
            <Button disabled={busy} loading={busy} onClick={() => void saveCompletedSession()}>
              <BookOpenCheck size={15} /> Saqlash
            </Button>
            <Button disabled={busy} onClick={cancelTimer} variant="ghost">
              <RotateCcw size={14} /> Qaydni tashlab yuborish
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}

export default LiveReadingTimer
