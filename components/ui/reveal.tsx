'use client'

// MIT excerpts from 21st.dev Lamp, Circular Text and Button with animated arrow.
// Exact sources and notices are in docs/motion-sources.md.
import type { ComponentProps, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Button, cn } from './controls'
import { ArrowRight, ArrowUpRight } from './icons'

type RevealProps = {
  as?: 'div' | 'span'
  className?: string
  children: ReactNode
  delay?: number
}

// Lamp's in-view headline movement, with the heading semantics left to the caller.
export function Reveal({ as = 'div', className, children, delay = 0 }: RevealProps) {
  const reduce = useReducedMotion()
  const Tag = as === 'span' ? motion.span : motion.div
  return (
    <Tag
      data-slot="reveal"
      className={cn(
        as === 'span' && 'inline-block',
        'motion-reduce:transform-none! motion-reduce:opacity-100!',
        className
      )}
      initial={{ opacity: 0.9, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: reduce ? 0 : delay,
        duration: reduce ? 0 : 0.52,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </Tag>
  )
}

// The paired moving arrowheads in the center of GooseUI's Circular Text demo.
export function ArrowSwap({ className }: { className?: string }) {
  return (
    <span
      data-slot="arrow-swap"
      aria-hidden="true"
      className={cn(
        'relative inline-flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full',
        className
      )}
    >
      <ArrowUpRight className="size-[1.2em] transition-transform duration-300 motion-safe:group-hover:translate-x-[150%] motion-safe:group-hover:-translate-y-[150%] motion-safe:group-focus-visible:translate-x-[150%] motion-safe:group-focus-visible:-translate-y-[150%]" />
      <ArrowUpRight className="absolute size-[1.2em] -translate-x-[150%] translate-y-[150%] transition-transform duration-300 motion-safe:group-hover:translate-x-0 motion-safe:group-hover:translate-y-0 motion-safe:group-hover:delay-100 motion-safe:group-focus-visible:translate-x-0 motion-safe:group-focus-visible:translate-y-0 motion-safe:group-focus-visible:delay-100" />
    </span>
  )
}

type ArrowButtonProps = ComponentProps<typeof Button> & { direction?: 'right' | 'up-right' }

// Origin UI's animated arrow action, with a choice of two 21st.dev arrow treatments.
export function ArrowButton({ children, className, direction = 'up-right', ...props }: ArrowButtonProps) {
  return (
    <Button className={cn('group', className)} {...props}>
      {children}
      {direction === 'right' ? (
        <ArrowRight
          className="-me-1 ms-2 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
      ) : (
        <ArrowSwap />
      )}
    </Button>
  )
}
