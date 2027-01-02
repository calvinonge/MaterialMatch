import { identity, mode } from '@/lib/auth'
import { api } from '@/server/api'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ market: string[] }> }

async function handle(request: Request, context: Context) {
  const showSamples = mode() === 'clerk' && process.env.MATERIALMATCH_SAMPLES !== 'false'
  return api(request, (await context.params).market, identity, showSamples)
}

export { handle as GET, handle as POST }
