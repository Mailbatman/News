import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: {
        secure: process.env.NEXT_PUBLIC_CO_DEV_ENV !== 'development',
        sameSite: 'lax',
        path: '/'
      }
    }
  )

  return supabase
}