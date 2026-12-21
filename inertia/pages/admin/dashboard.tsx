import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import AdminLayout from '../../components/admin_layout.js'
import { formatRupiah } from '../../lib/format.js'

type DashboardProps = {
  stats: {
    available: number
    reserved: number
    sold: number
    newInquiries: number
  }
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
}

export default function AdminDashboard({
  stats,
  koiWithoutPhoto,
  recentInquiries,
}: DashboardProps) {
  const cards = [
    { label: 'Koi Tersedia', value: stats.available, color: '#16a34a' },
    { label: 'Koi Dipesan', value: stats.reserved, color: '#d97706' },
    { label: 'Koi Terjual', value: stats.sold, color: '#dc2626' },
    { label: 'Inquiry Baru', value: stats.newInquiries, color: '#2563eb' },
  ]

  return (
    <AdminLayout activePath="/admin">
      <Head title="Dashboard Admin — MR KOI Blitar" />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Dashboard</h1>
        <Link
          href="/admin/koi/create"
          style={{
            background: '#dc2626',
            color: '#fff',
            padding: '9px 16px',
            borderRadius: 8,
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          + Tambah Koi
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 14,
          marginBottom: 24,
        }}
      >
        {cards.map((c) => (
          <div
            key={c.label}
            style={{
              background: '#fff',
              border: '1px solid #e4e4e7',
              borderRadius: 12,
              padding: 18,
            }}
          >
            <div style={{ fontSize: 12.5, color: '#71717a', marginBottom: 6 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {koiWithoutPhoto.length > 0 && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, color: '#92400e', marginBottom: 6 }}>
            Koi Belum Memiliki Foto
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {koiWithoutPhoto.map((k) => (
              <Link
                key={k.id}
                href={`/admin/koi/${k.id}/edit`}
                style={{
                  background: '#fff',
                  border: '1px solid #fcd34d',
                  padding: '4px 10px',
                  borderRadius: 6,
                  fontSize: 12.5,
                  color: '#92400e',
                }}
              >
                [{k.code}] {k.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 18,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Inquiry Terbaru</h2>
          <Link href="/admin/inquiries" style={{ fontSize: 13, color: '#dc2626', fontWeight: 600 }}>
            Lihat Semua →
          </Link>
        </div>

        {recentInquiries.length === 0 ? (
          <p style={{ color: '#71717a', fontSize: 13.5 }}>Belum ada inquiry masuk.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr
                style={{ textAlign: 'left', borderBottom: '1px solid #e4e4e7', color: '#71717a' }}
              >
                <th style={{ padding: '8px 6px' }}>Kode</th>
                <th style={{ padding: '8px 6px' }}>Pelanggan</th>
                <th style={{ padding: '8px 6px' }}>Item</th>
                <th style={{ padding: '8px 6px' }}>Subtotal</th>
                <th style={{ padding: '8px 6px' }}>Status</th>
                <th style={{ padding: '8px 6px' }}>Waktu</th>
              </tr>
            </thead>
            <tbody>
              {recentInquiries.map((inq) => (
                <tr key={inq.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                  <td style={{ padding: '10px 6px', fontWeight: 600 }}>{inq.code}</td>
                  <td style={{ padding: '10px 6px' }}>
                    {inq.customerName || '-'} ({inq.customerWhatsapp || '-'})
                  </td>
                  <td style={{ padding: '10px 6px' }}>{inq.itemCount} koi</td>
                  <td style={{ padding: '10px 6px', fontWeight: 600 }}>
                    {formatRupiah(inq.subtotalAmount)}
                  </td>
                  <td style={{ padding: '10px 6px' }}>{inq.status}</td>
                  <td style={{ padding: '10px 6px', color: '#71717a' }}>{inq.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  )
}
