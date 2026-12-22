import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PackageCheck,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import PublicLayout from '../components/mrkoi_layout.js'
import { useLang } from '../lib/i18n.js'

type BreederProfileData = {
  eyebrow: string
  titlePrefix: string
  titleHighlight: string
  description: string
  card1Title: string
  card1Desc: string
  card2Title: string
  card2Desc: string
  card3Title: string
  card3Desc: string
  ctaLabel: string
  ctaUrl: string
  galleryTitle: string
  gallerySubtitle: string
}

type AboutPhotoItem = {
  id: number
  imagePath: string
  caption: string
}

type Props = {
  profile: BreederProfileData
  initialPhotos: AboutPhotoItem[]
  totalPhotos: number
  hasMorePhotos: boolean
}

export default function About({
  profile,
  initialPhotos,
  totalPhotos,
  hasMorePhotos: initialHasMore,
}: Props) {
  const { t } = useLang()
  const [photos, setPhotos] = useState<AboutPhotoItem[]>(initialPhotos)
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore)
  const [loadingMore, setLoadingMore] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightboxPhoto, setLightboxPhoto] = useState<AboutPhotoItem | null>(null)

  const dragStartX = useRef<number | null>(null)
  const didDrag = useRef(false)

  const loadNextBatch = useCallback(async () => {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    try {
      const res = await fetch(`/api/about-photos?offset=${photos.length}&limit=5`)
      if (!res.ok) return
      const data = (await res.json()) as {
        items: AboutPhotoItem[]
        hasMore: boolean
      }
      if (data.items?.length) {
        setPhotos((prev) => {
          const seen = new Set(prev.map((p) => p.id))
          const next = data.items.filter((p) => !seen.has(p.id))
          return [...prev, ...next]
        })
      }
      setHasMore(Boolean(data.hasMore))
    } finally {
      setLoadingMore(false)
    }
  }, [hasMore, loadingMore, photos.length])

  const goTo = (nextIdx: number) => {
    if (photos.length === 0) return
    const clamped = Math.max(0, Math.min(photos.length - 1, nextIdx))
    setActiveIdx(clamped)
    if (hasMore && clamped >= photos.length - 2) {
      void loadNextBatch()
    }
  }

  const handlePointerDown = (clientX: number) => {
    dragStartX.current = clientX
    didDrag.current = false
  }

  const handlePointerUp = (clientX: number) => {
    if (dragStartX.current === null) return
    const diff = clientX - dragStartX.current
    dragStartX.current = null
    if (Math.abs(diff) > 36) {
      didDrag.current = true
      if (diff < 0) {
        goTo(activeIdx + 1)
      } else {
        goTo(activeIdx - 1)
      }
    }
  }

  return (
    <PublicLayout activePath="/about">
      <Head title={`${profile.titlePrefix} ${profile.titleHighlight}`} />

      <section className="mrkoi-container mrkoi-section">
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: 'var(--mrkoi-red-bright)',
            textTransform: 'uppercase',
            marginBottom: 6,
          }}
        >
          {profile.eyebrow}
        </div>
        <h1 className="mrkoi-section-title" style={{ marginBottom: 18 }}>
          {profile.titlePrefix} <span>{profile.titleHighlight}</span>
        </h1>
        <p
          style={{
            maxWidth: 760,
            color: 'var(--mrkoi-muted)',
            lineHeight: 1.7,
            marginBottom: 28,
            whiteSpace: 'pre-line',
          }}
        >
          {profile.description}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 18,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <ShieldCheck size={22} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 17, marginTop: 10, marginBottom: 6 }}>{profile.card1Title}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', lineHeight: 1.6 }}>
              {profile.card1Desc}
            </p>
          </div>
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <PackageCheck size={22} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 17, marginTop: 10, marginBottom: 6 }}>{profile.card2Title}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', lineHeight: 1.6 }}>
              {profile.card2Desc}
            </p>
          </div>
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <Award size={22} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 17, marginTop: 10, marginBottom: 6 }}>{profile.card3Title}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', lineHeight: 1.6 }}>
              {profile.card3Desc}
            </p>
          </div>
        </div>

        {/* Realistic 3D Activity Gallery */}
        {photos.length > 0 && (
          <div style={{ marginTop: 18, marginBottom: 36 }}>
            <div className="mrkoi-section-head" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="mrkoi-section-title" style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}>
                  {profile.galleryTitle}
                </h2>
                <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', marginTop: 4 }}>
                  {profile.gallerySubtitle}
                </p>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--mrkoi-muted)', fontWeight: 600 }}>
                {activeIdx + 1} / {totalPhotos || photos.length}
                {loadingMore && (
                  <Loader2
                    size={14}
                    className="animate-spin"
                    style={{ display: 'inline-block', marginLeft: 8, verticalAlign: 'middle' }}
                  />
                )}
              </div>
            </div>

            <div
              onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
              onTouchEnd={(e) => handlePointerUp(e.changedTouches[0].clientX)}
              onMouseDown={(e) => handlePointerDown(e.clientX)}
              onMouseUp={(e) => handlePointerUp(e.clientX)}
              style={{
                position: 'relative',
                height: 'clamp(300px, 52vw, 430px)',
                perspective: '1200px',
                overflow: 'hidden',
                userSelect: 'none',
                touchAction: 'pan-y',
                borderRadius: 20,
                background:
                  'radial-gradient(circle at 50% 50%, rgba(217, 4, 41, 0.12), rgba(10, 10, 14, 0.92) 72%)',
                border: '1px solid var(--mrkoi-border)',
              }}
            >
              {photos.map((photo, idx) => {
                const offset = idx - activeIdx
                const absOffset = Math.abs(offset)
                if (absOffset > 2) return null

                const isCenter = offset === 0
                const translateX = offset * 58
                const translateZ = -absOffset * 140
                const rotateY = offset * -28
                const scale = isCenter ? 1 : absOffset === 1 ? 0.82 : 0.66
                const opacity = isCenter ? 1 : absOffset === 1 ? 0.72 : 0.35

                return (
                  <div
                    key={photo.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (didDrag.current) return
                      if (isCenter) {
                        setLightboxPhoto(photo)
                      } else {
                        goTo(idx)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        if (isCenter) setLightboxPhoto(photo)
                        else goTo(idx)
                      }
                    }}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: 'min(74vw, 390px)',
                      height: 'min(58vw, 310px)',
                      transform: `translate(-50%, -50%) translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      transformStyle: 'preserve-3d',
                      transition:
                        'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
                      opacity,
                      zIndex: 10 - absOffset,
                      cursor: 'pointer',
                      borderRadius: 16,
                      overflow: 'hidden',
                      border: isCenter
                        ? '2px solid rgba(245, 215, 127, 0.78)'
                        : '1px solid rgba(255, 255, 255, 0.16)',
                      boxShadow: isCenter
                        ? '0 24px 54px rgba(0, 0, 0, 0.82), 0 0 28px rgba(217, 4, 41, 0.25)'
                        : '0 14px 32px rgba(0, 0, 0, 0.65)',
                      background: '#09090c',
                    }}
                  >
                    <img
                      src={photo.imagePath}
                      alt={photo.caption || 'Kegiatan MR KOI Blitar'}
                      draggable={false}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    {photo.caption && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          padding: '22px 12px 10px',
                          background: 'linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.86))',
                          color: '#fff',
                          fontSize: 12.5,
                          fontWeight: 600,
                          lineHeight: 1.35,
                        }}
                      >
                        {photo.caption}
                      </div>
                    )}
                  </div>
                )
              })}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goTo(activeIdx - 1)
                }}
                disabled={activeIdx <= 0}
                aria-label={t('Foto sebelumnya', 'Previous photo')}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 20,
                  width: 38,
                  height: 38,
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(9, 9, 12, 0.78)',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: activeIdx <= 0 ? 0.35 : 1,
                  cursor: activeIdx <= 0 ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goTo(activeIdx + 1)
                }}
                disabled={activeIdx >= photos.length - 1}
                aria-label={t('Foto berikutnya', 'Next photo')}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 20,
                  width: 38,
                  height: 38,
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(9, 9, 12, 0.78)',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: activeIdx >= photos.length - 1 ? 0.35 : 1,
                  cursor: activeIdx >= photos.length - 1 ? 'not-allowed' : 'pointer',
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div
              style={{
                textAlign: 'center',
                fontSize: 12,
                color: 'var(--mrkoi-muted)',
                marginTop: 8,
              }}
            >
              {t(
                'Geser kanan/kiri untuk melihat foto kegiatan • Klik foto tengah untuk memperbesar',
                'Swipe left/right to browse activity photos • Click center photo to enlarge'
              )}
            </div>
          </div>
        )}

        <Link href={profile.ctaUrl || '/available-koi'} className="mrkoi-btn-primary">
          {profile.ctaLabel}
        </Link>
      </section>

      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxPhoto(null)
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: 780,
              width: '100%',
              background: '#111216',
              border: '1px solid rgba(245, 215, 127, 0.45)',
              borderRadius: 16,
              padding: 14,
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Tutup foto"
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 34,
                height: 34,
                borderRadius: '999px',
                background: 'rgba(0, 0, 0, 0.72)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
            <img
              src={lightboxPhoto.imagePath}
              alt={lightboxPhoto.caption || 'Foto Kegiatan MR KOI Blitar'}
              style={{
                maxHeight: '72vh',
                maxWidth: '100%',
                margin: '0 auto',
                objectFit: 'contain',
                borderRadius: 10,
              }}
            />
            {lightboxPhoto.caption && (
              <p
                style={{
                  marginTop: 12,
                  fontSize: 14,
                  color: '#f5f5f5',
                  lineHeight: 1.5,
                  fontWeight: 500,
                }}
              >
                {lightboxPhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </PublicLayout>
  )
}
