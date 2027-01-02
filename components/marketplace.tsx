'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Shell,
  Header,
  Nav,
  A,
  Button,
  Skeleton,
  Alert,
  User,
  Plus,
  MapPin,
  X,
  Text,
  Heart,
  Package,
  Store,
} from '@/components/ui'
import { readMarketplace, signedInState } from '@/lib/session'
import { city } from '@/lib/market'
import type { State } from '@/lib/types'
import { Browse } from './browse'
import { About, Brand, ShopFooter } from './story'
import { Pickups } from './pickups'
import { Detail } from './detail'
import { Supplier } from './supplier'
import { Access, type Mode } from './access'
import { Empty, type Actions } from './common'
const path = () => location.pathname + location.search
export default function Marketplace({ mode }: { mode: Mode }) {
  const [state, adopt] = useState<State | null>(null)
  const [route, go] = useState('/'),
    [error, fail] = useState(''),
    [auth, login] = useState(false)
  const [now, tick] = useState(0)
  const intent = useRef<(() => void) | null>(null),
    seq = useRef(0)
  const report = (e: unknown) => fail(e instanceof Error ? e.message : 'Something went wrong. Try again.')
  const refresh = useCallback(async () => {
    const id = ++seq.current
    try {
      const data = await readMarketplace()
      if (seq.current === id) {
        adopt(data)
        tick(Date.now())
      }
      return data
    } catch (e) {
      if (id === seq.current) report(e)
    }
  }, [])
  useEffect(() => {
    if (mode === 'disabled') return
    function restore() {
      go(path())
      intent.current = null
      login(false)
      fail('')
      const y = history.state?.mmY || 0
      requestAnimationFrame(() => window.scrollTo(0, y))
    }
    window.addEventListener('popstate', restore)
    history.scrollRestoration = 'manual'
    const initial = setTimeout(() => {
      go(path())
      void refresh()
    }, 0)
    return () => {
      clearTimeout(initial)
      window.removeEventListener('popstate', restore)
    }
  }, [refresh, mode])
  useEffect(() => {
    if (mode === 'disabled' || auth) return
    function update() {
      if (!document.hidden) void refresh()
    }
    const timer = setInterval(update, 7000)
    window.addEventListener('focus', update)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', update)
    }
  }, [refresh, mode, auth])
  const [pathname, query = ''] = route.split('?')
  const [, page, id] = pathname.split('/')
  useEffect(() => {
    const titles: Record<string, string> = {
      about: 'How it works',
      browse: 'Browse materials',
      saved: 'Saved materials',
      pickups: 'My pickups',
      sell: 'Workspace',
      new: 'List materials',
      edit: 'Edit listing',
      duplicate: 'Duplicate listing',
    }
    const title = page === 'material' ? state?.listings.find((l) => l.id === id)?.title : titles[page]
    document.title = title ? title + ' · MaterialMatch' : 'MaterialMatch · Local materials'
  }, [page, id, state])
  function navigate(url: string) {
    const same = pathname === url.split('?')[0]
    if (same) history.replaceState({ mmBack: history.state?.mmBack }, '', url)
    else {
      history.replaceState({ mmY: window.scrollY, mmBack: history.state?.mmBack }, '', path())
      history.pushState({ mmBack: true }, '', url)
      window.scrollTo(0, 0)
    }
    go(url)
    fail('')
  }
  async function post(path: string, data: unknown) {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const next = await res.json()
    if (!res.ok) {
      void refresh()
      throw Error(next.error || 'Something went wrong. Try again.')
    }
    seq.current++
    adopt(next)
    return next as State
  }
  function openAccess() {
    // Ignore an earlier poll if it arrives while signing in or switching accounts.
    if (state) seq.current++
    login(true)
  }
  function requireUser(fn: () => void) {
    if (!state?.user) {
      intent.current = fn
      openAccess()
    } else fn()
  }
  async function done(expected: string, signal: AbortSignal) {
    seq.current++
    const data = await signedInState(expected, signal)
    if (signal.aborted) return
    seq.current++
    adopt(data)
    tick(Date.now())
    fail('')
    login(false)
    const resume = intent.current
    intent.current = null
    if (state?.user && state.user !== data.user) navigate('/')
    else resume?.()
  }
  function content() {
    if (mode === 'disabled')
      return (
        <Alert>Authentication is not configured. Set the Clerk keys before starting the marketplace.</Alert>
      )
    if (!state)
      return error ? null : (
        <div className="inventory" role="status" aria-label="Loading materials">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton className="aspect-square" key={i} />
          ))}
        </div>
      )
    const a: Actions = { state, navigate, post, requireUser, report, now }
    const l = state.listings.find((l) => l.id === id)
    if (!page || page === 'browse') return <Browse a={a} query={query} saved={false} direct={!!page} />
    if (page === 'about') return <About a={a} />
    if (page === 'material' && l)
      return (
        <Detail
          key={l.id}
          a={a}
          l={l}
          query={query}
          back={() => (history.state?.mmBack ? history.back() : navigate('/' + (query ? '?' + query : '')))}
        />
      )
    if (!state.user && ['pickups', 'saved', 'sell', 'new', 'edit', 'duplicate'].includes(page))
      return (
        <Empty
          title="Sign in to continue"
          detail="Use one account to buy and sell materials."
          label="Sign in"
          action={() => openAccess()}
        />
      )
    if (page === 'saved') return <Browse a={a} query={query} saved />
    if (page === 'pickups') return <Pickups a={a} />
    if (page === 'sell' || page === 'new' || page === 'edit' || page === 'duplicate')
      return (
        <Supplier
          key={state.user + pathname}
          state={state}
          mode={page}
          listing={l}
          post={post}
          navigate={navigate}
          pickups={<Pickups a={a} seller />}
          preview={(item) => <Detail a={a} l={item} preview />}
        />
      )
    return (
      <Empty
        title="Listing unavailable"
        detail="This link may be out of date. Browse available stock to find similar pieces."
        label="Browse materials"
        action={() => navigate('/')}
      />
    )
  }
  return (
    <>
      <Header className="top">
        <div className="container-mm top-inner">
          <Brand navigate={navigate} />
          {mode !== 'disabled' && (
            <>
              <Nav aria-label="Marketplace">
                {(
                  [
                    ['', state?.profile ? 'Shop' : 'Marketplace', null],
                    ['about', 'How it works', null],
                    ['saved', 'Saved', Heart],
                    ['pickups', 'My pickups', Package],
                    ...(state?.profile ? [['sell', 'Workspace', Store] as const] : []),
                  ] as const
                ).map(([key, title, Icon]) => (
                  <A
                    href={'/' + key}
                    key={key}
                    aria-current={key === (page === 'browse' ? '' : page) ? 'page' : undefined}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey) {
                        e.preventDefault()
                        const open = () => navigate('/' + key)
                        if (key && key !== 'about') requireUser(open)
                        else open()
                      }
                    }}
                  >
                    {Icon && <Icon size={17} />}
                    {title}
                  </A>
                ))}
              </Nav>
              <div className="right row">
                <Text className="city row">
                  <MapPin size={17} />
                  {city}
                </Text>
                <Button className="list" onClick={() => requireUser(() => navigate('/new'))}>
                  <Plus />
                  List materials
                </Button>
                <Button
                  variant="outline"
                  className="sign"
                  aria-label={state?.user ? 'Account' : 'Sign in'}
                  onClick={() => openAccess()}
                >
                  <User />
                  <span>{state?.user ? 'Account' : 'Sign in'}</span>
                </Button>
              </div>
            </>
          )}
        </div>
      </Header>
      <Shell className={'container-mm' + (!page || page === 'about' ? ' showcase' : '')}>
        {error && (
          <Alert variant="destructive" className="between">
            {error}
            <Button
              variant="link"
              onClick={() => {
                fail('')
                void refresh()
              }}
            >
              Retry
            </Button>
            <Button aria-label="Dismiss" variant="ghost" size="icon" onClick={() => fail('')}>
              <X />
            </Button>
          </Alert>
        )}
        {content()}
        {state && (page === 'about' || !page || page === 'browse') && <ShopFooter navigate={navigate} />}
      </Shell>
      {auth && mode !== 'disabled' && (
        <Access
          mode={mode}
          user={state?.user || null}
          done={done}
          close={() => {
            login(false)
            intent.current = null
          }}
        />
      )}
    </>
  )
}
