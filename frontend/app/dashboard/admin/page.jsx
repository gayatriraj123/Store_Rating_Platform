'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { apiRequest } from '@/lib/api'
import { NavBar } from '@/components/NavBar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { StatCard, DataTable } from '@/components/DashboardComponents'
import { AlertCircle, Plus, Search, Star, Store, Users } from 'lucide-react'

const emptyUser = {
  name: '',
  email: '',
  password: '',
  address: '',
  role: 'USER',
}

const emptyStore = {
  name: '',
  email: '',
  address: '',
  owner_id: '',
}

export default function AdminDashboard() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [dashboard, setDashboard] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 })
  const [users, setUsers] = useState([])
  const [stores, setStores] = useState([])
  const [owners, setOwners] = useState([])
  const [showUserModal, setShowUserModal] = useState(false)
  const [showStoreModal, setShowStoreModal] = useState(false)
  const [newUser, setNewUser] = useState(emptyUser)
  const [newStore, setNewStore] = useState(emptyStore)
  const [searchUser, setSearchUser] = useState('')
  const [searchStore, setSearchStore] = useState('')
  const [error, setError] = useState('')

  const loadAdminData = useCallback(async () => {
    try {
      setError('')
      const [dashboardRes, usersRes, storesRes, ownersRes] = await Promise.all([
        apiRequest('/admin/dashboard'),
        apiRequest(`/admin/users?name=${encodeURIComponent(searchUser)}&sortBy=created_at&sortOrder=DESC&page=1&limit=20`),
        apiRequest(`/admin/stores?search=${encodeURIComponent(searchStore)}&sortBy=created_at&sortOrder=DESC&page=1&limit=20`),
        apiRequest('/admin/users?role=STORE_OWNER&sortBy=name&sortOrder=ASC&page=1&limit=100'),
      ])

      setDashboard(dashboardRes.data)
      setUsers(usersRes.data || [])
      setStores((storesRes.data || []).map((store) => ({
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address || '',
        averageRating: store.averageRating,
      })))
      setOwners(ownersRes.data || [])
    } catch (err) {
      setError(err.message)
    }
  }, [searchUser, searchStore])

  useEffect(() => {
    if (!loading && (!user || user.role !== 'ADMIN')) {
      router.push('/login')
    }
  }, [loading, user, router])

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadAdminData()
    }
  }, [user, loadAdminData])

  const handleAddUser = async () => {
    try {
      await apiRequest('/admin/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
      })
      setNewUser(emptyUser)
      setShowUserModal(false)
      loadAdminData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleAddStore = async () => {
    try {
      await apiRequest('/admin/stores', {
        method: 'POST',
        body: JSON.stringify({
          ...newStore,
          owner_id: Number(newStore.owner_id),
        }),
      })
      setNewStore(emptyStore)
      setShowStoreModal(false)
      loadAdminData()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background p-6 text-foreground">
        <div className="mx-auto max-w-7xl">
          <div className="h-32 rounded-lg border border-border/60 bg-card/70" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar title="Admin Dashboard" />

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-border bg-white p-6 shadow-sm shadow-slate-200/80 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
              Control Panel
            </p>
            <h2 className="text-3xl font-bold text-foreground">Platform Overview</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Manage users, stores, owners, and rating activity from one workspace.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="secondary"
              onClick={() => setShowStoreModal(true)}
              className="h-11 px-4"
            >
              <Plus size={18} />
              Add Store
            </Button>
            <Button
              variant="primary"
              onClick={() => setShowUserModal(true)}
              className="h-11 px-4"
            >
              <Plus size={18} />
              Add User
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-destructive">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard tone="blue" label="Total Users" value={dashboard.totalUsers} icon={<Users size={34} strokeWidth={1.8} />} />
          <StatCard tone="teal" label="Total Stores" value={dashboard.totalStores} icon={<Store size={34} strokeWidth={1.8} />} />
          <StatCard tone="amber" label="Total Ratings" value={dashboard.totalRatings} icon={<Star size={34} strokeWidth={1.8} />} />
        </div>

        <Card className="mb-8 p-0">
          <CardHeader className="mb-0 flex flex-col gap-4 border-b border-border p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>User Management</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Accounts, roles, and owner assignments</p>
            </div>
            <Button
              variant="primary"
              onClick={() => setShowUserModal(true)}
              className="h-10"
            >
              <Plus size={17} />
              Add User
            </Button>
          </CardHeader>
          <CardContent className="p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="Search users by name"
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="h-11"
              />
              <Button
                type="button"
                onClick={loadAdminData}
                className="inline-flex h-11 items-center justify-center gap-2 px-5"
              >
                <Search size={17} />
                Search
              </Button>
            </div>
            <div className="rounded-xl border border-border bg-white">
              <DataTable columns={['id', 'name', 'email', 'role', 'address']} data={users} />
            </div>
          </CardContent>
        </Card>

        <Card className="p-0">
          <CardHeader className="mb-0 flex flex-col gap-4 border-b border-border p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Store Management</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Store profiles and rating averages</p>
            </div>
            <Button
              variant="primary"
              onClick={() => setShowStoreModal(true)}
              className="h-10"
            >
              <Plus size={17} />
              Add Store
            </Button>
          </CardHeader>
          <CardContent className="p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="Search stores"
                value={searchStore}
                onChange={(e) => setSearchStore(e.target.value)}
                className="h-11"
              />
              <Button
                type="button"
                onClick={loadAdminData}
                className="inline-flex h-11 items-center justify-center gap-2 px-5"
              >
                <Search size={17} />
                Search
              </Button>
            </div>
            <div className="rounded-xl border border-border bg-white">
              <DataTable columns={['id', 'name', 'email', 'address', 'averageRating']} data={stores} />
            </div>
          </CardContent>
        </Card>

        <Modal
          isOpen={showUserModal}
          title="Add New User"
          onClose={() => setShowUserModal(false)}
          onConfirm={handleAddUser}
          confirmText="Add User"
        >
          <div className="space-y-4">
            <Input label="Name" placeholder="20 to 60 characters" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="h-11" />
            <Input label="Email" type="email" placeholder="user@example.com" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="h-11" />
            <Input label="Password" type="password" placeholder="Password@123" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="h-11" />
            <Input label="Address" placeholder="Address" value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} className="h-11" />
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Role</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="h-11 w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground shadow-sm shadow-slate-200/60 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              >
                <option value="USER">User</option>
                <option value="STORE_OWNER">Store Owner</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={showStoreModal}
          title="Add New Store"
          onClose={() => setShowStoreModal(false)}
          onConfirm={handleAddStore}
          confirmText="Add Store"
        >
          <div className="space-y-4">
            <Input label="Store Name" placeholder="Store name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} className="h-11" />
            <Input label="Store Email" type="email" placeholder="store@example.com" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} className="h-11" />
            <Input label="Address" placeholder="Store address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} className="h-11" />
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Owner</label>
              <select
                value={newStore.owner_id}
                onChange={(e) => setNewStore({ ...newStore, owner_id: e.target.value })}
                className="h-11 w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground shadow-sm shadow-slate-200/60 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              >
                <option value="">Select store owner</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  )
}
