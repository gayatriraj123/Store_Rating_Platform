'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { apiRequest } from '@/lib/api'
import { NavBar } from '@/components/NavBar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { StatCard, DataTable } from '@/components/DashboardComponents'
import { AlertCircle, Percent, Star, Users } from 'lucide-react'

export default function OwnerDashboard() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [stats, setStats] = useState({ averageRating: 0, totalRatings: 0 })
  const [ratings, setRatings] = useState([])
  const [error, setError] = useState('')

  const loadOwnerData = useCallback(async () => {
    try {
      setError('')
      const [dashboardRes, ratingsRes] = await Promise.all([
        apiRequest('/owner/dashboard'),
        apiRequest('/owner/ratings'),
      ])

      setStats(dashboardRes.data)
      setRatings((ratingsRes.data || []).map((rating) => ({
        userName: rating.userName,
        email: rating.email,
        storeName: rating.storeName,
        rating: rating.rating,
        date: rating.date ? new Date(rating.date).toLocaleDateString() : '',
      })))
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    if (!loading && (!user || user.role !== 'STORE_OWNER')) {
      router.push('/login')
    }
  }, [loading, user, router])

  useEffect(() => {
    if (user?.role === 'STORE_OWNER') {
      loadOwnerData()
    }
  }, [user, loadOwnerData])

  if (loading || !user) {
    return <div className="min-h-screen p-6 text-foreground">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar title="Store Owner Dashboard" />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="mb-8 rounded-2xl border border-border bg-white p-6 shadow-sm shadow-slate-200/80">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
            Store Insights
          </p>
          <h2 className="text-3xl font-bold text-foreground">Owner Overview</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Review customer ratings and store performance in one clean view.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-destructive">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <Card className="mb-8 border-primary/15 bg-gradient-to-r from-blue-50 to-teal-50">
          <CardHeader>
            <CardTitle>My Store Ratings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Ratings submitted by users for stores assigned to your owner account.
            </p>
          </CardContent>
        </Card>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard tone="amber" label="Average Rating" value={stats.averageRating || 0} icon={<Star size={34} strokeWidth={1.8} />} />
          <StatCard tone="blue" label="Total Ratings" value={stats.totalRatings || 0} icon={<Users size={34} strokeWidth={1.8} />} />
          <StatCard tone="green" label="Rating Score" value={`${Math.round((stats.averageRating || 0) * 20)}%`} icon={<Percent size={34} strokeWidth={1.8} />} />
        </div>

        <Card className="p-0">
          <CardHeader className="mb-0 border-b border-border p-5">
            <CardTitle>Users Who Rated My Store</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="rounded-xl border border-border bg-white">
              <DataTable columns={['userName', 'email', 'storeName', 'rating', 'date']} data={ratings} />
            </div>

            {ratings.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No ratings yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
