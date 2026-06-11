import { NavLink } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faChevronLeft,
  faChevronRight,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'

type SidebarProps = {
  navItems: {
    label: string
    to: string
    icon?: IconDefinition
  }[],
  collapsed: boolean
  onToggleCollapse: () => void
  onClose: () => void
}

export default function Sidebar({
  navItems,
  collapsed,
  onToggleCollapse,
  onClose,
}: SidebarProps) {
  return (
    <aside
      className={`${
        collapsed ? 'w-16' : 'w-64'
      } relative bg-slate-900 text-white flex flex-col sticky top-0 h-screen transition-all duration-200 shrink-0`}
    >
      <div className="flex items-center h-16 px-4 border-b border-slate-800">
        {!collapsed ? (
          <>
            <h1 className="text-xl font-bold truncate">Mini CRM</h1>
            <button
              onClick={onClose}
              title="Hide sidebar"
              aria-label="Hide sidebar"
              className="ml-auto p-2 rounded hover:bg-slate-800 transition"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </>
        ) : (
          <span className="mx-auto text-xl font-bold">M</span>
        )}
      </div>

      <nav className="flex-1 p-2 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map(item => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                {item.icon && (
                  <FontAwesomeIcon
                    icon={item.icon}
                    className="w-5 h-5 shrink-0"
                  />
                )}
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-slate-800 p-2">
        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex w-full items-center rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white transition ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && <span className="text-sm font-medium">Collapse</span>}
          <FontAwesomeIcon icon={collapsed ? faChevronRight : faChevronLeft} />
        </button>
      </div>
    </aside>
  )
}