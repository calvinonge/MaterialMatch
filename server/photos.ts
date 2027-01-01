import type { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { dataDirectory } from './database'
import { check, MarketError } from './errors'

export const MAX_FILE = 8 * 1024 * 1024
const folder = () => join(dataDirectory(), 'photos')

export async function upload(db: DatabaseSync, owner: string, file: FormDataEntryValue | null) {
  check(file instanceof File && file.size > 0, 'Choose a photo to upload.')
  check(file.size <= MAX_FILE, 'Choose a smaller photo, up to 8 MB.', 413)
  let output: Buffer
  try {
    const source = sharp(await file.arrayBuffer(), { limitInputPixels: 40_000_000 })
    const metadata = await source.metadata()
    check(
      ['jpeg', 'png', 'webp'].includes(metadata.format) && (metadata.pages ?? 1) === 1,
      'Unsupported format.'
    )
    // Baking orientation into a new WebP strips metadata including EXIF GPS.
    output = await source
      .rotate()
      .resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer()
  } catch {
    throw new MarketError('Cannot read this photo. Try a JPEG, PNG or WebP up to 40 megapixels.')
  }
  const name = randomUUID() + '.webp'
  const url = '/api/photos/' + name
  await mkdir(folder(), { recursive: true, mode: 0o700 })
  const path = join(folder(), name)
  await writeFile(path, output, { flag: 'wx', mode: 0o600 })
  try {
    db.prepare('INSERT INTO photos (url, owner) VALUES (?, ?)').run(url, owner)
  } catch (error) {
    await unlink(path)
    throw error
  }
  return { url }
}

export async function photo(db: DatabaseSync, actor: string | null, name: string) {
  check(/^[a-f0-9-]{36}\.webp$/.test(name), 'Photo not found.', 404)
  const url = '/api/photos/' + name
  const accessible = db
    .prepare(
      `
    SELECT 1 FROM photos WHERE url=? AND owner=?
    UNION ALL
    SELECT 1 FROM listings l, json_each(l.material, '$.photos') image WHERE image.value=?
    UNION ALL
    SELECT 1 FROM pickups p, json_each(p.terms, '$.photos') image WHERE p.buyer=? AND image.value=?
    LIMIT 1
  `
    )
    .get(url, actor, url, actor, url)
  check(accessible, 'Photo not found.', 404)
  return readFile(join(folder(), name)).catch(() => {
    throw new MarketError('Photo not found.', 404)
  })
}
