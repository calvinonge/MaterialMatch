import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import sharp from 'sharp'
import { fit, results } from '../lib/fit'
import type { Listing, State } from '../lib/types'
import { api } from '../server/api'
import { connect, database } from '../server/database'
import { market } from '../server/market'
import { metrics } from '../server/metrics'
import { seed } from '../server/seed'

const now = Date.parse('2026-07-01T08:00:00.000Z')
const day = 86_400_000
function temp(t: TestContext) {
  const directory = mkdtempSync(join(tmpdir(), 'materialmatch-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  return directory
}
function setup(t: TestContext) {
  const directory = temp(t)
  const db = connect(directory)
  t.after(() => db.close())
  seed(db, now)
  const run = (actor: string | null, path = 'state', body?: unknown, time = now) =>
    market(db, actor, path.split('/'), body, () => time)
  const stock = (id: string, time = now) =>
    run(null, 'state', undefined, time).listings.find((l) => l.id === id)!
  return { directory, db, run, stock }
}
function request(item: Listing, quantity = 1, requestId = 'demo-one') {
  return {
    listingId: item.id,
    price: item.price,
    version: item.version,
    window: item.windows[0],
    quantity,
    requestId,
  }
}

test('fifteen suppliers, five pilot cases, matching pieces, orientation, budget and continuous cuts', (t) => {
  const { db, run, stock } = setup(t)
  seed(db, now + day)
  const all = run(null).listings
  assert.equal(all.length, 45)
  assert.equal(new Set(all.map((l) => l.supplier)).size, 15)
  for (const listing of all) assert.equal(all.filter((l) => l.supplier === listing.supplier).length, 3)
  const job = new URLSearchParams('category=Wood&length=600&width=400&thickness=18&count=2')
  assert.deepEqual(
    results(all, job, now).map((l) => l.id),
    ['birch']
  )
  assert.equal(fit(stock('birch'), job).matches, 2)
  assert.equal(stock('birch').price, 2400)
  assert.equal(fit(stock('oak'), job).matches, 0)
  assert.equal(stock('oak').price, 1600)
  const rotated = new URLSearchParams('category=Wood&length=400&width=600&thickness=18')
  assert.equal(fit(stock('birch'), rotated).pass, false)
  rotated.set('rotate', '1')
  assert.equal(fit(stock('birch'), rotated).pass, true)
  const missing = { ...stock('birch'), pieces: [{ length: 620, width: 420, count: 2 }] }
  assert.equal(fit(missing, job).pass, false)
  const cotton = stock('cotton')
  assert.equal(fit(cotton, new URLSearchParams('category=Fabric&length=6')).pass, false)
  assert.equal(fit(cotton, new URLSearchParams('category=Fabric&length=2&width=150')).pass, true)
  assert.equal(cotton.stock * cotton.price, 3600)
  const paper = new URLSearchParams('category=Paper&length=420&width=297&gsm=250&count=200&budget=18')
  assert.equal(fit(stock('ivory'), paper).units, 2)
  assert.deepEqual(
    results(all, paper, now).map((l) => l.id),
    ['ivory']
  )
  paper.set('budget', '17.99')
  assert.equal(results(all, paper, now).length, 0)
  assert.equal(stock('cover').price, 800)
  assert.equal(stock('cover').pieces[0].count, 20)
  assert.match(stock('cover').defects, /corner/)
})

test('two independent buyer processes compete for the last lot', { timeout: 10_000 }, async (t) => {
  const { directory, stock } = setup(t)
  const children = ['buyer', 'buyer2'].map((user) =>
    fork(join(process.cwd(), 'tests/backend-worker.ts'), [directory, user, String(now)], {
      execArgv: ['--import', 'tsx'],
    })
  )
  t.after(() =>
    children.forEach((child) => {
      if (child.connected) child.kill()
    })
  )
  const ready = await Promise.all(children.map((child) => once(child, 'message')))
  assert.deepEqual(
    ready.map(([message]) => message),
    ['ready', 'ready']
  )
  const results = Promise.all(children.map((child) => once(child, 'message')))
  children.forEach((child) => child.send('go'))
  assert.deepEqual((await results).map(([status]) => status).sort(), [200, 409])
  assert.equal(stock('cover').status, 'held')
  assert.equal(stock('cover').held, 1)
})

test('a duplicate request or handover cannot consume twice, including stale edits', (t) => {
  const { stock, run, db } = setup(t)
  const paper = stock('ivory')
  const body = request(paper, 2)
  const first = run('buyer', 'pickups', body).buying[0]
  assert.equal(first.price * first.quantity, 1800)
  assert.equal(first.expires, new Date(now + day).toISOString())
  assert.equal(first.instructions, undefined)
  assert.equal(run('buyer', 'pickups', body).buying.length, 1)
  assert.throws(() => run('buyer', 'pickups', { ...body, quantity: 1 }), /request ID/)
  assert.equal(stock('ivory').available, 2)
  assert.throws(() => run('buyer2', 'pickups', request(paper, 3)), /quantity/)
  const path = 'pickups/' + first.id
  run('supplier4', path, { action: 'accept' })
  assert.ok(run('buyer').buying[0].instructions)
  assert.equal(run('buyer2').buying.length, 0)
  run('supplier4', path, { action: 'collect' })
  run('supplier4', path, { action: 'collect' })
  assert.throws(() => run('supplier4', 'listings/ivory', paper), /Reload/)
  assert.equal(run('buyer', 'pickups', body).buying[0].status, 'collected')
  assert.equal(stock('ivory').available, 2)
  assert.equal(stock('ivory').stock, 2)
  assert.equal(stock('ivory').held, 0)
  assert.equal(run('buyer').buying[0].instructions, undefined)
  const second = run('buyer2', 'pickups', request(stock('ivory'), 2)).buying[0]
  run('supplier4', 'pickups/' + second.id, { action: 'accept' })
  run('supplier4', 'pickups/' + second.id, { action: 'collect' })
  assert.equal(stock('ivory').status, 'sold')
  const report = metrics(db)
  assert.equal(report.handovers[0].valueMinor, 3600)
  assert.equal(report.handovers[0].completedPickups, 2)
  assert.equal(report.repeatSuppliers.length, 1)
  assert.equal(report.firstRequests.find((row) => row.listing === 'ivory')?.firstRequestAt, first.created)
})

test('expiry at window start or 24h, no late acceptance, release never republishes paused or expired stock', (t) => {
  const { run, stock } = setup(t)
  const birch = stock('birch')
  const hold = run('buyer', 'pickups', request(birch)).buying[0]
  const start = Date.parse(hold.window.start)
  assert.equal(hold.expires, hold.window.start)
  assert.throws(() => run('supplier', 'pickups/' + hold.id, { action: 'accept' }, start), /pending/)
  assert.equal(run('buyer', 'state', undefined, start).buying[0].status, 'expired')
  assert.equal(stock('birch', start).available, 1)
  const another = run('buyer', 'pickups', { ...request(birch, 1, 'more'), window: birch.windows[1] }, start)
    .buying[0]
  assert.equal(another.expires, new Date(start + day).toISOString())
  run('supplier', 'listings/birch', { action: 'pause' }, start)
  assert.equal(stock('birch', start + day).status, 'paused')
  assert.equal(stock('birch', start + day).held, 0)
  run('supplier', 'listings/birch', { action: 'relist' }, start + day)
  const last = birch.windows.at(-1)!
  const { id } = run(
    'buyer',
    'pickups',
    { ...request(stock('birch', start + day), 1, 'end'), window: last },
    Date.parse(last.start) - 60_000
  ).buying[0]
  assert.throws(
    () => run('supplier', 'pickups/' + id, { action: 'accept' }, Date.parse(last.start)),
    /pending/
  )
  assert.equal(stock('birch', Date.parse(last.start)).status, 'expired')
})

test('decline, buyer cancellation and no-show release only once and respect time boundaries', (t) => {
  const { run, stock } = setup(t)
  const base = stock('birch')
  for (const action of ['decline', 'cancel', 'no-show']) {
    const buyer = action === 'cancel' ? 'buyer' : 'supplier'
    const p = run('buyer', 'pickups', request(base, 1, action)).buying[0]
    const path = 'pickups/' + p.id
    if (action !== 'decline') run('supplier', path, { action: 'accept' })
    let at = now
    if (action === 'no-show') {
      at = Date.parse(p.window.end)
      assert.throws(() => run('buyer', path, { action: 'cancel' }, Date.parse(p.window.start)), /cancelled/)
      assert.throws(() => run('supplier', path, { action }, at - 1), /ended/)
    }
    run(buyer, path, { action }, at)
    run(buyer, path, { action }, at)
    assert.equal(stock('birch', at).available, 1)
    assert.equal(stock('birch', at).held, 0)
    assert.throws(() => run('supplier', path, { action: 'collect' }, at), /accepted/)
  }
})

test('stale price, edited quantity, window and terms, reservations preserve their snapshots', (t) => {
  const { stock, run } = setup(t)
  const before = stock('ivory')
  const hold = run('user_realPrivateSubject', 'pickups', request(before, 3)).buying[0]
  assert.throws(() => run('supplier4', 'listings/ivory', { ...before, stock: 2 }), /quantity reserved/)
  assert.throws(
    () => run('supplier4', 'listings/ivory', { ...before, pieces: stock('cover').pieces }),
    /dimensions/
  )
  assert.throws(
    () => run('supplier4', 'listings/ivory', { ...before, windows: before.windows.slice(1) }),
    /reserved pickup/
  )
  run('supplier4', 'listings/ivory', { ...before, price: 1100 })
  assert.throws(() => run('buyer2', 'pickups', request(before)), /terms changed/)
  assert.throws(() => run('buyer2', 'pickups', { ...request(stock('ivory')), price: 900 }), /terms changed/)
  run('supplier4', 'profile', { name: 'New name', area: 'Ubi', instructions: 'Different instructions' })
  const seller = run('supplier4', 'pickups/' + hold.id, { action: 'accept' })
  assert.doesNotMatch(JSON.stringify(seller), /user_realPrivateSubject/)
  const accepted = run('user_realPrivateSubject').buying[0]
  assert.equal(accepted.price, 900)
  assert.equal(accepted.supplier, before.supplier)
  assert.equal(accepted.area, before.area)
  assert.equal(accepted.currency, 'SGD')
  assert.equal(accepted.quantity, 3)
  assert.match(accepted.instructions!, /Mockup/)
  assert.equal(stock('ivory').supplier, 'New name')
})

test('authorization, role spoofing, ownership, saved items and private fields', (t) => {
  const { run, stock } = setup(t)
  const body = request(stock('cover'))
  assert.throws(() => run(null, 'pickups', body), /Sign in/)
  assert.throws(() => run('supplier5', 'pickups', body), /your own/)
  assert.throws(
    () => run('supplier', 'listings/cover', { action: 'pause', owner: 'supplier5' }),
    /another supplier/
  )
  assert.throws(() => run('supplier', 'listings', stock('cover')), /own photos/)
  run('buyer', 'save', { listingId: 'cover', saved: true })
  assert.deepEqual(run('buyer').saved, ['cover'])
  assert.deepEqual(run('buyer2').saved, [])
  const hold = run('buyer', 'pickups', { ...body, buyer: 'buyer2', status: 'accepted' }).buying[0]
  assert.equal(hold.status, 'pending')
  const path = 'pickups/' + hold.id
  assert.throws(() => run('buyer', path, { action: 'accept' }), /not found/)
  assert.throws(() => run('buyer2', path, { action: 'cancel' }), /not found/)
  assert.throws(() => run('supplier', path, { action: 'decline' }), /not found/)
  run('supplier5', path, { action: 'accept' })
  for (const viewer of [null, 'buyer2'])
    assert.doesNotMatch(JSON.stringify(run(viewer)), /Mockup|instructions|owner/)
  assert.equal(run('buyer').buying[0].instructions, run('supplier5').profile?.instructions)
})

test('API enforces auth, photo ownership and validation, strips metadata, publishes and redacts private fields', async (t) => {
  process.env.MATERIALMATCH_DATA_DIR = temp(t)
  const db = database()
  t.after(() => db.close())
  seed(db)
  const call = (user: string | null, path: string, body?: object) => {
    const form = body instanceof FormData
    const init = body
      ? {
          method: 'POST',
          headers: form ? undefined : { 'Content-Type': 'application/json' },
          body: form ? body : JSON.stringify(body),
        }
      : undefined
    return api(new Request('http://localhost/api/' + path, init), path.split('/'), async () => user)
  }
  const broken = new FormData()
  broken.set('file', new File(['bad bytes'], 'bad.jpg', { type: 'image/jpeg' }))
  assert.equal((await call(null, 'photos', broken)).status, 401)
  assert.equal((await call('buyer', 'photos', broken)).status, 400)
  assert.equal((await call('buyer', 'profile', { name: 'No pickup' })).status, 400)
  const input = await sharp('public/stock/birch.webp').jpeg().withMetadata().toBuffer()
  assert.ok((await sharp(input).metadata()).exif)
  const form = new FormData()
  form.set('file', new File([new Uint8Array(input)], 'photo.jpg'))
  const { url } = await (await call('buyer', 'photos', form)).json()
  const photo = url.slice('/api/'.length)
  assert.equal((await call('buyer2', photo)).status, 404)
  const clean = await (await call('buyer', photo)).arrayBuffer()
  const metadata = await sharp(clean).metadata()
  assert.equal(metadata.format, 'webp')
  assert.equal(metadata.exif, undefined)
  const profile = { name: 'New workshop', area: 'Bedok', instructions: 'Private door code' }
  const template: State = await (await call('buyer', 'profile', profile)).json()
  const draft = { ...template.listings[0], title: 'New item', photos: [url], owner: 'supplier' }
  assert.equal((await call('buyer', 'listings', { ...draft, price: -1 })).status, 400)
  assert.equal((await call('buyer', 'listings', { ...draft, photos: ['https://example.com'] })).status, 403)
  const published: State = await (await call('buyer', 'listings', draft)).json()
  assert.equal(published.listings[0].supplier, profile.name)
  assert.ok(published.listings[0].mine)
  assert.equal((await call(null, photo)).status, 200)
  const guest = await call(null, 'state')
  assert.equal(guest.status, 200)
  assert.match(guest.headers.get('cache-control')!, /no-store/)
  assert.doesNotMatch(await guest.text(), /Mockup|instructions|Private door code|owner/)
})
