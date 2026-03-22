import { type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

export async function middleware(request: NextRequest) {
  // Update the user's secure server session across all routes
  return await updateSession(request)
}

export const config = {
  matcher: [
    // Protect and match all routes except static assets and Next.js internals
    '/((?!_next/static|_next/image|images|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
