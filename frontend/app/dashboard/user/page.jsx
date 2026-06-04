'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { apiRequest } from '@/lib/api'
import { NavBar } from '@/components/NavBar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { AlertCircle, MapPin, Search, Star } from 'lucide-react'

export default function UserDashboard() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [stores, setStores] = useState([])
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [selectedStore, setSelectedStore] = useState(null)
  const [rating, setRating] = useState(5)
  const [searchName, setSearchName] = useState('')
  const [searchAddress, setSearchAddress] = useState('')
  const [error, setError] = useState('')

  const loadStores = useCallback(async () => {
    try {
      setError('')
      const response = await apiRequest(`/user/stores?name=${encodeURIComponent(searchName)}&address=${encodeURIComponent(searchAddress)}&sortBy=name&sortOrder=ASC&page=1&limit=30`)
      setStores(response.data || [])
    } catch (err) {
      setError(err.message)
    }
  }, [searchName, searchAddress])

  useEffect(() => {
    if (!loading && (!user || user.role !== 'USER')) {
      router.push('/login')
    }
  }, [loading, user, router])

  useEffect(() => {
    if (user?.role === 'USER') {
      loadStores()
    }
  }, [user, loadStores])

  const handleRateStore = (store) => {
    setSelectedStore(store)
    setRating(store.userRating || 5)
    setShowRatingModal(true)
  }

  const handleSubmitRating = async () => {
    if (!selectedStore) return

    try {
      if (selectedStore.userRatingId) {
        await apiRequest(`/user/ratings/${selectedStore.userRatingId}`, {
          method: 'PUT',
          body: JSON.stringify({ rating }),
        })
      } else {
        await apiRequest('/user/ratings', {
          method: 'POST',
          body: JSON.stringify({ storeId: selectedStore.id, rating }),
        })
      }

      setShowRatingModal(false)
      setSelectedStore(null)
      loadStores()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading || !user) {
    return <div className="min-h-screen p-6 text-foreground">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar title="User Dashboard" />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="mb-8 rounded-2xl border border-border bg-white p-6 shadow-sm shadow-slate-200/80">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
            Store Browser
          </p>
          <h2 className="text-3xl font-bold text-foreground">Find And Rate Stores</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Search stores, compare ratings, and update your feedback anytime.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-destructive">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <Card className="mb-8">
          <CardContent>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_auto]">
            <Input
              placeholder="Search by store name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="h-11"
            />
            <Input
              placeholder="Search by address"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              className="h-11"
            />
            <Button type="button" onClick={loadStores} className="inline-flex h-11 items-center justify-center gap-2 px-5">
              <Search size={17} />
              Search
            </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <Card key={store.id} className="flex flex-col justify-between overflow-hidden border-border bg-white p-0 transition hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg hover:shadow-blue-950/6">
              <CardContent>
                <div className="border-b border-border bg-gradient-to-r from-blue-50 to-teal-50 p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-lg font-bold text-foreground">{store.name}</h3>
                    <div className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-sm font-bold text-amber-500 shadow-sm">
                      <Star size={15} fill="currentColor" />
                      {store.averageRating || 0}
                    </div>
                  </div>
                  <p className="flex gap-2 text-sm text-muted-foreground">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-secondary" />
                    <span>{store.address}</span>
                  </p>
                </div>

                <div className="p-5">
                  <div className="mb-4 rounded-xl border border-border bg-slate-50 p-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Rating summary</p>
                    <div className="mb-2 flex gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star key={value} size={18} fill={value <= Math.round(store.averageRating || 0) ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    <p className="text-sm font-medium text-slate-600">
                      Your rating: <span className="font-bold text-foreground">{store.userRating || 'Not rated'}</span>
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    className="h-11 w-full"
                    onClick={() => handleRateStore(store)}
                  >
                    {store.userRatingId ? 'Update Rating' : 'Rate This Store'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {stores.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No stores found.</p>
          </div>
        )}

        <Modal
          isOpen={showRatingModal}
          title={`Rate: ${selectedStore?.name || ''}`}
          onClose={() => setShowRatingModal(false)}
          onConfirm={handleSubmitRating}
          confirmText={selectedStore?.userRatingId ? 'Update Rating' : 'Submit Rating'}
        >
          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Select your rating
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="h-11 w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground shadow-sm shadow-slate-200/60 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </div>
        </Modal>
      </main>
    </div>
  )
}
