'use client'

import { useState } from 'react'
import AdminSidebar from './AdminSidebar'

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen">
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-64'}`}>
        <div className="h-0.5 bg-gradient-to-r from-teal-500/30 via-cyan-400/20 to-transparent" />
        <div className="max-w-[1400px] mx-auto px-8 py-6">{children}</div>
      </main>
    </div>
  )
}
