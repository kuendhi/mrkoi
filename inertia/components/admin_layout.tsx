import { router, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  Activity,
  Award,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Fish,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Phone,
  Receipt,
  Settings,
  Tags,
  Trophy,
  X,
} from 'lucide-react'
import { useState } from 'react'
import type { PropsWithChildren } from 'react'
import FlashToasts from './flash_toasts.js'

type AdminLayoutProps = PropsWithChildren<{
  activePath?: string
}>

export default function AdminLayout({ children, activePath }: AdminLayoutProps) {
  const { user, flash, site } = usePage<{
    user?: { fullName?: string | null; email: string; role?: string; initials?: string }
    flash?: { success?: string; error?: string }
    site?: { whatsappNumber?: string }
  }>().props

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/koi', label: 'Koi', icon: Fish },
    { href: '/admin/products', label: 'Pakan & Aksesoris', icon: Package },
    { href: '/admin/varieties', label: 'Varietas', icon: Tags },
    { href: '/admin/champions', label: 'Champions', icon: Award },
    { href: '/admin/ready-for-champions', label: 'Ready for Champion', icon: Trophy },
    { href: '/admin/banners', label: 'Banner Hero', icon: Image },
    { href: '/admin/about', label: 'Profil Breeder', icon: BookOpen },
    { href: '/admin/inquiries', label: 'Inquiry', icon: MessageSquare },
    { href: '/admin/transactions', label: 'Transaksi', icon: Receipt },
  ]

  const isSuperAdmin = user?.role === 'super_admin'

  return (
    <div className="admin-shell">
      <div className="admin-mobile-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src="/brand/logo-mrkoi.webp"
            alt="MR KOI"
            width={34}
            height={34}
            style={{ borderRadius: '999px' }}
          />
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>MR KOI Blitar</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Admin Dashboard</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle menu admin"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <aside className={`admin-sidebar ${mobileMenuOpen ? 'is-open' : ''}`}>
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              padding: '4px 8px',
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: '#e11d48',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 16px rgba(225, 29, 72, 0.28)',
                overflow: 'hidden',
              }}
            >
              <img
                src="/brand/logo-mrkoi.webp"
                alt="MR KOI"
                width={34}
                height={34}
                style={{ borderRadius: '999px' }}
              />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.01em' }}>
                MR KOI Blitar.
              </div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Admin Dashboard</div>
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
                  className={`admin-nav-link ${active ? 'is-active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight size={14} style={{ opacity: active ? 1 : 0.4 }} />
                </Link>
              )
            })}

            <Link
              href="/admin/tutorials"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '11px 12px',
                borderRadius: 12,
                marginTop: 6,
                fontSize: 13.5,
                fontWeight: 700,
                background:
                  activePath === '/admin/tutorials'
                    ? 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)'
                    : 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
                color: activePath === '/admin/tutorials' ? '#fff' : '#be123c',
                border: '1px solid rgba(225, 29, 72, 0.35)',
                boxShadow: '0 6px 16px rgba(225, 29, 72, 0.14)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <BookOpen size={16} />
                <span>Tutorial</span>
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background:
                    activePath === '/admin/tutorials' ? 'rgba(255,255,255,0.22)' : '#e11d48',
                  color: '#fff',
                }}
              >
                Panduan
              </span>
            </Link>

            {isSuperAdmin && (
              <>
                <Link
                  href="/admin/settings"
                  className={`admin-nav-link ${activePath === '/admin/settings' ? 'is-active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <Settings size={16} />
                    <span>Pengaturan</span>
                  </span>
                  <ChevronRight
                    size={14}
                    style={{ opacity: activePath === '/admin/settings' ? 1 : 0.4 }}
                  />
                </Link>
                <Link
                  href="/admin/activity-logs"
                  className={`admin-nav-link ${
                    activePath === '/admin/activity-logs' ? 'is-active' : ''
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <Activity size={16} />
                    <span>Log Aktivitas</span>
                  </span>
                  <ChevronRight
                    size={14}
                    style={{ opacity: activePath === '/admin/activity-logs' ? 1 : 0.4 }}
                  />
                </Link>
              </>
            )}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: 12,
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '999px',
                  background: '#ffe4e6',
                  color: '#e11d48',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {user?.initials ?? 'AD'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    color: '#0f172a',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.fullName || 'Admin MR KOI'}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: '#64748b',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.email}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569' }}>
              <Phone size={12} color="#e11d48" />
              <span>+{site?.whatsappNumber ?? '6281235693981'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '8px 10px',
                borderRadius: 10,
                background: '#f1f5f9',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#334155',
              }}
            >
              <ExternalLink size={14} />
              <span>Web</span>
            </a>
            <button
              type="button"
              onClick={() => router.post('/admin/logout')}
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '8px 10px',
                borderRadius: 10,
                background: '#fff1f2',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#e11d48',
              }}
            >
              <LogOut size={14} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <FlashToasts />
        {flash?.success && (
          <div
            style={{
              padding: '11px 16px',
              borderRadius: 14,
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              fontSize: 13.5,
              fontWeight: 500,
            }}
          >
            {flash.success}
          </div>
        )}
        {flash?.error && (
          <div
            style={{
              padding: '11px 16px',
              borderRadius: 14,
              background: '#fff1f2',
              border: '1px solid #fecdd3',
              color: '#9f1239',
              fontSize: 13.5,
              fontWeight: 500,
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
