import { Head, router } from '@inertiajs/react'
import { ChevronDown, Filter, Loader2, SlidersHorizontal } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import PublicLayout from '../../components/mrkoi_layout.js'
import KoiCard from '../../components/koi_card.js'
import type { KoiCardItem } from '../../components/koi_card.js'
import { useLang } from '../../lib/i18n.js'

type VarietyPill = {
  id: number
  name: string
  slug: string
}

type Filters = {
  variety: string
  sex: string
  status: string
  minSize: string
  maxSize: string
  minPrice: string
  maxPrice: string
  sort: string
  q: string
}

type Meta = {
  page: number
  perPage: number
  total: number
  lastPage: number
}

type CatalogProps = {
  koi: KoiCardItem[]
  varieties: VarietyPill[]
  filters: Filters
  meta: Meta
}

export default function KoiCatalog({ koi, varieties, filters, meta }: CatalogProps) {
  const [local, setLocal] = useState<Filters>(filters)
  const [extraItems, setExtraItems] = useState<KoiCardItem[]>([])
  const [loadedPage, setLoadedPage] = useState<number>(meta.page)
  const [loadingMore, setLoadingMore] = useState(false)
  const [varietyOpen, setVarietyOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const { t } = useLang()

  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const items = [...koi, ...extraItems]
  const hasMore = loadedPage < meta.lastPage

  const buildQueryParams = (f: Filters, page = 1) => {
    const cleanParams: Record<string, string | number> = {}
    for (const [k, v] of Object.entries(f)) {
      if (v && !(k === 'variety' && v === 'all') && !(k === 'status' && v === 'available')) {
        cleanParams[k] = v
      }
    }
    if (f.status && f.status !== 'available') cleanParams.status = f.status
    if (page > 1) cleanParams.page = page
    return cleanParams
  }

  const loadNextPage = useCallback(async () => {
    if (loadingMore || loadedPage >= meta.lastPage) return
    setLoadingMore(true)
    try {
      const nextPage = loadedPage + 1
      const params = new URLSearchParams()
      for (const [k, v] of Object.entries(buildQueryParams(filters, nextPage))) {
        params.set(k, String(v))
      }
      const res = await fetch(`/api/available-koi?${params.toString()}`)
      if (!res.ok) return
      const data = (await res.json()) as { koi: KoiCardItem[]; meta: Meta }
      if (data.koi?.length) {
        setExtraItems((prev) => {
          const seen = new Set([...koi, ...prev].map((i) => i.id))
          return [...prev, ...data.koi.filter((i) => !seen.has(i.id))]
        })
      }
      setLoadedPage(data.meta?.page ?? nextPage)
    } finally {
      setLoadingMore(false)
    }
  }, [filters, koi, loadedPage, loadingMore, meta.lastPage])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadNextPage()
        }
      },
      { rootMargin: '220px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loadNextPage])

  const activeVarietyLabel =
    local.variety === 'all'
      ? t('Semua', 'All')
      : local.variety === 'other'
        ? t('Lainnya', 'Others')
        : (varieties.find((v) => v.slug === local.variety)?.name ?? local.variety)

  const applyFilters = (next: Filters, page = 1) => {
    setLocal(next)
    const cleanParams = buildQueryParams(next, page)

    router.get('/available-koi', cleanParams, {
      preserveState: true,
      preserveScroll: true,
      onSuccess: () => {
        setExtraItems([])
        setLoadedPage(page)
      },
    })
  }

  const resetFilters = () => {
    applyFilters({
      variety: 'all',
      sex: '',
      status: 'available',
      minSize: '',
      maxSize: '',
      minPrice: '',
      maxPrice: '',
      sort: 'featured',
      q: '',
    })
  }

  const fieldStyle: React.CSSProperties = {
    background: 'var(--mrkoi-surface-2)',
    border: '1px solid var(--mrkoi-border)',
    color: 'var(--mrkoi-text)',
    borderRadius: 10,
    padding: '9px 12px',
    fontSize: 13.5,
  }

  return (
    <PublicLayout activePath="/available-koi">
      <Head
        title={t('Koi Pilihan untuk Anda — MR KOI Blitar', 'Selected Koi for You — MR KOI Blitar')}
      />

      <section className="mrkoi-container mrkoi-section">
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
              KATALOG RESMI
            </div>
            <h1 className="mrkoi-section-title">
              {t('Koi Pilihan', 'Selected Koi')} <span>{t('untuk Anda', 'for You')}</span>
            </h1>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 13, marginTop: 6 }}>
              {t(
                'Untuk pertanyaan dan penawaran, silakan hubungi kami melalui pesan.',
                'For questions and inquiries, please contact us via message.'
              )}
            </p>
          </div>
          <div style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5 }}>
            {t(
              `Menampilkan ${items.length} dari ${meta.total} koi`,
              `Showing ${items.length} of ${meta.total} koi`
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <button
            type="button"
            aria-expanded={varietyOpen}
            aria-controls="catalog-variety-accordion"
            onClick={() => setVarietyOpen((prev) => !prev)}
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
              {t('Varietas', 'Variety')}: {activeVarietyLabel}
            </span>
            <ChevronDown
              size={15}
              style={{
                transform: varietyOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 180ms ease',
              }}
            />
          </button>

          <button
            type="button"
            aria-expanded={filterOpen}
            aria-controls="catalog-filter-accordion"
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
            <Filter size={14} />
            <span>{t('Filter Lanjutan', 'Advanced Filters')}</span>
            <ChevronDown
              size={15}
              style={{
                transform: filterOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 180ms ease',
              }}
            />
          </button>
        </div>

        {varietyOpen && (
          <div
            id="catalog-variety-accordion"
            className="mrkoi-pills"
            role="tablist"
            aria-label={t('Filter varietas', 'Variety filter')}
          >
            <button
              type="button"
              className={`mrkoi-pill ${local.variety === 'all' ? 'is-active' : ''}`}
              onClick={() => applyFilters({ ...local, variety: 'all' })}
            >
              {t('Semua', 'All')}
            </button>
            {varieties.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`mrkoi-pill ${local.variety === v.slug ? 'is-active' : ''}`}
                onClick={() => applyFilters({ ...local, variety: v.slug })}
              >
                {v.name}
              </button>
            ))}
            <button
              type="button"
              className={`mrkoi-pill ${local.variety === 'other' ? 'is-active' : ''}`}
              onClick={() => applyFilters({ ...local, variety: 'other' })}
            >
              {t('Lainnya', 'Others')}
            </button>
          </div>
        )}

        {filterOpen && (
          <form
            id="catalog-filter-accordion"
            onSubmit={(e) => {
              e.preventDefault()
              applyFilters(local)
            }}
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 14,
              padding: 16,
              marginBottom: 24,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              placeholder="Cari nama / kode..."
              value={local.q}
              onChange={(e) => setLocal({ ...local, q: e.target.value })}
              style={fieldStyle}
            />

            <select
              aria-label="Jenis kelamin"
              value={local.sex}
              onChange={(e) => applyFilters({ ...local, sex: e.target.value })}
              style={fieldStyle}
            >
              <option value="">Semua Gender</option>
              <option value="female">Betina</option>
              <option value="male">Jantan</option>
              <option value="unknown">Unknown</option>
            </select>

            <select
              aria-label="Status ketersediaan"
              value={local.status}
              onChange={(e) => applyFilters({ ...local, status: e.target.value })}
              style={fieldStyle}
            >
              <option value="available">Tersedia</option>
              <option value="all">Semua Status</option>
              <option value="reserved">Dipesan</option>
              <option value="sold">Terjual</option>
            </select>

            <input
              type="number"
              placeholder="Min cm"
              value={local.minSize}
              onChange={(e) => setLocal({ ...local, minSize: e.target.value })}
              style={fieldStyle}
            />

            <input
              type="number"
              placeholder="Max cm"
              value={local.maxSize}
              onChange={(e) => setLocal({ ...local, maxSize: e.target.value })}
              style={fieldStyle}
            />

            <select
              aria-label="Urutkan"
              value={local.sort}
              onChange={(e) => applyFilters({ ...local, sort: e.target.value })}
              style={fieldStyle}
            >
              <option value="featured">Unggulan</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="size_desc">Ukuran Terbesar</option>
              <option value="size_asc">Ukuran Terkecil</option>
            </select>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="mrkoi-pill is-active" style={{ flex: 1 }}>
                {t('Terapkan', 'Apply')}
              </button>
              <button type="button" onClick={resetFilters} className="mrkoi-pill">
                Reset
              </button>
            </div>
          </form>
        )}

        {items.length === 0 ? (
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 40,
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>Koi tidak ditemukan</h2>
            <p style={{ color: 'var(--mrkoi-muted)', marginBottom: 18 }}>
              Tidak ada koi yang cocok dengan filter yang dipilih.
            </p>
            <button type="button" onClick={resetFilters} className="mrkoi-btn-primary">
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mrkoi-grid">
            {items.map((item) => (
              <KoiCard key={item.id} item={item} />
            ))}
          </div>
        )}

        <div ref={sentinelRef} style={{ height: 1 }} />

        {hasMore && (
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => void loadNextPage()}
              disabled={loadingMore}
              className="mrkoi-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                color: '#fff',
                padding: '10px 20px',
              }}
            >
              {loadingMore && <Loader2 size={15} className="animate-spin" />}
              <span>
                {loadingMore
                  ? t('Memuat koi lainnya...', 'Loading more koi...')
                  : t('Muat 6 Koi Berikutnya', 'Load Next 6 Koi')}
              </span>
            </button>
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
