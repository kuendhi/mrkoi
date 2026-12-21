import { Head, router } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { useState } from 'react'
import AdminLayout from '../../../components/admin_layout.js'
import { formatRupiah, formatSex } from '../../../lib/format.js'

type AdminKoiItem = {
  id: number
  code: string
  slug: string
  name: string
  varietyName: string
  sizeCm: number
  sex: 'female' | 'male' | 'unknown'
  priceAmount: number
  status: 'available' | 'reserved' | 'sold'
  isFeatured: boolean
  isChampion: boolean
  primaryPhotoUrl: string | null
}

type Props = {
  koi: AdminKoiItem[]
  filters: { status: string; q: string }
}

export default function AdminKoiIndex({ koi, filters }: Props) {
  const [q, setQ] = useState(filters.q)
  const [status, setStatus] = useState(filters.status)

  const applyFilter = (nextStatus: string, nextQ: string) => {
    router.get('/admin/koi', {
      ...(nextStatus ? { status: nextStatus } : {}),
      ...(nextQ.trim() ? { q: nextQ.trim() } : {}),
    })
  }

  return (
    <AdminLayout activePath="/admin/koi">
      <Head title="Kelola Koi — Admin MR KOI" />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
        }}
      >
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Kelola Koi</h1>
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

      <form
        onSubmit={(e) => {
          e.preventDefault()
          applyFilter(status, q)
        }}
        style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}
      >
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama atau kode..."
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #d4d4d8',
            background: '#fff',
            minWidth: 240,
          }}
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            applyFilter(e.target.value, q)
          }}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #d4d4d8',
            background: '#fff',
          }}
        >
          <option value="">Semua Status</option>
          <option value="available">Available</option>
          <option value="reserved">Dipesan (Reserved)</option>
          <option value="sold">Terjual (Sold)</option>
        </select>
        <button
          type="submit"
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            background: '#18181b',
            color: '#fff',
            fontSize: 13.5,
          }}
        >
          Cari
        </button>
      </form>

      <div
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e4e4e7', color: '#71717a' }}>
              <th style={{ padding: '12px 10px' }}>Foto</th>
              <th style={{ padding: '12px 10px' }}>Kode & Nama</th>
              <th style={{ padding: '12px 10px' }}>Spek</th>
              <th style={{ padding: '12px 10px' }}>Harga</th>
              <th style={{ padding: '12px 10px' }}>Status Cepat</th>
              <th style={{ padding: '12px 10px' }}>Unggulan</th>
              <th style={{ padding: '12px 10px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {koi.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                <td style={{ padding: '10px' }}>
                  {item.primaryPhotoUrl ? (
                    <img
                      src={item.primaryPhotoUrl}
                      alt={item.name}
                      width={44}
                      height={54}
                      style={{
                        borderRadius: 6,
                        objectFit: 'contain',
                        background: '#082647',
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 11, color: '#a1a1aa' }}>Kosong</span>
                  )}
                </td>
                <td style={{ padding: '10px' }}>
                  <div style={{ fontWeight: 700 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: '#71717a' }}>{item.code}</div>
                </td>
                <td style={{ padding: '10px' }}>
                  {item.varietyName} • {item.sizeCm} cm • {formatSex(item.sex)}
                </td>
                <td style={{ padding: '10px', fontWeight: 700 }}>
                  {formatRupiah(item.priceAmount)}
                </td>
                <td style={{ padding: '10px' }}>
                  <select
                    value={item.status}
                    onChange={(e) =>
                      router.post(`/admin/koi/${item.id}/status`, { status: e.target.value })
                    }
                    style={{
                      padding: '5px 8px',
                      borderRadius: 6,
                      border: '1px solid #d4d4d8',
                      background: '#fff',
                      fontSize: 12.5,
                    }}
                  >
                    <option value="available">Tersedia</option>
                    <option value="reserved">Dipesan</option>
                    <option value="sold">Terjual</option>
                  </select>
                </td>
                <td style={{ padding: '10px' }}>
                  <button
                    type="button"
                    onClick={() => router.post(`/admin/koi/${item.id}/featured`)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 12,
                      background: item.isFeatured ? '#dcfce7' : '#f4f4f5',
                      color: item.isFeatured ? '#166534' : '#71717a',
                      fontWeight: 600,
                    }}
                  >
                    {item.isFeatured ? 'Ya' : 'Tidak'}
                  </button>
                </td>
                <td style={{ padding: '10px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link
                    href={`/admin/koi/${item.id}/edit`}
                    style={{ color: '#2563eb', fontWeight: 600 }}
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => router.post(`/admin/koi/${item.id}/duplicate`)}
                    style={{ color: '#52525b' }}
                  >
                    Duplikat
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Hapus ${item.name}?`)) {
                        router.delete(`/admin/koi/${item.id}`)
                      }
                    }}
                    style={{ color: '#dc2626' }}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
