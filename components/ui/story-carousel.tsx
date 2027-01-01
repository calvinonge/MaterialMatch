'use client'

// MIT demo excerpts from Slideshow, Animated Modal and Transition Panel.
// See docs/carousel-sources.md for their authors, licenses and adaptations.
import { motion, useReducedMotion } from 'framer-motion'
import { Photo } from './layout'

type Props = {
  slides: ReadonlyArray<{ src: string; alt: string }>
  index: number
}

export function StoryCarousel({ slides, index }: Props) {
  const reduced = useReducedMotion()
  const variants = {
    center: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: reduced ? 1 : 1.055 },
  }
  return (
    <div className="story-carousel pointer-events-none relative isolate size-full overflow-hidden">
      {slides.map((slide, i) => (
        <motion.div
          key={slide.src}
          className="absolute inset-0 size-full"
          aria-hidden={index !== i}
          initial={false}
          variants={variants}
          animate={index === i ? 'center' : 'exit'}
          style={{ zIndex: index === i ? 1 : 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  // Keep the outgoing photograph opaque underneath the incoming one.
                  opacity: { duration: 0.55, delay: index === i ? 0 : 0.55 },
                  scale: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
                }
          }
        >
          <Photo
            src={slide.src}
            alt={slide.alt}
            className="size-full object-cover"
            style={{ objectPosition: 'var(--story-position, center)' }}
            fetchPriority={index === i ? 'high' : 'low'}
          />
        </motion.div>
      ))}
    </div>
  )
}
