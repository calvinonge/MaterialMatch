import { currency, timezone } from './market'
import type { WindowSlot, Piece, Listing } from './types'
export const money = (n: number) =>
  (currency === 'SGD' ? 'S$' : currency + ' ') +
  (n / 100).toLocaleString('en-SG', { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 })
export const date = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    timeZone: timezone,
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  })
export const day = (iso: string) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: timezone })
export const time = (iso: string) =>
  new Date(iso)
    .toLocaleTimeString('en-GB', { timeZone: timezone, hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(':00', '')
    .replace(' ', '')
export const slot = ({ start, end }: WindowSlot) => date(start) + ' · ' + time(start) + '–' + time(end)
export function size(p: Piece) {
  if (p.gsm)
    return (
      (p.length === 420 && p.width === 297
        ? 'A3'
        : p.length === 297 && p.width === 210
          ? 'A4'
          : p.length + ' × ' + p.width + ' mm') +
      ' · ' +
      p.gsm +
      ' gsm'
    )
  return p.thickness
    ? [p.length, p.width, p.thickness].join(' × ') + ' mm'
    : p.length / 1000 + ' m × ' + p.width / 10 + ' cm'
}
export const count = (l: Listing) => l.pieces.reduce((sum, p) => sum + p.count, 0)
