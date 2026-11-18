import { useId } from 'react'
import type { ReadingActivityDay } from '../../types/dashboard'

interface ReadingActivityProps {
  days: ReadingActivityDay[]
}

function ReadingActivity({ days }: ReadingActivityProps) {
  const gradientId = useId()
  const maxMinutes = Math.max(...days.map(({ minutes }) => minutes), 1)
  const points = days.map(({ minutes }, index) => {
    const x = 20 + (index * 560) / Math.max(days.length - 1, 1)
    const y = 154 - (minutes / maxMinutes) * 112
    return { x, y }
  })
  const linePoints = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const areaPoints = `20,170 ${linePoints} 580,170`

  return (
    <section aria-labelledby="activity-title" className="dashboard-activity">
      <div className="dashboard-section-heading">
        <div>
          <p className="dashboard-eyebrow">MUTOLAA ODATI</p>
          <h2 className="dashboard-section-title" id="activity-title">
            O‘qish faolligi
          </h2>
        </div>
        <span className="dashboard-activity__range">So‘nggi 7 kun</span>
      </div>

      <div className="dashboard-chart">
        <svg
          aria-label="Hafta davomida kunlik o‘qish daqiqalari grafigi"
          className="dashboard-chart__svg"
          preserveAspectRatio="none"
          role="img"
          viewBox="0 0 600 180"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#78907a" stopOpacity=".23" />
              <stop offset="100%" stopColor="#78907a" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[52, 94, 136, 170].map((y) => (
            <line
              className="dashboard-chart__gridline"
              key={y}
              x1="20"
              x2="580"
              y1={y}
              y2={y}
            />
          ))}
          <polygon fill={`url(#${gradientId})`} points={areaPoints} />
          <polyline
            className="dashboard-chart__line"
            points={linePoints}
          />
          {points.map(({ x, y }, index) => (
            <circle
              className="dashboard-chart__point"
              cx={x}
              cy={y}
              key={days[index].day}
              r="4"
            />
          ))}
        </svg>
        <div aria-hidden="true" className="dashboard-chart__labels">
          {days.map(({ day }) => (
            <span key={day}>{day}</span>
          ))}
        </div>
      </div>

      <p className="dashboard-activity__summary">
        Bu hafta <strong>{days.reduce((sum, day) => sum + day.minutes, 0)} daqiqa</strong>{' '}
        mutolaa qildingiz
      </p>
    </section>
  )
}

export default ReadingActivity
