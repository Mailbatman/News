import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { createClient } from '@/util/supabase/component'
import { useAuth } from '@/contexts/AuthContext'
import { Loader2 } from "lucide-react"

export default function AuthCallback() {
  const router = useRouter()
  const supabase = createClient()
  const { createUser } = useAuth()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          await createUser(session.user);
          router.push('/dashboard');
        } catch (error) {
          console.error('Error creating user:', error);
          setError('Failed to complete authentication. Please try again.');
          setTimeout(() => router.push('/'), 3000);
        }
      }
    });

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [router, createUser])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <p className="text-gray-500">Redirecting to home page...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Completing authentication...</p>
      </div>
    </div>
  )
}