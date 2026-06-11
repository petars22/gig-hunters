import { Outlet } from 'react-router-dom'

import PublicHeader from '@/components/header/PublicHeader'

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  )
}
