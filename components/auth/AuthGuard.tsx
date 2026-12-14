'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const PUBLIC = ['/', '/auth/login', '/auth/register', '/auth/callback', '/acceso-pendiente']

// Sin sesión -> /auth/login; con sesión pero sin compra -> /acceso-pendiente.
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname().replace(/(.)\/$/, '$1')
  const router = useRouter()
  const isPublic = PUBLIC.includes(pathname)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (isPublic) return
    let cancelled = false
    async function check() {
      try {
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { router.replace('/auth/login'); return }
        const { data, error } = await supabase.rpc('es_comprador')
        if (error) throw error
        if (!data) { router.replace('/acceso-pendiente'); return }
        if (!cancelled) setOk(true)
      } catch {
        router.replace('/auth/login')
      }
    }
    check()
    return () => { cancelled = true }
  }, [pathname, isPublic, router])

  if (isPublic || ok) return <>{children}</>
  return (
    <div className="min-h-screen flex items-center justify-center text-calm-500 font-semibold">
      Cargando...
    </div>
  )
}
