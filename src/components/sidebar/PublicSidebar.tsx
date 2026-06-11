import { NavLink } from 'react-router-dom'

const categories = [
  { label: 'All products', to: '/' },
  { label: 'Electronics', to: '/category/electronics' },
  { label: 'Fashion', to: '/category/fashion' },
  { label: 'Home & Living', to: '/category/home-living' },
  { label: 'Sports', to: '/category/sports' },
  { label: 'Beauty', to: '/category/beauty' },
  { label: 'Toys', to: '/category/toys' },
  { label: 'Books', to: '/category/books' },
]

export default function PublicSidebar() {
  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200 sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto">
      <div className="p-4 border-b border-slate-200">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Categories
        </h2>
      </div>

      <nav className="p-2">
        <ul className="space-y-1">
          {categories.map(category => (
            <li key={category.to}>
              <NavLink
                to={category.to}
                end={category.to === '/'}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {category.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
