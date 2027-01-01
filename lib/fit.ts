import type { Listing } from './types'
import { day, count, size } from './format'
export const categories = ['Wood', 'Fabric', 'Paper'] as const
export const dimensions = {
  Wood: {
    length: 'Min length (mm)',
    width: 'Min width (mm)',
    thickness: 'Min thickness (mm)',
    count: 'Matching pieces',
  },
  Fabric: { length: 'Continuous length (m)', width: 'Min width (cm)' },
  Paper: {
    length: 'Sheet length (mm)',
    width: 'Sheet width (mm)',
    gsm: 'Min weight (gsm)',
    count: 'Min sheets',
  },
}
export const future = (l: Listing, now: number) =>
  l.windows.filter((w) => Date.parse(w.start) > now).sort((a, b) => a.start.localeCompare(b.start))
export function fit(l: Listing, f: URLSearchParams) {
  const n = (field: string) => Math.max(0, Number(f.get(field)) || 0)
  const cat = f.get('category')
  const fabric = l.category === 'Fabric'
  const length = n('length') * (fabric ? 1000 : 1),
    width = n('width') * (fabric ? 10 : 1)
  const matches = l.pieces.reduce((t, p) => {
    const straight = p.length >= length && p.width >= width
    const rotated = cat === 'Wood' && f.has('rotate') && p.width >= length && p.length >= width
    return (straight || rotated) && (p.thickness || 0) >= n('thickness') && (p.gsm || 0) >= n('gsm')
      ? t + p.count
      : t
  }, 0)
  const units =
    matches > 0 && l.unit === 'pack' && l.category !== 'Fabric' ? Math.ceil((n('count') || 1) / matches) : 1
  const pass = matches > 0 && (l.unit === 'pack' ? units <= l.available : matches >= n('count'))
  return {
    pass,
    matches,
    units,
    reason:
      l.category === 'Fabric'
        ? 'Continuous cut fits'
        : matches * units +
          ' of ' +
          count(l) * units +
          ' ' +
          (l.category === 'Paper' ? 'sheets' : 'pieces') +
          ' fit',
  }
}
export function results(items: Listing[], f: URLSearchParams, now: number, saved?: string[]) {
  const cat = f.get('category'),
    budget = Number(f.get('budget')),
    area = f.get('area'),
    dt = f.get('date')
  const tokens = (f.get('q') || '').trim().toLowerCase().split(/\s+/)
  const list = items.filter((l) => {
    if (saved ? !saved.includes(l.id) : l.status !== 'active') return false
    if ((cat && l.category !== cat) || (area && l.area !== area)) return false
    if (
      !tokens.every((t) =>
        [l.title, l.category, l.supplier, l.area, l.description, ...l.pieces.map(size)]
          .join(' ')
          .toLowerCase()
          .includes(t)
      )
    )
      return false
    if (dt && !future(l, now).some((w) => day(w.start) === dt)) return false
    const match = fit(l, f)
    return (
      (!cat || match.pass || (!!saved && !hasDimensions(f))) &&
      (!budget || l.price * (cat ? match.units : 1) <= Math.round(budget * 100))
    )
  })
  if (f.get('sort') === 'low') list.sort((a, b) => a.price - b.price)
  if (f.get('sort') === 'high') list.sort((a, b) => b.price - a.price)
  if (f.get('sort') === 'pickup')
    list.sort((a, b) => (future(a, now)[0]?.start || 'z').localeCompare(future(b, now)[0]?.start || 'z'))
  return list
}
export const hasDimensions = (f: URLSearchParams) =>
  ['length', 'width', 'thickness', 'gsm', 'count'].some((k) => Number(f.get(k)) > 0)
