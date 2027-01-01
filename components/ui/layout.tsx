// MIT excerpts from Live Preview Form, Sidebar, Navigation Menu, Typography,
// Card, Skeleton and Animated Toggle Layout Container on 21st.dev.
// Full attribution and exact origins are in docs/ui-sources.md.
import * as React from 'react'
import { NavigationMenu as NavigationMenuPrimitive, Separator as SeparatorPrimitive } from 'radix-ui'
import { cn } from './controls'

export function Shell({ className, ...props }: React.ComponentProps<'main'>) {
  return <main data-slot="shell" className={cn('w-full flex-1 min-w-0', className)} {...props} />
}

export function Header({ className, ...props }: React.ComponentProps<'header'>) {
  return <header data-slot="header" className={cn('w-full', className)} {...props} />
}

export const Nav = React.forwardRef<
  React.ComponentRef<typeof NavigationMenuPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>
>(({ className, children, ...props }, ref) => (
  <NavigationMenuPrimitive.Root
    ref={ref}
    data-slot="nav"
    className={cn('relative flex items-center justify-center', className)}
    {...props}
  >
    {children}
  </NavigationMenuPrimitive.Root>
))
Nav.displayName = NavigationMenuPrimitive.Root.displayName

export function A(props: React.ComponentProps<'a'>) {
  return <a data-slot="link" {...props} />
}

export function Photo({ alt, ...props }: React.ComponentProps<'img'> & { alt: string }) {
  // Browser URLs from the marketplace include the authenticated preview endpoint.
  return <img data-slot="photo" alt={alt} {...props} />
}

export function Avatar({ className, ...props }: React.ComponentProps<typeof Photo>) {
  return (
    <Photo
      decoding="async"
      className={cn('size-11 shrink-0 rounded-2xl object-cover', className)}
      {...props}
    />
  )
}

// bysages Typography parts, with semantic heading levels for the document outline.
export function Heading({
  level = 1,
  children,
  ...rest
}: React.HTMLAttributes<HTMLHeadingElement> & { level?: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const Tag = ('h' + level) as 'h1'
  return (
    <Tag {...rest} data-scope="typography" data-part="heading">
      {children}
    </Tag>
  )
}

export function Text({ children, ...rest }: React.ComponentProps<'p'>) {
  return (
    <p {...rest} data-scope="typography" data-part="body">
      {children}
    </p>
  )
}

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      className={cn(
        'rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]',
        className
      )}
      {...props}
    />
  )
)
Card.displayName = 'Card'

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn('motion-safe:animate-pulse rounded-md bg-[var(--muted)]', className)}
      {...props}
    />
  )
}

export const Separator = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(({ className, orientation = 'horizontal', decorative = true, ...props }, ref) => (
  <SeparatorPrimitive.Root
    ref={ref}
    decorative={decorative}
    orientation={orientation}
    className={cn(
      'shrink-0 bg-[var(--border)]',
      orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
      className
    )}
    {...props}
  />
))
Separator.displayName = SeparatorPrimitive.Root.displayName
