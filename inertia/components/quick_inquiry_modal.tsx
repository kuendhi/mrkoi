import { CheckCircle2, Copy, MessageCircle, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePage } from '@inertiajs/react'
import { toast } from 'sonner'
import { addToCart } from '../lib/cart.js'
import {
  clearCustomerProfile,
  getSavedCustomerProfile,
  saveCustomerProfile,
} from '../lib/customer_profile.js'
import { formatRupiah, formatSex, formatStatus } from '../lib/format.js'
import type { KoiCardItem } from './koi_card.js'

type Props = {
  item: KoiCardItem
  onClose: () => void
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

export default function QuickInquiryModal({ item, onClose }: Props) {
  const { site } = usePage<{ site?: { whatsappNumber?: string } }>().props
  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const isSoldOnly = item.status !== 'available'

  const initialProfile = getSavedCustomerProfile()
  const [customerName, setCustomerName] = useState(initialProfile.customerName)
  const [customerWhatsapp, setCustomerWhatsapp] = useState(initialProfile.customerWhatsapp)
  const [shippingDestination, setShippingDestination] = useState(initialProfile.shippingDestination)
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<InquirySuccess | null>(null)
  const hasSaved = Boolean(
    initialProfile.customerName ||
    initialProfile.customerWhatsapp ||
    initialProfile.shippingDestination
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const handleAddToCart = () => {
    const res = addToCart(item.id)
    if (res.added) {
      toast.success(`${item.name} dimasukkan ke keranjang inquiry.`)
    } else {
      toast.info(res.reason)
    }
    onClose()
  }

  const handleDirectCheckout = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isSoldOnly) {
      saveCustomerProfile({ customerName, customerWhatsapp, shippingDestination })
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const photoUrl = item.primaryPhotoUrl && origin ? `${origin}${item.primaryPhotoUrl}` : ''
      const pageUrl = origin ? `${origin}/koi/${item.slug}` : ''
      const lines = [
        `Halo MR KOI Blitar, saya melihat koi [${item.code}] ${item.name} berstatus ${formatStatus(item.status)}. Saya ingin inquiry / menanyakan ketersediaan koi serupa:`,
        '',
        photoUrl ? `Foto: ${photoUrl}` : '',
        pageUrl ? `Link: ${pageUrl}` : '',
        `Varietas: ${item.varietyName} • ${item.sizeCm} cm • ${formatSex(item.sex)}`,
        customerName ? `Nama: ${customerName}` : '',
        customerWhatsapp ? `WhatsApp: ${customerWhatsapp}` : '',
        shippingDestination ? `Kota Tujuan: ${shippingDestination}` : '',
        note ? `Catatan: ${note}` : '',
      ].filter(Boolean)

      const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`
      window.open(url, '_blank', 'noopener,noreferrer')
      onClose()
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
          source: 'detail',
          customerName,
          customerWhatsapp,
          shippingDestination,
          note,
          website,
          koiIds: [item.id],
        }),
      })
      const data = (await res.json()) as InquirySuccess & { message?: string }
      if (!res.ok) {
        toast.error(data.message || 'Gagal memproses inquiry.')
        return
      }
      saveCustomerProfile({ customerName, customerWhatsapp, shippingDestination })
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
    background: '#1a1a1d',
    border: '1px solid rgba(255,255,255,0.12)',
    color: '#f5f5f5',
    borderRadius: 10,
    padding: '9px 12px',
    fontSize: 13.5,
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail & Inquiry ${item.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '92vh',
          overflowY: 'auto',
          background: '#121215',
          border: '1px solid rgba(255,255,255,0.14)',
          borderRadius: 18,
          padding: 20,
          color: '#f5f5f5',
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#a1a1aa' }}>
            DETAIL & INQUIRY KOI • {item.code}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pop-up"
            style={{
              width: 32,
              height: 32,
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.14)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f5f5f5',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            background: '#18181c',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: 14,
            padding: 12,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 82,
              height: 102,
              flexShrink: 0,
              borderRadius: 10,
              background: 'linear-gradient(180deg, #0b3c6e 0%, #062140 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {item.primaryPhotoUrl ? (
              <img
                src={item.primaryPhotoUrl}
                alt={item.name}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', textAlign: 'center' }}>
                {item.code}
              </span>
            )}
          </div>

          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 800 }}>{item.name}</div>
            <div style={{ fontSize: 13, color: '#a1a1aa', marginTop: 2 }}>
              {item.varietyName} • {item.sizeCm} cm • {formatSex(item.sex)}
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color:
                  item.status === 'available'
                    ? '#22c55e'
                    : item.status === 'reserved'
                      ? '#f59e0b'
                      : '#ef4444',
                marginTop: 4,
              }}
            >
              ● {formatStatus(item.status)}
              {isSoldOnly ? ' (Hanya Inquiry, tidak dapat dibeli)' : ''}
            </div>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#ff2a47', marginTop: 6 }}>
              {formatRupiah(item.priceAmount)}
            </div>
          </div>
        </div>

        {success ? (
          <div
            style={{
              background: '#18181c',
              border: '1px solid rgba(34, 197, 94, 0.45)',
              borderRadius: 14,
              padding: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#22c55e' }}>
              <CheckCircle2 size={20} />
              <strong>Inquiry Tercatat ({success.code})</strong>
            </div>
            <p style={{ fontSize: 13, color: '#a1a1aa', marginTop: 8, lineHeight: 1.5 }}>
              Jika WhatsApp tidak terbuka otomatis, gunakan tombol di bawah ini.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <a
                href={success.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mrkoi-btn-primary"
                style={{ padding: '10px 16px', fontSize: 13 }}
              >
                <MessageCircle size={15} />
                <span>Buka WhatsApp</span>
              </a>
              <button
                type="button"
                className="mrkoi-pill"
                style={{ color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={async () => {
                  await navigator.clipboard.writeText(success.message)
                  toast.success('Pesan disalin.')
                }}
              >
                <Copy size={14} />
                <span>Salin Pesan</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleDirectCheckout}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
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
                htmlFor={`qi-name-${item.id}`}
                style={{ display: 'block', fontSize: 12.5, marginBottom: 4, color: '#d4d4d8' }}
              >
                Nama Anda
              </label>
              <input
                id={`qi-name-${item.id}`}
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Budi"
                style={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor={`qi-wa-${item.id}`}
                style={{ display: 'block', fontSize: 12.5, marginBottom: 4, color: '#d4d4d8' }}
              >
                Nomor WhatsApp Anda
              </label>
              <input
                id={`qi-wa-${item.id}`}
                type="text"
                value={customerWhatsapp}
                onChange={(e) => setCustomerWhatsapp(e.target.value)}
                placeholder="0812..."
                style={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor={`qi-ship-${item.id}`}
                style={{ display: 'block', fontSize: 12.5, marginBottom: 4, color: '#d4d4d8' }}
              >
                Tujuan Pengiriman (Kota / Alamat)
              </label>
              <input
                id={`qi-ship-${item.id}`}
                type="text"
                value={shippingDestination}
                onChange={(e) => setShippingDestination(e.target.value)}
                placeholder="Contoh: Surabaya, Jawa Timur"
                style={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor={`qi-note-${item.id}`}
                style={{ display: 'block', fontSize: 12.5, marginBottom: 4, color: '#d4d4d8' }}
              >
                Catatan Tambahan
              </label>
              <textarea
                id={`qi-note-${item.id}`}
                rows={2}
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
                  fontSize: 11.5,
                  color: '#a1a1aa',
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

            {isSoldOnly ? (
              <button
                type="submit"
                className="mrkoi-btn-primary"
                style={{
                  width: '100%',
                  padding: '11px 12px',
                  justifyContent: 'center',
                  fontSize: 13.5,
                  marginTop: 6,
                }}
              >
                <MessageCircle size={15} />
                <span>Kirim Inquiry ke WhatsApp</span>
              </button>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  marginTop: 6,
                }}
              >
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="mrkoi-pill"
                  style={{
                    color: '#fff',
                    padding: '11px 12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <ShoppingBag size={15} />
                  <span>Masukkan Keranjang</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mrkoi-btn-primary"
                  style={{
                    padding: '11px 12px',
                    justifyContent: 'center',
                    fontSize: 13.5,
                  }}
                >
                  <MessageCircle size={15} />
                  <span>{submitting ? 'Mengirim...' : 'Checkout WA'}</span>
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  )
}
