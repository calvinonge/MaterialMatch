import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './controls'

const badgeVariants = cva(
  'inline-flex gap-1 items-center text-[var(--foreground)] rounded font-medium leading-none transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        normal: 'bg-[var(--muted)] text-[var(--foreground)] border-transparent',
        success: 'bg-green-100 text-[var(--foreground)] border-transparent',
        warning: 'bg-yellow-100 text-[var(--foreground)] border-transparent',
        info: 'bg-blue-100 text-[var(--foreground)] border-transparent',
        destructive: 'bg-red-100 text-[var(--foreground)] border-transparent',
      },
      size: {
        sm: 'px-2 py-1 text-xs',
        md: 'px-2.5 py-1 text-xs',
      },
    },
    defaultVariants: {
      variant: 'normal',
      size: 'md',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

function Badge({ className, variant = 'normal', size, leftIcon, rightIcon, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {leftIcon}
      {children}
      {rightIcon}
    </span>
  )
}

export { Badge, badgeVariants }
