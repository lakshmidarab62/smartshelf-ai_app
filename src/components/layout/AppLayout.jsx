import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import DemoBanner from './DemoBanner'
import InstallPWA from './InstallPWA'
import { useProducts } from '../../hooks/useProducts'
import { useNotifications } from '../../hooks/useNotifications'

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const location = useLocation()
  const { products } = useProducts()
  const { permission, enable } = useNotifications(products)

  const showSearch = location.pathname === '/inventory'

  return (
    <div className="flex min-h-screen bg-[#0F0F1A]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col lg:pl-0">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          search={showSearch ? search : undefined}
          onSearchChange={showSearch ? setSearch : undefined}
          onEnableNotifications={enable}
          notificationPermission={permission}
        />
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <DemoBanner />
          <InstallPWA />
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Outlet context={{ search, setSearch }} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
