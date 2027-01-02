import { useState } from 'react'
import CraftShowcase from '@/src/sections/shipped-with-framer/main.jsx'
import { ShopBanner, categoryImage } from './story'
import {
  Button,
  Input,
  Select,
  Label,
  Card,
  Heading,
  Text,
  A,
  Badge,
  Photo,
  MapPin,
  Heart,
  Calendar,
  SlidersHorizontal,
  Search,
  X,
  Grid2X2,
  Form,
} from '@/components/ui'
import type { Listing, Category } from '@/lib/types'
import { money, date, day, size, count } from '@/lib/format'
import { categories, dimensions, fit, results, hasDimensions, future } from '@/lib/fit'
import { Empty, Modal, type Actions } from './common'
export const status = {
  active: 'Available',
  paused: 'Paused',
  expired: 'Pickup windows ended',
  held: 'Temporarily held',
  sold: 'Sold',
}
export function Save({ a, l, overlay = false }: { a: Actions; l: Listing; overlay?: boolean }) {
  const saved = a.state.saved.includes(l.id)
  return (
    <Button
      variant="outline"
      aria-label={(saved ? 'Unsave ' : 'Save ') + l.title}
      aria-pressed={saved}
      onClick={() =>
        a.requireUser(() => void a.post('/api/save', { listingId: l.id, saved: !saved }).catch(a.report))
      }
      className={'save ' + (overlay ? 'float-save' : '')}
    >
      <Heart fill={saved ? 'currentColor' : 'none'} />
      {!overlay && (saved ? 'Saved' : 'Save')}
    </Button>
  )
}
export function Grid({ a, list, query = '' }: { a: Actions; list: Listing[]; query?: string }) {
  const f = new URLSearchParams(query)
  return (
    <div className="inventory">
      {list.map((l, index) => {
        const href = '/material/' + l.id + (query ? '?' + query : '')
        const first = l.pieces[0],
          w = future(l, a.now).find((w) => !f.has('date') || day(w.start) === f.get('date'))
        const match = fit(l, f)
        const qty =
          l.category === 'Paper'
            ? count(l) + ' sheets'
            : l.category === 'Wood'
              ? l.pieces.length > 1
                ? count(l) + ' mixed pieces'
                : count(l) + (count(l) > 1 ? ' pieces' : ' piece')
              : l.available + (l.available === 1 ? ' cut' : ' cuts')
        return (
          <Card className="item" key={l.id}>
            <A
              href={href}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
                  e.preventDefault()
                  a.navigate(href)
                }
              }}
            >
              <div className="photo">
                <Photo
                  src={l.photos[0]}
                  alt={l.title}
                  loading={index < 4 ? 'eager' : 'lazy'}
                  decoding="async"
                />
                {l.sample && <Badge className="sample-tag">Sample</Badge>}
                {l.status !== 'active' ? (
                  <Badge>{status[l.status]}</Badge>
                ) : (
                  hasDimensions(f) && (
                    <Badge>
                      {match.units > 1
                        ? match.units + ' packs · ' + money(l.price * match.units)
                        : match.reason}
                    </Badge>
                  )
                )}
              </div>
              <div className="between name">
                <Heading level={2}>{l.title}</Heading>
                <div className="cost">
                  {money(l.price)}
                  <span> / {l.unit}</span>
                </div>
              </div>
              <Text className="measure">
                {size(first)} · {qty}
              </Text>
              <div className="meta">
                <MapPin />
                {l.area}
                {l.sample && <span>· {l.supplier}</span>}
                {w && !l.sample && (
                  <>
                    <Calendar />
                    {date(w.start)}
                  </>
                )}
              </div>
            </A>
            <Save a={a} l={l} overlay />
          </Card>
        )
      })}
    </div>
  )
}
function change(f: URLSearchParams, k: string, value: string) {
  const next = new URLSearchParams(f)
  if (k === 'category')
    for (const key of ['length', 'width', 'thickness', 'count', 'rotate', 'gsm']) next.delete(key)
  if (value) next.set(k, value)
  else next.delete(k)
  return next
}
export function Browse({
  a,
  query,
  saved,
  direct = false,
}: {
  a: Actions
  query: string
  saved: boolean
  direct?: boolean
}) {
  const f = new URLSearchParams(query)
  const [draft, edit] = useState<URLSearchParams | null>(null)
  const base = saved ? '/saved' : direct ? '/browse' : '/'
  const feature = !direct && !saved
  function apply(next: URLSearchParams) {
    const url = base + (next.size ? '?' + next.toString() : '')
    a.navigate(url)
    edit(null)
  }
  const lookup = (filter: URLSearchParams) =>
    results(a.state.listings, filter, a.now, saved ? a.state.saved : undefined)
  const list = lookup(f),
    real = list.filter((l) => !l.sample),
    samples = list.filter((l) => l.sample),
    current = draft || f,
    cat = current.get('category') as Category
  const update = (k: string, val: string) => edit(change(current, k, val))
  const filters = Array.from(f).filter(([k]) => !['q', 'category', 'sort'].includes(k))
  const areas = Array.from(new Set(a.state.listings.map((i) => i.area))).sort()
  return (
    <>
      {feature && <ShopBanner navigate={a.navigate} />}
      <div className="browse-top between">
        <Heading level={feature ? 2 : 1}>{saved ? 'Saved materials' : 'Browse materials'}</Heading>
        <div className="search">
          <Input
            type="search"
            leftIcon={<Search />}
            placeholder="Search materials, suppliers, areas…"
            aria-label="Search materials"
            value={f.get('q') || ''}
            onChange={(e) => apply(change(f, 'q', e.target.value))}
          />
        </div>
      </div>
      <div className="toolbar between">
        <div className="row categories">
          {(['', ...categories] as const).map((c) => (
            <Button
              key={c}
              aria-pressed={(f.get('category') || '') === c}
              variant={(f.get('category') || '') === c ? 'default' : 'outline'}
              onClick={() => apply(change(f, 'category', c))}
            >
              {c ? <Photo src={'/stock/' + categoryImage[c] + '.webp'} alt="" /> : <Grid2X2 />}
              {c || 'All materials'}
            </Button>
          ))}
        </div>
        <div className="row tools">
          <Button variant="outline" onClick={() => edit(f)}>
            <SlidersHorizontal />
            Filters{filters.length ? ' (' + filters.length + ')' : ''}
          </Button>
          <div className="sort">
            <Select
              aria-label="Sort materials"
              value={f.get('sort') || ''}
              onChange={(e) => apply(change(f, 'sort', e.target.value))}
            >
              <option value="">Newest first</option>
              <option value="low">Price low to high</option>
              <option value="high">Price high to low</option>
              <option value="pickup">Earliest pickup</option>
            </Select>
          </div>
        </div>
      </div>
      {filters.length > 0 && (
        <div className="chips row">
          {filters.map(([k, v]) => (
            <Button key={k} size="sm" variant="secondary" onClick={() => apply(change(f, k, ''))}>
              {k === 'rotate'
                ? 'Rotation allowed'
                : k === 'budget'
                  ? 'Up to S$' + v
                  : k === 'count'
                    ? v + ' matching'
                    : k === 'date' || k === 'area'
                      ? v
                      : k +
                        ' ≥ ' +
                        v +
                        (k === 'gsm'
                          ? ' gsm'
                          : f.get('category') !== 'Fabric'
                            ? ' mm'
                            : k === 'length'
                              ? ' m'
                              : ' cm')}
              <X />
            </Button>
          ))}
          <Button variant="link" onClick={() => apply(new URLSearchParams())}>
            Clear all
          </Button>
        </div>
      )}
      {list.length ? (
        <>
          {real.length > 0 && <Grid a={a} list={real} query={query} />}
          {samples.length > 0 && (
            <section className="samples" aria-label="Sample materials">
              <div className="sample-caption">
                <Heading level={2}>Sample materials</Heading>
                <Text>
                  {samples.length} {samples.length === 1 ? 'example' : 'examples'} from fictional workshops.
                  Try the filters or preview a pickup.
                </Text>
              </div>
              <Grid a={a} list={samples} query={query} />
            </section>
          )}
        </>
      ) : saved && !a.state.saved.length ? (
        <Empty
          title="Nothing saved yet"
          detail="Use the heart on a material to find it here later."
          label="Browse materials"
          action={() => a.navigate('/')}
        />
      ) : (
        <Empty
          title="No matching materials"
          detail="Try a broader search or adjust your measurements."
          label="Clear search and filters"
          action={() => apply(new URLSearchParams())}
        />
      )}
      {feature && !f.size && <CraftShowcase navigate={a.navigate} />}
      {draft && (
        <Modal title="Filters" close={() => edit(null)}>
          <Form
            className="stack filters"
            onSubmit={(e) => {
              e.preventDefault()
              apply(draft)
            }}
          >
            <Label>
              Category
              <Select value={cat || ''} onChange={(e) => update('category', e.target.value)}>
                <option value="">All materials</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Label>
            {dimensions[cat] && (
              <>
                <div className="two">
                  {Object.entries(dimensions[cat]).map(([k, label]) => (
                    <Label key={k}>
                      {label}
                      <Input
                        type="number"
                        min="0"
                        step={['count', 'gsm'].includes(k) ? 1 : 'any'}
                        placeholder="Any"
                        value={draft.get(k) || ''}
                        onChange={(e) => update(k, e.target.value)}
                      />
                    </Label>
                  ))}
                </div>
                {cat === 'Wood' && (
                  <Label className="row">
                    <Input
                      type="checkbox"
                      checked={draft.has('rotate')}
                      onChange={(e) => update('rotate', e.target.checked ? 'yes' : '')}
                    />
                    Allow length and width to swap
                  </Label>
                )}
                {cat === 'Fabric' && <Text className="subtle">Each cut must fit on its own.</Text>}
              </>
            )}
            <div className="two">
              <Label>
                Max budget (S$)
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Any"
                  min="0.01"
                  value={draft.get('budget') || ''}
                  onChange={(e) => update('budget', e.target.value)}
                />
              </Label>
              <Label>
                Pickup area
                <Select value={draft.get('area') || ''} onChange={(e) => update('area', e.target.value)}>
                  <option value="">All areas</option>
                  {areas.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </Select>
              </Label>
            </div>
            <Label>
              Pickup date
              <Input
                type="date"
                min={day(new Date(a.now).toISOString())}
                value={draft.get('date') || ''}
                onChange={(e) => update('date', e.target.value)}
              />
            </Label>
            <div className="between">
              <Button variant="link" onClick={() => edit(new URLSearchParams())}>
                Reset filters
              </Button>
              <Button type="submit">
                Show {lookup(draft).length} {lookup(draft).length === 1 ? 'result' : 'results'}
              </Button>
            </div>
          </Form>
        </Modal>
      )}
    </>
  )
}
