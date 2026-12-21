import { router, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  Activity,
  Award,
  ExternalLink,
  Fish,
  Image,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Receipt,
  Settings,
  Tags,
} from 'lucide-react'
import type { PropsWithChildren } from 'react'

type AdminLayoutProps = PropsWithChildren<{
  activePath?: string
}>

export default function AdminLayout({ children, activePath }: AdminLayoutProps) {
  const { user, flash } = usePage<{
    user?: { fullName?: string | null; email: string; role?: string }
    flash?: { success?: string; error?: string }
  }>().props

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/koi', label: 'Koi', icon: Fish },
    { href: '/admin/varieties', label: 'Varietas', icon: Tags },
    { href: '/admin/champions', label: 'Champions', icon: Award },
    { href: '/admin/banners', label: 'Banner Hero', icon: Image },
    { href: '/admin/inquiries', label: 'Inquiry', icon: MessageSquare },
    { href: '/admin/transactions', label: 'Transaksi', icon: Receipt },
  ]

  const isSuperAdmin = user?.role === 'super_admin'

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f4f4f5',
        color: '#18181b',
        display: 'grid',
        gridTemplateColumns: '240px 1fr',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <aside
        style={{
          background: '#ffffff',
          borderRight: '1px solid #e4e4e7',
          padding: '20px 14px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '4px 10px',
              marginBottom: 18,
            }}
          >
            <img
              src="/brand/logo-mrkoi.webp"
              alt="MR KOI"
              width={34}
              height={34}
              style={{ borderRadius: '999px' }}
            />
            <div>
              <div style={{ fontWeight: 800, fontSize: 14 }}>MR KOI Admin</div>
              <div style={{ fontSize: 11, color: '#71717a' }}>{user?.email}</div>
            </div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activePath === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: active ? 700 : 500,
                    background: active ? '#fee2e2' : 'transparent',
                    color: active ? '#b91c1c' : '#27272a',
                  }}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              )
            })}

            {isSuperAdmin && (
              <>
                <Link
                  href="/admin/settings"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: activePath === '/admin/settings' ? 700 : 500,
                    background: activePath === '/admin/settings' ? '#fee2e2' : 'transparent',
                    color: activePath === '/admin/settings' ? '#b91c1c' : '#27272a',
                  }}
                >
                  <Settings size={16} />
                  <span>Pengaturan</span>
                </Link>
                <Link
                  href="/admin/activity-logs"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: activePath === '/admin/activity-logs' ? 700 : 500,
                    background: activePath === '/admin/activity-logs' ? '#fee2e2' : 'transparent',
                    color: activePath === '/admin/activity-logs' ? '#b91c1c' : '#27272a',
                  }}
                >
                  <Activity size={16} />
                  <span>Log Aktivitas</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            borderTop: '1px solid #e4e4e7',
            paddingTop: 14,
          }}
        >
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              fontSize: 13,
              color: '#52525b',
            }}
          >
            <ExternalLink size={15} />
            <span>Lihat Website</span>
          </a>
          <button
            type="button"
            onClick={() => router.post('/admin/logout')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              fontSize: 13,
              color: '#dc2626',
              fontWeight: 600,
              textAlign: 'left',
            }}
          >
            <LogOut size={15} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <main style={{ padding: '28px 32px', maxWidth: 1200 }}>
        {flash?.success && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 8,
              background: '#dcfce7',
              border: '1px solid #86efac',
              color: '#166534',
              fontSize: 13.5,
            }}
          >
            {flash.success}
          </div>
        )}
        {flash?.error && (
          <div
            style={{
              marginBottom: 16,
              padding: '10px 14px',
              borderRadius: 8,
              background: '#fee2e2',
              border: '1px solid #fca5a5',
              color: '#991b1b',
              fontSize: 13.5,
            }}
          >
            {flash.error}
          </div>
        )}
        {children}
      </main>
    </div>
  )
}
