'use client'

import { useCallback, useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'

const PUBLIC = ['/', '/auth/login', '/auth/register', '/auth/callback', '/acceso-pendiente', '/privacidad']
const CLAVE = 'calmatea-comprador'

// Al cerrar sesión o borrar la cuenta hay que olvidar la validación guardada.
export function olvidarComprador() {
  try { localStorage.removeItem(CLAVE) } catch {}
}

// Sin sesión -> /auth/login; sin compra -> /acceso-pendiente; error de red/servidor -> pantalla con «Reintentar».
// Si la cuenta ya se validó antes como compradora, deja pasar aunque no haya conexión (la emergencia tiene que abrir).
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname().replace(/(.)\/$/, '$1')
  const router = useRouter()
  const isPublic = PUBLIC.includes(pathname)
  const [estado, setEstado] = useState<'revisando' | 'ok' | 'error'>('revisando')
  const [intento, setIntento] = useState(0)

  const revisar = useCallback(async (cancelado: () => boolean) => {
    const supabase = createClient()
    let recordado: string | null = null
    try { recordado = localStorage.getItem(CLAVE) } catch {}
    try {
      const { data: { session }, error: errSesion } = await supabase.auth.getSession()
      if (cancelado()) return
      if (errSesion) throw errSesion
      if (!session) { router.replace('/auth/login'); return }
      if (recordado === session.user.id) setEstado('ok')
      const { data, error } = await supabase.rpc('es_comprador')
      if (cancelado()) return
      if (error) throw error
      if (!data) { olvidarComprador(); router.replace('/acceso-pendiente'); return }
      try { localStorage.setItem(CLAVE, session.user.id) } catch {}
      setEstado('ok')
    } catch {
      if (cancelado()) return
      // con validación previa guardada se deja pasar; si no, se avisa sin mandar al login
      setEstado(recordado ? 'ok' : 'error')
    }
  }, [router])

  useEffect(() => {
    if (isPublic) return
    let cancelado = false
    setEstado('revisando')
    revisar(() => cancelado)
    return () => { cancelado = true }
  }, [pathname, isPublic, revisar, intento])

  if (isPublic || estado === 'ok') return <>{children}</>
  if (estado === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-calm-700 font-semibold">No pudimos verificar tu acceso. Revisá tu conexión e intentá de nuevo.</p>
        <Button size="lg" onClick={() => setIntento(n => n + 1)}>Reintentar</Button>
      </div>
    )
  }
  return (
    <div className="min-h-screen flex items-center justify-center text-calm-500 font-semibold">
      Cargando...
    </div>
  )
}
