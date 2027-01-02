import {
  ClerkFailed,
  SignIn,
  SignUp,
  TaskChooseOrganization,
  TaskResetPassword,
  TaskSetupMFA,
  useClerk,
  useSession,
  useSignIn,
  useSignUp,
} from '@clerk/nextjs'
import { useEffect, useEffectEvent, useState } from 'react'
import { Alert, Button, Form, Input, Label, Select, Text, ArrowRight } from '@/components/ui'
import { Modal } from './common'
import { demoAccounts } from '@/lib/workshops'

export type Mode = 'demo' | 'clerk' | 'disabled'
type AccessProps = {
  user: string | null
  done: (expected: string, signal: AbortSignal) => Promise<void>
  close: () => void
}
export function Access({ mode, ...props }: AccessProps & { mode: Mode }) {
  return mode === 'demo' ? <Demo {...props} /> : <ClerkAccess {...props} />
}
function Demo({ user, done, close }: AccessProps) {
  const [id, set] = useState(user || 'buyer'),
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
      if (id) await done(id, new AbortController().signal)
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
      description="Explore with a demo account. All workshops and sample pickups are fictional."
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
          {Object.entries(demoAccounts).map(([v, name]) => (
            <option key={v} value={v}>
              {name}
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

type Step = 'password' | 'email' | 'code' | 'mfa' | 'totp' | 'details' | 'signup' | 'recovery'

function check(error: { message?: string; longMessage?: string } | null | undefined) {
  if (error) throw Error(error.longMessage || error.message || 'Verification failed. Try again.')
}

function ClerkAccess({ user, done, close }: AccessProps) {
  const clerk = useClerk()
  const { isLoaded, session } = useSession()
  const { signIn } = useSignIn()
  const { signUp } = useSignUp()
  const [stage, step] = useState<Step>('password')
  const [email, address] = useState('')
  const [code, setCode] = useState('')
  const [busy, pending] = useState(false)
  const [error, fail] = useState('')
  const [retry, setRetry] = useState(0)
  const activeUser = session?.status === 'active' && !session.currentTask ? session.user.id : null
  const returnTo = location.pathname.startsWith('//') ? '/' : location.pathname + location.search

  // Clerk calls navigate *before* activation. Wait for its active session and
  // completion of finalize() before asking the server to resume this action.
  const synchronize = useEffectEvent(async (id: string, signal: AbortSignal) => {
    try {
      await done(id, signal)
    } catch (e) {
      if (!signal.aborted) fail(e instanceof Error ? e.message : 'Could not load your account.')
    }
  })
  useEffect(() => {
    if (user || !activeUser || busy) return
    const controller = new AbortController()
    const timer = setTimeout(() => void synchronize(activeUser, controller.signal), 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [activeUser, busy, retry, user])

  async function finish(flow: typeof signIn | typeof signUp) {
    const result = await flow.finalize({
      navigate: ({ decorateUrl }) => {
        const destination = decorateUrl(returnTo)
        if (new URL(destination, location.href).href !== new URL(returnTo, location.href).href) {
          location.assign(destination)
        }
      },
    })
    check(result.error)
  }

  function change(next: Step) {
    fail('')
    setCode('')
    step(next)
  }

  async function submit(data: FormData, resend = false) {
    if (busy || !isLoaded) return
    pending(true)
    fail('')
    try {
      const identifier = email.trim()
      const password = String(data.get('password') ?? '')
      if (stage === 'email' || resend) {
        if (stage === 'email') {
          check((await signIn.create({ identifier, signUpIfMissing: true })).error)
        }
        if (stage === 'mfa') check((await signIn.mfa.sendEmailCode()).error)
        else {
          check((await signIn.emailCode.sendCode()).error)
          step('code')
        }
        setCode('')
        return
      }

      if (stage === 'details') {
        const fields = signUp.missingFields
        check(
          (
            await signUp.update({
              ...(fields.includes('password') && { password }),
              ...(fields.includes('first_name') && { firstName: String(data.get('firstName') ?? '').trim() }),
              ...(fields.includes('last_name') && { lastName: String(data.get('lastName') ?? '').trim() }),
            })
          ).error
        )
        if (signUp.status === 'complete') await finish(signUp)
        else change('signup')
        return
      }

      const result =
        stage === 'password'
          ? await signIn.password({ emailAddress: identifier, password })
          : stage === 'mfa'
            ? await signIn.mfa.verifyEmailCode({ code: code.trim() })
            : stage === 'totp'
              ? await signIn.mfa.verifyTOTP({ code: code.trim() })
              : await signIn.emailCode.verifyCode({ code: code.trim() })

      if (stage === 'code' && result.error?.code === 'sign_up_if_missing_transfer') {
        check((await signUp.create({ transfer: true })).error)
        if (signUp.status === 'complete') await finish(signUp)
        else if (
          signUp.missingFields.length &&
          signUp.missingFields.every((f) => ['password', 'first_name', 'last_name'].includes(f))
        )
          change('details')
        else change('signup')
        return
      }
      check(result.error)
      if (signIn.status === 'complete') {
        await finish(signIn)
      } else if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
        if (signIn.supportedSecondFactors.some((f) => f.strategy === 'email_code')) {
          change('mfa')
          check((await signIn.mfa.sendEmailCode()).error)
        } else if (signIn.supportedSecondFactors.some((f) => f.strategy === 'totp')) change('totp')
        else change('recovery')
      } else change('recovery')
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Could not sign in. Please try again.')
    } finally {
      pending(false)
    }
  }

  async function signOut() {
    pending(true)
    try {
      await clerk.signOut({ redirectUrl: '/' })
    } catch {
      fail('Could not sign out. Try again.')
    } finally {
      pending(false)
    }
  }

  if (user)
    return (
      <Modal title="Your account" close={close}>
        <Text>{clerk.user?.primaryEmailAddress?.emailAddress}</Text>
        {error && <Alert>{error}</Alert>}
        <Button disabled={!isLoaded} loading={busy} onClick={signOut}>
          Sign out
        </Button>
      </Modal>
    )
  if (activeUser)
    return (
      <Modal title="Signing in" close={close}>
        {error ? (
          <>
            <Alert variant="destructive">{error}</Alert>
            <Button
              onClick={() => {
                fail('')
                setRetry((v) => v + 1)
              }}
            >
              Retry
            </Button>
            <Button variant="link" onClick={signOut}>
              Sign out
            </Button>
          </>
        ) : (
          <Text role="status">Opening your account…</Text>
        )}
      </Modal>
    )

  const task = session?.currentTask?.key
  if (task || stage === 'recovery' || stage === 'signup') {
    const redirects = {
      routing: 'hash' as const,
      forceRedirectUrl: returnTo,
      initialValues: { emailAddress: email.trim() },
    }
    return (
      <Modal title="Continue to MaterialMatch" close={close}>
        {task === 'choose-organization' ? (
          <TaskChooseOrganization redirectUrlComplete={returnTo} />
        ) : task === 'reset-password' ? (
          <TaskResetPassword redirectUrlComplete={returnTo} />
        ) : task === 'setup-mfa' ? (
          <TaskSetupMFA redirectUrlComplete={returnTo} />
        ) : stage === 'signup' ? (
          <SignUp {...redirects} signInForceRedirectUrl={returnTo} />
        ) : (
          <SignIn {...redirects} withSignUp signUpForceRedirectUrl={returnTo} />
        )}
      </Modal>
    )
  }

  const entering = stage === 'password' || stage === 'email'
  const labels = {
    password: 'Sign in',
    email: 'Send code',
    code: 'Continue',
    mfa: 'Verify',
    totp: 'Verify',
    details: 'Create account',
  }
  return (
    <Modal
      title={
        stage === 'password'
          ? 'Sign in'
          : stage === 'email'
            ? 'Continue with email'
            : stage === 'details'
              ? 'Finish creating your account'
              : stage === 'totp'
                ? 'Check your authenticator'
                : 'Check your email'
      }
      close={close}
    >
      <Form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          void submit(new FormData(e.currentTarget))
        }}
      >
        {entering ? (
          <>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => address(e.target.value)}
              disabled={busy}
            />
            {stage === 'password' ? (
              <>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  disabled={busy}
                />
              </>
            ) : (
              <Text className="subtle">
                We’ll send a one-time code. If you’re new, we’ll create your account after you verify your
                email.
              </Text>
            )}
          </>
        ) : stage === 'details' ? (
          <>
            {signUp.missingFields.includes('first_name') && (
              <Label>
                First name
                <Input required name="firstName" autoComplete="given-name" />
              </Label>
            )}
            {signUp.missingFields.includes('last_name') && (
              <Label>
                Last name
                <Input required name="lastName" autoComplete="family-name" />
              </Label>
            )}
            {signUp.missingFields.includes('password') && (
              <Label>
                Create a password
                <Input type="password" required name="password" autoComplete="new-password" />
              </Label>
            )}
          </>
        ) : (
          <>
            <Text>
              {stage === 'totp'
                ? 'Use the code in your authenticator app.'
                : 'Enter the code sent to ' + email.trim() + '.'}
            </Text>
            <Label htmlFor="code">Verification code</Label>
            <Input
              id="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={busy}
            />
          </>
        )}
        <div id="clerk-captcha" />
        <ClerkFailed>
          <Alert>Sign-in couldn’t load. Refresh the page to try again.</Alert>
        </ClerkFailed>
        {error && <Alert variant="destructive">{error}</Alert>}
        <Button type="submit" disabled={!isLoaded} loading={busy}>
          {labels[stage]}
        </Button>
        {entering ? (
          <>
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => change(stage === 'password' ? 'email' : 'password')}
            >
              {stage === 'password' ? 'Use an email code' : 'Use a password'}
            </Button>
            {stage === 'password' && (
              <div className="between">
                <Button disabled={busy} variant="link" onClick={() => change('email')}>
                  Create account
                </Button>
                <Button disabled={busy} variant="link" onClick={() => change('recovery')}>
                  Sign-in help
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="between">
            {(stage === 'code' || stage === 'mfa') && (
              <Button disabled={busy} variant="link" onClick={() => void submit(new FormData(), true)}>
                Resend code
              </Button>
            )}
            <Button
              variant="link"
              disabled={busy}
              onClick={async () => {
                await signIn.reset()
                if (stage === 'details') await signUp.reset()
                change('email')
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
