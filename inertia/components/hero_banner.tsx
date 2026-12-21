import { Link } from '@adonisjs/inertia/react'
import type { CSSProperties } from 'react'

export type HeroBannerProps = {
  eyebrow: string | null
  title: string
  subtitle: string | null
  eventName: string | null
  eventLocation: string | null
  koiLabel: string | null
  koiSizeLabel: string | null
  originLine: string | null
  imagePath: string | null
  ctaLabel: string | null
  ctaUrl: string | null
}

function splitChampionTitleAndRank(rawTitle: string) {
  const clean = (rawTitle || 'JUNIOR 1st CHAMPION').trim()
  const rankMatch = clean.match(/\b(\d+)(st|nd|rd|th)\b/i)
  if (!rankMatch) {
    return {
      words: clean.split(/\s+/).filter(Boolean),
      rankValue: '',
      rankSuffix: '',
    }
  }
  const withoutRank = clean.replace(rankMatch[0], ' ').replace(/\s+/g, ' ').trim()
  return {
    words: (withoutRank || 'CHAMPION').split(/\s+/).filter(Boolean),
    rankValue: rankMatch[1],
    rankSuffix: rankMatch[2].toLowerCase(),
  }
}

export default function HeroBannerSection({ hero }: { hero: HeroBannerProps }) {
  const { words, rankValue, rankSuffix } = splitChampionTitleAndRank(hero.title)
  const longestWord = Math.max(...words.map((w) => w.length), 1)
  const ts = Math.min(1, 8.5 / longestWord)

  return (
    <section className="mrkoi-banner" aria-label="Banner MR Koi Blitar">
      <svg className="mrkoi-banner-swoosh" viewBox="0 0 560 90" fill="none" aria-hidden="true">
        <defs>
          <linearGradient
            id="mrkoiSwooshGrad"
            x1="0"
            y1="0"
            x2="560"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#ff2a1a" stopOpacity="0" />
            <stop offset=".25" stopColor="#ff2a1a" />
            <stop offset="1" stopColor="#ff2a1a" stopOpacity=".15" />
          </linearGradient>
        </defs>
        <path
          d="M6 4 H150 C210 4 235 34 300 40 H560"
          stroke="url(#mrkoiSwooshGrad)"
          strokeWidth="2"
        />
        <path
          d="M6 10 H140 C205 10 232 44 305 50 H560"
          stroke="#ff2a1a"
          strokeOpacity=".28"
          strokeWidth="1.2"
        />
      </svg>
      <div className="mrkoi-banner-vignette" aria-hidden="true" />

      <div className="mrkoi-banner-stage">
        <div className="mrkoi-banner-copy">
          <div className="mrkoi-banner-collection">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5 3h14v2h3v3a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 16.92V19h4v2H7v-2h4v-2.08A6 6 0 0 1 7.42 13H7a5 5 0 0 1-5-5V5h3V3zm0 4H4v1a3 3 0 0 0 3 3V7zm14 0v4a3 3 0 0 0 3-3V7h-3z" />
            </svg>
            <span>{hero.eyebrow || 'Koleksi Juara'}</span>
          </div>

          <div
            className="mrkoi-banner-title-row"
            style={{ '--ts': ts.toFixed(3) } as CSSProperties}
          >
            <h1 className="mrkoi-banner-champion">
              {words.map((w, idx) => (
                <span key={`${w}-${idx}`} className="word">
                  {w}
                </span>
              ))}
            </h1>
            {rankValue && (
              <div className="mrkoi-banner-rank" aria-label="Peringkat">
                <span className="rank-value">{rankValue}</span>
                <span className="rank-suffix">{rankSuffix}</span>
              </div>
            )}
          </div>

          {hero.eventName && <p className="mrkoi-banner-event">{hero.eventName}</p>}
          {hero.eventLocation && <div className="mrkoi-banner-location">{hero.eventLocation}</div>}

          <div className="mrkoi-banner-rule" aria-hidden="true" />

          {(hero.koiLabel || hero.koiSizeLabel) && (
            <div className="mrkoi-banner-pill">
              <span>{hero.koiLabel}</span>
              {hero.koiSizeLabel && <span className="pill-size">{hero.koiSizeLabel}</span>}
            </div>
          )}

          {hero.originLine && <p className="mrkoi-banner-breeder">{hero.originLine}</p>}

          <Link href={hero.ctaUrl ?? '/available-koi'} className="mrkoi-banner-cta">
            <span>{hero.ctaLabel ?? 'Lihat Koi Tersedia'}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h15M13 6l6 6-6 6" />
            </svg>
          </Link>

          <div className="mrkoi-banner-shipping">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z" />
            </svg>
            <span>Pengiriman Seluruh Indonesia & Ekspor</span>
          </div>
        </div>

        <div className="mrkoi-banner-fish-wrap">
          <div className="mrkoi-banner-fish">
            <div className="mrkoi-banner-fish-glow" aria-hidden="true" />
            {hero.imagePath ? (
              <img
                src={hero.imagePath}
                alt={`${hero.koiLabel ?? 'Hero Koi'} ${hero.koiSizeLabel ?? ''}`.trim()}
              />
            ) : (
              <div
                style={{
                  aspectRatio: '3 / 4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'rgba(255,255,255,0.55)',
                  fontSize: 13,
                }}
              >
                [Foto Hero Champion]
              </div>
            )}
            <div className="mrkoi-banner-ripple" aria-hidden="true" />
          </div>

          <div className="mrkoi-banner-caption">
            {(hero.koiLabel || hero.koiSizeLabel) && (
              <div className="mrkoi-banner-caption-main">
                <span>
                  {hero.koiLabel}
                  {hero.koiSizeLabel && (
                    <>
                      {' '}
                      - <span className="cap-size">{hero.koiSizeLabel}</span>
                    </>
                  )}
                </span>
              </div>
            )}
            <div className="mrkoi-banner-caption-breeder">BREEDER BY MR KOI BLITAR</div>
          </div>
        </div>
      </div>

      <div className="mrkoi-banner-features-wrap">
        <footer className="mrkoi-banner-features" aria-label="Keunggulan">
          <div className="mrkoi-banner-feature">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l7 2.6V11c0 4.6-3 8-7 10-4-2-7-5.4-7-10V5.6L12 3z" />
              <path d="M9 11.6l2.1 2.1L15.4 9.4" />
            </svg>
            <div>
              <div className="mrkoi-banner-feature-title">Kualitas Premium</div>
              <div className="mrkoi-banner-feature-sub">Koi Pilihan</div>
            </div>
          </div>

          <div className="mrkoi-banner-feature">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2.5 6h11v10h-11zM13.5 10h4l3.5 3.5V16h-7.5" />
              <circle cx="6.5" cy="17.8" r="1.9" />
              <circle cx="17" cy="17.8" r="1.9" />
              <path d="M8.4 17.8h6.7M2.5 17.8h2.1M18.9 17.8h2.1" />
            </svg>
            <div>
              <div className="mrkoi-banner-feature-title">Kemasan Aman</div>
              <div className="mrkoi-banner-feature-sub">Siap Kirim</div>
            </div>
          </div>

          <div className="mrkoi-banner-feature">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="9.5" r="5.5" />
              <path
                d="M12 6.6l.9 1.9 2.1.3-1.5 1.5.35 2.1L12 11.4l-1.85 1 .35-2.1L9 8.8l2.1-.3L12 6.6z"
                fill="currentColor"
                stroke="none"
              />
              <path d="M8.6 14.2L6.8 21l5.2-2.7L17.2 21l-1.8-6.8" />
            </svg>
            <div>
              <div className="mrkoi-banner-feature-title">Breeder Terbaik</div>
              <div className="mrkoi-banner-feature-sub">Dari Blitar</div>
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}
