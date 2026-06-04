'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Link from 'next/link'
import { Building2, ShieldCheck, Sparkles } from 'lucide-react'

export default function SignupPage() {
  const router = useRouter()
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('USER')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await signup({ name, email, password, role })

    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Signup failed')
    }

    setLoading(false)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#eff6ff_0%,#f8fafc_48%,#ecfdf5_100%)] p-4">
      {!mounted ? null : (
        <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-border bg-white shadow-xl shadow-blue-950/6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="hidden bg-gradient-to-br from-primary via-sky-400 to-secondary p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div>
              <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                <Building2 size={25} />
              </div>
              <h1 className="text-5xl font-black leading-tight">Create your workspace access</h1>
              <p className="mt-5 max-w-md text-lg leading-8 text-white/82">
                Join a role-aware dashboard built for fast store management and reliable rating insights.
              </p>
            </div>
            <div className="grid gap-3">
              {['Admin controls', 'Store owner insights', 'User rating tools'].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-xl bg-white/14 p-4 font-semibold backdrop-blur">
                  <ShieldCheck size={18} />
                  {item}
                </div>
              ))}
            </div>
          </section>

          <section className="flex items-center justify-center p-6 sm:p-10">
            <Card className="w-full max-w-md border-0 p-0 shadow-none hover:shadow-none">
            <CardHeader className="space-y-2 pb-6">
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-secondary lg:hidden">
                <Sparkles size={24} />
              </div>
              <CardTitle className="text-3xl font-black text-foreground">Create account</CardTitle>
              <p className="text-sm text-muted-foreground">Enter your details to get started</p>
            </CardHeader>

            <CardContent className="space-y-5">
              <form onSubmit={handleSignup} className="space-y-5">
                <Input
                  label="Full Name"
                  id="name"
                  type="text"
                  placeholder="At least 20 characters"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={20}
                  maxLength={60}
                  required
                  className="h-12"
                />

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
                  placeholder="8-16 chars, uppercase, special char"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={16}
                  required
                  className="h-12"
                />

                <div className="flex flex-col gap-2">
                  <label htmlFor="role" className="text-sm font-semibold text-slate-700">
                    Account Type
                  </label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                    className="h-12 rounded-lg border border-border bg-input px-3 py-2 text-foreground shadow-sm shadow-slate-200/60 transition-all focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                  >
                    <option value="USER">User</option>
                    <option value="STORE_OWNER">Store Owner</option>
                    <option value="ADMIN">Admin</option>
                  </select>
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
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </Button>
              </form>

              <Link href="/login" className="block">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 w-full"
                >
                  Sign In Instead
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
