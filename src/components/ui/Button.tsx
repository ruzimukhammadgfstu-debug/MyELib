import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'small' | 'medium' | 'large'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
}

function Button({
  children,
  className,
  disabled,
  loading = false,
  size = 'medium',
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'ui-button',
        `ui-button--${variant}`,
        size !== 'medium' && `ui-button--${size}`,
        className,
      )}
      disabled={disabled || loading}
      type={type}
      {...props}
    >
      {loading && (
        <LoaderCircle aria-hidden="true" className="ui-button__spinner" size={15} />
      )}
      {children}
    </button>
  )
}

export default Button
