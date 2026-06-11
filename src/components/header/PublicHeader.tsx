import { Link } from 'react-router-dom'

export default function PublicHeader() {
  return (
    <header className="bg-white/80 backdrop-blur border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3 gap-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
            G
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            GigHunter
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            to="/authentication"
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:opacity-95 transition shadow-sm"
          >
            Join us
          </Link>
        </nav>
      </div>
    </header>
  )
}
