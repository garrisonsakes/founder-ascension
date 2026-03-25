import type { Metadata } from 'next'
import AdminShell from '@/components/admin/AdminShell'
import './admin.css'

export const metadata: Metadata = {
  title: 'Admin | Founder Ascension',
  description: 'Outbound email automation dashboard',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen text-slate-200"
      style={{
        background: `#050509`,
        backgroundImage: [
          'radial-gradient(ellipse 600px 400px at 15% 5%, rgba(20,184,166,0.04), transparent 70%)',
          'radial-gradient(ellipse 500px 500px at 85% 80%, rgba(34,211,238,0.03), transparent 70%)',
          'radial-gradient(ellipse 400px 300px at 50% 50%, rgba(167,139,250,0.015), transparent 60%)',
        ].join(','),
        backgroundAttachment: 'fixed',
      }}
    >
      <AdminShell>{children}</AdminShell>
    </div>
  )
}
