import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Handles Supabase email-confirmation redirects:
// Supabase sends the user to /auth/callback?code=xxx after they click the link
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (!code) {
    return NextResponse.redirect(new URL('/auth/login?error=missing_code', req.url))
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error || !data.session) {
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(error?.message ?? 'session_error')}`, req.url)
    )
  }

  // If the user has pending profile data saved before email confirmation, save it now
  // (profile is written from the client after redirect using localStorage — see register page)
  const response = NextResponse.redirect(new URL(next, req.url))
  return response
}
