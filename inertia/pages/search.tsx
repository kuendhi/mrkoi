import { Head, router } from '@inertiajs/react'
import { Loader2, Search } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import PublicLayout from '../components/mrkoi_layout.js'
import KoiCard from '../components/koi_card.js'
import type { KoiCardItem } from '../components/koi_card.js'
import { useLang } from '../lib/i18n.js'

type SearchMeta = {
  page: number
  perPage: number
  total: number
  lastPage: number
}

type SearchProps = {
  q: string
  koi: KoiCardItem[]
  meta: SearchMeta
}

export default function SearchPage({ q, koi, meta }: SearchProps) {
  const [term, setTerm] = useState(q)
  const [extraItems, setExtraItems] = useState<KoiCardItem[]>([])
  const [loadedPage, setLoadedPage] = useState<number>(meta.page || 1)
  const [loadingMore, setLoadingMore] = useState(false)
  const { t } = useLang()

  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const items = [...koi, ...extraItems]
  const hasMore = loadedPage < meta.lastPage

  const loadNextPage = useCallback(async () => {
    if (loadingMore || loadedPage >= meta.lastPage) return
    setLoadingMore(true)
    try {
      const nextPage = loadedPage + 1
      const params = new URLSearchParams({ page: String(nextPage) })
      if (q) params.set('q', q)
      const res = await fetch(`/api/search?${params.toString()}`)
      if (!res.ok) return
      const data = (await res.json()) as { koi: KoiCardItem[]; meta: SearchMeta }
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
  }, [koi, loadedPage, loadingMore, meta.lastPage, q])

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    router.get('/search', term.trim() ? { q: term.trim() } : {}, {
      onSuccess: () => {
        setExtraItems([])
        setLoadedPage(1)
      },
    })
  }

  return (
    <PublicLayout activePath="/search">
      <Head
        title={
          q
            ? `${t('Cari', 'Search')} "${q}" — MR KOI Blitar`
            : t('Cari Koi — MR KOI Blitar', 'Search Koi — MR KOI Blitar')
        }
      />

      <section className="mrkoi-container mrkoi-section">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <h1 className="mrkoi-section-title">
            {t('Cari', 'Search')} <span>Koi</span>
          </h1>
          <div style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5 }}>
            {t(
              `Menampilkan ${items.length} dari ${meta.total} koi`,
              `Showing ${items.length} of ${meta.total} koi`
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', gap: 10, maxWidth: 560, marginBottom: 28 }}
        >
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t(
              'Cari nama, kode (MRK-001), varietas, atau bloodline...',
              'Search name, code (MRK-001), variety, or bloodline...'
            )}
            style={{
              flex: 1,
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              color: 'var(--mrkoi-text)',
              borderRadius: 999,
              padding: '11px 18px',
              fontSize: 14,
            }}
          />
          <button type="submit" className="mrkoi-btn-primary">
            <Search size={16} />
            <span>{t('Cari', 'Search')}</span>
          </button>
        </form>

        {q && (
          <p style={{ color: 'var(--mrkoi-muted)', marginBottom: 20, fontSize: 14 }}>
            {t(`Ditemukan ${meta.total} hasil untuk`, `Found ${meta.total} results for`)}{' '}
            <strong>&ldquo;{q}&rdquo;</strong>
          </p>
        )}

        {items.length === 0 ? (
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 32,
            }}
          >
            <p style={{ color: 'var(--mrkoi-muted)' }}>
              {t(
                'Tidak ada koi yang cocok dengan kata kunci tersebut.',
                'No koi matched your search query.'
              )}
            </p>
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
                  : t('Muat 10 Koi Berikutnya', 'Load Next 10 Koi')}
              </span>
            </button>
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
