import { Head, router } from '@inertiajs/react'
import { ChevronDown, Filter, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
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
  const [varietyOpen, setVarietyOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const { t } = useLang()

  const activeVarietyLabel =
    local.variety === 'all'
      ? t('Semua', 'All')
      : local.variety === 'other'
        ? t('Lainnya', 'Others')
        : (varieties.find((v) => v.slug === local.variety)?.name ?? local.variety)

  const applyFilters = (next: Filters, page = 1) => {
    setLocal(next)
    const cleanParams: Record<string, string | number> = {}
    for (const [k, v] of Object.entries(next)) {
      if (v && !(k === 'variety' && v === 'all') && !(k === 'status' && v === 'available')) {
        cleanParams[k] = v
      }
    }
    if (next.status && next.status !== 'available') cleanParams.status = next.status
    if (page > 1) cleanParams.page = page

    router.get('/available-koi', cleanParams, {
      preserveState: true,
      preserveScroll: true,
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
      <Head title="Koi Tersedia — MR KOI Blitar" />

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
              Koi Tersedia <span>MR KOI Blitar</span>
            </h1>
          </div>
          <div style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5 }}>
            Menampilkan {koi.length} dari {meta.total} koi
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

        {koi.length === 0 ? (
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
            {koi.map((item) => (
              <KoiCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {meta.lastPage > 1 && (
          <div
            style={{
              marginTop: 28,
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {Array.from({ length: meta.lastPage }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => applyFilters(local, p)}
                className={`mrkoi-pill ${meta.page === p ? 'is-active' : ''}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
