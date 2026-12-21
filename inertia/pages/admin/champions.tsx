import { Head, router, useForm } from '@inertiajs/react'
import AdminLayout from '../../components/admin_layout.js'

type ChampionItem = {
  id: number
  koiId: number | null
  koiName: string | null
  title: string
  eventName: string
  year: number
  location: string
  description: string | null
}

type Props = {
  champions: ChampionItem[]
  koiOptions: { id: number; label: string }[]
}

export default function AdminChampions({ champions, koiOptions }: Props) {
  const form = useForm({
    koiId: '' as string | number,
    title: '',
    eventName: '',
    year: new Date().getFullYear(),
    location: '',
    description: '',
  })

  const inputStyle: React.CSSProperties = {
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #d4d4d8',
    background: '#fff',
    fontSize: 13.5,
  }

  return (
    <AdminLayout activePath="/admin/champions">
      <Head title="Champions — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Kelola Champions</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.transform((d) => ({
            ...d,
            koiId: d.koiId ? Number(d.koiId) : null,
          }))
          form.post('/admin/champions', {
            onSuccess: () => form.reset('title', 'eventName', 'location', 'description'),
          })
        }}
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 18,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 10,
          marginBottom: 20,
        }}
      >
        <input
          type="text"
          placeholder="Gelar (mis. Junior Champion 1st)"
          value={form.data.title}
          onChange={(e) => form.setData('title', e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="Nama Ajang (ASEAN KOI SHOW)"
          value={form.data.eventName}
          onChange={(e) => form.setData('eventName', e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          placeholder="Tahun"
          value={form.data.year}
          onChange={(e) => form.setData('year', Number(e.target.value))}
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="Lokasi (Malaysia)"
          value={form.data.location}
          onChange={(e) => form.setData('location', e.target.value)}
          style={inputStyle}
        />
        <select
          value={form.data.koiId}
          onChange={(e) => form.setData('koiId', e.target.value)}
          style={inputStyle}
        >
          <option value="">Tanpa tautan koi</option>
          {koiOptions.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          style={{
            background: '#dc2626',
            color: '#fff',
            padding: '9px 16px',
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          + Tambah Prestasi
        </button>
      </form>

      <div style={{ background: '#fff', border: '1px solid #e4e4e7', borderRadius: 12 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e4e4e7', color: '#71717a' }}>
              <th style={{ padding: '12px 14px' }}>Gelar</th>
              <th style={{ padding: '12px 14px' }}>Ajang</th>
              <th style={{ padding: '12px 14px' }}>Tahun & Lokasi</th>
              <th style={{ padding: '12px 14px' }}>Koi</th>
              <th style={{ padding: '12px 14px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {champions.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                <td style={{ padding: '10px 14px', fontWeight: 700 }}>{c.title}</td>
                <td style={{ padding: '10px 14px' }}>{c.eventName}</td>
                <td style={{ padding: '10px 14px' }}>
                  {c.year} • {c.location}
                </td>
                <td style={{ padding: '10px 14px' }}>{c.koiName ?? '-'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <button
                    type="button"
                    onClick={() => router.delete(`/admin/champions/${c.id}`)}
                    style={{ color: '#dc2626', fontWeight: 600 }}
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
