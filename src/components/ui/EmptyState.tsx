import { BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'

export interface EmptyStateProps {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}

function EmptyState({
  action,
  description,
  icon,
  title,
}: EmptyStateProps) {
  return (
    <div className="ui-empty">
      <span aria-hidden="true" className="ui-empty__icon">
        {icon ?? <BookOpen size={19} strokeWidth={1.6} />}
      </span>
      <h3 className="ui-empty__title">{title}</h3>
      <p className="ui-empty__description">{description}</p>
      {action && <div className="ui-empty__action">{action}</div>}
    </div>
  )
}

export default EmptyState
