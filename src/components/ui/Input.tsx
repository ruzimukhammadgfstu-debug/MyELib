import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '../../utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
  leadingIcon?: ReactNode
}

function Input({
  className,
  error,
  hint,
  id,
  label,
  leadingIcon,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const descriptionId = error ? errorId : hint ? hintId : undefined

  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={inputId}>
        {label}
      </label>
      {leadingIcon ? (
        <div className="ui-input-wrap">
          <span aria-hidden="true" className="ui-input-icon">
            {leadingIcon}
          </span>
          <input
            aria-describedby={descriptionId}
            aria-invalid={error ? true : undefined}
            className={cn('ui-field__control', 'ui-input', className)}
            id={inputId}
            {...props}
          />
        </div>
      ) : (
        <input
          aria-describedby={descriptionId}
          aria-invalid={error ? true : undefined}
          className={cn('ui-field__control', className)}
          id={inputId}
          {...props}
        />
      )}
      {error ? (
        <p className="ui-field__error" id={errorId}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="ui-field__hint" id={hintId}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export default Input
