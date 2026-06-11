export default function Admin() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
      <p className="mt-1 text-slate-500">
        Welcome to the admin CRM. Manage your products, orders, and customers from here.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Products', value: '—' },
          { label: 'Orders today', value: '—' },
          { label: 'Customers', value: '—' },
          { label: 'Revenue', value: '—' },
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
