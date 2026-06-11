import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Button } from 'antd'
import NotificationBell from './NotificationBell'

type HeaderProps = {
  search?: boolean
}

export default function Header({ search }: HeaderProps) {
  const navigate = useNavigate()
  const clearSession = useAuthStore(state => state.clear)

  const handleLogout = () => {
    navigate('/', { replace: true })
    clearSession()
  }

  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg sticky top-0 z-50 border-b border-white/10">
      <div className="mx-auto flex items-center justify-between px-6 py-3 gap-6">
        <Link to="/admin" className="flex items-center gap-2 shrink-0">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold">
            M
          </span>
          <span className="text-lg font-bold tracking-tight">Admin Panel</span>
        </Link>

        {search && (
          <input
            type="text"
            placeholder="Search..."
            className="flex-1 max-w-xs px-4 py-2 rounded-md bg-white/10 text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white/15 transition"
          />
        )}

        <nav className="flex items-center gap-3">
          <NotificationBell />
          <Button type="primary" size="large" danger onClick={handleLogout}>Logout</Button>
        </nav>
      </div>
    </header>
  )
}