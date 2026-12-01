import type { InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '../../utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
}

function Input({
  className,
  error,
  hint,
  id,
  label,
  leadingIcon,
  trailingIcon,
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
      <div className="ui-input-wrap" style={{ position: 'relative' }}>
        {leadingIcon ? (
          <span aria-hidden="true" className="ui-input-icon">
            {leadingIcon}
          </span>
        ) : null}
        {trailingIcon ? (
          <span aria-hidden="true" className="ui-input-icon" style={{ left: 'auto', right: '13px' }}>
            {trailingIcon}
          </span>
        ) : null}
        <input
          aria-describedby={descriptionId}
          aria-invalid={error ? true : undefined}
          className={cn('ui-field__control', className, leadingIcon ? 'ui-input' : undefined, trailingIcon ? 'ui-input--trailing' : undefined)}
          id={inputId}
          {...props}
        />
      </div>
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
