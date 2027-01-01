// MIT source excerpts from 21st.dev. See docs/ui-sources.md for
// exact component and demo attribution, changes and license terms.
import * as React from 'react'
import { ChevronDown as ChevronDownIcon, Loader2Icon } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function Loader({ className, ...props }: React.ComponentProps<typeof Loader2Icon>) {
  return (
    <Loader2Icon
      aria-label="Loading"
      className={cn('size-4 motion-safe:animate-spin', className)}
      role="status"
      {...props}
    />
  )
}

type ButtonProps = React.ComponentProps<'button'> & {
  variant?: 'default' | 'secondary' | 'ghost' | 'outline' | 'link' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  leftIcon?: React.ReactNode
  loading?: boolean
}

export function Button({
  variant = 'default',
  size = 'default',
  leftIcon,
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      type="button"
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[var(--ring)] [&_svg:not([class*='size-'])]:size-4 disabled:pointer-events-none disabled:opacity-55",
        size === 'default' && 'h-10 px-4',
        size === 'sm' && 'h-9 px-3 text-sm',
        size === 'lg' && 'h-12 px-5 text-base',
        size === 'icon' && 'size-10 p-0',
        variant === 'default' && 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90',
        variant === 'outline' &&
          'border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--muted)]',
        variant === 'secondary' && 'bg-[var(--muted)] text-[var(--foreground)] hover:opacity-80',
        variant === 'ghost' && 'text-[var(--foreground)] hover:bg-[var(--muted)]',
        variant === 'link' && 'h-auto px-0 underline underline-offset-4 hover:opacity-80',
        variant === 'destructive' && 'bg-red-800 text-white hover:bg-red-900',
        className
      )}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader /> : leftIcon}
      {children}
    </button>
  )
}

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label
      data-slot="label"
      className={cn('text-sm font-medium text-[var(--foreground)]', className)}
      {...props}
    />
  )
}

const field =
  'h-11 w-full min-w-0 rounded-[10px] border border-[var(--border)] bg-[var(--background)] px-3 text-base sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-60'

export function Input({
  leftIcon,
  className,
  type,
  ...props
}: React.ComponentProps<'input'> & { leftIcon?: React.ReactNode }) {
  const input = (
    <input
      data-slot="input"
      type={type}
      className={cn(
        type === 'checkbox' || type === 'radio' ? 'size-4 accent-[var(--primary)]' : field,
        type === 'file' &&
          'cursor-pointer p-0 pr-3 file:me-3 file:h-full file:border-0 file:border-r file:border-solid file:border-[var(--border)] file:bg-transparent file:px-3 file:text-sm file:font-medium',
        leftIcon && 'pl-9',
        className
      )}
      {...props}
    />
  )
  if (!leftIcon) return input
  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute left-3 text-[var(--muted-foreground)] [&_svg]:size-4">
        {leftIcon}
      </span>
      {input}
    </div>
  )
}

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(field, 'min-h-24 h-auto resize-y py-2', className)}
      {...props}
    />
  )
}

export function Form(props: React.ComponentProps<'form'>) {
  return <form data-slot="form" {...props} />
}

export interface SelectPropsNative extends React.SelectHTMLAttributes<HTMLSelectElement> {
  children: React.ReactNode
}

const SelectNative = React.forwardRef<HTMLSelectElement, SelectPropsNative>(
  ({ className, children, ...props }, ref) => {
    return (
      <span className="relative block min-w-0">
        <select
          data-slot="select"
          className={cn(
            field,
            'peer inline-flex cursor-pointer appearance-none items-center transition-shadow',
            props.multiple ? 'py-1 [&>*]:px-3 [&>*]:py-1 [&_option:checked]:bg-accent' : 'h-11 pe-8 ps-3',
            className
          )}
          ref={ref}
          {...props}
        >
          {children}
        </select>
        {!props.multiple && (
          <span className="pointer-events-none absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center text-[var(--muted-foreground)] peer-disabled:opacity-50">
            <ChevronDownIcon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
        )}
      </span>
    )
  }
)
SelectNative.displayName = 'SelectNative'

export { SelectNative as Select }
