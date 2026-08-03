import { NavLink } from 'react-router-dom'
import { Home, Wallet, Users, Package, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: Home, label: '대시보드' },
  { to: '/budget', icon: Wallet, label: '운영비 관리' },
  { to: '/team-events', icon: Users, label: '회식비 관리' },
  { to: '/equipment', icon: Package, label: '비품 관리' },
  { to: '/settings', icon: Settings, label: '설정' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">Team Manager</h1>
        <p className="text-sm text-gray-500 mt-1">사무실 관리 시스템</p>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-gray-600 hover:bg-gray-100'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
