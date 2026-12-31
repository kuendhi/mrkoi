import { Head, router, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  ChevronDown,
  Crown,
  ExternalLink,
  Eye,
  MapPin,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react'
import { useState } from 'react'
import '../css/hero_banner.css'
import HeroCarouselSection, { type FullJpgBannerItem } from '../components/hero_carousel.js'
import PublicLayout from '../components/mrkoi_layout.js'
import KoiCard from '../components/koi_card.js'
import type { KoiCardItem } from '../components/koi_card.js'
import ProductCard from '../components/product_card.js'
import type { ProductCardItem } from '../components/product_card.js'
import PaginationBar from '../components/pagination_bar.js'
import { useSmartPolling } from '../lib/use_smart_polling.js'
import { useLang } from '../lib/i18n.js'
import { trackItemClick } from '../lib/track_click.js'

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
  koiId?: number | null
  koiCode?: string | null
  koiName: string | null
  koiSlug: string | null
  clickCount?: number
}

type HomeProps = {
  hero: HeroBanner | null
  fullJpgBanners?: FullJpgBannerItem[]
  varieties: VarietyPill[]
  featuredKoi: KoiCardItem[]
  featuredProducts: ProductCardItem[]
  readyChampions?: ChampionItem[]
  champions: ChampionItem[]
  activeVariety: string
  liveVersion?: string
}

const PAGE_SIZE = 10

export default function Home({
  hero,
  fullJpgBanners = [],
  varieties,
  featuredKoi,
  featuredProducts = [],
  readyChampions = [],
  champions,
  activeVariety,
  liveVersion,
}: HomeProps) {
  const { site } = usePage<{
    site?: { name: string; whatsappNumber: string; seoDescription: string }
  }>().props

  useSmartPolling({
    initialVersion: liveVersion,
    only: [
      'hero',
      'varieties',
      'featuredKoi',
      'featuredProducts',
      'readyChampions',
      'champions',
      'site',
      'liveVersion',
    ],
  })

  const [filterOpen, setFilterOpen] = useState(false)
  const [koiPage, setKoiPage] = useState(1)
  const [productPage, setProductPage] = useState(1)
  const [readyPage, setReadyPage] = useState(1)
  const [championPage, setChampionPage] = useState(1)
  const [clickBump, setClickBump] = useState<Record<string, number>>({})
  const { t } = useLang()

  const bumpClick = (key: string) =>
    setClickBump((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }))

  const pagedKoi = featuredKoi.slice((koiPage - 1) * PAGE_SIZE, koiPage * PAGE_SIZE)
  const pagedProducts = featuredProducts.slice(
    (productPage - 1) * PAGE_SIZE,
    productPage * PAGE_SIZE
  )
  const pagedReady = readyChampions.slice((readyPage - 1) * PAGE_SIZE, readyPage * PAGE_SIZE)
  const pagedChampions = champions.slice((championPage - 1) * PAGE_SIZE, championPage * PAGE_SIZE)
  const activeVarietyLabel =
    activeVariety === 'all'
      ? t('Semua', 'All')
      : activeVariety === 'other'
        ? t('Lainnya', 'Others')
        : (varieties.find((v) => v.slug === activeVariety)?.name ?? activeVariety)

  const selectVariety = (slug: string) => {
    setKoiPage(1)
    router.get('/', slug === 'all' ? {} : { variety: slug }, {
      preserveState: true,
      preserveScroll: true,
      only: ['featuredKoi', 'activeVariety'],
    })
  }

  return (
    <PublicLayout activePath="/">
      <Head title={site?.name ?? 'MR KOI Blitar'} />

      <HeroCarouselSection
        hero={hero}
        fullJpgBanners={fullJpgBanners}
        featuredProducts={featuredProducts}
      />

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
              {t('KOLEKSI KAMI', 'OUR COLLECTION')}
            </div>
            <h2 className="mrkoi-section-title">
              {t('Koi Pilihan', 'Selected Koi')} <span>{t('untuk Anda', 'for You')}</span>
            </h2>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 13, marginTop: 6 }}>
              {t(
                'Untuk pertanyaan dan penawaran, silakan hubungi kami melalui pesan.',
                'For questions and inquiries, please contact us via message.'
              )}
            </p>
          </div>

          <Link
            href="/available-koi"
            className="mrkoi-pill"
            style={{ color: '#fff', padding: '9px 16px' }}
          >
            {t('Lihat Semua →', 'View All →')}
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
            <span>
              {t('Filter Varietas', 'Variety Filter')}: {activeVarietyLabel}
            </span>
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
                {t('Semua', 'All')}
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
                {t('Lainnya', 'Others')}
              </button>
            </div>
          )}
        </div>

        <div className="mrkoi-grid">
          {pagedKoi.map((item) => (
            <KoiCard key={item.id} item={item} />
          ))}
        </div>

        <PaginationBar
          page={koiPage}
          totalItems={featuredKoi.length}
          pageSize={PAGE_SIZE}
          onPageChange={setKoiPage}
        />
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
                {t('KEBUTUHAN KOLAM & KOI', 'POND & KOI SUPPLIES')}
              </div>
              <h2 className="mrkoi-section-title">
                {t('Pakan, Obat &', 'Feed, Medicine &')}{' '}
                <span>{t('Aksesoris Koi', 'Koi Accessories')}</span>
              </h2>
            </div>

            <Link
              href="/produk"
              className="mrkoi-pill"
              style={{ color: '#fff', padding: '9px 16px' }}
            >
              {t('Lihat Semua Produk →', 'View All Products →')}
            </Link>
          </div>

          <div className="mrkoi-grid">
            {pagedProducts.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>

          <PaginationBar
            page={productPage}
            totalItems={featuredProducts.length}
            pageSize={PAGE_SIZE}
            onPageChange={setProductPage}
          />
        </section>
      )}

      {readyChampions.length > 0 && (
        <section className="mrkoi-container" style={{ paddingBottom: 48 }}>
          <div className="mrkoi-section-head">
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: 'var(--mrkoi-gold)',
                  textTransform: 'uppercase',
                  marginBottom: 6,
                }}
              >
                <Crown size={13} />
                <span>{t('PROSPEK KONTES • TATEGOI', 'SHOW PROSPECTS • TATEGOI')}</span>
              </div>
              <h2 className="mrkoi-section-title">
                Ready for <span>Champion</span>
              </h2>
            </div>

            <Link href="/ready-for-champion" className="mrkoi-pill" style={{ color: '#fff' }}>
              {t('Semua Ready for Champion →', 'View All Prospects →')}
            </Link>
          </div>

          <div className="mrkoi-hof-grid">
            {pagedReady.map((c) => {
              const itemIdLabel = c.koiCode
                ? `ID: ${c.koiCode}${c.koiId ? ` (#${c.koiId})` : ''}`
                : c.koiId
                  ? `ID #${c.koiId}`
                  : `PROSPECT #${c.id}`

              return (
                <article key={c.id} className="mrkoi-hof-card">
                  <div className="mrkoi-hof-photo-frame">
                    <div className="mrkoi-hof-photo-inner">
                      <span className="mrkoi-hof-id-badge">{itemIdLabel}</span>
                      <span className="mrkoi-hof-year-badge">{c.year}</span>
                      {c.photoPath ? (
                        <img
                          src={c.photoPath}
                          alt={c.koiName ? `${c.title} — ${c.koiName}` : c.title}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 8,
                            color: '#f5d77f',
                            opacity: 0.75,
                          }}
                        >
                          <Trophy size={42} />
                          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em' }}>
                            {itemIdLabel}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mrkoi-gold-ribbon" style={{ marginTop: 0, marginBottom: 12 }}>
                    <Trophy size={13} />
                    <span>{c.title}</span>
                  </div>

                  <h3
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: '#fff8e1',
                      lineHeight: 1.25,
                      marginBottom: 4,
                    }}
                  >
                    {c.koiName || c.eventName}
                  </h3>

                  <div
                    style={{
                      fontSize: 13.5,
                      color: '#d4cfc4',
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    {c.eventName}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      fontSize: 12.5,
                      color: '#b9b1a2',
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={13} color="#f5d77f" />
                      <span>
                        {c.location} • {c.year}
                      </span>
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontWeight: 600,
                      }}
                    >
                      <Eye size={12} color="#f5d77f" />
                      <span>
                        {((c.clickCount ?? 0) + (clickBump[`rc-${c.id}`] ?? 0)).toLocaleString(
                          'id-ID'
                        )}{' '}
                        {t('View', 'Views')}
                      </span>
                    </span>
                  </div>

                  {c.koiSlug ? (
                    <Link
                      href={`/koi/${c.koiSlug}`}
                      className="mrkoi-hof-cta"
                      onClick={() => {
                        trackItemClick('ready_champion', c.id)
                        bumpClick(`rc-${c.id}`)
                      }}
                    >
                      <span>
                        {t(
                          `Lihat Detail ${c.koiName ?? 'Koi'}`,
                          `View ${c.koiName ?? 'Koi'} Details`
                        )}
                      </span>
                      <ExternalLink size={14} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        trackItemClick('ready_champion', c.id)
                        bumpClick(`rc-${c.id}`)
                      }}
                      style={{
                        marginTop: 'auto',
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.1)',
                        background: 'transparent',
                        textAlign: 'center',
                        fontSize: 12,
                        color: 'var(--mrkoi-muted)',
                        cursor: 'pointer',
                      }}
                    >
                      {t('Kandidat Kontes MR KOI Blitar', 'MR KOI Blitar Show Prospect')}
                    </button>
                  )}
                </article>
              )
            })}
          </div>

          <PaginationBar
            page={readyPage}
            totalItems={readyChampions.length}
            pageSize={PAGE_SIZE}
            onPageChange={setReadyPage}
          />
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
                {t('PRESTASI KONTES', 'CONTEST ACHIEVEMENTS')}
              </div>
              <h2 className="mrkoi-section-title">
                {t('Rekam Jejak', 'Champion')} <span>{t('Champion', 'Track Record')}</span>
              </h2>
            </div>

            <Link href="/champions" className="mrkoi-pill" style={{ color: '#fff' }}>
              {t('Semua Prestasi →', 'All Achievements →')}
            </Link>
          </div>

          <div
            className="mrkoi-stagger-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            {pagedChampions.map((c) => (
              <Link
                key={c.id}
                href={`/champions#champion-${c.id}`}
                onClick={() => {
                  trackItemClick('champion', c.id)
                  bumpClick(`ch-${c.id}`)
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'var(--mrkoi-surface)',
                  border: '1px solid var(--mrkoi-border)',
                  borderRadius: 14,
                  padding: 14,
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 0.18s ease, border-color 0.18s ease',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 168,
                    borderRadius: 10,
                    overflow: 'hidden',
                    background: 'radial-gradient(circle at center, #0c2340 0%, #07090f 100%)',
                    border: '1px solid rgba(245, 215, 127, 0.25)',
                    marginBottom: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {c.photoPath ? (
                    <img
                      src={c.photoPath}
                      alt={c.koiName ? `${c.title} — ${c.koiName}` : c.title}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <Trophy size={38} color="#f5d77f" style={{ opacity: 0.7 }} />
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 6,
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
                    }}
                  >
                    <Trophy size={14} />
                    <span>
                      {c.year} • {c.location}
                    </span>
                  </div>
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
                      {((c.clickCount ?? 0) + (clickBump[`ch-${c.id}`] ?? 0)).toLocaleString(
                        'id-ID'
                      )}{' '}
                      {t('View', 'Views')}
                    </span>
                  </span>
                </div>
                <div style={{ fontSize: 16.5, fontWeight: 700, lineHeight: 1.3 }}>{c.title}</div>
                <div style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', marginTop: 4 }}>
                  {c.eventName}
                  {c.koiName ? ` — ${c.koiName}` : ''}
                </div>
                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 10,
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--mrkoi-gold)',
                  }}
                >
                  {t('Lihat di Halaman Champion →', 'View on Champions Page →')}
                </div>
              </Link>
            ))}
          </div>

          <PaginationBar
            page={championPage}
            totalItems={champions.length}
            pageSize={PAGE_SIZE}
            onPageChange={setChampionPage}
          />
        </section>
      )}
    </PublicLayout>
  )
}
