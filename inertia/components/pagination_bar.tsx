import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLang } from '../lib/i18n.js'

type PaginationBarProps = {
  page: number
  totalItems: number
  pageSize?: number
  onPageChange: (nextPage: number) => void
}

export default function PaginationBar({
  page,
  totalItems,
  pageSize = 10,
  onPageChange,
}: PaginationBarProps) {
  const { t } = useLang()
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize + 1
  const end = Math.min(totalItems, safePage * pageSize)

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 22,
        paddingTop: 14,
        borderTop: '1px solid var(--mrkoi-border)',
      }}
    >
      <div style={{ fontSize: 12.5, color: 'var(--mrkoi-muted)' }}>
        {t(
          `Menampilkan ${start}–${end} dari ${totalItems} item`,
          `Showing ${start}–${end} of ${totalItems} items`
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label={t('Halaman sebelumnya', 'Previous page')}
          className="mrkoi-pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 11px',
            opacity: safePage <= 1 ? 0.45 : 1,
            cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
          }}
        >
          <ChevronLeft size={14} />
          <span>{t('Prev', 'Prev')}</span>
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === safePage ? 'page' : undefined}
            className={`mrkoi-pill ${p === safePage ? 'is-active' : ''}`}
            style={{
              minWidth: 34,
              padding: '6px 10px',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label={t('Halaman berikutnya', 'Next page')}
          className="mrkoi-pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 11px',
            opacity: safePage >= totalPages ? 0.45 : 1,
            cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
          }}
        >
          <span>{t('Next', 'Next')}</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
