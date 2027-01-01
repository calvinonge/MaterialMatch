import { clerkMiddleware } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest, type NextFetchEvent } from 'next/server'
const clerk = clerkMiddleware()
export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (process.env.NODE_ENV === 'development' && process.env.DEMO_MODE === 'true') return NextResponse.next()
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) {
    if (req.nextUrl.pathname.startsWith('/api/'))
      return NextResponse.json({ error: 'Authentication is not configured.' }, { status: 503 })
    return NextResponse.next()
  }
  return clerk(req, event)
}
export const config = { matcher: ['/((?!_next|stock|favicon.ico).*)', '/api/(.*)'] }
