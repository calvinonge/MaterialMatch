'use client'

import { useState } from 'react'
import CraftShowcase from '@/src/sections/shipped-with-framer/main.jsx'
import {
  A,
  Button,
  Card,
  Heading,
  Text,
  Photo,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Separator,
} from '@/components/ui'
import { ArrowButton, ArrowSwap, Reveal } from '@/components/ui/reveal'
import { StoryCarousel } from '@/components/ui/story-carousel'
import { city } from '@/lib/market'
import { categories } from '@/lib/fit'
import type { Actions } from './common'

export const categoryImage = { Wood: 'oak', Fabric: 'linen', Paper: 'blush' }

const banner = [
  {
    src: '/story/sunrise.webp',
    alt: 'Golden morning mist over wooded hills',
    title: 'Make more',
    accent: 'with less.',
    description: 'Buy and sell surplus materials from local workshops in ' + city + '.',
    label: 'How it works',
    url: '/about',
  },
  {
    src: '/story/workbench.webp',
    alt: 'A woodworker planing a board at a workbench',
    title: 'Find the',
    accent: 'right piece.',
    description: 'Choose panels by length, width and thickness. Collect a whole bundle nearby.',
    label: 'Explore wood',
    url: '/browse?category=Wood',
  },
  {
    src: '/story/sewing.webp',
    alt: 'A maker guiding a cut of cream fabric through a sewing machine',
    title: 'A new life',
    accent: 'for fabric.',
    description: 'Find leftover cuts from garment studios in the width and length your project needs.',
    label: 'Explore fabric',
    url: '/browse?category=Fabric',
  },
  {
    src: '/story/paper.webp',
    alt: 'Cutting paper by hand at a craft table',
    title: 'Print on',
    accent: 'what’s left.',
    description: 'Pick up surplus paper and card from print shops and bookbinders.',
    label: 'Explore paper',
    url: '/browse?category=Paper',
  },
] as const

export function Brand({ navigate }: { navigate: Actions['navigate'] }) {
  return (
    <A
      href="/"
      className="brand"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        navigate('/')
        window.scrollTo(0, 0)
      }}
    >
      <Photo src="/icon.svg" width={38} height={38} alt="" />
      MaterialMatch
    </A>
  )
}

export function ShopBanner({ navigate }: { navigate: Actions['navigate'] }) {
  const [index, set] = useState(0)
  const slide = banner[index]
  function advance(direction: number) {
    set((i) => (i + direction + banner.length) % banner.length)
  }
  return (
    <section
      className="shop-banner"
      data-frame={index}
      aria-roledescription="carousel"
      aria-label="Material collections"
    >
      <StoryCarousel slides={banner} index={index} />
      <div className="banner-copy" aria-live="polite" aria-atomic="true">
        <Reveal key={index}>
          <Heading>
            {slide.title} <em>{slide.accent}</em>
          </Heading>
          <Text>{slide.description}</Text>
          <ArrowButton className="sun-action" onClick={() => navigate(slide.url)}>
            {slide.label}
          </ArrowButton>
        </Reveal>
      </div>
      <div className="frame-buttons row">
        <div aria-hidden="true" className="frame-count">
          <Text>0{index + 1}</Text>
          <Separator />
          <Text>0{banner.length}</Text>
        </div>
        <Button variant="ghost" size="icon" aria-label="Previous feature" onClick={() => advance(-1)}>
          <ArrowLeft />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Next feature" onClick={() => advance(1)}>
          <ArrowRight />
        </Button>
      </div>
    </section>
  )
}

const guide = {
  buyer: [
    [
      'Check the fit',
      'Filter by dimensions, budget and pickup date. For mixed bundles, see exactly how many individual pieces meet your measurements.',
    ],
    [
      'Request a pickup',
      'Check the photos and defects, choose a time and review the full price. Your request holds the stock for up to 24 hours, or until the window starts.',
    ],
    [
      'Collect locally',
      'Check My pickups for approval and private directions. Meet at the agreed time and pay the supplier directly.',
    ],
  ],
  supplier: [
    [
      'Set up your workshop',
      'Add a business name, pickup area and private collection instructions. Your exact directions are shared with buyers after approval.',
    ],
    [
      'Show what’s available',
      'Photograph each piece and any marks. Enter measurements, set a price for the lot or pack, and add pickup times.',
    ],
    [
      'Hand it over',
      'Accept requests in Workspace. Take payment directly, then confirm handover to update your inventory.',
    ],
  ],
} as const

export function About({ a }: { a: Actions }) {
  const [audience, choose] = useState<'buyer' | 'supplier'>('buyer')
  const buyer = audience === 'buyer'
  const list = () => a.requireUser(() => a.navigate('/new'))
  const shop = () => a.navigate('/browse')
  return (
    <div className="about">
      <section className="intro">
        <div className="intro-copy">
          <Reveal>
            <Text className="kicker">
              <MapPin size={15} />
              {city} · Local pickup
            </Text>
            <Heading>
              Good materials.
              <br />
              <em>Another chapter.</em>
            </Heading>
            <Text>
              Turn a cabinetmaker’s spare panel into a shelf, or a roll end into a tote. MaterialMatch
              connects local workshops with people who can use what’s left.
            </Text>
            <div className="row wrap">
              <ArrowButton onClick={shop}>Shop materials</ArrowButton>
              <Button variant="outline" onClick={list}>
                List materials
              </Button>
            </div>
          </Reveal>
        </div>
        <Photo
          src="/story/offcut.webp"
          alt="A woodworker checking the face of a small board among wood shavings"
          fetchPriority="high"
        />
      </section>
      <CraftShowcase navigate={a.navigate} />
      <section className="guide" aria-labelledby="guide-title">
        <div className="guide-photo">
          <StoryCarousel
            slides={[
              { src: '/story/studio.webp', alt: 'A designer cutting fabric in a bright sewing studio' },
              { src: '/story/workbench.webp', alt: 'A craftsperson working with wood' },
            ]}
            index={buyer ? 0 : 1}
          />
        </div>
        <div>
          <Heading level={2} id="guide-title">
            How it works
          </Heading>
          <div className="row switch">
            {(['buyer', 'supplier'] as const).map((key) => (
              <Button
                key={key}
                variant={key === audience ? 'default' : 'ghost'}
                aria-pressed={key === audience}
                onClick={() => choose(key)}
              >
                {key === 'buyer' ? 'For buyers' : 'For suppliers'}
              </Button>
            ))}
          </div>
          <div aria-live="polite">
            {guide[audience].map(([title, body], idx) => (
              <Reveal key={title} className="guide-step" delay={idx * 0.07}>
                <Text className="step">0{idx + 1}</Text>
                <div>
                  <Heading level={3}>{title}</Heading>
                  <Text>{body}</Text>
                </div>
              </Reveal>
            ))}
          </div>
          <ArrowButton direction="right" variant="link" onClick={buyer ? shop : list}>
            {buyer ? 'Find your materials' : 'Start a listing'}
          </ArrowButton>
        </div>
      </section>
      <section className="collections" aria-labelledby="collections-title">
        <Heading level={2} id="collections-title">
          Explore by material
        </Heading>
        <div className="collection-grid">
          {categories.map((c) => {
            const items = a.state.listings.filter((l) => l.category === c && l.status === 'active')
            const n = items.filter((l) => !l.sample).length
            const samples = items.length - n
            const href = '/browse?category=' + c
            return (
              <Card key={c}>
                <A
                  href={href}
                  className="group"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey) {
                      e.preventDefault()
                      a.navigate(href)
                    }
                  }}
                >
                  <Photo src={'/stock/' + categoryImage[c] + '.webp'} alt="" />
                  <div className="collection-name">
                    <div>
                      <Heading level={3}>{c}</Heading>
                      <Text>
                        {(n > 0 || !samples) && n + (n === 1 ? ' listing' : ' listings')}
                        {n > 0 && samples > 0 && ' · '}
                        {samples > 0 && samples + ' samples'}
                      </Text>
                    </div>
                    <ArrowSwap />
                  </div>
                </A>
              </Card>
            )
          })}
        </div>
      </section>
      <section className="closing">
        <Photo src="/story/rainforest.webp" alt="" />
        <Reveal>
          <Heading level={2}>
            Left over <em>from a project?</em>
          </Heading>
          <Text>Offer your spare stock to the next maker.</Text>
          <ArrowButton className="sun-action" onClick={list}>
            List your surplus
          </ArrowButton>
        </Reveal>
      </section>
    </div>
  )
}

export function ShopFooter({ navigate }: { navigate: Actions['navigate'] }) {
  return (
    <footer className="shop-footer">
      <Brand navigate={navigate} />
      <div className="row">
        <A
          href="/browse"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey) {
              e.preventDefault()
              navigate('/browse')
              window.scrollTo(0, 0)
            }
          }}
        >
          All materials
        </A>
        <A
          href="/about"
          className="group"
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey) {
              e.preventDefault()
              navigate('/about')
              window.scrollTo(0, 0)
            }
          }}
        >
          How it works <ArrowSwap />
        </A>
      </div>
    </footer>
  )
}
