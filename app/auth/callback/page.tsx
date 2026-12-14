'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

// Supabase procesa solo el código o el hash de la URL (detectSessionInUrl); acá esperamos la sesión y redirigimos.
export default function AuthCallbackPage() {
  const router = useRouter()
  const [error, setError] = useState('')

  useEffect(() => {
    if (window.location.hash.includes('error=') || window.location.search.includes('error=')) {
      setError('El enlace venció o no es válido. Iniciá sesión o pedí uno nuevo.')
      return
    }
    const supabase = createClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) router.replace('/dashboard')
    })
    const t = setTimeout(() => setError('No pudimos confirmar tu cuenta. Probá iniciar sesión.'), 8000)
    return () => { subscription.unsubscribe(); clearTimeout(t) }
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center text-calm-600 font-semibold">
      {error ? (
        <p>{error} <a href="/auth/login" className="underline font-bold">Ir a iniciar sesión</a></p>
      ) : 'Confirmando tu cuenta...'}
    </div>
  )
}
