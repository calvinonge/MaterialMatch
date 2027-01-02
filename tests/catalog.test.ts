import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import sharp from 'sharp'
import { results } from '../lib/fit'
import { sampleListings } from '../server/catalog'
import { connect } from '../server/database'
import { market } from '../server/market'
import { metrics } from '../server/metrics'
import { seed, seedActivity } from '../server/seed'

const now = '2027-01-02T15:59:00.000Z'
const clock = () => Date.parse(now)

test('all three categories have 15 distinct photographed samples with future windows', async () => {
  const all = sampleListings(now)
  assert.equal(all.length, 45)
  assert.equal(new Set(all.map((l) => l.id)).size, 45)
  assert.equal(new Set(all.map((l) => l.photos[0])).size, 45)
  assert.equal(new Set(all.map((l) => l.supplier)).size, 15)
  for (const c of ['Wood', 'Fabric', 'Paper']) {
    assert.equal(results(all, new URLSearchParams({ category: c }), clock()).length, 15)
  }
  for (const l of all) {
    assert.ok(l.sample && !l.mine && l.windows.every((w) => w.start > now && w.end > w.start))
    assert.ok(l.description && l.defects && l.handling && l.price && l.stock)
    for (const path of l.photos) {
      const { width, height } = await sharp('public' + path).metadata()
      assert.ok(width >= 300 && height >= 300, path)
    }
  }
  const later = sampleListings('2027-01-02T16:01:00.000Z')
  assert.equal(Date.parse(later[0].windows[0].start) - Date.parse(all[0].windows[0].start), 86400000)
  assert.equal(later[0].id, all[0].id)
  assert.doesNotMatch(JSON.stringify(all), /instructions|Mockup|owner/)
})

test('Clerk storefront can show samples on an empty database without creating stock or pickups', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'mm-catalog-'))
  const db = connect(dir)
  t.after(() => {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const get = (user: string | null, show = true) => market(db, user, ['state'], undefined, clock, show)
  const guest = get(null)
  assert.equal(guest.listings.length, 45)
  assert.equal(get(null, false).listings.length, 0)
  assert.deepEqual(guest.buying, [])
  assert.equal(guest.profile, null)
  const item = guest.listings[0]
  const toggle = (user: string | null, saved: boolean, id = item.id, show = true) =>
    market(db, user, ['save'], { listingId: id, saved }, clock, show)
  assert.throws(() => toggle(null, true), /Sign in/)
  assert.throws(() => toggle('user_A', true, 'sample-unknown'), /not found/)
  assert.throws(() => toggle('user_A', true, item.id, false), /not found/)
  assert.deepEqual(toggle('user_A', true).saved, [item.id])
  assert.deepEqual(toggle('user_A', true).saved, [item.id])
  assert.deepEqual(get('user_A').saved, [item.id])
  assert.deepEqual(get('user_A', false).saved, [])
  assert.deepEqual(get('user_B').saved, [])
  assert.deepEqual(toggle('user_A', false).saved, [])
  assert.throws(
    () =>
      market(
        db,
        'user_A',
        ['pickups'],
        {
          listingId: item.id,
          price: item.price,
          version: 1,
          quantity: 1,
          window: item.windows[0],
          requestId: 'sample-test',
        },
        clock,
        true
      ),
    /cannot be reserved/
  )
  assert.throws(
    () => market(db, 'user_A', ['listings', item.id], { action: 'pause' }, clock, true),
    /not found/
  )
  assert.deepEqual(metrics(db), { firstRequests: [], handovers: [], repeatSuppliers: [] })
  for (const table of ['suppliers', 'listings', 'saves', 'pickups', 'photos']) {
    assert.equal(db.prepare('SELECT count(*) AS n FROM ' + table).get()?.n, 0)
  }
  seed(db, clock())
  const mixed = get('user_A')
  assert.equal(mixed.listings.length, 90)
  assert.equal(
    mixed.listings.findIndex((l) => l.sample),
    45
  )
  assert.equal(metrics(db).firstRequests.length, 45)
})

test('the extra local buyer has example saves and pickup states only once', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'mm-history-'))
  const db = connect(dir)
  t.after(() => {
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  seed(db, clock())
  seedActivity(db, clock())
  seedActivity(db, clock())
  const history = market(db, 'buyer3', ['state'], undefined, clock)
  assert.equal(history.saved.length, 4)
  assert.deepEqual(history.buying.map((p) => p.status).sort(), ['accepted', 'cancelled', 'pending'])
  assert.equal(history.listings.filter((l) => l.status === 'active').length, 45)
  assert.equal(market(db, 'buyer', ['state'], undefined, clock).buying.length, 0)
})
