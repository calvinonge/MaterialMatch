import { useClerk, useSignIn, useSignUp } from '@clerk/nextjs'
import { useState } from 'react'
import { Alert, Button, Form, Input, Label, Select, Text, ArrowRight } from '@/components/ui'
import { Modal } from './common'

export type Mode = 'demo' | 'clerk' | 'disabled'
type AccessProps = { user: string | null; done: () => void; close: () => void }
const ids = ['buyer', 'buyer2', 'supplier', 'supplier2', 'supplier3', 'supplier4', 'supplier5']
const names = [
  'Buyer',
  'Second buyer',
  'Supplier · Ply & Pin Workshop',
  'Supplier · Stillgrain Furniture',
  'Supplier · Foldline Garments',
  'Supplier · Margin Press',
  'Supplier · Threadleaf Bindery',
]
export function Access({ mode, ...props }: AccessProps & { mode: Mode }) {
  return mode === 'demo' ? <Demo {...props} /> : <ClerkAccess {...props} />
}
function Demo({ user, done, close }: AccessProps) {
  const [id, set] = useState(user || ids[0]),
    [busy, pending] = useState(false),
    [error, fail] = useState('')
  async function login(id: string | null) {
    pending(true)
    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw Error()
      if (id) done()
      else {
        history.replaceState({}, '', '/')
        location.reload()
      }
    } catch {
      fail('Could not switch accounts. Please try again.')
    } finally {
      pending(false)
    }
  }
  return (
    <Modal
      title={user ? 'Demo account' : 'Sign in'}
      close={close}
      description="Explore with a demo account. All five businesses are fictional."
    >
      <Form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          void login(id)
        }}
      >
        <Label htmlFor="identity">Demo account</Label>
        <Select id="identity" value={id} onChange={(e) => set(e.target.value)}>
          {ids.map((v, i) => (
            <option key={v} value={v}>
              {names[i]}
            </option>
          ))}
        </Select>
        <Text className="subtle">
          Every account can buy and sell. Use a private window for a second session.
        </Text>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={busy}>
          {user ? 'Switch account' : 'Continue'} <ArrowRight />
        </Button>
        {user && (
          <Button variant="outline" disabled={busy} onClick={() => login(null)}>
            Sign out
          </Button>
        )}
      </Form>
    </Modal>
  )
}
function ClerkAccess({ user, done, close }: AccessProps) {
  const clerk = useClerk()
  const { signIn } = useSignIn(),
    { signUp } = useSignUp()
  const [stage, step] = useState<'email' | 'code' | 'mfa' | 'totp'>('email')
  const [email, address] = useState(''),
    [code, set] = useState(''),
    [busy, pending] = useState(false),
    [error, fail] = useState('')
  const check = (error: { message?: string; longMessage?: string } | null | undefined) => {
    if (error) throw Error(error.longMessage || error.message || 'Verification failed. Try again.')
  }
  async function submit(resend = false) {
    pending(true)
    fail('')
    try {
      if (user) {
        await clerk.signOut({ redirectUrl: '/' })
        return
      }
      if (stage === 'email' || resend) {
        if (stage === 'email')
          check((await signIn.create({ identifier: email, signUpIfMissing: true })).error)
        if (stage === 'mfa') check((await signIn.mfa.sendEmailCode()).error)
        else {
          check((await signIn.emailCode.sendCode()).error)
          step('code')
        }
        set('')
        return
      }
      const { error } =
        stage === 'mfa'
          ? await signIn.mfa.verifyEmailCode({ code })
          : stage === 'totp'
            ? await signIn.mfa.verifyTOTP({ code })
            : await signIn.emailCode.verifyCode({ code })
      const signup = error?.code === 'sign_up_if_missing_transfer'
      if (signup) check((await signUp.create({ transfer: true })).error)
      else check(error)
      if (!signup && (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor')) {
        set('')
        if (signIn.supportedSecondFactors?.some((f) => f.strategy === 'email_code')) {
          check((await signIn.mfa.sendEmailCode()).error)
          step('mfa')
          return
        }
        if (signIn.supportedSecondFactors?.some((f) => f.strategy === 'totp')) {
          step('totp')
          return
        }
        throw Error('This account requires another verification method. Contact support to continue.')
      }
      const flow = signup ? signUp : signIn
      if (flow.status !== 'complete')
        throw Error('Additional account details are required. Please contact support.')
      const result = await flow.finalize({
        navigate: ({ session }) => {
          if (session?.currentTask) {
            fail('Finish the required account task in Clerk before continuing.')
            return
          }
          done()
        },
      })
      check(result.error)
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Could not verify. Try again.')
    } finally {
      pending(false)
    }
  }
  return (
    <Modal
      title={
        user ? 'Your account' : stage === 'email' ? 'Sign in or create an account' : 'Verify your account'
      }
      close={close}
    >
      <Form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        {user ? (
          <Text>{clerk.user?.primaryEmailAddress?.emailAddress}</Text>
        ) : stage === 'email' ? (
          <>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => address(e.target.value)}
            />
          </>
        ) : (
          <>
            <Text>
              {stage === 'totp'
                ? 'Use the code in your authenticator app.'
                : 'Enter the code sent to ' + email + '.'}
            </Text>
            <Label htmlFor="code">Verification code</Label>
            <Input
              id="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => set(e.target.value)}
            />
          </>
        )}
        <div id="clerk-captcha" />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={busy}>
          {user ? 'Sign out' : stage === 'email' ? 'Send code' : 'Verify code'}
        </Button>
        {stage !== 'email' && (
          <div className="row">
            {stage !== 'totp' && (
              <Button disabled={busy} variant="link" onClick={() => submit(true)}>
                Resend code
              </Button>
            )}
            <Button
              variant="link"
              disabled={busy}
              onClick={async () => {
                await signIn.reset()
                fail('')
                set('')
                step('email')
              }}
            >
              Change email
            </Button>
          </div>
        )}
      </Form>
    </Modal>
  )
}
