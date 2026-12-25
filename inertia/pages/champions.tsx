import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Crown, ExternalLink, Eye, MapPin, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import PublicLayout from '../components/mrkoi_layout.js'
import PaginationBar from '../components/pagination_bar.js'
import { useLang } from '../lib/i18n.js'
import { trackItemClick } from '../lib/track_click.js'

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

export default function Champions({ champions }: { champions: ChampionItem[] }) {
  const { t } = useLang()
  const [page, setPage] = useState(() => {
    if (typeof window === 'undefined') return 1
    const match = window.location.hash.match(/^#champion-(\d+)$/)
    if (!match) return 1
    const targetId = Number(match[1])
    const idx = champions.findIndex((c) => c.id === targetId)
    return idx >= 0 ? Math.floor(idx / 10) + 1 : 1
  })
  const [clickBump, setClickBump] = useState<Record<number, number>>({})
  const pagedChampions = champions.slice((page - 1) * 10, page * 10)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const match = window.location.hash.match(/^#champion-(\d+)$/)
    if (!match) return
    const el = document.getElementById(`champion-${match[1]}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [page])

  return (
    <PublicLayout activePath="/champions">
      <Head
        title={t(
          'Wall of Fame Champions — MR KOI Blitar',
          'Wall of Fame Champions — MR KOI Blitar'
        )}
      />

      <section className="mrkoi-container mrkoi-section">
        <div className="mrkoi-hof-hero">
          <div className="mrkoi-hof-eyebrow">
            <Crown size={15} />
            <span>{t('WALL OF FAME • REKAM JEJAK KONTES', 'WALL OF FAME • CONTEST LEGACY')}</span>
            <Crown size={15} />
          </div>
          <h1 className="mrkoi-hof-heading">
            {t('Wall of Fame Champions', 'Wall of Fame Champions')}
          </h1>
          <p
            style={{
              maxWidth: 620,
              margin: '10px auto 0',
              fontSize: 14,
              color: 'var(--mrkoi-muted)',
              lineHeight: 1.6,
            }}
          >
            {t(
              'Koleksi koi berprestasi MR KOI Blitar yang meraih gelar juara di berbagai ajang kontes bergengsi nasional & internasional.',
              'Award-winning koi collection from MR KOI Blitar recognized at prestigious national & international koi shows.'
            )}
          </p>
        </div>

        {champions.length === 0 ? (
          <p style={{ color: 'var(--mrkoi-muted)', textAlign: 'center', padding: 32 }}>
            {t('Belum ada catatan prestasi champion.', 'No champion records yet.')}
          </p>
        ) : (
          <div className="mrkoi-hof-grid">
            {pagedChampions.map((c) => {
              const itemIdLabel = c.koiCode
                ? `ID: ${c.koiCode}${c.koiId ? ` (#${c.koiId})` : ''}`
                : c.koiId
                  ? `ID #${c.koiId}`
                  : `CHAMPION #${c.id}`

              return (
                <article key={c.id} id={`champion-${c.id}`} className="mrkoi-hof-card">
                  <div className="mrkoi-hof-photo-frame">
                    <div className="mrkoi-hof-photo-inner">
                      <span className="mrkoi-hof-id-badge">{itemIdLabel}</span>
                      <span className="mrkoi-hof-year-badge">{c.year}</span>
                      {c.photoPath ? (
                        <img
                          src={c.photoPath}
                          alt={c.koiName ? `${c.title} — ${c.koiName}` : c.title}
                          loading="lazy"
                          decoding="async"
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

                  <h2
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: '#fff8e1',
                      lineHeight: 1.25,
                      marginBottom: 4,
                    }}
                  >
                    {c.koiName || c.eventName}
                  </h2>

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
                        {((c.clickCount ?? 0) + (clickBump[c.id] ?? 0)).toLocaleString('id-ID')}{' '}
                        {t('View', 'Views')}
                      </span>
                    </span>
                  </div>

                  {c.koiSlug ? (
                    <Link
                      href={`/koi/${c.koiSlug}`}
                      className="mrkoi-hof-cta"
                      onClick={() => {
                        trackItemClick('champion', c.id)
                        setClickBump((prev) => ({ ...prev, [c.id]: (prev[c.id] ?? 0) + 1 }))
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
                        trackItemClick('champion', c.id)
                        setClickBump((prev) => ({ ...prev, [c.id]: (prev[c.id] ?? 0) + 1 }))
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
                      {t('Arsip Prestasi MR KOI Blitar', 'MR KOI Blitar Hall of Fame Archive')}
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        )}

        <PaginationBar
          page={page}
          totalItems={champions.length}
          pageSize={10}
          onPageChange={setPage}
        />
      </section>
    </PublicLayout>
  )
}
