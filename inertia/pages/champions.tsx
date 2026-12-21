import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Trophy } from 'lucide-react'
import PublicLayout from '../components/mrkoi_layout.js'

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

export default function Champions({ champions }: { champions: ChampionItem[] }) {
  return (
    <PublicLayout activePath="/champions">
      <Head title="Prestasi Champion — MR KOI Blitar" />

      <section className="mrkoi-container mrkoi-section">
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
          REKAM JEJAK KONTES
        </div>
        <h1 className="mrkoi-section-title" style={{ marginBottom: 24 }}>
          Daftar <span>Champions</span>
        </h1>

        {champions.length === 0 ? (
          <p style={{ color: 'var(--mrkoi-muted)' }}>Belum ada catatan prestasi.</p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 20,
            }}
          >
            {champions.map((c) => (
              <article
                key={c.id}
                style={{
                  background: 'var(--mrkoi-surface)',
                  border: '1px solid var(--mrkoi-border)',
                  borderRadius: 16,
                  padding: 20,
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
                    marginBottom: 8,
                  }}
                >
                  <Trophy size={15} />
                  <span>
                    {c.year} • {c.location}
                  </span>
                </div>
                <h2 style={{ fontSize: 19, fontWeight: 800 }}>{c.title}</h2>
                <p style={{ color: 'var(--mrkoi-muted)', fontSize: 14, marginTop: 4 }}>
                  {c.eventName}
                </p>
                {c.koiName && c.koiSlug && (
                  <div style={{ marginTop: 12 }}>
                    <Link
                      href={`/koi/${c.koiSlug}`}
                      className="mrkoi-pill"
                      style={{ color: '#fff' }}
                    >
                      Lihat {c.koiName} →
                    </Link>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  )
}
