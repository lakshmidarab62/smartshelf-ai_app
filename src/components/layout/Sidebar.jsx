import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Package,
  BarChart3,
  Sparkles,
  X,
} from 'lucide-react'
import { NAV_ITEMS } from '../../utils/constants'

const icons = { LayoutDashboard, Package, BarChart3 }

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-64 flex-col border-r border-purple-500/10 bg-[#0F0F1A]/95 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-purple-500/10 p-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-bg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-white">SmartShelf</p>
              <p className="text-xs text-purple-400">AI</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-1 text-slate-400 hover:bg-purple-500/10 lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {NAV_ITEMS.map(({ path, label, icon }) => {
            const Icon = icons[icon]
            return (
              <NavLink key={path} to={path} onClick={onClose}>
                {({ isActive }) => (
                  <motion.div
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-purple-500/20 text-purple-200 ring-1 ring-purple-500/30'
                        : 'text-slate-400 hover:bg-purple-500/10 hover:text-white'
                    }`}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </motion.div>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-purple-500/10 p-4">
          <p className="text-xs text-slate-500">Smart expiry tracking</p>
          <p className="text-xs text-purple-500/80">Powered by Gemini AI</p>
        </div>
      </aside>
    </>
  )
}
