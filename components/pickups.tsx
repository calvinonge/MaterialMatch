import { useState } from 'react'
import { Card, Heading, Badge, Button, Photo, Text, Alert, Clock, MapPin } from '@/components/ui'
import { slot, date, time, money } from '@/lib/format'
import type { Pickup } from '@/lib/types'
import { Modal, Empty, type Actions } from './common'

const titles = {
  pending: 'Pending approval',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
  cancelled: 'Cancelled',
  collected: 'Collected',
  'no-show': 'No-show',
}
const commands = {
  accept: 'Accept',
  decline: 'Decline',
  cancel: 'Cancel request',
  collect: 'Confirm handover',
  'no-show': 'Record no-show',
}
type Command = keyof typeof commands
export function Pickups({ a, seller = false }: { a: Actions; seller?: boolean }) {
  const items = seller ? a.state.selling : a.state.buying
  const [confirm, set] = useState<{ p: Pickup; action: Command } | null>(null)
  const [busy, working] = useState(false),
    [error, fail] = useState('')
  async function run(p: Pickup, action: Command) {
    working(true)
    fail('')
    try {
      await a.post('/api/pickups/' + p.id, { action })
      set(null)
    } catch (e) {
      if (confirm) fail((e as Error).message)
      else a.report(e)
    } finally {
      working(false)
    }
  }
  function act(p: Pickup, action: Command) {
    return (
      <Button
        variant={['accept', 'collect'].includes(action) ? 'default' : 'outline'}
        disabled={busy}
        onClick={() => {
          if (action === 'accept') void run(p, action)
          else {
            fail('')
            set({ p, action })
          }
        }}
      >
        {commands[action]}
      </Button>
    )
  }
  return (
    <div className="pickups stack">
      <Heading level={seller ? 2 : 1}>{seller ? 'Pickup requests' : 'My pickups'}</Heading>
      {!items.length &&
        (seller ? (
          <Text className="subtle">New requests will appear here.</Text>
        ) : (
          <Empty
            title="No pickups yet"
            detail="Choose a material and request a pickup window."
            label="Browse materials"
            action={() => a.navigate('/')}
          />
        ))}
      {[...items]
        .sort(
          (a, b) =>
            Number(!['pending', 'accepted'].includes(a.status)) -
            Number(!['pending', 'accepted'].includes(b.status))
        )
        .map((p) => {
          const listing = a.state.listings.find((l) => l.id === p.listingId)
          return (
            <Card className="order" key={p.id}>
              <Photo alt={p.title} src={p.photo} />
              <div className="stack">
                <div className="between">
                  <Heading level={2}>{p.title}</Heading>
                  <Badge>{titles[p.status]}</Badge>
                </div>
                <Text>
                  {p.quantity} {p.unit}
                  {p.quantity > 1 ? 's' : ''} · {money(p.quantity * p.price)} total ·{' '}
                  {seller ? p.buyer : p.supplier}
                </Text>
                <Text className="row">
                  <Clock size={16} />
                  {slot(p.window)}
                </Text>
                <Text className="row">
                  <MapPin size={16} />
                  {p.area}
                </Text>
                {p.status === 'pending' && (
                  <Text className="subtle">
                    {seller ? 'Accept or decline' : 'Waiting for the supplier'}. Hold expires{' '}
                    {date(p.expires)} at {time(p.expires)}.
                  </Text>
                )}
                {p.instructions && p.status === 'accepted' && (
                  <Alert>
                    <strong>Pickup instructions</strong>
                    <Text>{p.instructions}</Text>
                  </Alert>
                )}
                {p.status === 'accepted' && (
                  <Text>
                    {seller
                      ? 'Confirm only after handing over the materials.'
                      : 'Collect during the agreed window. Pay the supplier at pickup.'}
                  </Text>
                )}
                {p.status === 'collected' && (
                  <Text>
                    Handover recorded. {listing?.available || 0} {p.unit}
                    {listing?.available === 1 ? '' : 's'} available.
                  </Text>
                )}
                <div className="row wrap">
                  {seller && p.status === 'pending' && (
                    <>
                      {act(p, 'accept')}
                      {act(p, 'decline')}
                    </>
                  )}
                  {seller && p.status === 'accepted' && (
                    <>
                      {act(p, 'collect')}
                      {a.now >= Date.parse(p.window.end) && act(p, 'no-show')}
                    </>
                  )}
                  {!seller &&
                    ['pending', 'accepted'].includes(p.status) &&
                    a.now < Date.parse(p.window.start) &&
                    act(p, 'cancel')}
                  <Button variant="link" onClick={() => a.navigate('/material/' + p.listingId)}>
                    View listing
                  </Button>
                </div>
              </div>
            </Card>
          )
        })}
      {confirm && (
        <Modal
          title={commands[confirm.action] + '?'}
          close={() => {
            if (!busy) set(null)
          }}
          description={confirm.p.title}
        >
          <Text>
            {confirm.action === 'collect'
              ? 'Confirm that the buyer received the materials. This records an offline handover and reduces stock.'
              : 'This releases the held stock.'}
          </Text>
          {error && <Alert>{error}</Alert>}
          <Button loading={busy} onClick={() => run(confirm.p, confirm.action)}>
            {confirm.action === 'collect' ? 'Record collection' : commands[confirm.action]}
          </Button>
        </Modal>
      )}
    </div>
  )
}
