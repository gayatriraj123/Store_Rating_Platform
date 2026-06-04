import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import { KeyRound, LogOut } from 'lucide-react'

export function NavBar({ title }) {
  const router = useRouter()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  const getRoleLabel = (role) => {
    const labels = {
      ADMIN: 'Administrator',
      STORE_OWNER: 'Store Owner',
      USER: 'User',
    }

    return labels[role] || role
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-white/95 shadow-sm shadow-slate-200/55 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-sm font-black text-white shadow-md shadow-blue-500/12">
            SR
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Store Rating</p>
            <h1 className="text-lg font-bold text-foreground md:text-xl">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-3 rounded-xl border border-border bg-slate-50 px-3 py-2 text-sm sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary font-bold text-white">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="max-w-40 truncate font-semibold text-foreground">{user?.name}</p>
              <p className="text-xs font-medium text-muted-foreground">{getRoleLabel(user?.role)}</p>
            </div>
          </div>
          <Link
            href="/change-password"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-primary"
          >
            <KeyRound size={17} />
            <span className="hidden md:inline">Password</span>
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-destructive"
          >
            <LogOut size={17} />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
