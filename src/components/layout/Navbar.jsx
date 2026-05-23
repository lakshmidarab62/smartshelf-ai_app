import { Bell, LogOut, Menu, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'

export default function Navbar({
  onMenuClick,
  search,
  onSearchChange,
  onEnableNotifications,
  notificationPermission,
}) {
  const { user, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-30 border-b border-purple-500/10 bg-[#0F0F1A]/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-6">
        <button
          type="button"
          className="rounded-xl p-2 text-slate-400 hover:bg-purple-500/10 lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {onSearchChange !== undefined && (
          <div className="relative hidden flex-1 max-w-md sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              placeholder="Search products..."
              value={search || ''}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-xl border border-purple-500/20 bg-[#1A1A2E]/80 py-2 pl-10 pr-4 text-sm text-white outline-none focus:border-purple-500/40"
            />
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          {onEnableNotifications && (
            <Button
              variant={notificationPermission === 'granted' ? 'ghost' : 'secondary'}
              size="sm"
              icon={Bell}
              onClick={onEnableNotifications}
              title={
                notificationPermission === 'granted'
                  ? 'Notifications enabled'
                  : 'Enable expiry & low stock alerts'
              }
            >
              <span className="hidden sm:inline">
                {notificationPermission === 'granted' ? 'Alerts on' : 'Enable Alerts'}
              </span>
            </Button>
          )}
          <div className="hidden text-right sm:block">
            <p className="text-xs text-slate-500">Signed in as</p>
            <p className="max-w-[140px] truncate text-sm font-medium text-slate-300">
              {user?.email}
            </p>
          </div>
          <Button variant="ghost" size="sm" icon={LogOut} onClick={signOut}>
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
