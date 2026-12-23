import { usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import type { PropsWithChildren } from 'react'
import { getCartIds, subscribeCart } from '../lib/cart.js'
import { useLang } from '../lib/i18n.js'
import PwaInstallBanner from './pwa_install_banner.js'
import WaTicketDeskModal from './wa_ticket_desk_modal.js'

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
  const [ticketDeskOpen, setTicketDeskOpen] = useState(false)
  const { lang, setLang, t } = useLang()

  const waNumber = site?.whatsappNumber ?? '6281235693981'

  useEffect(() => {
    const handler = () => setTicketDeskOpen(true)
    window.addEventListener('mrkoi:open-ticket-desk', handler)
    return () => window.removeEventListener('mrkoi:open-ticket-desk', handler)
  }, [])

  const navItems = [
    { href: '/', label: t('Beranda', 'Home') },
    { href: '/available-koi', label: t('Koi Tersedia', 'Available Koi') },
    { href: '/produk', label: t('Pakan & Aksesoris', 'Feed & Accessories') },
    { href: '/champions', label: 'Champions' },
    { href: '/ready-for-champion', label: 'Ready for Champion' },
    { href: '/about', label: t('Tentang', 'About') },
    { href: '/contact', label: t('Kontak', 'Contact') },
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

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              role="group"
              aria-label={t('Pilih bahasa', 'Select language')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: 2,
                borderRadius: 999,
                border: '1px solid var(--mrkoi-border)',
                background: 'rgba(255,255,255,0.04)',
              }}
            >
              <button
                type="button"
                onClick={() => setLang('id')}
                aria-pressed={lang === 'id'}
                style={{
                  border: 0,
                  borderRadius: 999,
                  padding: '5px 8px',
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  cursor: 'pointer',
                  background: lang === 'id' ? 'var(--mrkoi-red)' : 'transparent',
                  color: lang === 'id' ? '#fff' : 'var(--mrkoi-muted)',
                }}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                style={{
                  border: 0,
                  borderRadius: 999,
                  padding: '5px 8px',
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  cursor: 'pointer',
                  background: lang === 'en' ? 'var(--mrkoi-red)' : 'transparent',
                  color: lang === 'en' ? '#fff' : 'var(--mrkoi-muted)',
                }}
              >
                EN
              </button>
            </div>

            <Link
              href="/search"
              aria-label={t('Cari koi', 'Search koi')}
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

            <button
              type="button"
              onClick={() => setTicketDeskOpen(true)}
              className="mrkoi-btn-wa mrkoi-desktop-only"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              <MessageCircle size={16} />
              <span>{t('WhatsApp Kami', 'WhatsApp Us')}</span>
            </button>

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
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                setTicketDeskOpen(true)
              }}
              className="mrkoi-btn-wa"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              <MessageCircle size={16} />
              <span>{t('WhatsApp Kami', 'WhatsApp Us')}</span>
            </button>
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
              {t(
                'Breeder & katalog koi premium dari Blitar, Jawa Timur, Indonesia. Pemesanan langsung via WhatsApp dengan konfirmasi ketersediaan, karantina, dan jadwal pengiriman.',
                'Premium koi breeder & catalog from Blitar, East Java, Indonesia. Direct ordering via WhatsApp with availability confirmation, quarantine, and shipping schedule.'
              )}
            </p>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>
              {t('Navigasi', 'Navigation')}
            </div>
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
              <Link href="/inquiry">{t('Keranjang Inquiry', 'Inquiry Cart')}</Link>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>
              {t('Kontak Penjualan', 'Sales Contact')}
            </div>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5, marginBottom: 10 }}>
              {t('Blitar, Jawa Timur, Indonesia', 'Blitar, East Java, Indonesia')}
              <br />
              WhatsApp: +{waNumber}
            </p>
            <button
              type="button"
              onClick={() => setTicketDeskOpen(true)}
              className="mrkoi-btn-wa"
              style={{ border: 'none', cursor: 'pointer' }}
            >
              <MessageCircle size={15} />
              <span>{t('Chat WhatsApp', 'Chat on WhatsApp')}</span>
            </button>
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

      <button
        type="button"
        onClick={() => setTicketDeskOpen(true)}
        className="mrkoi-floating-wa"
        aria-label={t(
          'Buka Tiket Customer Service WhatsApp',
          'Open WhatsApp Customer Service Ticket'
        )}
        title={t('Customer Service Ticket Desk', 'Customer Service Ticket Desk')}
        style={{ border: 'none', cursor: 'pointer' }}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.51 2 2 6.5 2 12.03c0 1.77.46 3.5 1.34 5.02L2 22l5.09-1.33a10.02 10.02 0 0 0 4.95 1.3h.01c5.53 0 10.03-4.5 10.03-10.03C22.08 6.5 17.57 2 12.04 2zm5.84 14.23c-.25.7-1.44 1.34-2 1.42-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.17 1.43z" />
        </svg>
      </button>

      {ticketDeskOpen && (
        <WaTicketDeskModal onClose={() => setTicketDeskOpen(false)} waNumber={waNumber} />
      )}
    </div>
  )
}
