import { useState } from 'react'
import { city } from '@/lib/market'
import {
  Button,
  Badge,
  Photo,
  Heading,
  Text,
  Alert,
  Label,
  Select,
  Input,
  Separator,
  Calendar,
  MapPin,
  Share2,
  ArrowLeft,
  Store,
  Check,
} from '@/components/ui'
import type { Listing, WindowSlot } from '@/lib/types'
import { money, date, time, day, slot, size } from '@/lib/format'
import { fit, future, hasDimensions } from '@/lib/fit'
import { Grid, Save, status } from './browse'
import { Modal, type Actions } from './common'
type Request = {
  listingId: string
  price: number
  version: number
  quantity: number
  window: WindowSlot
  requestId: string
}
export function Detail({
  a,
  l,
  query = '',
  preview = false,
  back,
}: {
  a: Actions
  l: Listing
  query?: string
  preview?: boolean
  back?: () => void
}) {
  const f = new URLSearchParams(query)
  const windows = future(l, a.now)
  const [photo, select] = useState(0)
  const [qty, amount] = useState(String(Math.min(l.available || 1, fit(l, f).units) || 1))
  const [start, choose] = useState(
    windows.find((w) => day(w.start) === f.get('date'))?.start || windows[0]?.start
  )
  const [review, open] = useState<Request | null>(null)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [share, copied] = useState('')
  const w = windows.find((w) => w.start === start)
  const quantity = Number(qty),
    total = money(quantity * l.price)
  const unavailable = l.status !== 'active' || !windows.length
  const others = a.state.listings
    .filter((item) => item.status === 'active' && item.id !== l.id)
    .sort(
      (i, j) =>
        Number(!!i.sample) - Number(!!j.sample) ||
        Number(j.category === l.category) - Number(i.category === l.category)
    )
    .slice(0, 4)
  const canBuy = !l.mine && !preview && !unavailable
  function request() {
    if (!w) return
    const payload = {
      listingId: l.id,
      price: l.price,
      version: l.version,
      quantity,
      window: w,
      requestId: crypto.randomUUID(),
    }
    if (l.sample) {
      open(payload)
      return
    }
    a.requireUser(() => {
      setError('')
      open(payload)
    })
  }
  async function send() {
    if (l.sample) return
    setBusy(true)
    try {
      await a.post('/api/pickups', review)
      open(null)
      a.navigate('/pickups')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Try again.')
    } finally {
      setBusy(false)
    }
  }
  const expires = review
    ? new Date(Math.min(a.now + 86400000, Date.parse(review.window.start))).toISOString()
    : ''
  return (
    <>
      {!preview && (
        <div className="between detail-head">
          <Button variant="ghost" onClick={back}>
            <ArrowLeft />
            Back
          </Button>
          <div className="row">
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href)
                  copied('Copied')
                } catch {
                  copied(location.href)
                }
              }}
            >
              {share === 'Copied' ? <Check /> : <Share2 />}
              {share === 'Copied' ? 'Copied' : 'Share'}
            </Button>
            <Save a={a} l={l} />
          </div>
        </div>
      )}
      {share.startsWith('http') && (
        <Input readOnly aria-label="Share link" value={share} onFocus={(e) => e.target.select()} />
      )}
      <div className="detail">
        <div className="gallery">
          <Photo src={l.photos[photo] || l.photos[0]} alt={l.title + ' · photo ' + (photo + 1)} />
          {l.photos[photo]?.includes('/stock/extra/') && (
            <Text className="subtle mt-2">Reference photo · material texture</Text>
          )}
          {l.photos.length > 1 && (
            <div className="row">
              {l.photos.map((p, i) => (
                <Button
                  key={p + i}
                  variant="outline"
                  onClick={() => select(i)}
                  aria-pressed={i === photo}
                  aria-label={'Show photo ' + (i + 1)}
                >
                  <Photo alt="" src={p} />
                </Button>
              ))}
            </div>
          )}
        </div>
        <div className="stack summary">
          <div className="row">
            <Badge>{l.category}</Badge>
            {l.sample && <Badge>Sample</Badge>}
            {hasDimensions(f) && fit(l, f).pass && <Badge>{fit(l, f).reason}</Badge>}
          </div>
          <Heading>{l.title}</Heading>
          {l.sample && (
            <Text className="sample-note">
              This is an example from a fictional workshop. You can check the fit and price or preview a
              pickup here.
            </Text>
          )}
          <Text className="detail-price">
            {money(l.price)}{' '}
            <span>
              {l.unit === 'lot'
                ? 'for the entire lot'
                : l.sample
                  ? 'per pack'
                  : 'per pack · ' + l.available + ' available'}
            </span>
          </Text>
          {l.description && <Text>{l.description}</Text>}
          <Separator />
          <Heading level={2}>{l.unit === 'lot' ? 'Included in this lot' : 'Inside each pack'}</Heading>
          {l.pieces.map((p, i) => (
            <Text key={i} className="between breakdown">
              <span>
                {p.count} {l.category === 'Paper' ? 'sheet' : l.category === 'Fabric' ? 'cut' : 'piece'}
                {p.count === 1 ? '' : 's'}
              </span>
              {size(p)}
              {p.gsm ? ' (' + p.length + ' × ' + p.width + ' mm)' : ''}
            </Text>
          ))}
          <div>
            <Heading level={3}>Condition & defects</Heading>
            <Text>{l.defects}</Text>
          </div>
          <Separator />
          <Heading level={2} className="row">
            <Store size={20} />
            {l.supplier}
          </Heading>
          <Text className="row">
            <MapPin size={17} />
            {l.area}, {city}
          </Text>
          {l.handling && <Text>{l.handling}</Text>}
          {l.sample && (
            <Button
              variant="link"
              className="justify-self-start"
              onClick={() => a.navigate('/browse?q=' + encodeURIComponent(l.supplier))}
            >
              More from this workshop
            </Button>
          )}
          {unavailable ? (
            <Alert>
              {status[l.status]}.{' '}
              {l.status === 'held'
                ? 'Check back if the hold is released.'
                : 'This listing is no longer available for pickup.'}
            </Alert>
          ) : (
            <>
              {l.unit === 'pack' && canBuy && (
                <Label>
                  Quantity (packs)
                  <Input
                    type="number"
                    min="1"
                    max={l.available}
                    value={qty}
                    readOnly={preview || l.mine}
                    onChange={(e) => amount(e.target.value)}
                  />
                </Label>
              )}
              {canBuy ? (
                <Label>
                  {l.sample ? 'Example pickup window' : 'Pickup window'}
                  <Select value={w?.start || ''} onChange={(e) => choose(e.target.value)}>
                    {!w && <option value="">Choose a time</option>}
                    {windows.map((t) => (
                      <option key={t.start} value={t.start}>
                        {slot(t)}
                      </option>
                    ))}
                  </Select>
                </Label>
              ) : (
                windows.map((t) => (
                  <Text className="row" key={t.start}>
                    <Calendar size={16} />
                    {slot(t)}
                  </Text>
                ))
              )}
              {!l.sample && (
                <Text className="subtle">Supplier approval required. Pay the supplier at pickup.</Text>
              )}
            </>
          )}
          {canBuy && (
            <div className="buybar between">
              <Text>
                Total <strong>{total}</strong>
              </Text>
              <Button
                size="lg"
                onClick={request}
                disabled={!w || quantity < 1 || !Number.isInteger(quantity) || quantity > l.available}
              >
                {l.sample ? 'Preview pickup' : 'Request pickup'}
              </Button>
            </div>
          )}
          {l.mine && !preview && <Button onClick={() => a.navigate('/sell')}>Manage in workspace</Button>}
        </div>
      </div>
      {!preview && others.length > 0 && (
        <section className="related">
          <Heading level={2}>More materials</Heading>
          <Grid list={others} a={a} />
        </section>
      )}
      {review && (
        <Modal
          title={l.sample ? 'Sample pickup' : 'Review your pickup'}
          close={() => {
            if (!busy) open(null)
          }}
          description={
            l.sample
              ? 'This preview won’t reserve stock, send a request or take payment.'
              : 'The supplier needs to accept your request.'
          }
        >
          <div className="stack">
            <Heading level={3}>
              {l.title} · {review.quantity} {l.unit}
              {review.quantity > 1 ? 's' : ''}
            </Heading>
            <Text className="row">
              <MapPin size={17} />
              {l.area} · {l.supplier}
            </Text>
            <Text className="row">
              <Calendar size={17} />
              {slot(review.window)}
            </Text>
            {!l.sample && (
              <Text>
                Pending hold expires {date(expires)} at {time(expires)}.
              </Text>
            )}
            <Separator />
            <Heading level={2} className="between">
              Total <span>{money(review.quantity * review.price)}</span>
            </Heading>
            {l.sample ? (
              <>
                <Text>
                  For a live listing, the supplier would confirm the time before you collect and pay in
                  person.
                </Text>
                <Button onClick={() => open(null)}>Done</Button>
              </>
            ) : (
              <>
                <Text>Pay the supplier at pickup</Text>
                {error && <Alert variant="destructive">{error}</Alert>}
                <Button loading={busy} onClick={send}>
                  Confirm request
                </Button>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
