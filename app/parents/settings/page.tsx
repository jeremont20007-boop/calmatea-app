'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { TopBar } from '@/components/layout/TopBar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardTitle } from '@/components/ui/Card'
import { useToast } from '@/components/ui/Toast'
import { olvidarComprador } from '@/components/auth/AuthGuard'
import { SOUNDS } from '@/lib/sounds'
import type { SoundCategory } from '@/types'

export default function SettingsPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [favoriteSound, setFavoriteSound] = useState<SoundCategory>('rain')
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('full_name, favorite_sound').eq('user_id', user.id).single()
      if (data) {
        setFullName(data.full_name || '')
        setFavoriteSound((data.favorite_sound as SoundCategory) || 'rain')
      }
    }
    load()
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }
      const { error } = await supabase.from('profiles').update({ full_name: fullName, favorite_sound: favoriteSound }).eq('user_id', user.id)
      if (error) throw error
      setSaved(true)
      toast('Cambios guardados ✅', 'success')
      setTimeout(() => setSaved(false), 2000)
    } catch {
      toast('No pudimos guardar los cambios. Probá de nuevo.', 'error')
    }
    setSaving(false)
  }

  async function borrarCuenta() {
    if (!window.confirm('¿Seguro que querés borrar tu cuenta y todos tus datos? No se puede deshacer.')) return
    try {
      const supabase = createClient()
      const { error } = await supabase.rpc('borrar_mi_cuenta')
      if (error) throw error
      olvidarComprador()
      await supabase.auth.signOut().catch(() => {})
      router.push('/')
    } catch {
      toast('No pudimos borrar la cuenta. Probá de nuevo o escribinos a soporte@myaestudio.com.', 'error')
    }
  }

  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    olvidarComprador()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto">
      <main className="flex-1 pb-24">
        <TopBar title="Ajustes" showBack backHref="/parents" />

        <div className="p-4 space-y-5">
          <Card>
            <CardTitle className="mb-4">Tu perfil</CardTitle>
            <form onSubmit={save} className="space-y-4">
              <Input
                id="fullName"
                label="Nombre"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Tu nombre"
              />

              <div>
                <label className="block text-sm font-semibold text-calm-700 mb-2">
                  Sonido favorito (para emergencias)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {SOUNDS.map(s => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setFavoriteSound(s.category)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                        favoriteSound === s.category
                          ? 'border-calm-400 bg-calm-50'
                          : 'border-calm-100 bg-white'
                      }`}
                    >
                      <span className="text-2xl">{s.emoji}</span>
                      <span className="text-xs font-bold text-calm-600">{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={saving}>
                {saving ? 'Guardando...' : saved ? '✅ Guardado' : 'Guardar cambios'}
              </Button>
            </form>
          </Card>

          <Card>
            <CardTitle className="mb-3 text-red-600">Cerrar sesión</CardTitle>
            <Button variant="danger" size="lg" className="w-full" onClick={logout}>
              Cerrar sesión
            </Button>
          </Card>

          <Card>
            <CardTitle className="mb-3 text-red-600">Borrar mis datos</CardTitle>
            <p className="text-sm text-calm-500 mb-3">Se borran tu cuenta, tu perfil y todo el historial del chico.</p>
            <Button variant="danger" size="lg" className="w-full" onClick={borrarCuenta}>
              Borrar mi cuenta y mis datos
            </Button>
          </Card>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
