'use client'

// Adapted from 21st.dev's Shipped with Framer capture. See docs/ui-sources.md.
import { useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { A, ArrowUpRight, Button, Header, Heading, Photo, Text } from '@/components/ui'
import assets from './assets.json'

// Keep a complete copy on either side so both directions can wrap without a seam.
function ShowcaseStrip({ start, reverse = false }) {
  const reduced = useReducedMotion()
  const cards = assets.slice(start, start + 6)
  return (
    <div
      className="showcase-strip"
      role="group"
      aria-label={reverse ? 'Carving, painting, textiles and origami' : 'Weaving, paper art and sculpture'}
      tabIndex={reduced ? 0 : undefined}
    >
      <div className={`ticker ${reverse ? 'ticker-reverse' : ''}`}>
        {[0, 1, 2].map((copy) => (
          <div className="card-set" key={copy} aria-hidden={copy !== 1}>
            {cards.map((asset, i) => (
              <div className={`site-card ${i % 2 === Number(reverse) ? 'wide' : 'narrow'}`} key={asset.src}>
                <Photo
                  src={asset.src}
                  alt={copy === 1 ? asset.alt : ''}
                  style={{ objectPosition: asset.position }}
                  draggable={false}
                  decoding="async"
                  loading="lazy"
                  fetchPriority="low"
                />
                {asset.title && (
                  <div className="print-caption">
                    <Text className="medium">{asset.medium}</Text>
                    <Text className="print-name">
                      {asset.title} <em>{asset.accent}</em>
                    </Text>
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ShippedWithFramer({ navigate }) {
  const gallery = useRef(null)
  const visible = useInView(gallery)
  const [paused, setPaused] = useState(false)
  const toggle = paused ? 'Play' : 'Pause'

  return (
    <section className="shipped-section" aria-labelledby="shipped-title">
      <Header className="section-header">
        <div>
          <Heading level={2} id="shipped-title">
            Small scraps. <em>Big dreams.</em>
          </Heading>
          <Text className="invitation">
            Turn offcuts into sculptures and spare paper into a sky full of birds. Make the art you imagine
            while using fewer of the planet’s resources.
          </Text>
        </div>
        <div className="gallery-actions">
          <Button
            className="motion-toggle"
            variant="ghost"
            aria-label={toggle + ' gallery'}
            aria-controls="craft-gallery"
            onClick={() => setPaused(!paused)}
          >
            {toggle}
          </Button>
          <A
            className="gallery-link"
            href="/browse"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              navigate('/browse')
            }}
          >
            Find materials <ArrowUpRight size={17} />
          </A>
        </div>
      </Header>
      <div className="craft-gallery" id="craft-gallery" ref={gallery} data-paused={paused || !visible}>
        <ShowcaseStrip start={0} />
        <ShowcaseStrip start={6} reverse />
      </div>
    </section>
  )
}
