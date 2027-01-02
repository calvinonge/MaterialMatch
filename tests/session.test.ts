import { test } from 'node:test'
import assert from 'node:assert/strict'
import { signedInState } from '../lib/session'
import type { State } from '../lib/types'

const state = (user: string | null): State => ({
  user,
  listings: [],
  profile: null,
  buying: [],
  selling: [],
  saved: [],
})

test('after activation, wait for the matching server session across a stale response', async () => {
  let calls = 0
  const data = await signedInState('user_X', new AbortController().signal, async () => {
    calls++
    return state(calls === 1 ? null : 'user_X')
  })
  assert.equal(calls, 2)
  assert.equal(data.user, 'user_X')
})

test('a different account cannot resume another user’s pending action', async () => {
  await assert.rejects(
    signedInState('user_X', new AbortController().signal, async () => state('user_B')),
    /account changed/
  )
})

test('closing sign-in cancels the session check even when the server responds successfully', async () => {
  const ctrl = new AbortController()
  await assert.rejects(
    signedInState('user_X', ctrl.signal, async () => {
      ctrl.abort()
      return state('user_X')
    }),
    { name: 'AbortError' }
  )
})

test('permanent guest session reports a recoverable error instead of looping', async () => {
  let calls = 0
  await assert.rejects(
    signedInState('user_X', new AbortController().signal, async () => {
      calls++
      return state(null)
    }),
    /Retry/
  )
  assert.equal(calls, 5)
})
