import { timezone } from '../lib/market'
import { day } from '../lib/format'
import type { Material, WindowSlot, Listing } from '../lib/types'
import { workshops } from '../lib/workshops'
import { listing } from './validation'

type Sample = Omit<Material, 'unit' | 'photos' | 'windows'> & { id: string; owner: string }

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

  {
    id: 'teak',
    owner: 'supplier6',
    title: 'Teak battens',
    category: 'Wood',
    pieces: [{ length: 550, width: 40, thickness: 24, count: 8 }],
    stock: 1,
    price: 2800,
    description:
      'Left after fitting a slatted cupboard door. Eight short lengths with a square cut at each end.',
    defects: 'One has an old screw hole near the end. The colours vary.',
    handling: 'We’ll tie them in a bundle.',
  },
  {
    id: 'rust',
    owner: 'supplier9',
    title: 'Rust cotton twill',
    category: 'Fabric',
    pieces: [{ length: 2700, width: 1450, count: 1 }],
    stock: 2,
    price: 1650,
    description: 'End of a workwear run. This midweight twill holds a crease and has a little drape.',
    defects: 'One selvedge has tiny pinholes from the finishing frame.',
    handling: 'Each cut is rolled separately.',
  },
  {
    id: 'mustard',
    owner: 'supplier13',
    title: 'Marigold A4 card',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, gsm: 240, count: 50 }],
    stock: 3,
    price: 650,
    description:
      'Warm yellow stock left from a folder job. Each pack has 50 blank sheets, uncoated on both sides.',
    defects: 'A few sheets have slightly bumped corners.',
    handling: 'Bring an A4 folder.',
  },
  {
    id: 'osb',
    owner: 'supplier7',
    title: 'OSB panel offcuts',
    category: 'Wood',
    pieces: [
      { length: 720, width: 600, thickness: 12, count: 1 },
      { length: 560, width: 530, thickness: 12, count: 1 },
    ],
    stock: 1,
    price: 950,
    description: 'Two offcuts from a set build. The smaller one was cut down for a display plinth.',
    defects: 'Loose wood chips on the sawn edges. Both panels have been stored indoors.',
    handling: 'Bring a flat trolley for the pair.',
  },
  {
    id: 'gingham',
    owner: 'supplier11',
    title: 'Blue gingham cotton',
    category: 'Fabric',
    pieces: [{ length: 1750, width: 1120, count: 1 }],
    stock: 3,
    price: 800,
    description: 'Small blue and white checks left over from a café curtain order. One piece per pack.',
    defects: 'Creases along the old fold lines. No seams in the length.',
    handling: 'Folded for pickup at the sewing room.',
  },
  {
    id: 'deckle',
    owner: 'supplier14',
    title: 'Deckle-edge paper',
    category: 'Paper',
    pieces: [{ length: 210, width: 148, gsm: 320, count: 12 }],
    stock: 2,
    price: 1250,
    description:
      'Handmade cotton sheets from an invitation proof. A5 is the approximate size including the irregular edges.',
    defects: 'Natural variation in thickness and a few raised fibres.',
    handling: 'Keep dry between two stiff boards.',
  },
  {
    id: 'turning',
    owner: 'supplier8',
    title: 'Walnut turning blanks',
    category: 'Wood',
    pieces: [{ length: 145, width: 140, thickness: 100, count: 4 }],
    stock: 1,
    price: 3000,
    description: 'Four rough blanks from the same log. The dimensions are approximate before trimming.',
    defects: 'One blank has a visible end check. Allow extra room for trimming.',
    handling: 'Comes in the shallow box pictured.',
  },
  {
    id: 'jute',
    owner: 'supplier10',
    title: 'Natural jute cloth',
    category: 'Fabric',
    pieces: [{ length: 2400, width: 1000, count: 1 }],
    stock: 1,
    price: 600,
    description: 'Coarse, open weave from a window display. Useful for wrapping pots or making a backdrop.',
    defects: 'The raw ends shed fibres and the weave is uneven in places.',
    handling: 'Bring a separate bag for the roll.',
  },
  {
    id: 'corrugated',
    owner: 'supplier15',
    title: 'Corrugated pads',
    category: 'Paper',
    pieces: [{ length: 580, width: 420, gsm: 420, count: 24 }],
    stock: 2,
    price: 800,
    description: 'Single-wall cardboard pads used to separate flat prints during packing. Two bundles left.',
    defects: 'Top pad has a dent along one edge. No tape on the faces.',
    handling: 'Bulky stack. We can tie it with twine.',
  },
  {
    id: 'bamboo',
    owner: 'supplier6',
    title: 'Bamboo worktop ends',
    category: 'Wood',
    pieces: [{ length: 520, width: 380, thickness: 20, count: 2 }],
    stock: 1,
    price: 2300,
    description:
      'Two strips of laminated bamboo cut off a counter. Both are big enough for a small side table.',
    defects: 'Glue line on the underside of one piece and a few light sanding marks.',
    handling: 'Pack a cloth to keep the faces apart.',
  },
  {
    id: 'velvet',
    owner: 'supplier10',
    title: 'Emerald velvet',
    category: 'Fabric',
    pieces: [{ length: 1420, width: 1380, count: 1 }],
    stock: 1,
    price: 2100,
    description: 'A deep green upholstery remnant from a chair recover. Enough for a pair of cushion fronts.',
    defects: 'The pile has a pressure line where it sat on the roll.',
    handling: 'Best carried rolled with the pile facing in.',
  },
  {
    id: 'black',
    owner: 'supplier13',
    title: 'Matte black card',
    category: 'Paper',
    pieces: [{ length: 420, width: 297, gsm: 300, count: 25 }],
    stock: 3,
    price: 850,
    description: 'Black A3 cover stock with a light tooth. Left after trimming a portfolio order.',
    defects: 'One sheet has a rub mark near the corner.',
    handling: 'Bring a flat A3 carrier.',
  },
  {
    id: 'dowels',
    owner: 'supplier7',
    title: 'Beech dowel bundle',
    category: 'Wood',
    pieces: [{ length: 1200, width: 22, thickness: 22, count: 10 }],
    stock: 1,
    price: 1450,
    description: 'A bundle of round, unfinished rods from a display rack build. Each rod is 22 mm across.',
    defects: 'A couple of ends are slightly ragged from the saw.',
    handling: 'Already taped together. Allow space for the full length.',
  },
  {
    id: 'jersey',
    owner: 'supplier9',
    title: 'Heather grey jersey',
    category: 'Fabric',
    pieces: [{ length: 2100, width: 1600, count: 1 }],
    stock: 2,
    price: 1150,
    description: 'Soft knit from a T-shirt sample run. Stretch runs across the width.',
    defects: 'The cut edges curl inwards. A small chalk mark remains near one edge.',
    handling: 'Bring a tote for each folded length.',
  },
  {
    id: 'rainbow',
    owner: 'supplier13',
    title: 'Colour card offcuts',
    category: 'Paper',
    pieces: [{ length: 210, width: 85, gsm: 180, count: 60 }],
    stock: 1,
    price: 350,
    description:
      'A box of strips from cutting classroom shapes. Red, yellow, blue and green in assorted sizes.',
    defects: 'Some ends are angled. The dimensions list the minimum usable rectangle.',
    handling: 'Take the whole box together.',
  },
  {
    id: 'reclaimed',
    owner: 'supplier8',
    title: 'Weathered pine boards',
    category: 'Wood',
    pieces: [{ length: 1260, width: 115, thickness: 19, count: 6 }],
    stock: 1,
    price: 1200,
    description: 'Greyed planks from a dismantled display. Intended for decorative backdrops.',
    defects: 'Old nail holes, uneven ends and surface splinters. Check for remaining hardware.',
    handling: 'Bring gloves and a long bag or straps.',
  },
  {
    id: 'corduroy',
    owner: 'supplier11',
    title: 'Ochre corduroy',
    category: 'Fabric',
    pieces: [{ length: 1350, width: 1450, count: 1 }],
    stock: 1,
    price: 1200,
    description: 'Wide wale cotton corduroy left from a jacket sample. The ribs run along the length.',
    defects: 'Light compression marks at the folds.',
    handling: 'We can wrap it around a short tube.',
  },
  {
    id: 'mint',
    owner: 'supplier14',
    title: 'Mint A4 paper',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, gsm: 120, count: 100 }],
    stock: 4,
    price: 550,
    description: 'Pale green stock from a booklet insert job. Smooth on both sides, packed in hundreds.',
    defects: 'Slight curl on the first few sheets.',
    handling: 'Wrapped in a spare ream sleeve.',
  },
  {
    id: 'cedar',
    owner: 'supplier8',
    title: 'Red cedar slats',
    category: 'Wood',
    pieces: [{ length: 780, width: 85, thickness: 9, count: 7 }],
    stock: 1,
    price: 1650,
    description: 'A few extra slats from a room divider. Thin enough for a small box or lightweight screen.',
    defects: 'Two slats have small knots. The back faces are rough.',
    handling: 'Carry flat to protect the thin ends.',
  },
  {
    id: 'stripe',
    owner: 'supplier10',
    title: 'Striped canvas',
    category: 'Fabric',
    pieces: [{ length: 2300, width: 1400, count: 1 }],
    stock: 2,
    price: 1800,
    description: 'Heavy black and cream stripes from a café awning sample. Suitable for structured bags.',
    defects: 'Fraying along the cut ends. The black stripe finishes short on one side.',
    handling: 'Supplied on a tube. Bring straps if cycling.',
  },
  {
    id: 'wrap',
    owner: 'supplier15',
    title: 'Kraft wrapping roll',
    category: 'Paper',
    pieces: [{ length: 8000, width: 760, gsm: 90, count: 1 }],
    stock: 1,
    price: 750,
    description:
      'About eight metres left on this brown paper roll. Useful for pattern drafting and wrapping parcels.',
    defects: 'Diagonal cut at the leading edge. Length is an estimate.',
    handling: 'The roll is 76 cm wide. Keep it dry.',
  },
  {
    id: 'mdf',
    owner: 'supplier7',
    title: 'MDF squares',
    category: 'Wood',
    pieces: [{ length: 400, width: 400, thickness: 9, count: 5 }],
    stock: 2,
    price: 850,
    description:
      'Cut from an exhibition panel run. Five equal squares in each pack for mock-ups or mounting.',
    defects: 'Some dust and light scuffs along the edges. Unsealed.',
    handling: 'Keep the edges dry on the trip home.',
  },
  {
    id: 'organza',
    owner: 'supplier12',
    title: 'Sheer white organza',
    category: 'Fabric',
    pieces: [{ length: 3500, width: 1500, count: 1 }],
    stock: 3,
    price: 950,
    description: 'A light translucent length from a costume order. Works for overlays, bows and soft props.',
    defects: 'A few short pulls close to the selvedge.',
    handling: 'Bring a clean bag without exposed zips.',
  },
  {
    id: 'fibre',
    owner: 'supplier14',
    title: 'Flecked fibre sheets',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, gsm: 200, count: 15 }],
    stock: 1,
    price: 1100,
    description:
      'Cream and tan papers with visible plant fibres and small gold flecks from a binding sample book.',
    defects: 'The inclusions give each sheet a different texture. Two corners are bent.',
    handling: 'Packed flat with a backing board.',
  },
  {
    id: 'sapele',
    owner: 'supplier6',
    title: 'Sapele shelf blanks',
    category: 'Wood',
    pieces: [{ length: 910, width: 145, thickness: 25, count: 2 }],
    stock: 1,
    price: 3200,
    description:
      'A pair of straight hardwood lengths left over from a stair trim order. Planed on both faces.',
    defects: 'A faint pencil line on one face and slight grain variation.',
    handling: 'We can wrap the ends in cardboard.',
  },
  {
    id: 'floral',
    owner: 'supplier9',
    title: 'Floral cotton lawn',
    category: 'Fabric',
    pieces: [{ length: 1850, width: 1100, count: 1 }],
    stock: 1,
    price: 1050,
    description: 'Small red and ivory flowers on a dark blue ground. Cut from the end of a blouse order.',
    defects: 'One corner has been clipped for a swatch, outside the stated dimensions.',
    handling: 'Folded and ready in a paper sleeve.',
  },
  {
    id: 'mirror',
    owner: 'supplier15',
    title: 'Silver mirror card',
    category: 'Paper',
    pieces: [{ length: 297, width: 210, gsm: 280, count: 6 }],
    stock: 3,
    price: 600,
    description:
      'Six single-sided reflective sheets per pack. Offcuts from making window lettering and display shapes.',
    defects: 'Fine surface scratches show under direct light. Backs are plain white.',
    handling: 'Carry flat in a paper envelope.',
  },
  {
    id: 'felt',
    owner: 'supplier11',
    title: 'Charcoal felt',
    category: 'Fabric',
    pieces: [{ length: 850, width: 600, count: 1 }],
    stock: 5,
    price: 450,
    description: 'Dense charcoal felt left from cutting laptop sleeves. Each pack holds one continuous cut.',
    defects: 'A few loose fibres and slightly wavy cut edges.',
    handling: 'Keep flat to avoid a hard crease.',
  },
  {
    id: 'terry',
    owner: 'supplier12',
    title: 'Teal towelling',
    category: 'Fabric',
    pieces: [{ length: 1450, width: 1500, count: 1 }],
    stock: 2,
    price: 1350,
    description: 'Looped cotton terry from a dressing gown sample. A useful size for a beach bag lining.',
    defects: 'Two pulled loops near the raw edge. No finished hems.',
    handling: 'Bulky when folded. Bring a roomy bag.',
  },
  {
    id: 'tulle',
    owner: 'supplier12',
    title: 'Pink tulle',
    category: 'Fabric',
    pieces: [{ length: 4500, width: 1800, count: 1 }],
    stock: 1,
    price: 750,
    description: 'Soft pink net from the end of a costume roll. One continuous length for layering.',
    defects: 'Light creases and a small snag at one end.',
    handling: 'The roll can be removed for transport.',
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

export function catalog(now: number) {
  // Each day and hour combination repeats across the different shops.
  const times = new Map<string, string>()
  function at(days: number, hour: number) {
    const key = days + '/' + hour
    if (!times.has(key)) times.set(key, localHour(now, days, hour))
    return times.get(key)!
  }
  return samples.map((sample, index) => {
    const { id, owner } = sample
    const photos = [`/stock/${id}.webp`]
    if (id === 'birch')
      photos.push('/stock/birch-detail.webp', '/stock/extra/plywood.webp', '/stock/extra/birch.jpg')
    if (id === 'kraft') photos.push('/stock/extra/kraft.png')
    if (['cotton', 'denim', 'ivory', 'maple', 'oak', 'pine', 'walnut'].includes(id)) {
      photos.push('/stock/extra/' + id + '.webp')
    }
    const windows: WindowSlot[] = [1, 3, 6, 13].map((day, i) => {
      const hour = [10, 14, 16, 11][(index + i) % 4]
      const days = day + (index % 2)
      return { start: at(days, hour), end: at(days, hour + 2) }
    })

    const material = listing.parse({
      ...sample,
      photos,
      windows,
      unit: sample.stock === 1 ? 'lot' : 'pack',
    })
    return { id, owner, material, created: new Date(now - (index + 1) * 60_000).toISOString() }
  })
}

// Public examples live outside the marketplace tables. Keep IDs and collection
// times stable across polls, and roll the preview windows over at local midnight.
let cache: { date: string; listings: Listing[] } | undefined
export function sampleListings(now: string): Listing[] {
  const date = day(now)
  if (cache?.date !== date) {
    const anchor = Date.parse(date + 'T00:00:00Z')
    const listings = catalog(anchor).map(({ id, owner, material, created }): Listing => ({
      ...material,
      id: 'sample-' + id,
      sample: true,
      created,
      supplier: workshops[owner].name,
      area: workshops[owner].area,
      mine: false,
      status: 'active',
      available: material.stock,
      held: 0,
      version: 1,
    }))
    // Lead with a mix of workshop snapshots and close-ups.
    const featured = ['teak', 'gingham', 'mustard', 'birch', 'velvet', 'deckle', 'reclaimed', 'linen']
    const rank = (id: string) => {
      const index = featured.indexOf(id.slice('sample-'.length))
      return index < 0 ? featured.length : index
    }
    listings.sort((a, b) => rank(a.id) - rank(b.id))
    cache = { date, listings }
  }
  return cache.listings
}
