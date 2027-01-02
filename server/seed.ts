import type { DatabaseSync } from 'node:sqlite'
import { workshops } from '../lib/workshops'
import { catalog } from './catalog'
import { market } from './market'
import { write } from './database'

const directions: Record<string, string> = {
  supplier: '8 Mockup Lane, #02-03. Use the freight lift and ask for Jo at the blue door.',
  supplier2: '12 Mockup Street, Unit B. Meet us at the workshop loading bay.',
  supplier3: '16 Mockup Terrace, #03-02. Ring the studio bell at reception.',
  supplier4: '20 Mockup Place, #01-01. Ask for your pack at the print counter.',
  supplier5: '24 Mockup Road, #04-05. Meet the bookbinder outside the green door.',
}

export function seed(db: DatabaseSync, now = Date.now()) {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo fixtures are disabled in production.')
  write(db, () => {
    const supplier = db.prepare(
      'INSERT OR IGNORE INTO suppliers (owner, name, area, instructions) VALUES (?,?,?,?)'
    )
    for (const [owner, profile] of Object.entries(workshops)) {
      const location =
        directions[owner] ?? `${owner.slice(8)} Mockup Way. Ask for ${profile.name} at the loading bay.`
      supplier.run(owner, profile.name, profile.area, 'Demo location · ' + location)
    }
    const insert = db.prepare(
      'INSERT OR IGNORE INTO listings (id, owner, material, price, stock, created) VALUES (?,?,?,?,?,?)'
    )
    const photo = db.prepare('INSERT OR IGNORE INTO photos (url, owner) VALUES (?,?)')
    for (const { id, owner, material, created } of catalog(now)) {
      const { price, stock, ...data } = material
      for (const url of data.photos) photo.run(url, owner)
      insert.run(id, owner, JSON.stringify(data), price, stock, created)
    }
  })
}

// Populate a separate example buyer on a fresh demo. Never overwrite later actions.
export function seedActivity(db: DatabaseSync, now = Date.now()) {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo fixtures are disabled in production.')
  if (db.prepare('SELECT 1 FROM pickups WHERE buyer=?').get('buyer3')) return
  const run = (actor: string, path: string, body?: unknown) =>
    market(db, actor, path.split('/'), body, () => now)
  const inventory = run('buyer3', 'state').listings
  for (const listingId of ['teak', 'velvet', 'deckle', 'gingham']) {
    if (inventory.some((l) => l.id === listingId)) run('buyer3', 'save', { listingId, saved: true })
  }
  for (const [id, owner, status] of [
    ['mint', 'supplier14', 'accepted'],
    ['felt', 'supplier11', 'pending'],
    ['gingham', 'supplier11', 'cancelled'],
  ] as const) {
    const l = inventory.find((item) => item.id === id)
    const window = l?.windows.find((w) => Date.parse(w.start) > now)
    if (!l || l.status !== 'active' || l.available < 2 || !window) continue
    const result = run('buyer3', 'pickups', {
      listingId: id,
      quantity: 1,
      window,
      price: l.price,
      version: l.version,
      requestId: 'demo-' + id,
    })
    const pickup = result.buying.find((p) => p.listingId === id)!
    if (status === 'accepted') run(owner, 'pickups/' + pickup.id, { action: 'accept' })
    if (status === 'cancelled') run('buyer3', 'pickups/' + pickup.id, { action: 'cancel' })
  }
}
