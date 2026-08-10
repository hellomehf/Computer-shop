import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/cn'

interface FieldProps {
  label?: ReactNode
  error?: string
  hint?: string
  id?: string
  children: ReactNode
}

const fieldClass =
  'w-full border-2 border-cream bg-bg-dark px-3 py-2 font-body text-sm text-cream ' +
  'shadow-[inset_2px_2px_0_0_#000] outline-none ' +
  'focus:border-yellow focus:outline-2 focus:outline-yellow ' +
  'placeholder:text-cream/40'

export function Field({ label, error, hint, id, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="font-display text-[9px] uppercase text-yellow"
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <span className="font-body text-xs text-orange">! {error}</span>
      ) : hint ? (
        <span className="font-body text-xs text-cream/50">{hint}</span>
      ) : null}
    </div>
  )
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode
  error?: string
  hint?: string
}

export function Input({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: InputProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <input id={id} className={cn(fieldClass, className)} {...props} />
    </Field>
  )
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode
  error?: string
  hint?: string
}

export function Textarea({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: TextareaProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <textarea id={id} className={cn(fieldClass, 'min-h-[90px]', className)} {...props} />
    </Field>
  )
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode
  error?: string
  hint?: string
  children: ReactNode
}

export function Select({
  label,
  error,
  hint,
  className,
  id,
  children,
  ...props
}: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <select id={id} className={cn(fieldClass, 'appearance-none', className)} {...props}>
        {children}
      </select>
    </Field>
  )
}
