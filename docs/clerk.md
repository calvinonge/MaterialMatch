# Email login on MaterialMatch

## Configure Clerk

1. Select the MaterialMatch application and the instance for this deployment in the [Clerk dashboard](https://dashboard.clerk.com/). Under **User & authentication**, enable email as an identifier, password sign-in and email verification codes for sign-in and sign-up. Select open registration if visitors can create their own accounts. The combined email-code registration flow needs open registration.
2. Set the appropriate application domain and permitted origins. Use matching publishable and secret keys for that instance. Keep required multifactor checks enabled. Users with a passwordless account can still choose **Use an email code**.
3. Supply `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` at build time and runtime, and `CLERK_SECRET_KEY` on the server. Never commit keys. For local testing use `.env.local`, a clean `MATERIALMATCH_DATA_DIR`, and `npm run dev:clerk`.
4. On Render, use Node 24 and a persistent writable data directory. Back up existing storage before changing it. Build with `npm ci && npm run build`, then start with `npm start`. Rebuild after changing the publishable key. Leave the development demo and its database out of production. The app runs pending SQL migrations on first request.

## Sign-in behavior

The first screen accepts an email address and password. **Use an email code** and **Create account** share a verified email flow. If Clerk transfers a new user to sign-up, the app collects required name or password fields. Clerk handles additional requirements, recovery and pending session tasks. Required device checks and multifactor challenges remain in place.

The navigation callback in `finalize` can run before Clerk finishes activating a session. The app waits for completion and an active session, then compares its user with the result of `/api/state`. It retries a temporarily anonymous response and stops on a different account. A save resumes once. A pickup returns to review and requires confirmation. Closing the dialog clears the pending action.

## Verify with test accounts

- Use a returning account to check password login, an incorrect password and sign-out. Choose email code for a passwordless account. Try an incorrect code, resend, transfer a new account and complete any required fields.
- Open **Saved** and **List materials** while signed out. Check that signing in returns to the requested page. Try a heart on a material and verify one save after reload.
- Test a live listing with two controlled accounts. Confirm the pickup review waits for explicit submission, and verify the seller can approve and record the handover. Check a sample separately. It should show **Preview pickup** and create no request.
- Confirm that a cancelled login, a revoked session and a different account cannot submit a previous request. Test private browsing and a mobile browser.

See Clerk’s [password flow](https://clerk.com/docs/guides/development/custom-flows/authentication/email-password), [combined email-code flow](https://clerk.com/docs/guides/development/custom-flows/authentication/sign-in-or-up), [session activation](https://clerk.com/docs/nextjs/reference/types/set-active-params) and [session tasks](https://clerk.com/docs/guides/development/custom-flows/authentication/session-tasks).
