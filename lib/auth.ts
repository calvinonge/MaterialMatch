import { auth } from '@clerk/nextjs/server'
import { cookies } from 'next/headers'
import { createHmac, randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

export function mode() {
  if (process.env.NODE_ENV === 'development' && process.env.DEMO_MODE === 'true') return 'demo'
  return process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? 'clerk' : 'disabled'
}
const demoIds = ['buyer', 'buyer2', 'supplier', 'supplier2', 'supplier3', 'supplier4', 'supplier5']
function signature(id: string) {
  const dir = process.env.MATERIALMATCH_DATA_DIR || '.data'
  const file = path.join(dir, '.demo')
  mkdirSync(dir, { recursive: true })
  try {
    writeFileSync(file, randomBytes(32), { flag: 'wx', mode: 0o600 })
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e
  }
  return createHmac('sha256', readFileSync(file)).update(id).digest('base64url')
}
export async function setDemo(id: string | null) {
  if (mode() !== 'demo') return false
  const store = await cookies()
  if (id === null) store.delete('mm-demo')
  else if (demoIds.includes(id))
    store.set('mm-demo', id + '.' + signature(id), { path: '/', httpOnly: true, sameSite: 'lax' })
  else return false
  return true
}
export async function identity(): Promise<string | null> {
  if (mode() === 'demo') {
    const value = (await cookies()).get('mm-demo')?.value
    const id = value?.split('.')[0]
    return id && demoIds.includes(id) && value === id + '.' + signature(id) ? id : null
  }
  if (mode() === 'clerk') return (await auth()).userId
  throw new Error('Missing Clerk configuration')
}
