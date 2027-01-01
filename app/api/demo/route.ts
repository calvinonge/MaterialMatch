import { mode, setDemo } from '@/lib/auth'
export async function POST(req: Request) {
  if (mode() !== 'demo') return new Response(null, { status: 404 })
  const site = req.headers.get('sec-fetch-site')
  if ((site && site !== 'same-origin') || !req.headers.get('content-type')?.startsWith('application/json'))
    return new Response(null, { status: 403 })
  const body = await req.json().catch(() => null)
  return (await setDemo(body?.id))
    ? Response.json({ ok: true })
    : Response.json({ error: 'Unknown demo identity' }, { status: 400 })
}
