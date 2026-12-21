import { Head, router, useForm } from '@inertiajs/react'
import AdminLayout from '../../components/admin_layout.js'

type VarietyItem = {
  id: number
  name: string
  slug: string
  category: string | null
  showInFilter: boolean
  sortOrder: number
  isActive: boolean
}

export default function AdminVarieties({ varieties }: { varieties: VarietyItem[] }) {
  const form = useForm({
    name: '',
    category: 'A - GOSANKE',
    showInFilter: true,
    sortOrder: varieties.length + 1,
  })

  return (
    <AdminLayout activePath="/admin/varieties">
      <Head title="Varietas — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Kelola Varietas</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.post('/admin/varieties', { onSuccess: () => form.reset('name') })
        }}
        className="admin-card"
        style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <input
          type="text"
          placeholder="Nama varietas baru (mis. Asagi)"
          value={form.data.name}
          onChange={(e) => form.setData('name', e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #d4d4d8',
            minWidth: 220,
          }}
        />
        <select
          value={form.data.category}
          onChange={(e) => form.setData('category', e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #d4d4d8',
          }}
        >
          <option value="A - GOSANKE">A - GOSANKE</option>
          <option value="B - MELATI">B - MELATI</option>
          <option value="C - ANGGREK">C - ANGGREK</option>
          <option value="D - CEMPAKA">D - CEMPAKA</option>
          <option value="E - KAMBOJA">E - KAMBOJA</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5 }}>
          <input
            type="checkbox"
            checked={form.data.showInFilter}
            onChange={(e) => form.setData('showInFilter', e.target.checked)}
          />
          Tampil di pill filter utama
        </label>
        <button
          type="submit"
          style={{
            background: '#e11d48',
            color: '#fff',
            padding: '8px 16px',
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          + Tambah Varietas
        </button>
      </form>

      <div className="admin-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e4e4e7', color: '#64748b' }}>
              <th style={{ padding: '12px 14px' }}>Nama</th>
              <th style={{ padding: '12px 14px' }}>Kategori</th>
              <th style={{ padding: '12px 14px' }}>Slug</th>
              <th style={{ padding: '12px 14px' }}>Pill Utama</th>
              <th style={{ padding: '12px 14px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {varieties.map((v) => (
              <tr key={v.id} style={{ borderBottom: '1px solid #f4f4f5' }}>
                <td style={{ padding: '10px 14px', fontWeight: 700 }}>{v.name}</td>
                <td style={{ padding: '10px 14px', color: '#be123c', fontWeight: 600 }}>
                  {v.category || '-'}
                </td>
                <td style={{ padding: '10px 14px', color: '#64748b' }}>{v.slug}</td>
                <td style={{ padding: '10px 14px' }}>{v.showInFilter ? 'Ya' : 'Masuk Lainnya'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <button
                    type="button"
                    onClick={() => router.post(`/admin/varieties/${v.id}/toggle`)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 12,
                      background: v.isActive ? '#dcfce7' : '#fee2e2',
                      color: v.isActive ? '#166534' : '#991b1b',
                      fontWeight: 600,
                    }}
                  >
                    {v.isActive ? 'Aktif' : 'Nonaktif'}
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
