import { Head, router, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { ChevronDown, SlidersHorizontal, Trophy } from 'lucide-react'
import { useState } from 'react'
import '../css/hero_banner.css'
import HeroBannerSection from '../components/hero_banner.js'
import PublicLayout from '../components/mrkoi_layout.js'
import KoiCard from '../components/koi_card.js'
import type { KoiCardItem } from '../components/koi_card.js'
import ProductCard from '../components/product_card.js'
import type { ProductCardItem } from '../components/product_card.js'
import { useSmartPolling } from '../lib/use_smart_polling.js'

type HeroBanner = {
  id: number
  eyebrow: string | null
  title: string
  subtitle: string | null
  eventName: string | null
  eventLocation: string | null
  koiLabel: string | null
  koiSizeLabel: string | null
  originLine: string | null
  ownerName?: string | null
  imagePath: string | null
  ctaLabel: string | null
  ctaUrl: string | null
}

type VarietyPill = {
  id: number
  name: string
  slug: string
  showInFilter: boolean
}

type ChampionItem = {
  id: number
  title: string
  eventName: string
  year: number
  location: string
  photoPath: string | null
  koiName: string | null
  koiSlug: string | null
}

type HomeProps = {
  hero: HeroBanner | null
  varieties: VarietyPill[]
  featuredKoi: KoiCardItem[]
  featuredProducts: ProductCardItem[]
  champions: ChampionItem[]
  activeVariety: string
  liveVersion?: string
}

export default function Home({
  hero,
  varieties,
  featuredKoi,
  featuredProducts = [],
  champions,
  activeVariety,
  liveVersion,
}: HomeProps) {
  const { site } = usePage<{
    site?: { name: string; whatsappNumber: string; seoDescription: string }
  }>().props

  useSmartPolling({
    initialVersion: liveVersion,
    only: ['hero', 'varieties', 'featuredKoi', 'featuredProducts', 'champions', 'liveVersion'],
  })

  const [filterOpen, setFilterOpen] = useState(false)
  const activeVarietyLabel =
    activeVariety === 'all'
      ? 'Semua'
      : activeVariety === 'other'
        ? 'Lainnya'
        : (varieties.find((v) => v.slug === activeVariety)?.name ?? activeVariety)

  const selectVariety = (slug: string) => {
    router.get('/', slug === 'all' ? {} : { variety: slug }, {
      preserveState: true,
      preserveScroll: true,
      only: ['featuredKoi', 'activeVariety'],
    })
  }

  return (
    <PublicLayout activePath="/">
      <Head title={site?.name ?? 'MR KOI Blitar'} />

      {hero && <HeroBannerSection hero={hero} />}

      <section id="koleksi" className="mrkoi-container mrkoi-section">
        <div className="mrkoi-section-head">
          <div>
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
              KOLEKSI KAMI
            </div>
            <h2 className="mrkoi-section-title">
              Koi Tersedia <span>Untuk Dijual</span>
            </h2>
          </div>

          <Link
            href="/available-koi"
            className="mrkoi-pill"
            style={{ color: '#fff', padding: '9px 16px' }}
          >
            Lihat Semua →
          </Link>
        </div>

        <div style={{ marginBottom: 20 }}>
          <button
            type="button"
            aria-expanded={filterOpen}
            aria-controls="home-variety-filter"
            onClick={() => setFilterOpen((prev) => !prev)}
            className="mrkoi-pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: '#fff',
              padding: '9px 15px',
            }}
          >
            <SlidersHorizontal size={14} />
            <span>Filter Varietas: {activeVarietyLabel}</span>
            <ChevronDown
              size={15}
              style={{
                transform: filterOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 180ms ease',
              }}
            />
          </button>

          {filterOpen && (
            <div
              id="home-variety-filter"
              className="mrkoi-pills"
              role="tablist"
              aria-label="Filter varietas koi"
              style={{ marginTop: 12, marginBottom: 0 }}
            >
              <button
                type="button"
                className={`mrkoi-pill ${activeVariety === 'all' ? 'is-active' : ''}`}
                onClick={() => selectVariety('all')}
              >
                Semua
              </button>
              {varieties.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`mrkoi-pill ${activeVariety === v.slug ? 'is-active' : ''}`}
                  onClick={() => selectVariety(v.slug)}
                >
                  {v.name}
                </button>
              ))}
              <button
                type="button"
                className={`mrkoi-pill ${activeVariety === 'other' ? 'is-active' : ''}`}
                onClick={() => selectVariety('other')}
              >
                Lainnya
              </button>
            </div>
          )}
        </div>

        <div className="mrkoi-grid">
          {featuredKoi.map((item) => (
            <KoiCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="mrkoi-container" style={{ paddingBottom: 48 }}>
          <div className="mrkoi-section-head">
            <div>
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
                KEBUTUHAN KOLAM & KOI
              </div>
              <h2 className="mrkoi-section-title">
                Pakan, Obat & <span>Aksesoris Koi</span>
              </h2>
            </div>

            <Link
              href="/produk"
              className="mrkoi-pill"
              style={{ color: '#fff', padding: '9px 16px' }}
            >
              Lihat Semua Produk →
            </Link>
          </div>

          <div className="mrkoi-grid">
            {featuredProducts.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {champions.length > 0 && (
        <section className="mrkoi-container" style={{ paddingBottom: 40 }}>
          <div className="mrkoi-section-head">
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: 'var(--mrkoi-gold)',
                  textTransform: 'uppercase',
                  marginBottom: 6,
                }}
              >
                PRESTASI KONTES
              </div>
              <h2 className="mrkoi-section-title">
                Rekam Jejak <span>Champion</span>
              </h2>
            </div>

            <Link href="/champions" className="mrkoi-pill" style={{ color: '#fff' }}>
              Semua Prestasi →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            {champions.map((c) => (
              <div
                key={c.id}
                style={{
                  background: 'var(--mrkoi-surface)',
                  border: '1px solid var(--mrkoi-border)',
                  borderRadius: 14,
                  padding: 18,
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    color: 'var(--mrkoi-gold)',
                    fontSize: 12,
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                >
                  <Trophy size={14} />
                  <span>
                    {c.year} • {c.location}
                  </span>
                </div>
                <div style={{ fontSize: 17, fontWeight: 700 }}>{c.title}</div>
                <div style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', marginTop: 4 }}>
                  {c.eventName}
                  {c.koiName ? ` — ${c.koiName}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  )
}
