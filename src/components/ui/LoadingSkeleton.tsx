import type { CSSProperties } from 'react'
import { cn } from '../../utils/cn'

export type SkeletonVariant = 'text' | 'circle' | 'rect'

export interface LoadingSkeletonProps {
  variant?: SkeletonVariant
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  className?: string
}

function LoadingSkeleton({
  className,
  height,
  variant = 'text',
  width,
}: LoadingSkeletonProps) {
  const defaultSize =
    variant === 'circle'
      ? { width: 44, height: 44 }
      : variant === 'text'
        ? { width: '72%', height: 12 }
        : { width: '100%', height: 112 }

  return (
    <span
      aria-hidden="true"
      className={cn('ui-skeleton', `ui-skeleton--${variant}`, className)}
      style={{ width: width ?? defaultSize.width, height: height ?? defaultSize.height }}
    />
  )
}

export default LoadingSkeleton
