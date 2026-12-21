import { Link } from '@adonisjs/inertia/react'
import { MessageCircle, Play, Plus } from 'lucide-react'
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
  championBadge?: string | null
  hasVideo?: boolean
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
          {(Boolean(item.isChampion) || Boolean(item.championBadge)) && (
            <span className="mrkoi-badge-champ">
              {(item.championBadge || 'JUARA').toUpperCase()}
            </span>
          )}
          {item.status === 'sold' && (
            <span
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                background: 'rgba(220, 38, 38, 0.94)',
                color: '#fff',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: '0.1em',
                padding: '4px 9px',
                borderRadius: 6,
                boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
              }}
            >
              SOLD
            </span>
          )}
          {Boolean(item.hasVideo) && (
            <span
              style={{
                position: 'absolute',
                bottom: 10,
                left: 10,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                background: 'rgba(15, 23, 42, 0.84)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.06em',
                padding: '3px 7px',
                borderRadius: 6,
              }}
            >
              <Play size={10} fill="currentColor" />
              VIDEO
            </span>
          )}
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
          <div className="mrkoi-card-actions">
            <Link href={`/koi/${item.slug}`} className="mrkoi-btn-detail">
              Detail →
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              title={
                item.status === 'available'
                  ? 'Inquiry / Beli Koi'
                  : 'Koi sudah terjual — Kirim Inquiry / Tanya Koi Serupa'
              }
              aria-label={
                item.status === 'available'
                  ? `Inquiry atau beli ${item.name}`
                  : `Inquiry ${item.name}`
              }
              className="mrkoi-btn-plus"
              style={
                item.status !== 'available'
                  ? { background: '#27272a', borderColor: 'rgba(255,255,255,0.2)' }
                  : undefined
              }
            >
              {item.status === 'available' ? <Plus size={16} /> : <MessageCircle size={15} />}
            </button>
          </div>
        </div>
      </article>

      {modalOpen && <QuickInquiryModal item={item} onClose={() => setModalOpen(false)} />}
    </>
  )
}
