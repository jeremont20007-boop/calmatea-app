'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { olvidarComprador } from '@/components/auth/AuthGuard'
import { Button } from '@/components/ui/Button'

const SOPORTE = 'soporte@myaestudio.com'

export default function AccesoPendientePage() {
  const router = useRouter()

  async function salir() {
    await createClient().auth.signOut()
    olvidarComprador()
    router.replace('/auth/login')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-calm-50 to-calm-100">
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-sm border border-calm-100 space-y-4 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="text-2xl font-extrabold text-calm-800">Acceso pendiente</h1>
        <p className="text-calm-600 text-sm">
          Todavía no encontramos una compra con este email. Para entrar tenés que registrarte
          con el mismo email con el que compraste CalmaTEA.
        </p>
        <p className="text-calm-600 text-sm">
          Si compraste con otro email, cerrá sesión y registrate de nuevo con ese. Si ya lo hiciste y
          sigue sin andar, escribinos a{' '}
          <a href={`mailto:${SOPORTE}`} className="font-bold underline">{SOPORTE}</a>{' '}
          y lo resolvemos.
        </p>
        <Button size="lg" className="w-full" onClick={() => router.replace('/dashboard')}>
          Ya compré, reintentar
        </Button>
        <Button variant="secondary" size="lg" className="w-full" onClick={salir}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  )
}
