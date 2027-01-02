import type { State } from './types'

export async function readMarketplace(signal?: AbortSignal): Promise<State> {
  const response = await fetch('/api/state', { cache: 'no-store', signal })
  if (!response.ok) throw Error('Could not load materials. Check your connection and retry.')
  return response.json()
}

// A newly active browser session can briefly race the first request carrying
// its cookie. Only resume the pending action for the exact user Clerk activated.
export async function signedInState(expected: string, signal: AbortSignal, load = readMarketplace) {
  for (const delay of [0, 150, 350, 700, 1200]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
    signal.throwIfAborted()
    let data: State
    try {
      data = await load(AbortSignal.any([signal, AbortSignal.timeout(5000)]))
    } catch {
      signal.throwIfAborted()
      continue
    }
    signal.throwIfAborted()
    if (data.user === expected) return data
    if (data.user) throw Error('The active account changed. Reload the page to continue.')
  }
  throw Error('We couldn’t load your session. Retry or check that cookies are allowed.')
}
