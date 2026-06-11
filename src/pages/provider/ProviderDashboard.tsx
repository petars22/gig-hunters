export default function ProviderDashboard() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-slate-900">Provider Dashboard</h1>
      <p className="mt-1 text-slate-500">
        Welcome back! Manage your gigs and review proposals here.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active gigs', value: '—' },
          { label: 'New proposals', value: '—' },
          { label: 'Hires this month', value: '—' },
          { label: 'Spend this month', value: '—' },
        ].map(stat => (
          <div
            key={stat.label}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
