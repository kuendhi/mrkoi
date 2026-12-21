import { Head, router } from '@inertiajs/react'
import { Search } from 'lucide-react'
import { useState } from 'react'
import PublicLayout from '../components/mrkoi_layout.js'
import KoiCard from '../components/koi_card.js'
import type { KoiCardItem } from '../components/koi_card.js'

type SearchProps = {
  q: string
  koi: KoiCardItem[]
  meta: { total: number }
}

export default function SearchPage({ q, koi, meta }: SearchProps) {
  const [term, setTerm] = useState(q)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    router.get('/search', term.trim() ? { q: term.trim() } : {})
  }

  return (
    <PublicLayout activePath="/search">
      <Head title={q ? `Cari "${q}" — MR KOI Blitar` : 'Cari Koi — MR KOI Blitar'} />

      <section className="mrkoi-container mrkoi-section">
        <h1 className="mrkoi-section-title" style={{ marginBottom: 16 }}>
          Cari <span>Koi</span>
        </h1>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', gap: 10, maxWidth: 560, marginBottom: 28 }}
        >
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Cari nama, kode (MRK-001), varietas, atau bloodline..."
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
            <span>Cari</span>
          </button>
        </form>

        {q && (
          <p style={{ color: 'var(--mrkoi-muted)', marginBottom: 20, fontSize: 14 }}>
            Ditemukan {meta.total} hasil untuk <strong>&ldquo;{q}&rdquo;</strong>
          </p>
        )}

        {koi.length === 0 ? (
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 32,
            }}
          >
            <p style={{ color: 'var(--mrkoi-muted)' }}>
              Tidak ada koi yang cocok dengan kata kunci tersebut.
            </p>
          </div>
        ) : (
          <div className="mrkoi-grid">
            {koi.map((item) => (
              <KoiCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
