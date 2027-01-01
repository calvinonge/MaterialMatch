import { z } from 'zod'

const label = (max = 120) => z.string().trim().min(1, 'Please complete this field.').max(max)
const amount = z.int().min(1).max(1_000_000)
const dimension = z.number().min(0.001).max(1_000_000)
const instant = z.iso.datetime().transform((value) => new Date(value).toISOString())
const slot = z
  .object({ start: instant, end: instant })
  .refine((w) => w.end > w.start, 'Pickup must end after it starts.')
const piece = z.object({
  length: dimension,
  width: dimension,
  count: amount,
  thickness: dimension.optional(),
  gsm: z.int().min(1).max(10_000).optional(),
})

export const profile = z.object({
  name: label(),
  area: label(),
  instructions: label(2000),
})

export const listing = z
  .object({
    title: label(),
    category: z.enum(['Wood', 'Fabric', 'Paper']),
    description: z.string().trim().max(3000),
    defects: label(2000),
    handling: z.string().trim().max(2000),
    photos: z.array(label(255)).min(1, 'Add a photo.').max(8),
    pieces: z.array(piece).min(1).max(100),
    unit: z.enum(['lot', 'pack']),
    price: z.int().min(1).max(100_000_000),
    stock: amount,
    windows: z.array(slot).min(1).max(20),
    version: z.int().min(1).optional(),
  })
  .refine((m) => m.unit !== 'lot' || m.stock === 1, 'An entire lot must have a stock of one.')
  .refine(
    (m) => m.category !== 'Wood' || m.pieces.every((p) => p.thickness),
    'Add a thickness in mm for each wood piece.'
  )
  .refine((m) => m.category !== 'Paper' || m.pieces.every((p) => p.gsm), 'Add the paper weight in gsm.')

export const toggle = z.object({ action: z.enum(['pause', 'relist']) })
export const save = z.object({ listingId: label(), saved: z.boolean() })
export const pickup = z.object({
  listingId: label(),
  quantity: amount,
  version: z.int().min(1),
  price: z.int().min(1),
  window: slot,
  requestId: label(255),
})
export const transition = z.object({ action: z.enum(['accept', 'decline', 'cancel', 'collect', 'no-show']) })
