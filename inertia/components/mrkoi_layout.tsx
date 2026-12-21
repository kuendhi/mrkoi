import { usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import type { PropsWithChildren } from 'react'
import { getCartIds, subscribeCart } from '../lib/cart.js'
import PwaInstallBanner from './pwa_install_banner.js'

type PublicLayoutProps = PropsWithChildren<{
  activePath?: string
}>

export default function PublicLayout({ children, activePath }: PublicLayoutProps) {
  const { site } = usePage<{
    site?: { name: string; whatsappNumber: string; seoDescription: string }
  }>().props

  const cartCount = useSyncExternalStore(
    subscribeCart,
    () => getCartIds().length,
    () => 0
  )
  const [mobileOpen, setMobileOpen] = useState(false)

  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo MR KOI Blitar, saya ingin menanyakan ketersediaan koi.'
  )}`

  const navItems = [
    { href: '/', label: 'Beranda' },
    { href: '/available-koi', label: 'Koi Tersedia' },
    { href: '/produk', label: 'Pakan & Aksesoris' },
    { href: '/champions', label: 'Champions' },
    { href: '/about', label: 'Tentang' },
    { href: '/contact', label: 'Kontak' },
  ]

  return (
    <div className="mrkoi-page">
      <PwaInstallBanner />
      <header className="mrkoi-header">
        <div className="mrkoi-container mrkoi-header-inner">
          <Link href="/" className="mrkoi-brand" aria-label="Beranda MR KOI Blitar">
            <img
              src="/brand/logo-mrkoi.webp"
              alt="Logo MR KOI Blitar"
              width={48}
              height={48}
              style={{ borderRadius: '999px', objectFit: 'cover' }}
            />
            <span>MR KOI BLITAR</span>
          </Link>

          <nav className="mrkoi-nav" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={activePath === item.href ? 'is-active' : ''}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link
              href="/search"
              aria-label="Cari koi"
              style={{
                width: 38,
                height: 38,
                borderRadius: '999px',
                border: '1px solid var(--mrkoi-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Search size={17} />
            </Link>

            <Link
              href="/inquiry"
              aria-label="Keranjang inquiry"
              style={{
                position: 'relative',
                width: 38,
                height: 38,
                borderRadius: '999px',
                border: '1px solid var(--mrkoi-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingBag size={17} />
              {cartCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    minWidth: 18,
                    height: 18,
                    padding: '0 5px',
                    borderRadius: 999,
                    background: 'var(--mrkoi-red)',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {cartCount}
                </span>
              )}
            </Link>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="mrkoi-btn-wa mrkoi-desktop-only"
            >
              <MessageCircle size={16} />
              <span>WhatsApp Kami</span>
            </a>

            <button
              type="button"
              className="mrkoi-mobile-only"
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setMobileOpen((v) => !v)}
              style={{
                width: 38,
                height: 38,
                borderRadius: '999px',
                border: '1px solid var(--mrkoi-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="mrkoi-container"
            style={{
              paddingBottom: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              borderTop: '1px solid var(--mrkoi-border)',
              paddingTop: 12,
            }}
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                style={{ padding: '6px 0', fontWeight: activePath === item.href ? 700 : 500 }}
              >
                {item.label}
              </Link>
            ))}
            <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-btn-wa">
              <MessageCircle size={16} />
              <span>WhatsApp Kami</span>
            </a>
          </div>
        )}
      </header>

      <main>{children}</main>

      <footer
        style={{
          marginTop: 48,
          borderTop: '1px solid rgba(217, 4, 41, 0.35)',
          background: '#070708',
          padding: '44px 0 84px',
        }}
      >
        <div
          className="mrkoi-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 28,
          }}
        >
          <div>
            <div className="mrkoi-brand" style={{ marginBottom: 12 }}>
              <img
                src="/brand/logo-mrkoi.webp"
                alt="MR KOI Blitar"
                width={42}
                height={42}
                style={{ borderRadius: '999px' }}
              />
              <span>MR KOI BLITAR</span>
            </div>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5, lineHeight: 1.6 }}>
              Breeder & katalog koi premium dari Blitar, Jawa Timur, Indonesia. Pemesanan langsung
              via WhatsApp dengan konfirmasi ketersediaan, karantina, dan jadwal pengiriman.
            </p>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>Navigasi</div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: 13.5,
                color: 'var(--mrkoi-muted)',
              }}
            >
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
              <Link href="/inquiry">Keranjang Inquiry</Link>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>Kontak Penjualan</div>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5, marginBottom: 10 }}>
              Blitar, Jawa Timur, Indonesia
              <br />
              WhatsApp: +{waNumber}
            </p>
            <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-btn-wa">
              <MessageCircle size={15} />
              <span>Chat WhatsApp</span>
            </a>
          </div>
        </div>

        <div
          className="mrkoi-container"
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid var(--mrkoi-border)',
            fontSize: 12.5,
            color: 'var(--mrkoi-muted)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span>© {new Date().getFullYear()} MR KOI Blitar.</span>
          <Link href="/admin/login">Panel Admin</Link>
        </div>
      </footer>

      <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-floating-wa">
        <MessageCircle size={18} />
        <span>Chat WhatsApp</span>
      </a>
    </div>
  )
}
