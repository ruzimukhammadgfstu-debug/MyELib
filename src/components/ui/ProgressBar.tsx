import { cn } from '../../utils/cn'

export interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  showValue?: boolean
  className?: string
}

function ProgressBar({
  className,
  label,
  max = 100,
  showValue = true,
  value,
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0
  const safeValue = Number.isFinite(value) ? value : 0
  const progress = Math.min(Math.max(safeValue, 0), safeMax)
  const percentage = safeMax > 0 ? Math.round((progress / safeMax) * 100) : 0

  return (
    <div className={cn('ui-progress', className)}>
      {(label || showValue) && (
        <div className="ui-progress__head">
          {label && <span>{label}</span>}
          {showValue && (
            <span className="ui-progress__value">{percentage}%</span>
          )}
        </div>
      )}
      <div
        aria-label={label ?? 'Jarayon'}
        aria-valuemax={safeMax}
        aria-valuemin={0}
        aria-valuenow={progress}
        className="ui-progress__track"
        role="progressbar"
      >
        <div
          className="ui-progress__fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
