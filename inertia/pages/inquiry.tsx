import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { CheckCircle2, Copy, MessageCircle, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import PublicLayout from '../components/mrkoi_layout.js'
import { clearCart, getCartIds, removeFromCart } from '../lib/cart.js'
import {
  clearCustomerProfile,
  getSavedCustomerProfile,
  saveCustomerProfile,
} from '../lib/customer_profile.js'
import { formatRupiah, formatSex, formatStatus } from '../lib/format.js'

type VerifiedItem = {
  id: number
  code: string
  slug: string
  name: string
  varietyName: string
  sizeCm: number
  sex: 'female' | 'male' | 'unknown'
  priceAmount: number
  status: 'available' | 'reserved' | 'sold'
  primaryPhotoUrl: string | null
  isAvailable: boolean
}

type InquirySuccess = {
  code: string
  subtotalAmount: number
  whatsappUrl: string
  message: string
}

function getCsrfToken(): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

export default function InquiryPage() {
  const initialProfile = getSavedCustomerProfile()
  const [items, setItems] = useState<VerifiedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [customerName, setCustomerName] = useState(initialProfile.customerName)
  const [customerWhatsapp, setCustomerWhatsapp] = useState(initialProfile.customerWhatsapp)
  const [shippingDestination, setShippingDestination] = useState(initialProfile.shippingDestination)
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('')
  const [success, setSuccess] = useState<InquirySuccess | null>(null)
  const hasSaved = Boolean(
    initialProfile.customerName ||
    initialProfile.customerWhatsapp ||
    initialProfile.shippingDestination
  )

  const loadCart = async () => {
    const ids = getCartIds()
    if (ids.length === 0) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/inquiry/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': getCsrfToken(),
        },
        body: JSON.stringify({ koiIds: ids }),
      })
      const data = (await res.json()) as { items?: VerifiedItem[] }
      setItems(data.items ?? [])
    } catch {
      toast.error('Gagal memverifikasi keranjang.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const ids = getCartIds()
    if (ids.length === 0) {
      Promise.resolve().then(() => {
        if (active) {
          setItems([])
          setLoading(false)
        }
      })
      return () => {
        active = false
      }
    }
    fetch('/inquiry/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-XSRF-TOKEN': getCsrfToken(),
      },
      body: JSON.stringify({ koiIds: ids }),
    })
      .then((res) => res.json() as Promise<{ items?: VerifiedItem[] }>)
      .then((data) => {
        if (active) setItems(data.items ?? [])
      })
      .catch(() => {
        if (active) toast.error('Gagal memverifikasi keranjang.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleRemove = (id: number) => {
    removeFromCart(id)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const availableItems = items.filter((item) => item.isAvailable)
  const unavailableItems = items.filter((item) => !item.isAvailable)
  const subtotal = availableItems.reduce((sum, item) => sum + item.priceAmount, 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (availableItems.length === 0) {
      toast.error('Tidak ada koi tersedia untuk dikirim.')
      return
    }
    if (unavailableItems.length > 0) {
      toast.error('Hapus koi yang sudah dipesan/terjual terlebih dahulu.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': getCsrfToken(),
        },
        body: JSON.stringify({
          source: 'cart',
          customerName,
          customerWhatsapp,
          shippingDestination,
          note,
          website,
          koiIds: availableItems.map((i) => i.id),
        }),
      })
      const data = (await res.json()) as InquirySuccess & { message?: string }
      if (!res.ok) {
        toast.error(data.message || 'Gagal membuat inquiry.')
        await loadCart()
        return
      }
      saveCustomerProfile({ customerName, customerWhatsapp, shippingDestination })
      clearCart()
      setItems([])
      setSuccess(data)
      window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer')
    } catch {
      toast.error('Terjadi kesalahan jaringan.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'var(--mrkoi-surface-2)',
    border: '1px solid var(--mrkoi-border)',
    color: 'var(--mrkoi-text)',
    borderRadius: 10,
    padding: '10px 12px',
    fontSize: 14,
  }

  return (
    <PublicLayout activePath="/inquiry">
      <Head title="Keranjang Inquiry — MR KOI Blitar" />

      <section className="mrkoi-container mrkoi-section">
        <h1 className="mrkoi-section-title" style={{ marginBottom: 20 }}>
          Keranjang <span>Inquiry</span>
        </h1>

        {success ? (
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid rgba(34, 197, 94, 0.45)',
              borderRadius: 16,
              padding: 28,
              maxWidth: 680,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: 'var(--mrkoi-green)',
              }}
            >
              <CheckCircle2 size={24} />
              <h2 style={{ fontSize: 20 }}>Inquiry Tercatat ({success.code})</h2>
            </div>
            <p style={{ color: 'var(--mrkoi-muted)', marginTop: 10, lineHeight: 1.6 }}>
              Total estimasi: <strong>{formatRupiah(success.subtotalAmount)}</strong>. Jika jendela
              WhatsApp tidak terbuka otomatis, gunakan tombol di bawah ini.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              <a
                href={success.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mrkoi-btn-primary"
              >
                <MessageCircle size={17} />
                <span>Buka WhatsApp</span>
              </a>
              <button
                type="button"
                className="mrkoi-pill"
                style={{ color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={async () => {
                  await navigator.clipboard.writeText(success.message)
                  toast.success('Pesan inquiry disalin.')
                }}
              >
                <Copy size={15} />
                <span>Salin Pesan</span>
              </button>
              <Link href="/available-koi" className="mrkoi-pill" style={{ color: '#fff' }}>
                Kembali ke Katalog
              </Link>
            </div>
          </div>
        ) : loading ? (
          <p style={{ color: 'var(--mrkoi-muted)' }}>Memeriksa ketersediaan koi...</p>
        ) : items.length === 0 ? (
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 36,
              textAlign: 'center',
            }}
          >
            <p style={{ color: 'var(--mrkoi-muted)', marginBottom: 16 }}>
              Keranjang inquiry Anda masih kosong.
            </p>
            <Link href="/available-koi" className="mrkoi-btn-primary">
              Jelajahi Koi Tersedia →
            </Link>
          </div>
        ) : (
          <div className="mrkoi-hero" style={{ paddingTop: 0, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: 'var(--mrkoi-surface)',
                    border: item.isAvailable
                      ? '1px solid var(--mrkoi-border)'
                      : '1px solid rgba(239, 68, 68, 0.55)',
                    borderRadius: 14,
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}
                  >
                    <Link
                      href={`/koi/${item.slug}`}
                      aria-label={item.name}
                      style={{
                        width: 68,
                        height: 68,
                        flexShrink: 0,
                        borderRadius: 10,
                        overflow: 'hidden',
                        background: 'radial-gradient(circle at center, #0c2340 0%, #07090f 100%)',
                        border: '1px solid var(--mrkoi-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.primaryPhotoUrl ? (
                        <img
                          src={item.primaryPhotoUrl}
                          alt={item.name}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <span style={{ fontSize: 10, color: 'var(--mrkoi-muted)' }}>
                          {item.code}
                        </span>
                      )}
                    </Link>

                    <div style={{ minWidth: 0 }}>
                      <Link href={`/koi/${item.slug}`} style={{ fontWeight: 700, fontSize: 16 }}>
                        [{item.code}] {item.name}
                      </Link>
                      <div style={{ fontSize: 13, color: 'var(--mrkoi-muted)', marginTop: 2 }}>
                        {item.varietyName} • {item.sizeCm} cm • {formatSex(item.sex)}
                      </div>
                      <div
                        style={{
                          marginTop: 6,
                          fontWeight: 700,
                          color: item.isAvailable ? 'var(--mrkoi-red-bright)' : '#ef4444',
                        }}
                      >
                        {item.isAvailable
                          ? formatRupiah(item.priceAmount)
                          : `Tidak tersedia (${formatStatus(item.status)})`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Hapus ${item.name}`}
                    onClick={() => handleRemove(item.id)}
                    style={{
                      padding: 8,
                      borderRadius: 8,
                      border: '1px solid var(--mrkoi-border)',
                      color: 'var(--mrkoi-muted)',
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              style={{
                background: 'var(--mrkoi-surface)',
                border: '1px solid var(--mrkoi-border)',
                borderRadius: 16,
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <h2 style={{ fontSize: 19, fontWeight: 800 }}>Kirim Inquiry ke WhatsApp</h2>
              <div style={{ fontSize: 14, color: 'var(--mrkoi-muted)' }}>
                Subtotal ({availableItems.length} koi):{' '}
                <strong style={{ color: 'var(--mrkoi-red-bright)', fontSize: 18 }}>
                  {formatRupiah(subtotal)}
                </strong>
              </div>

              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
              />

              <div>
                <label
                  htmlFor="customerName"
                  style={{ display: 'block', fontSize: 13, marginBottom: 6 }}
                >
                  Nama Anda
                </label>
                <input
                  id="customerName"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Budi"
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="customerWhatsapp"
                  style={{ display: 'block', fontSize: 13, marginBottom: 6 }}
                >
                  Nomor WhatsApp Anda
                </label>
                <input
                  id="customerWhatsapp"
                  type="text"
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="0812..."
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="shippingDestination"
                  style={{ display: 'block', fontSize: 13, marginBottom: 6 }}
                >
                  Tujuan Pengiriman (Kota / Alamat)
                </label>
                <input
                  id="shippingDestination"
                  type="text"
                  value={shippingDestination}
                  onChange={(e) => setShippingDestination(e.target.value)}
                  placeholder="Contoh: Surabaya, Jawa Timur"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="note" style={{ display: 'block', fontSize: 13, marginBottom: 6 }}>
                  Catatan Tambahan
                </label>
                <textarea
                  id="note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Mohon info ongkir & jadwal kirim."
                  style={inputStyle}
                />
              </div>

              {hasSaved && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 12,
                    color: 'var(--mrkoi-muted)',
                  }}
                >
                  <span>Data terisi otomatis dari perangkat Anda.</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearCustomerProfile()
                      setCustomerName('')
                      setCustomerWhatsapp('')
                      setShippingDestination('')
                      toast.info('Data tersimpan di perangkat dihapus.')
                    }}
                    style={{ color: '#f87171', textDecoration: 'underline' }}
                  >
                    Hapus data
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || availableItems.length === 0 || unavailableItems.length > 0}
                className="mrkoi-btn-primary"
                style={{ justifyContent: 'center' }}
              >
                <MessageCircle size={17} />
                <span>{submitting ? 'Memproses...' : 'Kirim ke WhatsApp'}</span>
              </button>
            </form>
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
