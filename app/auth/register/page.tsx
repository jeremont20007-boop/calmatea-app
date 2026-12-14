'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function RegisterPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [consiente, setConsiente] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!consiente) {
      setError('Para registrarte tenés que dar tu consentimiento.')
      return
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres')
      return
    }
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role: 'parent' },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-calm-50 to-calm-100">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🌊</div>
          <h1 className="text-3xl font-extrabold text-calm-800">CalmaTEA</h1>
          <p className="text-calm-500 mt-1 font-semibold">Registrate con el email de tu compra</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-calm-100">
          <h2 className="text-xl font-extrabold text-calm-800 mb-5">Crear cuenta</h2>

          <form onSubmit={handleRegister} className="space-y-4">
            <Input
              id="fullName"
              type="text"
              label="Tu nombre"
              placeholder="María García"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
              autoComplete="name"
            />
            <Input
              id="email"
              type="email"
              label="Correo electrónico"
              placeholder="tu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              id="password"
              type="password"
              label="Contraseña"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={8}
            />

            <label className="flex items-start gap-3 text-sm text-calm-600">
              <input
                type="checkbox"
                checked={consiente}
                onChange={e => setConsiente(e.target.checked)}
                required
                className="mt-1 w-5 h-5 shrink-0"
              />
              <span>
                Soy la persona adulta responsable y doy mi consentimiento expreso para el tratamiento de los
                datos de salud del chico según la{' '}
                <Link prefetch={false} href="/privacidad" className="font-bold underline">Política de privacidad</Link>.
              </span>
            </label>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-semibold">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full mt-2" disabled={loading}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </Button>
          </form>

          <p className="text-center text-xs text-calm-400 mt-4">
            Leé la <Link prefetch={false} href="/privacidad" className="underline font-bold">Política de privacidad</Link>.
          </p>

          <p className="text-center mt-3 text-calm-500 text-sm">
            ¿Ya tenés cuenta?{' '}
            <Link prefetch={false} href="/auth/login" className="font-bold text-calm-600 hover:underline">
              Iniciá sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
