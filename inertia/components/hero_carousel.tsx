import { Link } from '@adonisjs/inertia/react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { formatRupiah, formatSex } from '../lib/format.js'
import { useLang } from '../lib/i18n.js'
import { trackItemClick } from '../lib/track_click.js'
import HeroBannerSection, { type HeroBannerProps } from './hero_banner.js'
import type { KoiCardItem } from './koi_card.js'
import { formatProductCategory, type ProductCardItem } from './product_card.js'

type SponsorSlide = {
  key: string
  kind: 'koi' | 'product'
  id: number
  eyebrow: string
  title: string
  priceLine: string
  tagLine: string
  descLine: string
  photoUrl: string
  captionTitle: string
  captionMeta: string
  href: string
  ctaLabel: string
}

function cleanExcerpt(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback
  const cleaned = raw
    .replace(/[*_~`#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return fallback
  return cleaned.length > 105 ? `${cleaned.slice(0, 102).trim()}...` : cleaned
}

export default function HeroCarouselSection({
  hero,
  featuredKoi,
  featuredProducts,
}: {
  hero: HeroBannerProps | null
  featuredKoi: KoiCardItem[]
  featuredProducts: ProductCardItem[]
}) {
  const { t } = useLang()

  const sponsorSlides = useMemo<SponsorSlide[]>(() => {
    const productSlides: SponsorSlide[] = featuredProducts
      .filter((p) => p.status === 'available' && p.stock > 0 && Boolean(p.imagePath))
      .slice(0, 4)
      .map((p) => ({
        key: `product-${p.id}`,
        kind: 'product',
        id: p.id,
        eyebrow: `SPONSOR • ${formatProductCategory(p.category).toUpperCase()}`,
        title: p.name.toUpperCase(),
        priceLine: `${formatRupiah(p.priceAmount)}${p.unitLabel ? ` • ${p.unitLabel}` : ''}`,
        tagLine: `${(p.brand || 'MR KOI BLITAR').toUpperCase()} • STOK ${p.stock}`,
        descLine: cleanExcerpt(
          p.description,
          t(
            'Nutrisi & perlengkapan koi pilihan untuk menjaga warna cerah, sehat, dan siap kontes.',
            'Selected koi nutrition & supplies to keep your koi vibrant, healthy, and show-ready.'
          )
        ),
        photoUrl: p.imagePath as string,
        captionTitle: p.name,
        captionMeta: p.code,
        href: `/produk/${p.slug}`,
        ctaLabel: t('Lihat Produk →', 'View Product →'),
      }))

    const koiSlides: SponsorSlide[] = featuredKoi
      .filter((k) => k.status === 'available' && Boolean(k.primaryPhotoUrl))
      .slice(0, 2)
      .map((k) => ({
        key: `koi-${k.id}`,
        kind: 'koi',
        id: k.id,
        eyebrow: t('SPONSOR • KOI PILIHAN', 'SPONSOR • SELECTED KOI'),
        title: k.name.toUpperCase(),
        priceLine: `${formatRupiah(k.priceAmount)} • ${k.sizeCm} cm`,
        tagLine: `${k.varietyName.toUpperCase()} • ${formatSex(k.sex).toUpperCase()}`,
        descLine: k.championBadge
          ? `${k.championBadge} • ${t('Siap kirim ke seluruh Indonesia dengan karantina aman.', 'Ready to ship safely nationwide.')}`
          : t(
              'Koi berkualitas langsung dari breeder Blitar, siap kirim dengan packing oksigen aman.',
              'Quality koi straight from our Blitar breeder, ready for safe shipment.'
            ),
        photoUrl: k.primaryPhotoUrl as string,
        captionTitle: `${k.varietyName} - ${k.sizeCm}cm`,
        captionMeta: k.code,
        href: `/koi/${k.slug}`,
        ctaLabel: t('Lihat Detail Koi →', 'View Koi Details →'),
      }))

    // Interleave products and koi so brochures rotate smoothly across categories
    const mixed: SponsorSlide[] = []
    const maxLen = Math.max(productSlides.length, koiSlides.length)
    for (let i = 0; i < maxLen; i++) {
      if (productSlides[i]) mixed.push(productSlides[i])
      if (koiSlides[i]) mixed.push(koiSlides[i])
    }
    return mixed
  }, [featuredKoi, featuredProducts, t])

  const totalSlides = (hero ? 1 : 0) + sponsorSlides.length
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const swipeStartX = useRef<number | null>(null)
  const safeIdx = totalSlides > 0 ? activeIdx % totalSlides : 0

  useEffect(() => {
    if (totalSlides <= 1 || paused) return
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [totalSlides, paused])

  if (totalSlides === 0) return null

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + totalSlides) % totalSlides)
  const goNext = () => setActiveIdx((prev) => (prev + 1) % totalSlides)

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = e.clientX
    setPaused(true)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current !== null) {
      const diff = e.clientX - swipeStartX.current
      if (diff > 45) goPrev()
      else if (diff < -45) goNext()
    }
    swipeStartX.current = null
    setPaused(false)
  }

  return (
    <div
      className="mrkoi-hero-card-shell"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        swipeStartX.current = null
        setPaused(false)
      }}
    >
      <div className="mrkoi-hero-3d-viewport">
        {hero && (
          <div
            className={`mrkoi-hero-3d-slide ${
              safeIdx === 0 ? 'is-active' : safeIdx === totalSlides - 1 ? 'is-next' : 'is-prev'
            }`}
            aria-hidden={safeIdx !== 0}
          >
            <HeroBannerSection hero={hero} />
          </div>
        )}

        {sponsorSlides.map((slide, sIdx) => {
          const slideIdx = (hero ? 1 : 0) + sIdx
          const isCurrent = safeIdx === slideIdx
          const isNext = (safeIdx + 1) % totalSlides === slideIdx
          const stateClass = isCurrent ? 'is-active' : isNext ? 'is-next' : 'is-prev'

          return (
            <div
              key={slide.key}
              className={`mrkoi-hero-3d-slide ${stateClass}`}
              aria-hidden={!isCurrent}
            >
              <section className="mrkoi-banner mrkoi-banner-sponsor" aria-label={slide.title}>
                <svg
                  className="mrkoi-banner-swoosh"
                  viewBox="0 0 560 90"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 4 H150 C210 4 235 34 300 40 H560"
                    stroke="#ff2a1a"
                    strokeOpacity=".65"
                    strokeWidth="2"
                  />
                  <path
                    d="M6 10 H140 C205 10 232 44 305 50 H560"
                    stroke="#ff2a1a"
                    strokeOpacity=".25"
                    strokeWidth="1.2"
                  />
                </svg>
                <div className="mrkoi-banner-vignette" aria-hidden="true" />

                <div className="mrkoi-banner-stage">
                  <div className="mrkoi-banner-copy">
                    <div className="mrkoi-banner-collection">
                      <Sparkles size={16} />
                      <span>{slide.eyebrow}</span>
                    </div>

                    <div className="mrkoi-banner-title-row">
                      <h2
                        className="mrkoi-banner-champion"
                        style={{
                          fontSize: 'clamp(28px, 4.4vw, 56px)',
                          lineHeight: 0.96,
                          maxWidth: '15ch',
                        }}
                      >
                        {slide.title}
                      </h2>
                    </div>

                    <p className="mrkoi-banner-event">{slide.priceLine}</p>
                    <div className="mrkoi-banner-location">{slide.tagLine}</div>

                    <div className="mrkoi-banner-rule" aria-hidden="true" />

                    <p className="mrkoi-banner-breeder" style={{ maxWidth: '42ch' }}>
                      {slide.descLine}
                    </p>

                    <div style={{ marginTop: 14 }}>
                      <Link
                        href={slide.href}
                        onClick={() => trackItemClick(slide.kind, slide.id)}
                        className="mrkoi-btn-primary"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 13.5,
                          padding: '9px 16px',
                          borderRadius: 999,
                        }}
                      >
                        {slide.ctaLabel}
                      </Link>
                    </div>
                  </div>

                  <div className="mrkoi-banner-fish-wrap">
                    <div className="mrkoi-banner-fish">
                      <div className="mrkoi-banner-fish-glow" aria-hidden="true" />
                      <img
                        src={slide.photoUrl}
                        alt={slide.title}
                        loading="lazy"
                        decoding="async"
                        style={{ borderRadius: 14 }}
                      />
                      <div className="mrkoi-banner-ripple" aria-hidden="true" />
                    </div>

                    <div className="mrkoi-banner-caption">
                      <div className="mrkoi-banner-caption-main">
                        <span>{slide.captionTitle}</span>
                      </div>
                      <div className="mrkoi-banner-caption-breeder">
                        {slide.captionMeta} • MR KOI BLITAR
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mrkoi-banner-features-wrap">
                  <footer className="mrkoi-banner-features" aria-label="Keunggulan">
                    <div className="mrkoi-banner-feature">
                      <div>
                        <div className="mrkoi-banner-feature-title">
                          {t('Original', 'Original')}
                        </div>
                        <div className="mrkoi-banner-feature-sub">
                          {t('Kualitas Teruji', 'Tested Quality')}
                        </div>
                      </div>
                    </div>
                    <div className="mrkoi-banner-feature">
                      <div>
                        <div className="mrkoi-banner-feature-title">
                          {t('Packing Aman', 'Safe Packing')}
                        </div>
                        <div className="mrkoi-banner-feature-sub">
                          {t('Siap Kirim', 'Ready to Ship')}
                        </div>
                      </div>
                    </div>
                    <div className="mrkoi-banner-feature">
                      <div>
                        <div className="mrkoi-banner-feature-title">
                          {t('Best Breeder', 'Best Breeder')}
                        </div>
                        <div className="mrkoi-banner-feature-sub">
                          {t('Dari Blitar', 'From Blitar')}
                        </div>
                      </div>
                    </div>
                  </footer>
                </div>
              </section>
            </div>
          )
        })}

        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={t('Banner sebelumnya', 'Previous banner')}
              className="mrkoi-hero-3d-nav is-prev"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={t('Banner berikutnya', 'Next banner')}
              className="mrkoi-hero-3d-nav is-next"
            >
              <ChevronRight size={20} />
            </button>

            <div className="mrkoi-hero-3d-dots" role="tablist" aria-label="Pilih slide banner">
              {Array.from({ length: totalSlides }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={safeIdx === idx}
                  aria-label={`Banner ${idx + 1}`}
                  onClick={() => setActiveIdx(idx)}
                  className={`mrkoi-hero-3d-dot ${safeIdx === idx ? 'is-active' : ''}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
