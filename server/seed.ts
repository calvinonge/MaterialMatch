import type { DatabaseSync } from 'node:sqlite'
import { timezone } from '../lib/market'
import type { Material, Profile, WindowSlot } from '../lib/types'
import { write } from './database'
import { listing } from './validation'

type Sample = Omit<Material, 'unit' | 'photos' | 'windows'> & { id: string; owner: string }
const workshops: Record<string, Profile> = {
  supplier: {
    name: 'Ply & Pin Workshop',
    area: 'Kallang',
    instructions:
      'Demo location · 8 Mockup Lane, #02-03. Use the freight lift and ask for Jo at the blue door.',
  },
  supplier2: {
    name: 'Stillgrain Furniture',
    area: 'Ubi',
    instructions: 'Demo location · 12 Mockup Street, Unit B. Meet us at the workshop loading bay.',
  },
  supplier3: {
    name: 'Foldline Garments',
    area: 'Geylang',
    instructions: 'Demo location · 16 Mockup Terrace, #03-02. Ring the studio bell at reception.',
  },
  supplier4: {
    name: 'Margin Press',
    area: 'Tai Seng',
    instructions: 'Demo location · 20 Mockup Place, #01-01. Ask for your pack at the print counter.',
  },
  supplier5: {
    name: 'Threadleaf Bindery',
    area: 'Queenstown',
    instructions: 'Demo location · 24 Mockup Road, #04-05. Meet the bookbinder outside the green door.',
  },
}

const samples: Sample[] = [
  {
    id: 'birch',
    owner: 'supplier',
    title: 'Birch plywood',
    category: 'Wood',
    pieces: [
      { length: 620, width: 420, thickness: 18, count: 2 },
      { length: 300, width: 250, thickness: 18, count: 1 },
    ],
    stock: 1,
    price: 2400,
    description:
      'Two matching panels and a smaller offcut from a cabinet build. Sanded faces, unfinished edges. Take all three together.',
    defects: 'Small chip on the corner of the short offcut. The two large faces are clear.',
    handling: 'Bring a tote or straps. We can help carry the panels downstairs.',
  },
  {
    id: 'cotton',
    owner: 'supplier3',
    title: 'Cotton canvas',
    category: 'Fabric',
    pieces: [{ length: 2000, width: 1500, count: 1 }],
    stock: 3,
    price: 1200,
    description:
      'Plain weave, unbleached cotton. One continuous two-metre cut per pack. Cuts are separate, even when buying all three.',
    defects: 'A few dark cotton flecks and fold creases. No tears.',
    handling: 'Packed folded. Bring a dry bag.',
  },
  {
    id: 'blush',
    owner: 'supplier4',
    title: 'Rose cardstock',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, count: 80, gsm: 300 }],
    stock: 2,
    price: 1050,
    description: 'Smooth A4 card for invitations and die cutting.',
    defects: 'Top sheet may have light handling marks.',
    handling: 'Keep inside the paper sleeve until home.',
  },
  {
    id: 'walnut',
    owner: 'supplier',
    title: 'Walnut veneer',
    category: 'Wood',
    pieces: [{ length: 740, width: 330, thickness: 0.6, count: 3 }],
    stock: 1,
    price: 1900,
    description: 'Three consecutive veneer leaves with closely matched grain.',
    defects: 'Slight ripple along the outer edges.',
    handling: 'Bring a rigid folder to prevent cracking.',
  },
  {
    id: 'denim',
    owner: 'supplier3',
    title: 'Indigo denim',
    category: 'Fabric',
    pieces: [{ length: 3200, width: 1450, count: 1 }],
    stock: 1,
    price: 2600,
    description: 'A single continuous cut of dark cotton twill for bags or aprons.',
    defects: 'A faint fold line down the centre.',
    handling: 'Use a separate bag to avoid dye transfer.',
  },
  {
    id: 'oak',
    owner: 'supplier2',
    title: 'White oak boards',
    category: 'Wood',
    pieces: [{ length: 800, width: 210, thickness: 18, count: 4 }],
    stock: 1,
    price: 1600,
    description: 'Four narrow shelf boards with straight edges. All four go together.',
    defects: 'A shallow clamp mark near one end. Colour varies slightly between boards.',
    handling: 'Bring straps for the bundle.',
  },
  {
    id: 'ivory',
    owner: 'supplier4',
    title: 'Ivory A3 cardstock',
    category: 'Paper',
    pieces: [{ length: 420, width: 297, count: 100, gsm: 250 }],
    stock: 4,
    price: 900,
    description: 'Uncoated warm ivory sheets for prints, menus and mockups. Each pack contains 100 sheets.',
    defects: 'Slight curl in the top sheet of each pack.',
    handling: 'Bring a flat A3 folder to protect the edges.',
  },
  {
    id: 'linen',
    owner: 'supplier3',
    title: 'Sage linen',
    category: 'Fabric',
    pieces: [{ length: 1650, width: 1380, count: 1 }],
    stock: 2,
    price: 1450,
    description: 'A soft washed linen cut in a muted green. One cut per pack.',
    defects: 'Small slubs in the weave.',
    handling: 'Packed folded for pickup.',
  },
  {
    id: 'cover',
    owner: 'supplier5',
    title: 'A4 grey cover boards',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, count: 20, gsm: 1200 }],
    stock: 1,
    price: 800,
    description: 'Twenty stiff boards cut for book covers, sold together.',
    defects: 'One board has a pencil mark on a corner. The other nineteen are clean.',
    handling: 'Keep flat and dry.',
  },
  {
    id: 'pine',
    owner: 'supplier2',
    title: 'Pine planks',
    category: 'Wood',
    pieces: [{ length: 1150, width: 155, thickness: 22, count: 3 }],
    stock: 1,
    price: 1400,
    description: 'Three planed pine planks left over from a shelving job.',
    defects: 'A few knots and one resin pocket.',
    handling: 'Long pieces. Bring straps.',
  },
  {
    id: 'kraft',
    owner: 'supplier4',
    title: 'Brown kraft paper',
    category: 'Paper',
    pieces: [{ length: 594, width: 420, count: 50, gsm: 120 }],
    stock: 3,
    price: 1500,
    description: 'A2 sheets cut for packaging prototypes. Fifty per pack.',
    defects: 'Light scuff on the outer sheet.',
    handling: 'Stored flat. Bring a large folder or tube.',
  },
  {
    id: 'maple',
    owner: 'supplier',
    title: 'Maple plywood',
    category: 'Wood',
    pieces: [
      { length: 560, width: 320, thickness: 12, count: 3 },
      { length: 400, width: 210, thickness: 12, count: 2 },
    ],
    stock: 1,
    price: 1250,
    description: 'Five pale plywood pieces from a drawer project.',
    defects: 'Pencil marks on the backs.',
    handling: 'Bring a sturdy bag.',
  },
  {
    id: 'navy',
    owner: 'supplier5',
    title: 'Navy cardstock',
    category: 'Paper',
    pieces: [{ length: 420, width: 297, count: 30, gsm: 350 }],
    stock: 1,
    price: 1150,
    description: 'Thirty deep blue A3 sheets for book jackets or portfolios.',
    defects: 'A fine scratch on one sheet.',
    handling: 'Bring a flat A3 folder.',
  },
  {
    id: 'ash',
    owner: 'supplier2',
    title: 'Ash shelf boards',
    category: 'Wood',
    pieces: [{ length: 680, width: 250, thickness: 20, count: 2 }],
    stock: 1,
    price: 2200,
    description: 'Two light ash boards with open grain, cut for a shelf sample.',
    defects: 'One edge needs light sanding.',
    handling: 'Bring a bag or straps.',
  },
  {
    id: 'vellum',
    owner: 'supplier5',
    title: 'Translucent vellum',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, count: 40, gsm: 110 }],
    stock: 3,
    price: 750,
    description: 'A4 translucent white sheets for overlays and book inserts.',
    defects: 'Slight curl from storage.',
    handling: 'Keep dry and flat.',
  },
]

// Convert a wall-clock time in the configured market to an ISO UTC instant.
function localHour(now: number, days: number, hour: number) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  })
  function local(ms: number) {
    return Object.fromEntries(parts.formatToParts(ms).map((part) => [part.type, Number(part.value)]))
  }
  const today = local(now)
  const desired = Date.UTC(today.year, today.month - 1, today.day + days, hour)
  const actual = local(desired)
  const offset = Date.UTC(actual.year, actual.month - 1, actual.day, actual.hour, actual.minute) - desired
  return new Date(desired - offset).toISOString()
}

export function seed(db: DatabaseSync, now = Date.now()) {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo fixtures are disabled in production.')
  write(db, () => {
    const supplier = db.prepare(
      'INSERT OR IGNORE INTO suppliers (owner, name, area, instructions) VALUES (?,?,?,?)'
    )
    for (const [owner, profile] of Object.entries(workshops)) {
      supplier.run(owner, profile.name, profile.area, profile.instructions)
    }
    const insert = db.prepare(
      'INSERT OR IGNORE INTO listings (id, owner, material, price, stock, created) VALUES (?,?,?,?,?,?)'
    )
    const photo = db.prepare('INSERT OR IGNORE INTO photos (url, owner) VALUES (?,?)')
    samples.forEach((sample, index) => {
      const { id, owner } = sample
      const photos = [`/stock/${id}.webp`]
      if (id === 'birch')
        photos.push('/stock/birch-detail.webp', '/stock/extra/plywood.webp', '/stock/extra/birch.jpg')
      if (id === 'kraft') photos.push('/stock/extra/kraft.png')
      if (['cotton', 'denim', 'ivory', 'maple', 'oak', 'pine', 'walnut'].includes(id)) {
        photos.push('/stock/extra/' + id + '.webp')
      }
      for (const url of photos) photo.run(url, owner)
      const windows: WindowSlot[] = [1, 3, 6, 13].map((day, i) => {
        const hour = [10, 14, 16, 11][(index + i) % 4]
        const days = day + (index % 2)
        return { start: localHour(now, days, hour), end: localHour(now, days, hour + 2) }
      })
      const { price, stock, ...data } = listing.parse({
        ...sample,
        photos,
        windows,
        unit: sample.stock === 1 ? 'lot' : 'pack',
      })
      insert.run(
        id,
        owner,
        JSON.stringify(data),
        price,
        stock,
        new Date(now - (index + 1) * 60_000).toISOString()
      )
    })
  })
}
