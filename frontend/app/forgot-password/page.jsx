'use client'

import { useState } from 'react'
import Link from 'next/link'
import { apiRequest } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { MailCheck } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setMessage(response.message || 'Password reset link has been sent to your email')
      setEmail('')
    } catch (err) {
      setError(err.message || 'Unable to send reset link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#eff6ff_0%,#f8fafc_48%,#ecfdf5_100%)] p-4">
      <div className="w-full max-w-md">
        <Card className="border-border bg-white shadow-xl shadow-blue-950/6">
          <CardHeader className="space-y-2 pb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <MailCheck size={28} />
            </div>
            <CardTitle className="text-3xl font-black text-foreground">Forgot password</CardTitle>
            <p className="text-sm text-muted-foreground">Enter your email to receive a reset link</p>
          </CardHeader>

          <CardContent className="space-y-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Email Address"
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="h-12"
              />

              {message && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-700">
                  {message}
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={loading} className="h-12 w-full">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>

            <Link href="/login" className="block text-center text-sm font-semibold text-primary hover:text-blue-700">
              Back to sign in
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
