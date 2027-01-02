import type { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import type { Listing, Material, Pickup, Profile, State, WindowSlot } from '../lib/types'
import { currency } from '../lib/market'
import { write } from './database'
import { sampleListings } from './catalog'
import { check, MarketError } from './errors'
import * as validate from './validation'

type Stock = {
  id: string
  owner: string
  supplier: string
  area: string
  material: string
  stock: number
  price: number
  held: number
  paused: number
  version: number
  created: string
}
type Reservation = Pick<
  Pickup,
  'id' | 'buyer' | 'price' | 'currency' | 'quantity' | 'status' | 'created' | 'expires'
> & {
  owner: string
  listing: string
  version: number
  terms: string
  starts: string
  ends: string
  instructions: string
}

function profile(db: DatabaseSync, actor: string) {
  return db.prepare('SELECT name, area, instructions FROM suppliers WHERE owner=?').get(actor) as
    Profile | undefined
}

function inventory(db: DatabaseSync, id: string): Stock {
  const row = db.prepare('SELECT * FROM inventory WHERE id=?').get(id) as Stock | undefined
  check(row, 'Listing not found.', 404)
  return row
}

function material(row: Stock): Material {
  return { ...JSON.parse(row.material), stock: row.stock, price: row.price }
}

function listing(row: Stock, viewer: string | null, now: string): Listing {
  const data = material(row)
  const available = row.stock - row.held
  const status = row.paused
    ? 'paused'
    : row.stock === 0
      ? 'sold'
      : !data.windows.some((w) => w.start > now)
        ? 'expired'
        : available === 0
          ? 'held'
          : 'active'
  return {
    ...data,
    status,
    available,
    id: row.id,
    supplier: row.supplier,
    area: row.area,
    held: row.held,
    version: row.version,
    mine: viewer === row.owner,
    created: row.created,
  }
}

function state(db: DatabaseSync, user: string | null, now: string, showSamples: boolean): State {
  const rows = db.prepare('SELECT * FROM inventory ORDER BY created DESC, id').all() as Stock[]
  const result: State = {
    listings: rows.map((row) => listing(row, user, now)),
    user,
    profile: null,
    saved: [],
    buying: [],
    selling: [],
  }
  if (showSamples) result.listings.push(...sampleListings(now))
  if (!user) return result
  result.profile = profile(db, user) ?? null
  result.saved = db
    .prepare('SELECT listing FROM saves WHERE buyer=? ORDER BY rowid DESC')
    .all(user)
    .map((row) => String(row.listing))
  if (showSamples) {
    const bookmarks = db.prepare('SELECT sample FROM sample_saves WHERE buyer=?').all(user)
    for (const { sample } of bookmarks) {
      if (result.listings.some((l) => l.sample && l.id === sample)) result.saved.push(String(sample))
    }
  }
  const reservations = db
    .prepare(
      `
    SELECT p.*, l.owner FROM pickups p JOIN listings l ON l.id=p.listing
    WHERE p.buyer=? OR l.owner=? ORDER BY p.created DESC, p.rowid DESC
  `
    )
    .all(user, user) as Reservation[]
  for (const row of reservations) {
    const seller = user === row.owner
    const { supplier, title, photos, unit, area } = JSON.parse(row.terms)
    const pickup: Pickup = {
      id: row.id,
      listingId: row.listing,
      title,
      photo: photos[0],
      supplier,
      area,
      buyer:
        row.buyer === 'buyer' || row.buyer === 'buyer2'
          ? row.buyer
          : 'Buyer ' + row.id.slice(0, 6).toUpperCase(),
      status: row.status,
      quantity: row.quantity,
      price: row.price,
      currency: row.currency,
      unit,
      window: { start: row.starts, end: row.ends },
      expires: row.expires,
      created: row.created,
    }
    if (seller || row.status === 'accepted') pickup.instructions = row.instructions
    ;(seller ? result.selling : result.buying).push(pickup)
  }
  return result
}

function saveProfile(db: DatabaseSync, actor: string, body: unknown) {
  const next = validate.profile.parse(body)
  const current = profile(db, actor)
  db.prepare(
    `
    INSERT INTO suppliers (owner, name, area, instructions) VALUES (?, ?, ?, ?)
    ON CONFLICT(owner) DO UPDATE SET name=excluded.name, area=excluded.area, instructions=excluded.instructions
  `
  ).run(actor, next.name, next.area, next.instructions)
  if (current && (current.name !== next.name || current.area !== next.area)) {
    db.prepare('UPDATE listings SET version=version+1 WHERE owner=?').run(actor)
  }
}

function contains(windows: WindowSlot[], start: string, end: string) {
  return windows.some((w) => w.start === start && w.end === end)
}

function saveListing(db: DatabaseSync, actor: string, id: string | undefined, body: unknown, now: string) {
  const current = id ? inventory(db, id) : undefined
  if (current) {
    check(current.owner === actor, 'This listing belongs to another supplier.', 403)
    const toggle = validate.toggle.safeParse(body)
    if (toggle.success) {
      const pause = toggle.data.action === 'pause'
      check(pause || current.stock > 0, 'Add stock before relisting.', 409)
      check(
        pause || material(current).windows.some((w) => w.start > now),
        'Add a future pickup window first.',
        409
      )
      if (Boolean(current.paused) !== pause) {
        db.prepare('UPDATE listings SET paused=?, version=version+1 WHERE id=?').run(
          Number(pause),
          current.id
        )
      }
      return
    }
  }
  check(profile(db, actor), 'Complete your supplier profile first.', 403)
  const { version, price, stock, ...data } = validate.listing.parse(body)
  check(
    data.windows.some((w) => w.start > now),
    'Add a pickup window that starts in the future.'
  )
  const ownedPhoto = db.prepare('SELECT 1 FROM photos WHERE owner=? AND url=?')
  for (const url of data.photos) {
    check(ownedPhoto.get(actor, url), 'Upload your own photos before publishing.', 403)
  }

  if (!current) {
    db.prepare('INSERT INTO listings (id, owner, material, price, stock, created) VALUES (?,?,?,?,?,?)').run(
      randomUUID(),
      actor,
      JSON.stringify(data),
      price,
      stock,
      now
    )
    return
  }
  check(version === current.version, 'This listing changed. Reload it before editing.', 409)
  if (current.held) {
    const previous = material(current)
    check(stock >= current.held, 'Stock cannot be lower than the quantity reserved.', 409)
    check(
      data.unit === previous.unit &&
        data.category === previous.category &&
        JSON.stringify(data.pieces) === JSON.stringify(previous.pieces),
      'Keep reserved materials and dimensions unchanged.',
      409
    )
    const windows = db
      .prepare("SELECT starts, ends FROM pickups WHERE listing=? AND status IN ('pending','accepted')")
      .all(current.id)
    check(
      windows.every((w) => contains(data.windows, String(w.starts), String(w.ends))),
      'Keep all reserved pickup windows.',
      409
    )
  }
  db.prepare('UPDATE listings SET material=?, price=?, stock=?, version=version+1 WHERE id=?').run(
    JSON.stringify(data),
    price,
    stock,
    current.id
  )
}

function reserve(db: DatabaseSync, actor: string, body: unknown, now: string) {
  const request = validate.pickup.parse(body)
  const {
    listingId,
    requestId,
    quantity,
    price,
    version,
    window: { start, end },
  } = request
  check(!listingId.startsWith('sample-'), 'Sample listings cannot be reserved.', 409)
  const prior = db.prepare('SELECT * FROM pickups WHERE buyer=? AND request_id=?').get(actor, requestId)
  if (prior) {
    check(
      prior.listing === listingId &&
        prior.quantity === quantity &&
        prior.version === version &&
        prior.price === price &&
        prior.starts === start &&
        prior.ends === end,
      'This request ID has already been used. Refresh to start again.',
      409
    )
    return
  }

  const row = inventory(db, listingId)
  const data = listing(row, actor, now)
  check(!data.mine, 'You cannot reserve your own listing.', 403)
  check(
    price === row.price && version === row.version,
    'Listing terms changed. Review the latest details.',
    409
  )
  check(data.status === 'active' && data.available >= quantity, 'That quantity is no longer available.', 409)
  check(start > now && contains(data.windows, start, end), 'Choose another pickup window.', 409)
  const expires = new Date(Math.min(Date.parse(start), Date.parse(now) + 86_400_000)).toISOString()
  const terms = JSON.stringify({ ...JSON.parse(row.material), supplier: row.supplier, area: row.area })
  db.prepare(
    `
    INSERT INTO pickups (id, listing, buyer, request_id, version, status, quantity, price, currency,
                         starts, ends, expires, terms, instructions, created, changed)
    VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
  ).run(
    randomUUID(),
    listingId,
    actor,
    requestId,
    version,
    quantity,
    price,
    currency,
    start,
    end,
    expires,
    terms,
    profile(db, row.owner)!.instructions,
    now,
    now
  )
}

function transition(db: DatabaseSync, actor: string, id: string, body: unknown, now: string) {
  const { action } = validate.transition.parse(body)
  const row = db
    .prepare(
      `
    SELECT p.*, l.owner FROM pickups p JOIN listings l ON l.id=p.listing WHERE p.id=?
  `
    )
    .get(id) as Reservation | undefined
  check(row && (action === 'cancel' ? row.buyer : row.owner) === actor, 'Pickup not found.', 404)
  const next = (
    {
      cancel: 'cancelled',
      accept: 'accepted',
      decline: 'declined',
      collect: 'collected',
      'no-show': 'no-show',
    } as const
  )[action]
  if (row.status === next) return
  const live = row.status === 'pending' && now < row.expires
  const accepted = row.status === 'accepted'
  switch (action) {
    case 'accept':
    case 'decline':
      check(live, 'This request is no longer pending.', 409)
      break
    case 'cancel':
      check((live || accepted) && now < row.starts, 'This pickup can no longer be cancelled.', 409)
      break
    case 'no-show':
      check(accepted && now >= row.ends, 'Wait until the accepted pickup window has ended.', 409)
      break
    case 'collect':
      check(accepted, 'Only an accepted pickup can be collected.', 409)
      // Record physical handover. This is the only transition that consumes stock.
      db.prepare('UPDATE listings SET stock=stock-?, version=version+1 WHERE id=?').run(
        row.quantity,
        row.listing
      )
      break
  }
  db.prepare('UPDATE pickups SET status=?, changed=? WHERE id=?').run(next, now, id)
}

export function market(
  db: DatabaseSync,
  actor: string | null,
  path: string[],
  body?: unknown,
  clock = Date.now,
  showSamples = false
): State {
  return write(db, () => {
    // Read the clock only after acquiring the write lock. An expired hold can
    // never be accepted while another process is allocating its released stock.
    const now = new Date(clock()).toISOString()
    db.prepare("UPDATE pickups SET status='expired', changed=? WHERE status='pending' AND expires<=?").run(
      now,
      now
    )
    const [resource, id] = path
    check(path.length <= 2, 'Unknown endpoint.', 404)
    if (resource === 'state' && !id) return state(db, actor, now, showSamples)
    check(actor, 'Sign in to continue.', 401)
    if (resource === 'profile' && !id) saveProfile(db, actor, body)
    else if (resource === 'listings') saveListing(db, actor, id, body, now)
    else if (resource === 'save' && !id) {
      const { listingId, saved } = validate.save.parse(body)
      if (listingId.startsWith('sample-')) {
        check(showSamples && sampleListings(now).some((l) => l.id === listingId), 'Sample not found.', 404)
        const sql = saved
          ? 'INSERT OR IGNORE INTO sample_saves VALUES (?, ?)'
          : 'DELETE FROM sample_saves WHERE buyer=? AND sample=?'
        db.prepare(sql).run(actor, listingId)
      } else {
        inventory(db, listingId)
        const sql = saved
          ? 'INSERT OR IGNORE INTO saves VALUES (?, ?)'
          : 'DELETE FROM saves WHERE buyer=? AND listing=?'
        db.prepare(sql).run(actor, listingId)
      }
    } else if (resource === 'pickups') {
      if (id) transition(db, actor, id, body, now)
      else reserve(db, actor, body, now)
    } else throw new MarketError('Unknown endpoint.', 404)
    return state(db, actor, now, showSamples)
  })
}
