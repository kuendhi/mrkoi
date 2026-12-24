import { Head, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Maximize2, MessageCircle, Play, Plus, Share2, Trophy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import PublicLayout from '../../components/mrkoi_layout.js'
import KoiCard from '../../components/koi_card.js'
import type { KoiCardItem } from '../../components/koi_card.js'
import SocialShareButtons from '../../components/social_share_buttons.js'
import { addToCart } from '../../lib/cart.js'
import { formatRupiah, formatSex, formatStatus } from '../../lib/format.js'
import { translatePhrase, useLang } from '../../lib/i18n.js'
import { sendGoogleAdsItemConversion } from '../../lib/track_click.js'
import { buildThermalWhatsAppMessage } from '../../lib/wa_receipt.js'
import { extractYoutubeId, getYoutubeEmbedUrl, getYoutubeThumbnail } from '../../lib/youtube.js'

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
  const { lang } = useLang()

  const photos = koi.media.filter((m) => m.type === 'photo' && m.filePath)
  const videoItem = koi.media.find((m) => m.type === 'video' && m.videoUrl)
  const youtubeId = extractYoutubeId(videoItem?.videoUrl)

  type GalleryEntry =
    | { kind: 'photo'; id: number; src: string; alt: string }
    | { kind: 'video'; id: number; youtubeId: string; thumb: string }

  const galleryItems: GalleryEntry[] = [
    ...photos.map((p) => ({
      kind: 'photo' as const,
      id: p.id,
      src: p.filePath as string,
      alt: p.altText ?? koi.name,
    })),
    ...(youtubeId && videoItem
      ? [
          {
            kind: 'video' as const,
            id: videoItem.id,
            youtubeId,
            thumb: getYoutubeThumbnail(youtubeId),
          },
        ]
      : []),
  ]

  const [selectedIdx, setSelectedIdx] = useState(0)
  const [playingInline, setPlayingInline] = useState(false)
  const [expandedVideoOpen, setExpandedVideoOpen] = useState(false)

  useEffect(() => {
    sendGoogleAdsItemConversion('koi', koi.id)
  }, [koi.id])
  const activeEntry = galleryItems[selectedIdx] ?? galleryItems[0] ?? null
  const activePhoto = activeEntry?.kind === 'photo' ? activeEntry.src : koi.primaryPhotoUrl

  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const pageUrl = typeof window !== 'undefined' ? window.location.href : `/koi/${koi.slug}`
  const waText = buildThermalWhatsAppMessage({
    previewUrl: pageUrl,
    heading: 'INQUIRY KOI',
    items: [
      {
        code: koi.code,
        name: koi.name,
        spec: `${koi.varietyName} • ${koi.sizeCm} cm • ${formatSex(koi.sex)}`,
        unitPrice: koi.priceAmount,
        subtotal: koi.priceAmount,
      },
    ],
    totalAmount: koi.priceAmount,
    footerLine: 'Apakah koi ini masih tersedia? Terima kasih!',
  })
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
              {koi.status === 'sold' && <span className="mrkoi-sold-ribbon">SOLD</span>}
              {activeEntry?.kind === 'video' ? (
                playingInline ? (
                  <>
                    <iframe
                      src={getYoutubeEmbedUrl(activeEntry.youtubeId, true)}
                      title={`Video ${koi.name}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', border: 0 }}
                    />
                    <button
                      type="button"
                      onClick={() => setExpandedVideoOpen(true)}
                      aria-label="Perbesar video"
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: 'rgba(15, 23, 42, 0.85)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 600,
                        border: '1px solid rgba(255,255,255,0.2)',
                      }}
                    >
                      <Maximize2 size={13} />
                      <span>Perbesar</span>
                    </button>
                  </>
                ) : (
                  <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                    <img
                      src={activeEntry.thumb}
                      alt={`Thumbnail Video ${koi.name}`}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    <button
                      type="button"
                      onClick={() => setPlayingInline(true)}
                      aria-label={`Putar video ${koi.name}`}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        margin: 'auto',
                        width: 68,
                        height: 68,
                        borderRadius: '999px',
                        background: 'rgba(220, 38, 38, 0.92)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
                        border: '2px solid rgba(255,255,255,0.85)',
                        cursor: 'pointer',
                      }}
                    >
                      <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedVideoOpen(true)}
                      aria-label="Perbesar video"
                      style={{
                        position: 'absolute',
                        bottom: 12,
                        right: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '6px 11px',
                        borderRadius: 8,
                        background: 'rgba(15, 23, 42, 0.85)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 600,
                        border: '1px solid rgba(255,255,255,0.2)',
                        cursor: 'pointer',
                      }}
                    >
                      <Maximize2 size={13} />
                      <span>Perbesar</span>
                    </button>
                  </div>
                )
              ) : activePhoto ? (
                <img
                  src={activePhoto}
                  alt={koi.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>[Contoh Foto {koi.code}]</span>
              )}
            </div>

            {(Boolean(koi.isChampion) || Boolean(koi.championBadge)) && (
              <div className="mrkoi-gold-ribbon" style={{ marginTop: 0, marginBottom: 12 }}>
                <span>{translatePhrase(koi.championBadge || 'JUARA', lang).toUpperCase()}</span>
              </div>
            )}

            {galleryItems.length > 1 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {galleryItems.map((entry, idx) => (
                  <button
                    key={`${entry.kind}-${entry.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx)
                      setPlayingInline(false)
                    }}
                    style={{
                      position: 'relative',
                      width: 68,
                      height: 82,
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: '#062140',
                      border:
                        idx === selectedIdx
                          ? '2px solid var(--mrkoi-red)'
                          : '1px solid var(--mrkoi-border)',
                    }}
                  >
                    <img
                      src={entry.kind === 'photo' ? entry.src : entry.thumb}
                      alt={entry.kind === 'photo' ? entry.alt : `Video ${koi.name}`}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    {entry.kind === 'video' && (
                      <span
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'rgba(0,0,0,0.38)',
                          color: '#fff',
                        }}
                      >
                        <Play size={18} fill="currentColor" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {expandedVideoOpen && youtubeId && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`Video ${koi.name}`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setExpandedVideoOpen(false)
                }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 90,
                  background: 'rgba(0,0,0,0.86)',
                  backdropFilter: 'blur(6px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 16,
                }}
              >
                <div style={{ width: '100%', maxWidth: 880, position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setExpandedVideoOpen(false)}
                    aria-label="Tutup video"
                    style={{
                      position: 'absolute',
                      top: -40,
                      right: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <X size={18} />
                    <span>Tutup</span>
                  </button>
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '16 / 9',
                      borderRadius: 14,
                      overflow: 'hidden',
                      background: '#000',
                      boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
                    }}
                  >
                    <iframe
                      src={getYoutubeEmbedUrl(youtubeId, true)}
                      title={`Video ${koi.name}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', border: 0 }}
                    />
                  </div>
                </div>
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
                KODE: {koi.code} • {(koi.clickCount ?? 0).toLocaleString('id-ID')} VIEW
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

            <SocialShareButtons
              title={`[${koi.code}] ${koi.name} (${koi.varietyName})`}
              description={`${koi.sizeCm} cm • ${formatSex(koi.sex)} • ${formatRupiah(koi.priceAmount)}`}
            />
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
