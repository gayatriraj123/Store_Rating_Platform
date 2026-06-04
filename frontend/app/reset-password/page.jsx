'use client'

import { Suspense, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { apiRequest } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

const validatePassword = (password) => {
  if (password.length < 8 || password.length > 16) return 'Password must be between 8 and 16 characters'
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter'
  if (!/[!@#$%^&*(),.?":{}|<>_\-\[\];'/`~+=]/.test(password)) return 'Password must contain at least one special character'
  return ''
}

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = useMemo(() => searchParams.get('token') || '', [searchParams])
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    const passwordError = validatePassword(newPassword)
    if (passwordError) {
      setError(passwordError)
      return
    }

    if (newPassword !== confirmNewPassword) {
      setError('New password and confirm password must match')
      return
    }

    if (!token) {
      setError('Reset token is missing')
      return
    }

    setLoading(true)
    try {
      const response = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword, confirmNewPassword }),
      })
      setMessage(response.message || 'Password reset successfully')
      setNewPassword('')
      setConfirmNewPassword('')
    } catch (err) {
      setError(err.message || 'Password reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#eff6ff_0%,#f8fafc_48%,#ecfdf5_100%)] p-4">
      <div className="w-full max-w-md">
        <Card className="border-border bg-white shadow-xl shadow-blue-950/6">
          <CardHeader className="space-y-2 pb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-teal-50 text-secondary">
              <LockKeyhole size={28} />
            </div>
            <CardTitle className="text-3xl font-black text-foreground">Reset password</CardTitle>
            <p className="text-sm text-muted-foreground">Use 8-16 characters with an uppercase and special character</p>
          </CardHeader>

          <CardContent className="space-y-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <Input
                  label="New Password"
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="New password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={8}
                  maxLength={16}
                  required
                  className="h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute bottom-2.5 right-3 rounded p-1 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="Confirm New Password"
                  id="confirmNewPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(event) => setConfirmNewPassword(event.target.value)}
                  minLength={8}
                  maxLength={16}
                  required
                  className="h-12 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="absolute bottom-2.5 right-3 rounded p-1 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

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
                {loading ? 'Resetting...' : 'Reset Password'}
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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={(
        <main className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      )}
    >
      <ResetPasswordForm />
    </Suspense>
  )
}
