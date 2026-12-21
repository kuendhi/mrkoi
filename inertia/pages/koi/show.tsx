import { Head, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { MessageCircle, Plus, Share2, Trophy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import PublicLayout from '../../components/mrkoi_layout.js'
import KoiCard from '../../components/koi_card.js'
import type { KoiCardItem } from '../../components/koi_card.js'
import { addToCart } from '../../lib/cart.js'
import { formatRupiah, formatSex, formatStatus } from '../../lib/format.js'

type KoiMedia = {
  id: number
  type: 'photo' | 'video'
  filePath: string | null
  videoUrl: string | null
  altText: string | null
  isPrimary: boolean
}

type ChampionItem = {
  id: number
  title: string
  eventName: string
  year: number
  location: string
}

type KoiDetail = KoiCardItem & {
  varietySlug: string
  ageMonths: number | null
  breeder: string | null
  bloodline: string | null
  description: string | null
  media: KoiMedia[]
  champions: ChampionItem[]
}

type ShowProps = {
  koi: KoiDetail
  related: KoiCardItem[]
}

export default function KoiShow({ koi, related }: ShowProps) {
  const { site } = usePage<{
    site?: { name: string; whatsappNumber: string }
  }>().props

  const photos = koi.media.filter((m) => m.type === 'photo' && m.filePath)
  const [selectedIdx, setSelectedIdx] = useState(0)
  const activePhoto = photos[selectedIdx]?.filePath ?? koi.primaryPhotoUrl

  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const pageUrl = typeof window !== 'undefined' ? window.location.href : `/koi/${koi.slug}`
  const waText = `Halo MR KOI Blitar, saya tertarik dengan koi berikut:\n\n[${koi.code}] ${koi.name}\nVarietas: ${koi.varietyName}\nUkuran: ${koi.sizeCm} cm\nJenis Kelamin: ${formatSex(koi.sex)}\nHarga: ${formatRupiah(koi.priceAmount)}\nLink: ${pageUrl}\n\nApakah masih tersedia?`
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`

  const isAvailable = koi.status === 'available'

  const handleAddToCart = () => {
    const res = addToCart(koi.id)
    if (res.added) {
      toast.success(`${koi.name} ditambahkan ke keranjang inquiry.`)
    } else {
      toast.info(res.reason)
    }
  }

  const handleCopyLink = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Tautan koi disalin.')
    }
  }

  return (
    <PublicLayout activePath="/available-koi">
      <Head title={`${koi.name} (${koi.sizeCm} cm) — MR KOI Blitar`} />

      <section className="mrkoi-container" style={{ paddingTop: 28, paddingBottom: 60 }}>
        <nav
          aria-label="Breadcrumb"
          style={{ fontSize: 13, color: 'var(--mrkoi-muted)', marginBottom: 20 }}
        >
          <Link href="/">Beranda</Link> / <Link href="/available-koi">Koi Tersedia</Link> /{' '}
          <span style={{ color: 'var(--mrkoi-text)' }}>{koi.name}</span>
        </nav>

        <div className="mrkoi-hero" style={{ paddingTop: 0, alignItems: 'start' }}>
          <div>
            <div
              className="mrkoi-card-media"
              style={{
                borderRadius: 18,
                border: '1px solid var(--mrkoi-border)',
                marginBottom: 12,
              }}
            >
              {(Boolean(koi.isChampion) || Boolean(koi.championBadge)) && (
                <span className="mrkoi-badge-champ">
                  {(koi.championBadge || 'JUARA').toUpperCase()}
                </span>
              )}
              {activePhoto ? (
                <img
                  src={activePhoto}
                  alt={koi.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>[Contoh Foto {koi.code}]</span>
              )}
            </div>

            {photos.length > 1 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {photos.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      width: 68,
                      height: 82,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border:
                        idx === selectedIdx
                          ? '2px solid var(--mrkoi-red)'
                          : '1px solid var(--mrkoi-border)',
                    }}
                  >
                    <img
                      src={m.filePath ?? ''}
                      alt={m.altText ?? koi.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 18,
              padding: 28,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: 'var(--mrkoi-muted)',
                }}
              >
                KODE: {koi.code}
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color:
                    koi.status === 'available'
                      ? 'var(--mrkoi-green)'
                      : koi.status === 'reserved'
                        ? '#f59e0b'
                        : '#ef4444',
                }}
              >
                ● {formatStatus(koi.status)}
              </span>
            </div>

            <h1 className="mrkoi-section-title" style={{ marginTop: 10 }}>
              {koi.name}
            </h1>

            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: 'var(--mrkoi-red-bright)',
                marginTop: 8,
              }}
            >
              {formatRupiah(koi.priceAmount)}
            </div>

            <div
              style={{
                marginTop: 20,
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 12,
                padding: 16,
                borderRadius: 12,
                background: 'var(--mrkoi-surface-2)',
                border: '1px solid var(--mrkoi-border)',
                fontSize: 13.5,
              }}
            >
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 12 }}>Varietas</div>
                <strong>{koi.varietyName}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 12 }}>Ukuran</div>
                <strong>{koi.sizeCm} cm</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 12 }}>Jenis Kelamin</div>
                <strong>{formatSex(koi.sex)}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 12 }}>Umur</div>
                <strong>{koi.ageMonths ? `${koi.ageMonths} bulan` : '-'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 12 }}>Breeder</div>
                <strong>{koi.breeder || 'MR KOI BLITAR'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--mrkoi-muted)', fontSize: 12 }}>Bloodline</div>
                <strong>{koi.bloodline || '-'}</strong>
              </div>
            </div>

            {koi.description && (
              <p style={{ marginTop: 18, color: 'var(--mrkoi-muted)', lineHeight: 1.65 }}>
                {koi.description}
              </p>
            )}

            {koi.champions.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
                  Prestasi Terkait
                </div>
                {koi.champions.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13.5,
                      color: 'var(--mrkoi-gold)',
                      marginBottom: 4,
                    }}
                  >
                    <Trophy size={14} />
                    <span>
                      {c.title} — {c.eventName} ({c.year}, {c.location})
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {isAvailable ? (
                <>
                  <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-btn-primary">
                    <MessageCircle size={17} />
                    <span>Tanya via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="mrkoi-pill"
                    style={{
                      color: '#fff',
                      padding: '12px 18px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Plus size={16} />
                    <span>Tambah ke Inquiry</span>
                  </button>
                </>
              ) : (
                <>
                  <div
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: 12,
                      background: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      fontSize: 13.5,
                    }}
                  >
                    Koi ini berstatus <strong>{formatStatus(koi.status)} (SOLD)</strong> — tidak
                    dapat dibeli langsung, namun Anda tetap bisa mengirim inquiry untuk menanyakan
                    ikan serupa.
                  </div>
                  <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-btn-primary">
                    <MessageCircle size={17} />
                    <span>Kirim Inquiry via WhatsApp</span>
                  </a>
                </>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="mrkoi-pill"
                style={{
                  color: '#fff',
                  padding: '12px 16px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Share2 size={15} />
                <span>Salin Tautan</span>
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section style={{ marginTop: 52 }}>
            <h2 className="mrkoi-section-title" style={{ marginBottom: 20 }}>
              Koi Sevarietas <span>Lainnya</span>
            </h2>
            <div className="mrkoi-grid">
              {related.map((item) => (
                <KoiCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </section>
    </PublicLayout>
  )
}
