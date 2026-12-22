import { Link } from '@adonisjs/inertia/react'
import { usePage } from '@inertiajs/react'
import { Eye, MessageCircle, Package, Plus, X } from 'lucide-react'
import { useState } from 'react'
import {
  clearCustomerProfile,
  getSavedCustomerProfile,
  saveCustomerProfile,
} from '../lib/customer_profile.js'
import { formatRupiah } from '../lib/format.js'
import { buildThermalWhatsAppMessage } from '../lib/wa_receipt.js'
import { useLang } from '../lib/i18n.js'
import { trackItemClick } from '../lib/track_click.js'

export type ProductCardItem = {
  id: number
  code: string
  slug: string
  name: string
  category: 'pakan' | 'obat' | 'aksesoris'
  brand: string | null
  unitLabel: string | null
  stock: number
  priceAmount: number
  status: 'available' | 'out_of_stock' | 'draft'
  isFeatured: boolean
  imagePath: string | null
  description: string | null
  clickCount?: number
}

export function formatProductCategory(category: ProductCardItem['category']) {
  if (category === 'pakan') return 'Pakan'
  if (category === 'obat') return 'Obat-obatan'
  return 'Aksesoris'
}

export default function ProductCard({ item }: { item: ProductCardItem }) {
  const { site } = usePage<{ site?: { whatsappNumber: string } }>().props
  const [modalOpen, setModalOpen] = useState(false)
  const [extraClicks, setExtraClicks] = useState(0)
  const { t } = useLang()
  const displayClicks = (item.clickCount ?? 0) + extraClicks

  const saved = getSavedCustomerProfile()
  const [customerName, setCustomerName] = useState(saved.customerName)
  const [customerWhatsapp, setCustomerWhatsapp] = useState(saved.customerWhatsapp)
  const [shippingDestination, setShippingDestination] = useState(saved.shippingDestination)
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')

  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const isAvailable = item.status === 'available' && item.stock > 0

  const handleOrderWa = (e: React.FormEvent) => {
    e.preventDefault()
    saveCustomerProfile({ customerName, customerWhatsapp, shippingDestination })
    const total = item.priceAmount * qty
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const productUrl = origin ? `${origin}/produk/${item.slug}` : ''
    const message = buildThermalWhatsAppMessage({
      previewUrl: productUrl,
      heading: 'ORDER PRODUK KOI',
      items: [
        {
          code: item.code,
          name: item.name,
          spec: `${formatProductCategory(item.category)}${item.unitLabel ? ` (${item.unitLabel})` : ''}`,
          qty,
          unitPrice: item.priceAmount,
          subtotal: total,
        },
      ],
      totalAmount: total,
      customerName,
      customerWhatsapp,
      shippingDestination,
      note,
      footerLine: 'Mohon konfirmasi stok & ongkir. Terima kasih!',
    })

    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setModalOpen(false)
  }

  return (
    <>
      <article className="mrkoi-card">
        <Link href={`/produk/${item.slug}`} className="mrkoi-card-media">
          <span
            className="mrkoi-badge-champ"
            style={{
              background:
                item.category === 'pakan'
                  ? 'rgba(225, 29, 72, 0.92)'
                  : item.category === 'obat'
                    ? 'rgba(14, 165, 233, 0.92)'
                    : 'rgba(217, 119, 6, 0.92)',
              color: '#fff',
            }}
          >
            {formatProductCategory(item.category)}
          </span>
          {item.imagePath ? (
            <img
              src={item.imagePath}
              alt={item.name}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                color: 'rgba(255,255,255,0.65)',
                fontSize: 12,
              }}
            >
              <Package size={28} />
              <span>[{item.code}]</span>
            </div>
          )}
        </Link>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 8,
          }}
        >
          <Link href={`/produk/${item.slug}`} className="mrkoi-card-title">
            {item.name}
          </Link>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: isAvailable ? 'var(--mrkoi-green)' : '#ef4444',
              whiteSpace: 'nowrap',
            }}
          >
            ● {isAvailable ? `${t('Stok', 'Stock')} ${item.stock}` : t('Habis', 'Out of Stock')}
          </span>
        </div>

        <div className="mrkoi-card-meta">
          {[item.brand || formatProductCategory(item.category), item.unitLabel]
            .filter(Boolean)
            .join(' • ')}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginTop: 6,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 11.5,
              color: 'var(--mrkoi-muted)',
              fontWeight: 600,
            }}
          >
            <Eye size={12} />
            <span>
              {displayClicks.toLocaleString('id-ID')} {t('klik', 'clicks')}
            </span>
          </span>
        </div>

        <div className="mrkoi-card-foot">
          <div>
            <div className="mrkoi-price-label">{t('Harga', 'Price')}</div>
            <div className="mrkoi-price">{formatRupiah(item.priceAmount)}</div>
          </div>

          <div className="mrkoi-card-actions">
            <Link href={`/produk/${item.slug}`} className="mrkoi-btn-detail">
              {t('Detail →', 'Details →')}
            </Link>
            <button
              type="button"
              className="mrkoi-btn-plus"
              aria-label={`Pesan ${item.name}`}
              disabled={!isAvailable}
              onClick={() => {
                trackItemClick('product', item.id)
                setExtraClicks((c) => c + 1)
                setModalOpen(true)
              }}
              title={isAvailable ? 'Pesan Produk via WhatsApp' : 'Stok Habis'}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </article>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false)
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(0,0,0,0.78)',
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
              maxWidth: 460,
              maxHeight: '92vh',
              overflowY: 'auto',
              background: '#121215',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: 18,
              padding: 20,
              color: '#f5f5f5',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <strong style={{ fontSize: 16 }}>Pesan Produk Koi</strong>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ color: '#a1a1aa', padding: 4 }}
                aria-label="Tutup pop-up"
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 12,
                padding: 12,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                marginBottom: 14,
              }}
            >
              {item.imagePath ? (
                <img
                  src={item.imagePath}
                  alt={item.name}
                  style={{
                    width: 72,
                    height: 72,
                    objectFit: 'contain',
                    borderRadius: 8,
                    background: '#0b0b0d',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 8,
                    background: '#0b0b0d',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#71717a',
                  }}
                >
                  <Package size={24} />
                </div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: '#a1a1aa' }}>
                  [{item.code}] {formatProductCategory(item.category)}
                </div>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{item.name}</div>
                <div style={{ fontSize: 13, color: '#f43f5e', fontWeight: 700, marginTop: 4 }}>
                  {formatRupiah(item.priceAmount)} {item.unitLabel ? `/ ${item.unitLabel}` : ''}
                </div>
              </div>
            </div>

            <form
              onSubmit={handleOrderWa}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: 10 }}>
                <div>
                  <label
                    style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 4 }}
                  >
                    Jumlah
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, item.stock)}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    style={{
                      width: '100%',
                      background: '#1a1a1d',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      borderRadius: 10,
                      padding: '8px 10px',
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 4 }}
                  >
                    Nama Pembeli *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    style={{
                      width: '100%',
                      background: '#1a1a1d',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      borderRadius: 10,
                      padding: '8px 12px',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 4 }}
                >
                  Nomor WhatsApp *
                </label>
                <input
                  required
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  style={{
                    width: '100%',
                    background: '#1a1a1d',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '8px 12px',
                  }}
                />
              </div>

              <div>
                <label
                  style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 4 }}
                >
                  Alamat / Kota Pengiriman *
                </label>
                <input
                  required
                  value={shippingDestination}
                  onChange={(e) => setShippingDestination(e.target.value)}
                  placeholder="Kota tujuan atau alamat lengkap"
                  style={{
                    width: '100%',
                    background: '#1a1a1d',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '8px 12px',
                  }}
                />
              </div>

              <div>
                <label
                  style={{ fontSize: 12, color: '#a1a1aa', display: 'block', marginBottom: 4 }}
                >
                  Catatan (Opsional)
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Misal: kirim via J&T / Cargo"
                  style={{
                    width: '100%',
                    background: '#1a1a1d',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '8px 12px',
                  }}
                />
              </div>

              {(saved.customerName || saved.customerWhatsapp) && (
                <button
                  type="button"
                  onClick={() => {
                    clearCustomerProfile()
                    setCustomerName('')
                    setCustomerWhatsapp('')
                    setShippingDestination('')
                  }}
                  style={{
                    alignSelf: 'flex-start',
                    fontSize: 11.5,
                    color: '#a1a1aa',
                    textDecoration: 'underline',
                  }}
                >
                  Hapus data tersimpan di perangkat
                </button>
              )}

              <button
                type="submit"
                className="mrkoi-btn-wa"
                style={{
                  justifyContent: 'center',
                  marginTop: 4,
                  width: '100%',
                  padding: '11px 16px',
                }}
              >
                <MessageCircle size={17} />
                <span>Pesan via WhatsApp ({formatRupiah(item.priceAmount * qty)})</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
