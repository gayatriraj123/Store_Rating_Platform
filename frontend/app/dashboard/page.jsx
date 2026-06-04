'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

export default function DashboardPage() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login')
      } else {
        if (user.role === 'ADMIN') {
          router.push('/dashboard/admin')
        } else if (user.role === 'STORE_OWNER') {
          router.push('/dashboard/owner')
        } else {
          router.push('/dashboard/user')
        }
      }
    }
  }, [loading, user, router])

  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-foreground mb-2">Loading...</h1>
        <p className="text-muted-foreground">Setting up your dashboard</p>
      </div>
    </main>
  )
}
