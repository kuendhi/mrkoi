import { Head, router } from '@inertiajs/react'
import { Search } from 'lucide-react'
import { useState } from 'react'
import PublicLayout from '../../components/mrkoi_layout.js'
import ProductCard, { type ProductCardItem } from '../../components/product_card.js'
import PaginationBar from '../../components/pagination_bar.js'

type Props = {
  items: ProductCardItem[]
  filters: {
    category: string
    search: string
    sort: string
  }
}

export default function ProductsIndex({ items, filters }: Props) {
  const [search, setSearch] = useState(filters.search)
  const [page, setPage] = useState(1)
  const pagedItems = items.slice((page - 1) * 10, page * 10)

  const applyFilter = (next: Partial<Props['filters']>) => {
    router.get(
      '/produk',
      {
        category: next.category ?? filters.category,
        search: next.search ?? search,
        sort: next.sort ?? filters.sort,
      },
      { preserveState: true, preserveScroll: true }
    )
  }

  const categories = [
    { key: 'all', label: 'Semua Produk' },
    { key: 'pakan', label: 'Pakan Koi' },
    { key: 'obat', label: 'Obat-obatan' },
    { key: 'aksesoris', label: 'Aksesoris & Kolam' },
  ]

  return (
    <PublicLayout activePath="/produk">
      <Head title="Pakan, Obat & Aksesoris Koi - MR KOI Blitar" />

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
              PERLENGKAPAN KOLAM & KOI
            </div>
            <h1 className="mrkoi-section-title">
              Pakan, Obat & <span>Aksesoris Koi</span>
            </h1>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              applyFilter({ search })
            }}
            style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}
          >
            <div style={{ position: 'relative' }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pakan, obat, seser..."
                style={{
                  background: 'var(--mrkoi-surface)',
                  border: '1px solid var(--mrkoi-border)',
                  color: '#fff',
                  borderRadius: 999,
                  padding: '9px 36px 9px 14px',
                  fontSize: 13.5,
                  minWidth: 220,
                }}
              />
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  right: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.55)',
                }}
              />
            </div>

            <select
              value={filters.sort}
              onChange={(e) => applyFilter({ sort: e.target.value })}
              aria-label="Urutkan produk"
              style={{
                background: 'var(--mrkoi-surface)',
                border: '1px solid var(--mrkoi-border)',
                color: '#fff',
                borderRadius: 999,
                padding: '9px 14px',
                fontSize: 13.5,
              }}
            >
              <option value="featured">Unggulan</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
          </form>
        </div>

        <div className="mrkoi-pills" role="tablist" aria-label="Kategori produk">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={`mrkoi-pill ${filters.category === cat.key ? 'is-active' : ''}`}
              onClick={() => applyFilter({ category: cat.key })}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              borderRadius: 18,
              border: '1px dashed var(--mrkoi-border)',
              color: 'var(--mrkoi-muted)',
            }}
          >
            Belum ada produk pada kategori atau kata kunci ini.
          </div>
        ) : (
          <>
            <div className="mrkoi-grid">
              {pagedItems.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
            <PaginationBar
              page={page}
              totalItems={items.length}
              pageSize={10}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </PublicLayout>
  )
}
