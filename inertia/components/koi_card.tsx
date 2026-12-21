import { Link } from '@adonisjs/inertia/react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { formatRupiah, formatSex, formatStatus } from '../lib/format.js'
import QuickInquiryModal from './quick_inquiry_modal.js'

export type KoiCardItem = {
  id: number
  code: string
  slug: string
  name: string
  varietyName: string
  sizeCm: number
  sex: 'female' | 'male' | 'unknown'
  priceAmount: number
  status: 'available' | 'reserved' | 'sold'
  isChampion: boolean
  primaryPhotoUrl: string | null
}

export default function KoiCard({ item }: { item: KoiCardItem }) {
  const [modalOpen, setModalOpen] = useState(false)

  const statusColor =
    item.status === 'available'
      ? 'var(--mrkoi-green)'
      : item.status === 'reserved'
        ? '#f59e0b'
        : '#ef4444'

  return (
    <>
      <article className="mrkoi-card">
        <Link href={`/koi/${item.slug}`} className="mrkoi-card-media">
          {Boolean(item.isChampion) && <span className="mrkoi-badge-champ">JUARA</span>}
          {item.primaryPhotoUrl ? (
            <img
              src={item.primaryPhotoUrl}
              alt={`${item.name} ${item.varietyName} ${item.sizeCm} cm`}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          ) : (
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
              [Contoh Foto {item.code}]
            </span>
          )}
        </Link>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 8,
          }}
        >
          <Link href={`/koi/${item.slug}`} className="mrkoi-card-title">
            {item.name}
          </Link>
          <span style={{ fontSize: 11, color: 'var(--mrkoi-muted)', fontWeight: 600 }}>
            {item.code}
          </span>
        </div>

        <div className="mrkoi-card-meta">
          {item.varietyName} • {item.sizeCm} cm • {formatSex(item.sex)}
        </div>

        <div className="mrkoi-status" style={{ color: statusColor }}>
          ● {formatStatus(item.status)}
        </div>

        <div className="mrkoi-card-foot">
          <span className="mrkoi-price">{formatRupiah(item.priceAmount)}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {item.status === 'available' && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                title="Inquiry / Beli Koi"
                aria-label={`Inquiry atau beli ${item.name}`}
                className="mrkoi-pill"
                style={{ padding: '7px 10px', color: '#fff' }}
              >
                <Plus size={14} />
              </button>
            )}
            <Link
              href={`/koi/${item.slug}`}
              className="mrkoi-pill"
              style={{ color: '#fff', padding: '7px 12px' }}
            >
              Detail →
            </Link>
          </div>
        </div>
      </article>

      {modalOpen && <QuickInquiryModal item={item} onClose={() => setModalOpen(false)} />}
    </>
  )
}
