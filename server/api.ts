import { ZodError } from 'zod'
import { database } from './database'
import { check, MarketError } from './errors'
import { market } from './market'
import { MAX_FILE, photo, upload } from './photos'

const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers })
}

async function readBody(request: Request, file: boolean) {
  const max = file ? MAX_FILE + 65_536 : 128 * 1024
  check(request.body, 'Missing request body.')
  check(Number(request.headers.get('content-length') ?? 0) <= max, 'Request is too large.', 413)
  const reader = request.body.getReader()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let received = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    received += value.length
    if (received > max) {
      await reader.cancel()
      throw new MarketError('Request is too large.', 413)
    }
    parts.push(new Uint8Array(value))
  }
  const contentType = request.headers.get('content-type') ?? ''
  check(
    file ? contentType.startsWith('multipart/form-data') : contentType.startsWith('application/json'),
    'Unsupported request format.',
    415
  )
  const payload = new Response(new Blob(parts), { headers: { 'content-type': contentType } })
  try {
    if (file) return (await payload.formData()).get('file')
    return await payload.json()
  } catch {
    throw new MarketError('Could not read this request. Please try again.')
  }
}

export async function api(
  request: Request,
  path: string[],
  identity: () => Promise<string | null>,
  showSamples = false
) {
  try {
    const user = await identity()
    const db = database()
    if (request.method === 'GET') {
      if (path.length === 2 && path[0] === 'photos') {
        const bytes = await photo(db, user, path[1])
        return new Response(new Uint8Array(bytes), { headers: { ...headers, 'Content-Type': 'image/webp' } })
      }
      check(path.length === 1 && path[0] === 'state', 'Unknown endpoint.', 404)
      return json(market(db, user, path, undefined, Date.now, showSamples))
    }
    const site = request.headers.get('sec-fetch-site')
    check(!site || site === 'same-origin', 'Submit from this site.', 403)
    check(user, 'Sign in to continue.', 401)
    if (path.length === 1 && path[0] === 'photos') {
      return json(await upload(db, user, await readBody(request, true)))
    }
    return json(market(db, user, path, await readBody(request, false), Date.now, showSamples))
  } catch (error) {
    if (error instanceof MarketError) return json({ error: error.message }, error.status)
    if (error instanceof ZodError) {
      const issue = error.issues[0]
      return json({ error: [issue.path.join('.'), issue.message].filter(Boolean).join(' · ') }, 400)
    }
    console.error('Marketplace API failure', error instanceof Error ? error.name : 'unknown')
    return json({ error: 'Could not finish that action. Please try again.' }, 500)
  }
}
