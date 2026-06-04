'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Link from 'next/link'
import { BarChart3, ShieldCheck, Star, Store } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(email, password)

    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Login failed')
    }

    setLoading(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#eff6ff_0%,#f8fafc_48%,#ecfdf5_100%)] p-4">
      {!mounted ? null : (
        <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-border bg-white shadow-xl shadow-blue-950/6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative hidden min-h-[640px] overflow-hidden bg-gradient-to-br from-primary via-sky-400 to-secondary p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="absolute inset-x-0 bottom-0 h-44 bg-white/10" />
            <div>
              <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 shadow-lg">
                <Store size={25} />
              </div>
              <h1 className="max-w-md text-5xl font-black leading-tight">Store Rating</h1>
              <p className="mt-5 max-w-md text-lg leading-8 text-white/82">
                A polished workspace for managing users, stores, ownership, and customer ratings.
              </p>
            </div>
            <div className="relative grid gap-4">
              <div className="rounded-xl bg-white/14 p-5 backdrop-blur">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-white/80">Platform pulse</span>
                  <BarChart3 size={20} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-white/15 p-3">
                    <p className="text-2xl font-bold">4.8</p>
                    <p className="text-xs text-white/75">Avg rating</p>
                  </div>
                  <div className="rounded-lg bg-white/15 p-3">
                    <p className="text-2xl font-bold">128</p>
                    <p className="text-xs text-white/75">Stores</p>
                  </div>
                  <div className="rounded-lg bg-white/15 p-3">
                    <p className="text-2xl font-bold">2.4k</p>
                    <p className="text-xs text-white/75">Reviews</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm font-semibold text-white/85">
                <ShieldCheck size={18} />
                Secure role-based access for every workspace
              </div>
            </div>
          </section>

          <section className="flex items-center justify-center p-6 sm:p-10">
            <Card className="w-full max-w-md border-0 p-0 shadow-none hover:shadow-none">
            <CardHeader className="space-y-2 pb-6">
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-primary lg:hidden">
                <Star size={24} />
              </div>
              <CardTitle className="text-3xl font-black text-foreground">Welcome back</CardTitle>
              <p className="text-sm text-muted-foreground">Sign in to access your dashboard</p>
            </CardHeader>

            <CardContent className="space-y-5">
              <form onSubmit={handleLogin} className="space-y-5">
                <Input
                  label="Email Address"
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12"
                />

                <Input
                  label="Password"
                  id="password"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12"
                />

                <div className="flex justify-end">
                  <Link href="/forgot-password" className="text-sm font-medium text-primary hover:text-primary/80">
                    Forgot Password?
                  </Link>
                </div>

                {error && (
                  <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm font-medium">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="h-12 w-full"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>

              <Link href="/signup" className="block">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 w-full"
                >
                  Create New User Account
                </Button>
              </Link>
            </CardContent>
          </Card>
          </section>
        </div>
      )}
    </main>
  )
}
