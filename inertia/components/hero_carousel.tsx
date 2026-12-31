import { Link } from '@adonisjs/inertia/react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import '../css/hero-liquid-ripple.css'
import { formatRupiah } from '../lib/format.js'
import {
  createHeroLiquidRipple,
  type HeroLiquidRippleController,
} from '../lib/hero_liquid_ripple.js'
import { useLang } from '../lib/i18n.js'
import { trackItemClick } from '../lib/track_click.js'
import HeroBannerSection, { type HeroBannerProps } from './hero_banner.js'
import { formatProductCategory, type ProductCardItem } from './product_card.js'

export type FullJpgBannerItem = {
  id: number
  title: string
  imagePath: string
  ctaUrl: string | null
}

type SponsorSlide = {
  key: string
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
  fullJpgBanners = [],
  featuredProducts,
}: {
  hero: HeroBannerProps | null
  fullJpgBanners?: FullJpgBannerItem[]
  featuredProducts: ProductCardItem[]
}) {
  const { t } = useLang()

  const sponsorSlides = useMemo<SponsorSlide[]>(() => {
    return featuredProducts
      .filter((p) => p.status === 'available' && p.stock > 0 && Boolean(p.imagePath))
      .slice(0, 6)
      .map((p) => ({
        key: `product-${p.id}`,
        id: p.id,
        eyebrow: `${t('DIJUAL', 'FOR SALE')} • ${formatProductCategory(p.category).toUpperCase()}`,
        title: p.name.toUpperCase(),
        priceLine: `${formatRupiah(p.priceAmount)}${p.unitLabel ? ` • ${p.unitLabel}` : ''}`,
        tagLine: (p.brand || 'MR KOI BLITAR').toUpperCase(),
        descLine: cleanExcerpt(
          p.description,
          t(
            'Nutrisi & perlengkapan kolam koi pilihan untuk menjaga warna cerah, sehat, dan siap kontes.',
            'Selected koi nutrition & pond supplies to keep your koi vibrant, healthy, and show-ready.'
          )
        ),
        photoUrl: p.imagePath as string,
        captionTitle: p.name,
        captionMeta: p.code,
        href: `/produk/${p.slug}`,
        ctaLabel: t('Lihat Produk →', 'View Product →'),
      }))
  }, [featuredProducts, t])

  const fullJpgOffset = hero ? 1 : 0
  const sponsorOffset = fullJpgOffset + fullJpgBanners.length
  const totalSlides = sponsorOffset + sponsorSlides.length
  const [activeIdx, setActiveIdx] = useState(0)
  const swipeStartX = useRef<number | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const controllerRef = useRef<HeroLiquidRippleController | null>(null)
  const safeIdx = totalSlides > 0 ? activeIdx % totalSlides : 0

  const slideImages = useMemo<string[]>(() => {
    const imgs: string[] = []
    if (hero?.imagePath) imgs.push(hero.imagePath)
    for (const b of fullJpgBanners) {
      if (b.imagePath) imgs.push(b.imagePath)
    }
    for (const s of sponsorSlides) {
      if (s.photoUrl) imgs.push(s.photoUrl)
    }
    return imgs
  }, [hero, fullJpgBanners, sponsorSlides])

  useEffect(() => {
    const el = viewportRef.current
    if (!el || slideImages.length === 0) return

    const ctrl = createHeroLiquidRipple(el, {
      slides: slideImages,
      mode: 'radial',
      durationMs: 1200,
      autoplayMs: 5500,
      onSlideChange: (idx) => setActiveIdx(idx),
    })
    controllerRef.current = ctrl

    return () => {
      controllerRef.current = null
      ctrl.destroy()
    }
  }, [slideImages])

  if (totalSlides === 0) return null

  const goToSlide = (idx: number, origin?: [number, number]) => {
    const next = ((idx % totalSlides) + totalSlides) % totalSlides
    setActiveIdx(next)
    controllerRef.current?.goTo(next, origin)
  }

  const goPrev = () => goToSlide(safeIdx - 1)
  const goNext = () => goToSlide(safeIdx + 1)

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = e.clientX
    controllerRef.current?.setPaused(true)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current !== null) {
      const diff = e.clientX - swipeStartX.current
      if (diff > 45) goPrev()
      else if (diff < -45) goNext()
    }
    swipeStartX.current = null
    controllerRef.current?.setPaused(false)
  }

  return (
    <div
      className="mrkoi-hero-card-shell"
      onMouseEnter={() => controllerRef.current?.setPaused(true)}
      onMouseLeave={() => controllerRef.current?.setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        swipeStartX.current = null
        controllerRef.current?.setPaused(false)
      }}
    >
      <div ref={viewportRef} className="mrkoi-hero-3d-viewport hlr-hero" data-hlr-mode="radial">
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

        {fullJpgBanners.map((jpgBanner, jIdx) => {
          const slideIdx = fullJpgOffset + jIdx
          const isCurrent = safeIdx === slideIdx
          const isNext = (safeIdx + 1) % totalSlides === slideIdx
          const stateClass = isCurrent ? 'is-active' : isNext ? 'is-next' : 'is-prev'
          const imgEl = (
            <img
              src={jpgBanner.imagePath}
              alt={jpgBanner.title}
              className="mrkoi-banner-full-jpg-img"
              loading={slideIdx === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          )

          return (
            <div
              key={`full-jpg-${jpgBanner.id}`}
              className={`mrkoi-hero-3d-slide ${stateClass}`}
              aria-hidden={!isCurrent}
            >
              <section className="mrkoi-banner mrkoi-banner-full-jpg" aria-label={jpgBanner.title}>
                {jpgBanner.ctaUrl ? (
                  <Link href={jpgBanner.ctaUrl} className="mrkoi-banner-full-jpg-link">
                    {imgEl}
                  </Link>
                ) : (
                  <div className="mrkoi-banner-full-jpg-link">{imgEl}</div>
                )}
              </section>
            </div>
          )
        })}

        {sponsorSlides.map((slide, sIdx) => {
          const slideIdx = sponsorOffset + sIdx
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
                        onClick={() => trackItemClick('product', slide.id)}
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
      </div>

      {totalSlides > 1 && (
        <div className="mrkoi-hero-3d-controls">
          <button
            type="button"
            onClick={goPrev}
            aria-label={t('Banner sebelumnya', 'Previous banner')}
            className="mrkoi-hero-3d-nav is-prev"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="mrkoi-hero-3d-dots" role="tablist" aria-label="Pilih slide banner">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={safeIdx === idx}
                aria-label={`Banner ${idx + 1}`}
                onClick={() => goToSlide(idx)}
                className={`mrkoi-hero-3d-dot ${safeIdx === idx ? 'is-active' : ''}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label={t('Banner berikutnya', 'Next banner')}
            className="mrkoi-hero-3d-nav is-next"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
