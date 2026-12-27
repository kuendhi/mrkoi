import { Head, usePage } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  Activity,
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Fish,
  MessageSquare,
  Plus,
  Receipt,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react'
import { useState } from 'react'
import AdminLayout from '../../components/admin_layout.js'
import { formatRupiah } from '../../lib/format.js'

type ChartDay = {
  date: string
  label: string
  revenue: number
  inquiries: number
}

type TopClickedItem = {
  type: 'koi' | 'product' | 'champion' | 'ready_champion'
  id: number
  code: string
  name: string
  href: string
  photoUrl?: string | null
  totalClicks: number
  clicks10d: number
  daily10d: { date: string; label: string; clicks: number }[]
}

type DashboardProps = {
  stats: {
    available: number
    reserved: number
    sold: number
    totalInquiries: number
    newInquiries: number
    pendingTransactions: number
    paidTransactions: number
    totalRevenue: number
  }
  chartDays: ChartDay[]
  topClickedItems?: TopClickedItem[]
  koiWithoutPhoto: { id: number; code: string; name: string }[]
  recentInquiries: {
    id: number
    code: string
    customerName: string | null
    customerWhatsapp: string | null
    subtotalAmount: number
    status: string
    itemCount: number
    createdAt: string
  }[]
  recentTransactions: {
    id: number
    code: string
    buyerName: string
    itemsSummary: string
    totalAmount: number
    paymentMethod: string
    paymentStatus: string
    createdAt: string
  }[]
}

function MiniSparkline({ color, points }: { color: string; points: number[] }) {
  const max = Math.max(...points, 1)
  const w = 74
  const h = 28
  const coords = points.map((p, i) => {
    const x = (i / Math.max(points.length - 1, 1)) * w
    const y = h - (p / max) * (h - 6) - 3
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
    </svg>
  )
}

const DAY_BAR_COLORS = [
  '#6366f1',
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#84cc16',
  '#eab308',
  '#f97316',
  '#ec4899',
  '#8b5cf6',
  '#e11d48',
]

function Mini10DayClickChart({
  days,
}: {
  days: { date: string; label: string; clicks: number }[]
}) {
  const max = Math.max(...days.map((d) => d.clicks), 1)
  return (
    <div style={{ marginTop: 10 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
          alignItems: 'end',
          gap: 4,
          height: 64,
          padding: '6px 5px 4px',
          background: '#f8fafc',
          borderRadius: 8,
          border: '1px solid #e2e8f0',
        }}
      >
        {days.map((d, i) => {
          const pct = d.clicks > 0 ? Math.max(18, Math.round((d.clicks / max) * 100)) : 10
          const color = DAY_BAR_COLORS[i % DAY_BAR_COLORS.length]
          return (
            <div
              key={d.date}
              title={`${d.label}: ${d.clicks} klik/kunjungan`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: '100%',
                gap: 2,
              }}
            >
              {d.clicks > 0 && (
                <span style={{ fontSize: 9, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
                  {d.clicks}
                </span>
              )}
              <div
                style={{
                  width: '100%',
                  height: `${pct}%`,
                  borderRadius: 3,
                  background: color,
                  opacity: d.clicks > 0 ? 1 : 0.25,
                }}
              />
            </div>
          )
        })}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
          gap: 4,
          padding: '3px 5px 0',
          textAlign: 'center',
          fontSize: 9.5,
          fontWeight: 700,
        }}
      >
        {days.map((d, i) => (
          <span
            key={d.date}
            style={{ color: DAY_BAR_COLORS[i % DAY_BAR_COLORS.length] }}
            title={d.label}
          >
            {d.label.slice(0, 2)}
          </span>
        ))}
      </div>
    </div>
  )
}

const ITEM_TYPE_LABEL: Record<TopClickedItem['type'], { label: string; bg: string; fg: string }> = {
  koi: { label: 'Koi', bg: '#fef2f2', fg: '#be123c' },
  product: { label: 'Produk', bg: '#eff6ff', fg: '#1d4ed8' },
  champion: { label: 'Champion', bg: '#fefce8', fg: '#a16207' },
  ready_champion: { label: 'Ready Champion', bg: '#f0fdf4', fg: '#15803d' },
}

export default function AdminDashboard({
  stats,
  chartDays,
  topClickedItems = [],
  koiWithoutPhoto,
  recentInquiries,
  recentTransactions,
}: DashboardProps) {
  const { user } = usePage<{
    user?: { fullName?: string | null; email?: string; initials?: string }
  }>().props

  const [metric, setMetric] = useState<'revenue' | 'inquiries'>('revenue')
  const [range, setRange] = useState<7 | 14>(14)

  const visibleDays = chartDays.slice(-range)
  const values = visibleDays.map((d) => (metric === 'revenue' ? d.revenue : d.inquiries))
  const maxVal = Math.max(...values, 1)
  const peakIdx = values.indexOf(Math.max(...values))
  const peakDay = visibleDays[peakIdx]

  const chartW = 620
  const chartH = 200
  const padX = 16
  const padY = 22
  const innerW = chartW - padX * 2
  const innerH = chartH - padY * 2

  const pts = visibleDays.map((d, i) => {
    const val = metric === 'revenue' ? d.revenue : d.inquiries
    const x = padX + (i / Math.max(visibleDays.length - 1, 1)) * innerW
    const y = padY + innerH - (val / maxVal) * innerH
    return { x, y, val, label: d.label }
  })

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')
  const areaPath =
    pts.length > 0
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`
      : ''

  const todayText = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  const kpiCards = [
    {
      label: 'Total Pendapatan',
      value: formatRupiah(stats.totalRevenue),
      sub: `${stats.paidTransactions} transaksi lunas`,
      bg: '#fff1f2',
      color: '#e11d48',
      icon: TrendingUp,
      spark: chartDays.slice(-6).map((d) => d.revenue || 1),
    },
    {
      label: 'Total Inquiry',
      value: String(stats.totalInquiries),
      sub: `${stats.newInquiries} inquiry baru`,
      bg: '#f5f3ff',
      color: '#7c3aed',
      icon: MessageSquare,
      spark: chartDays.slice(-6).map((d) => d.inquiries || 1),
    },
    {
      label: 'Koi Terjual',
      value: String(stats.sold),
      sub: `${stats.reserved} sedang dipesan`,
      bg: '#fffbeb',
      color: '#d97706',
      icon: ShoppingBag,
      spark: [2, 3, 2, 4, 3, Math.max(stats.sold, 1)],
    },
    {
      label: 'Koi Tersedia',
      value: String(stats.available),
      sub: 'Siap dipasarkan',
      bg: '#ecfdf5',
      color: '#10b981',
      icon: Fish,
      spark: [4, 5, 4, 6, 5, Math.max(stats.available, 1)],
    },
  ]

  const statusPills = [
    { label: 'Tersedia', count: stats.available, color: '#10b981', bg: '#ecfdf5' },
    { label: 'Dipesan', count: stats.reserved, color: '#d97706', bg: '#fffbeb' },
    { label: 'Terjual', count: stats.sold, color: '#e11d48', bg: '#fff1f2' },
    { label: 'Inquiry Baru', count: stats.newInquiries, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Bayar Pending', count: stats.pendingTransactions, color: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Bayar Lunas', count: stats.paidTransactions, color: '#059669', bg: '#ecfdf5' },
  ]

  return (
    <AdminLayout activePath="/admin">
      <Head title="Dashboard Admin — MR KOI Blitar" />

      {/* Top Bar */}
      <div className="admin-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src="/brand/logo-mrkoi.webp"
            alt="MR KOI"
            width={28}
            height={28}
            style={{ borderRadius: '999px' }}
          />
          <span style={{ fontWeight: 700, fontSize: 15 }}>MR KOI Blitar</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link
            href="/admin/koi/create"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#e11d48',
              color: '#fff',
              padding: '8px 16px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 6px 16px rgba(225, 29, 72, 0.25)',
            }}
          >
            <Plus size={15} />
            <span>Tambah Koi</span>
          </Link>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              fontSize: 12.5,
              color: '#475569',
            }}
          >
            <Calendar size={14} />
            <span>{todayText}</span>
          </div>

          <Link
            href="/admin/inquiries"
            aria-label="Notifikasi inquiry baru"
            style={{
              position: 'relative',
              width: 36,
              height: 36,
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#334155',
            }}
          >
            <Bell size={16} />
            {stats.newInquiries > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  minWidth: 18,
                  height: 18,
                  borderRadius: 999,
                  background: '#e11d48',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {stats.newInquiries}
              </span>
            )}
          </Link>

          <div
            title={user?.email}
            style={{
              width: 36,
              height: 36,
              borderRadius: '999px',
              background: '#ffe4e6',
              color: '#e11d48',
              fontWeight: 800,
              fontSize: 12.5,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {user?.initials ?? 'AI'}
          </div>
        </div>
      </div>

      {/* Row 1: 4 KPI Cards */}
      <div className="admin-kpi-grid">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 12.5, color: '#64748b', fontWeight: 500 }}>
                    {card.label}
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      marginTop: 4,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {card.value}
                  </div>
                </div>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: card.bg,
                    color: card.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} />
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 11.5, color: card.color, fontWeight: 600 }}>
                  {card.sub}
                </span>
                <MiniSparkline color={card.color} points={card.spark} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Row 2: Status Pipeline + System Status */}
      <div className="admin-mid-grid">
        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Activity size={17} color="#e11d48" />
            <h2 style={{ fontSize: 15.5, fontWeight: 700 }}>Analitik Stok & Pesanan</h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {statusPills.map((pill) => (
              <div
                key={pill.label}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '999px',
                    background: pill.color,
                  }}
                />
                <span style={{ color: '#334155' }}>{pill.label}</span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: pill.bg,
                    color: pill.color,
                    fontWeight: 800,
                    fontSize: 12,
                  }}
                >
                  {pill.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="admin-card"
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>Status Sistem</span>
            <span style={{ fontSize: 11.5, color: '#10b981', fontWeight: 700 }}>● Online</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 10,
            }}
          >
            <div>
              <div style={{ fontSize: 11.5, color: '#64748b' }}>Database MySQL</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#10b981' }}>Terhubung</div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#e11d48' }}>100%</div>
          </div>
        </div>
      </div>

      {/* Row 3: Overview Chart + Recent Inquiries */}
      <div className="admin-main-grid">
        <div className="admin-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 800 }}>Overview Aktivitas</h2>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Puncak {range} hari terakhir:{' '}
                <strong style={{ color: '#e11d48' }}>
                  {peakDay
                    ? metric === 'revenue'
                      ? `${formatRupiah(peakDay.revenue)} (${peakDay.label})`
                      : `${peakDay.inquiries} inquiry (${peakDay.label})`
                    : '-'}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setRange(7)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  background: range === 7 ? '#e11d48' : '#f1f5f9',
                  color: range === 7 ? '#fff' : '#475569',
                }}
              >
                7 Hari
              </button>
              <button
                type="button"
                onClick={() => setRange(14)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  background: range === 14 ? '#e11d48' : '#f1f5f9',
                  color: range === 14 ? '#fff' : '#475569',
                }}
              >
                14 Hari
              </button>
              <select
                aria-label="Pilih metrik grafik"
                value={metric}
                onChange={(e) => setMetric(e.target.value as 'revenue' | 'inquiries')}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  background: '#fff',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <option value="revenue">Pendapatan</option>
                <option value="inquiries">Inquiry</option>
              </select>
            </div>
          </div>

          <div style={{ width: '100%', overflow: 'hidden' }}>
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            >
              <defs>
                <linearGradient id="mrkoiAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e11d48" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#e11d48" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padY + innerH - ratio * innerH
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={y}
                    x2={chartW - padX}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />
                )
              })}
              {areaPath && <path d={areaPath} fill="url(#mrkoiAreaGrad)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {pts.map((p, idx) => (
                <g key={p.label}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={idx === peakIdx ? 5 : 3.2}
                    fill={idx === peakIdx ? '#e11d48' : '#fff'}
                    stroke="#e11d48"
                    strokeWidth="2"
                  />
                  <text x={p.x} y={chartH - 4} textAnchor="middle" fontSize="10" fill="#64748b">
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="admin-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <h2 style={{ fontSize: 16, fontWeight: 800 }}>Inquiry Masuk</h2>
            <Link
              href="/admin/inquiries"
              style={{ fontSize: 12.5, color: '#e11d48', fontWeight: 700 }}
            >
              Lihat Semua
            </Link>
          </div>

          {recentInquiries.length === 0 ? (
            <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada inquiry masuk.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentInquiries.map((inq) => {
                const name = inq.customerName || inq.code
                const initials = name.slice(0, 2).toUpperCase()
                return (
                  <div
                    key={inq.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '999px',
                          background: '#f1f5f9',
                          color: '#334155',
                          fontWeight: 700,
                          fontSize: 12,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {initials}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13.5,
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {name}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>
                          {inq.itemCount} koi • {formatRupiah(inq.subtotalAmount)}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{inq.createdAt}</div>
                      {inq.status === 'new' && (
                        <span
                          style={{
                            display: 'inline-block',
                            marginTop: 2,
                            padding: '1px 7px',
                            borderRadius: 999,
                            background: '#e11d48',
                            color: '#fff',
                            fontSize: 10.5,
                            fontWeight: 700,
                          }}
                        >
                          Baru
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Recent Transactions + Koi Without Photo / Quick Shortcuts */}
      <div className="admin-bottom-grid">
        <div className="admin-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Receipt size={16} color="#e11d48" />
              <h2 style={{ fontSize: 15.5, fontWeight: 800 }}>Transaksi Terbaru</h2>
            </div>
            <Link
              href="/admin/transactions"
              style={{ fontSize: 12.5, color: '#e11d48', fontWeight: 700 }}
            >
              Kelola Transaksi →
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada transaksi tercatat.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentTransactions.map((t) => (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    fontSize: 13,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>
                      {t.buyerName}{' '}
                      <span style={{ color: '#64748b', fontWeight: 500 }}>({t.code})</span>
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: '#64748b',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {t.itemsSummary}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 800, color: '#0f172a' }}>
                      {formatRupiah(t.totalAmount)}
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        color: t.paymentStatus === 'paid' ? '#10b981' : '#d97706',
                      }}
                    >
                      {t.paymentStatus === 'paid' ? (
                        <CheckCircle2 size={11} />
                      ) : (
                        <Clock size={11} />
                      )}
                      <span>{t.paymentStatus === 'paid' ? 'Lunas' : t.paymentStatus}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Award size={16} color="#e11d48" />
            <h2 style={{ fontSize: 15.5, fontWeight: 800 }}>Perlu Dilengkapi</h2>
          </div>

          {koiWithoutPhoto.length > 0 ? (
            <>
              <p style={{ fontSize: 12.5, color: '#64748b', marginBottom: 10 }}>
                Koi berikut belum memiliki foto di katalog:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {koiWithoutPhoto.map((k) => (
                  <Link
                    key={k.id}
                    href={`/admin/koi/${k.id}/edit`}
                    style={{
                      padding: '6px 11px',
                      borderRadius: 10,
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#92400e',
                    }}
                  >
                    [{k.code}] {k.name}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p style={{ fontSize: 13, color: '#10b981', fontWeight: 600 }}>
              Semua koi sudah memiliki foto.
            </p>
          )}
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 18 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Eye size={16} color="#e11d48" style={{ flexShrink: 0 }} />
              <h2
                style={{
                  fontSize: 15.5,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Top 10 Item Terpopuler
              </h2>
            </div>
            <p
              style={{
                fontSize: 12,
                color: '#64748b',
                marginTop: 2,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Tren view detail 10 hari terakhir
            </p>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 9px',
              borderRadius: 999,
              background: '#f1f5f9',
              color: '#334155',
              flexShrink: 0,
            }}
          >
            Top {topClickedItems.length}
          </span>
        </div>

        {topClickedItems.length === 0 ? (
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Belum ada data klik atau kunjungan detail item.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: 12,
            }}
          >
            {topClickedItems.map((item, idx) => {
              const badge = ITEM_TYPE_LABEL[item.type]
              return (
                <div
                  key={`${item.type}-${item.id}`}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: 12,
                    background: '#ffffff',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.name}
                        style={{
                          width: 46,
                          height: 46,
                          flexShrink: 0,
                          borderRadius: 9,
                          overflow: 'hidden',
                          background: '#0c2340',
                          border: '1px solid #cbd5e1',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {item.photoUrl ? (
                          <img
                            src={item.photoUrl}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        ) : (
                          <Fish size={18} color="#94a3b8" />
                        )}
                      </a>

                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: 6,
                              background: idx < 3 ? '#e11d48' : '#0f172a',
                              color: '#ffffff',
                            }}
                          >
                            #{idx + 1}
                          </span>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: 6,
                              background: badge.bg,
                              color: badge.fg,
                            }}
                          >
                            {badge.label}
                          </span>
                          <span style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600 }}>
                            {item.code}
                          </span>
                        </div>
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'block',
                            marginTop: 4,
                            fontSize: 13,
                            fontWeight: 700,
                            color: '#0f172a',
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={item.name}
                        >
                          {item.name}
                        </a>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#e11d48' }}>
                        {item.totalClicks.toLocaleString('id-ID')}
                      </div>
                      <div style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600 }}>
                        Total View
                      </div>
                    </div>
                  </div>

                  <Mini10DayClickChart days={item.daily10d} />

                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 11,
                      color: '#475569',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>10 hari terakhir:</span>
                    <strong>{item.clicks10d.toLocaleString('id-ID')} kunjungan</strong>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
