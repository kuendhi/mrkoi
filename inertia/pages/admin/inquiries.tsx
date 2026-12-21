import { Head, router } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import AdminLayout from '../../components/admin_layout.js'
import { formatRupiah } from '../../lib/format.js'

type InquiryRow = {
  id: number
  code: string
  source: string
  customerName: string | null
  customerWhatsapp: string | null
  subtotalAmount: number
  note: string | null
  status: string
  createdAt: string
  items: { id: number; koiCode: string; koiName: string; priceAmount: number }[]
}

export default function AdminInquiries({
  inquiries,
  activeStatus,
}: {
  inquiries: InquiryRow[]
  activeStatus: string
}) {
  return (
    <AdminLayout activePath="/admin/inquiries">
      <Head title="Inquiry Masuk — Admin MR KOI" />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
        }}
      >
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Daftar Inquiry</h1>
        <select
          value={activeStatus}
          onChange={(e) =>
            router.get('/admin/inquiries', e.target.value ? { status: e.target.value } : {})
          }
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #d4d4d8',
            background: '#fff',
          }}
        >
          <option value="">Semua Status</option>
          <option value="new">Baru</option>
          <option value="followed_up">Sudah Dihubungi</option>
          <option value="closed">Selesai</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {inquiries.length === 0 ? (
          <div style={{ background: '#fff', padding: 24, borderRadius: 12, color: '#71717a' }}>
            Belum ada inquiry.
          </div>
        ) : (
          inquiries.map((inq) => (
            <div
              key={inq.id}
              style={{
                background: '#fff',
                border: '1px solid #e4e4e7',
                borderRadius: 12,
                padding: 18,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <strong>{inq.code}</strong> • {inq.createdAt}
                  <div style={{ fontSize: 13.5, color: '#52525b', marginTop: 4 }}>
                    Pelanggan: <strong>{inq.customerName || '-'}</strong> (
                    {inq.customerWhatsapp || '-'})
                  </div>
                  {inq.note && (
                    <div style={{ fontSize: 13, color: '#71717a', marginTop: 4 }}>
                      Catatan: {inq.note}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong style={{ color: '#dc2626', fontSize: 16 }}>
                    {formatRupiah(inq.subtotalAmount)}
                  </strong>
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      router.post(`/admin/inquiries/${inq.id}/status`, { status: e.target.value })
                    }
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: '1px solid #d4d4d8',
                      background: '#fff',
                      fontSize: 13,
                    }}
                  >
                    <option value="new">Baru</option>
                    <option value="followed_up">Ditindaklanjuti</option>
                    <option value="closed">Selesai</option>
                  </select>
                  <Link
                    href={`/admin/transactions?inquiryId=${inq.id}`}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      background: '#18181b',
                      color: '#fff',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    Catat Transaksi →
                  </Link>
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid #f4f4f5',
                  fontSize: 13,
                }}
              >
                {inq.items.map((it) => (
                  <div
                    key={it.id}
                    style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}
                  >
                    <span>
                      [{it.koiCode}] {it.koiName}
                    </span>
                    <span>{formatRupiah(it.priceAmount)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  )
}
