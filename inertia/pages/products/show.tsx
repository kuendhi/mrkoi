import { Head, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { ArrowLeft, MessageCircle, Package } from 'lucide-react'
import { useEffect, useState } from 'react'
import PublicLayout from '../../components/mrkoi_layout.js'
import ProductCard, {
  formatProductCategory,
  type ProductCardItem,
} from '../../components/product_card.js'
import SocialShareButtons from '../../components/social_share_buttons.js'
import { getSavedCustomerProfile, saveCustomerProfile } from '../../lib/customer_profile.js'
import { formatRupiah } from '../../lib/format.js'
import { sendGoogleAdsItemConversion } from '../../lib/track_click.js'
import { buildThermalWhatsAppMessage } from '../../lib/wa_receipt.js'

type Props = {
  product: ProductCardItem
  related: ProductCardItem[]
}

export default function ProductShow({ product, related }: Props) {
  const { site } = usePage<{ site?: { whatsappNumber: string } }>().props
  const saved = getSavedCustomerProfile()
  const [qty, setQty] = useState(1)
  const [customerName, setCustomerName] = useState(saved.customerName)
  const [customerWhatsapp, setCustomerWhatsapp] = useState(saved.customerWhatsapp)
  const [shippingDestination, setShippingDestination] = useState(saved.shippingDestination)

  useEffect(() => {
    sendGoogleAdsItemConversion('product', product.id)
  }, [product.id])

  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const isAvailable = product.status === 'available' && product.stock > 0

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault()
    saveCustomerProfile({ customerName, customerWhatsapp, shippingDestination })
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const productUrl = origin ? `${origin}/produk/${product.slug}` : ''
    const total = product.priceAmount * qty
    const message = buildThermalWhatsAppMessage({
      previewUrl: productUrl,
      heading: 'ORDER PRODUK KOI',
      items: [
        {
          code: product.code,
          name: product.name,
          spec: formatProductCategory(product.category),
          qty,
          unitPrice: product.priceAmount,
          subtotal: total,
        },
      ],
      totalAmount: total,
      customerName,
      customerWhatsapp,
      shippingDestination,
      footerLine: 'Mohon konfirmasi stok & ongkir. Terima kasih!',
    })

    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  return (
    <PublicLayout activePath="/produk">
      <Head title={`${product.name} - MR KOI Blitar`} />

      <section className="mrkoi-container mrkoi-section">
        <Link
          href="/produk"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--mrkoi-muted)',
            fontSize: 13.5,
            marginBottom: 20,
          }}
        >
          <ArrowLeft size={15} />
          Kembali ke Katalog Pakan & Aksesoris
        </Link>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 28,
            alignItems: 'start',
          }}
        >
          <div
            style={{
              borderRadius: 18,
              border: '1px solid var(--mrkoi-border)',
              background: '#0b0b0d',
              aspectRatio: '1 / 1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              padding: 16,
            }}
          >
            {product.imagePath ? (
              <img
                src={product.imagePath}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
                <Package size={48} style={{ margin: '0 auto 8px' }} />
                <div>[{product.code}] Belum ada foto</div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="mrkoi-pill is-active" style={{ padding: '4px 12px', fontSize: 12 }}>
                {formatProductCategory(product.category)}
              </span>
              <span style={{ fontSize: 12.5, color: 'var(--mrkoi-muted)' }}>
                Kode: {product.code} • {(product.clickCount ?? 0).toLocaleString('id-ID')} View
              </span>
            </div>

            <h1 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2 }}>{product.name}</h1>

            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--mrkoi-red-bright)' }}>
              {formatRupiah(product.priceAmount)}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
                padding: 14,
                borderRadius: 14,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--mrkoi-border)',
                fontSize: 13,
              }}
            >
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 11 }}>Merek</div>
                <strong>{product.brand || '-'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 11 }}>Kemasan / Ukuran</div>
                <strong>{product.unitLabel || '-'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 11 }}>Stok</div>
                <strong style={{ color: isAvailable ? 'var(--mrkoi-green)' : '#ef4444' }}>
                  {isAvailable ? `${product.stock} tersedia` : 'Habis'}
                </strong>
              </div>
            </div>

            {product.description && (
              <p style={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.6, fontSize: 14.5 }}>
                {product.description}
              </p>
            )}

            <form
              onSubmit={handleOrder}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                padding: 16,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--mrkoi-border)',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden',
              }}
            >
              <strong style={{ fontSize: 15 }}>Pesan Langsung via WhatsApp</strong>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '84px minmax(0, 1fr)',
                  gap: 10,
                  width: '100%',
                  minWidth: 0,
                }}
              >
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, product.stock)}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  aria-label="Jumlah"
                  style={{
                    width: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    background: '#161619',
                    border: '1px solid var(--mrkoi-border)',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '9px 10px',
                  }}
                />
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Lengkap *"
                  style={{
                    width: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    background: '#161619',
                    border: '1px solid var(--mrkoi-border)',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '9px 12px',
                  }}
                />
              </div>
              <input
                required
                value={customerWhatsapp}
                onChange={(e) => setCustomerWhatsapp(e.target.value)}
                placeholder="Nomor WhatsApp *"
                style={{
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  background: '#161619',
                  border: '1px solid var(--mrkoi-border)',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '9px 12px',
                }}
              />
              <input
                required
                value={shippingDestination}
                onChange={(e) => setShippingDestination(e.target.value)}
                placeholder="Alamat / Kota Pengiriman *"
                style={{
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  background: '#161619',
                  border: '1px solid var(--mrkoi-border)',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '9px 12px',
                }}
              />
              <button
                type="submit"
                disabled={!isAvailable}
                className="mrkoi-btn-wa"
                style={{ justifyContent: 'center', padding: '12px 16px' }}
              >
                <MessageCircle size={18} />
                <span>
                  {isAvailable
                    ? `Pesan Sekarang (${formatRupiah(product.priceAmount * qty)})`
                    : 'Stok Sedang Habis'}
                </span>
              </button>
            </form>

            <SocialShareButtons
              title={`[${product.code}] ${product.name}`}
              description={`${formatProductCategory(product.category)} • ${formatRupiah(product.priceAmount)}`}
            />
          </div>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: 48 }}>
            <h2 className="mrkoi-section-title" style={{ marginBottom: 18 }}>
              Produk <span>Terkait</span>
            </h2>
            <div className="mrkoi-grid">
              {related.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
