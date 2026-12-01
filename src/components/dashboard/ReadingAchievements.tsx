import { useState } from 'react'
import {
  BookOpenCheck,
  Flame,
  LockKeyhole,
  ScrollText,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Button, Modal, ProgressBar } from '../ui'
import type { ReadingActivityDay, ReadingBadge } from '../../types/dashboard'

interface ReadingAchievementsProps {
  badges: ReadingBadge[]
  currentStreak: number
  longestStreak: number
  readingActivity: ReadingActivityDay[]
}

const icons = {
  sparkles: Sparkles,
  flame: Flame,
  book: BookOpenCheck,
  pages: ScrollText,
} as const

function ReadingAchievements({
  badges,
  currentStreak,
  longestStreak,
  readingActivity,
}: ReadingAchievementsProps) {
  const [open, setOpen] = useState(false)
  const earnedCount = badges.filter((badge) => badge.earned).length
  const featuredBadges = badges.filter((badge) => badge.earned).slice(0, 3)

  return (
    <>
      <section aria-labelledby="achievement-title" className="dashboard-achievements">
        <div className="dashboard-achievements__intro">
          <span aria-hidden="true" className="dashboard-achievements__seal">
            <Trophy size={18} />
          </span>
          <div>
            <p className="dashboard-eyebrow">MUTOLAADAGI IZCHILLIK</p>
            <h2 className="dashboard-section-title" id="achievement-title">
              Yutuqlar
            </h2>
          </div>
          <span className="dashboard-achievements__count">
            {earnedCount} / {badges.length} ochildi
          </span>
        </div>

        <div aria-label="Ochilgan yutuqlar" className="dashboard-achievements__featured">
          {featuredBadges.length ? (
            featuredBadges.map((badge) => {
              const Icon = icons[badge.icon]
              return (
                <span className="dashboard-achievement-chip" key={badge.id}>
                  <Icon aria-hidden="true" size={15} />
                  {badge.title}
                </span>
              )
            })
          ) : (
            <p className="dashboard-achievements__hint">
              Birinchi qaydingizni kiriting — ilk nishon sizni kutmoqda.
            </p>
          )}
        </div>

        <div className="dashboard-achievements__streak">
          <span className="dashboard-achievements__streak-current">
            <Flame aria-hidden="true" size={16} />
            <span>Hozirgi izchillik</span>
            <strong>{currentStreak} kun</strong>
          </span>
          <span className="dashboard-achievements__streak-best">
            <Trophy aria-hidden="true" size={15} />
            <span>Eng yaxshi</span>
            <strong>{longestStreak} kun</strong>
          </span>
        </div>

        <div
          aria-label="So‘nggi yetti kunlik mutolaa faolligi"
          className="dashboard-achievements__week"
          role="group"
        >
          <span className="dashboard-achievements__week-title">SO‘NGGI 7 KUN</span>
          <div className="dashboard-achievements__week-days">
            {readingActivity.map(({ date, day, minutes }) => (
              <span
                aria-label={`${date}: ${minutes} daqiqa`}
                className={`dashboard-achievements__week-day${minutes > 0 ? ' dashboard-achievements__week-day--active' : ''}`}
                key={date}
                role="img"
                title={`${date}: ${minutes} daqiqa`}
              >
                <span aria-hidden="true">{day}</span>
                <span
                  aria-hidden="true"
                  className="dashboard-achievements__week-mark"
                  style={{
                    '--activity-level': `${Math.max(16, Math.min(minutes / 60, 1) * 100)}%`,
                  } as React.CSSProperties}
                />
              </span>
            ))}
          </div>
        </div>

        <Button onClick={() => setOpen(true)} size="small" variant="secondary">
          Barcha yutuqlar
        </Button>
      </section>

      <Modal
        description="Yutuqlar mutolaa qaydlaringiz va yakunlagan kitoblaringiz asosida hisoblanadi."
        onClose={() => setOpen(false)}
        open={open}
        title="Mutolaa yutuqlari"
      >
        <div className="achievement-modal">
          <div className="achievement-modal__summary">
            <Trophy aria-hidden="true" size={18} />
            <span><strong>{earnedCount}</strong> ta nishon ochildi</span>
          </div>
          <div className="achievement-grid">
            {badges.map((badge) => {
              const Icon = icons[badge.icon]
              return (
                <article
                  aria-label={`${badge.title}: ${badge.earned ? 'ochilgan' : `${badge.progress} / ${badge.target}`}`}
                  className={`achievement-card${badge.earned ? ' achievement-card--earned' : ''}`}
                  key={badge.id}
                >
                  <span className="achievement-card__icon">
                    {badge.earned ? <Icon aria-hidden="true" size={19} /> : <LockKeyhole aria-hidden="true" size={17} />}
                  </span>
                  <div className="achievement-card__content">
                    <h3>{badge.title}</h3>
                    <p>{badge.description}</p>
                    <ProgressBar
                      label={`${Math.min(badge.progress, badge.target)} / ${badge.target}`}
                      max={badge.target}
                      showValue={false}
                      value={Math.min(badge.progress, badge.target)}
                    />
                  </div>
                  {badge.earned && <span className="achievement-card__status">OCHILDI</span>}
                </article>
              )
            })}
          </div>
        </div>
      </Modal>
    </>
  )
}

export default ReadingAchievements
