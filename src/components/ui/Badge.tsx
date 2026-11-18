import type { HTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export type BadgeVariant = 'neutral' | 'forest' | 'walnut' | 'gold' | 'success'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

function Badge({
  children,
  className,
  variant = 'neutral',
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn('ui-badge', `ui-badge--${variant}`, className)}
      {...props}
    >
      {children}
    </span>
  )
}

export default Badge
