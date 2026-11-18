import { ChevronDown } from 'lucide-react'
import type { ReactNode, SelectHTMLAttributes } from 'react'
import { useId } from 'react'
import { cn } from '../../utils/cn'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  hint?: string
  error?: string
  children: ReactNode
}

function Select({
  children,
  className,
  error,
  hint,
  id,
  label,
  ...props
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const hintId = `${selectId}-hint`
  const errorId = `${selectId}-error`
  const descriptionId = error ? errorId : hint ? hintId : undefined

  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={selectId}>
        {label}
      </label>
      <div className="ui-select-wrap">
        <select
          aria-describedby={descriptionId}
          aria-invalid={error ? true : undefined}
          className={cn('ui-field__control', 'ui-select', className)}
          id={selectId}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden="true" className="ui-select-icon" size={16} />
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

export default Select
