import { Head, router } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Edit, Package, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AdminLayout from '../../../components/admin_layout.js'
import { formatRupiah } from '../../../lib/format.js'

type AdminProductItem = {
  id: number
  code: string
  slug: string
  name: string
  category: 'pakan' | 'obat' | 'aksesoris'
  brand: string
  unitLabel: string
  stock: number
  priceAmount: number
  status: 'available' | 'out_of_stock' | 'draft'
  isFeatured: boolean
  imagePath: string | null
}

type Props = {
  items: AdminProductItem[]
  filters: { search: string; category: string }
}

function categoryLabel(cat: AdminProductItem['category']) {
  if (cat === 'pakan') return 'Pakan'
  if (cat === 'obat') return 'Obat-obatan'
  return 'Aksesoris'
}

export default function AdminProductsIndex({ items, filters }: Props) {
  const [search, setSearch] = useState(filters.search)

  const applyFilters = (nextCategory?: string, nextSearch?: string) => {
    router.get(
      '/admin/products',
      {
        category: nextCategory ?? filters.category,
        search: nextSearch ?? search,
      },
      { preserveState: true }
    )
  }

  const handleDelete = (item: AdminProductItem) => {
    if (!window.confirm(`Hapus produk "${item.name}"?`)) return
    router.delete(`/admin/products/${item.id}`)
  }

  return (
    <AdminLayout activePath="/admin/products">
      <Head title="Kelola Pakan, Obat & Aksesoris - MR KOI Admin" />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div>
          <h1 className="admin-title" style={{ marginBottom: 4 }}>
            Pakan, Obat & Aksesoris Koi
          </h1>
          <p style={{ fontSize: 13.5, color: '#64748b' }}>
            Kelola katalog pakan, obat-obatan, dan aksesoris kolam MR KOI Blitar.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="admin-btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
        >
          <Plus size={16} />
          Tambah Produk
        </Link>
      </div>

      <div className="admin-panel" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          {[
            { key: 'all', label: 'Semua' },
            { key: 'pakan', label: 'Pakan' },
            { key: 'obat', label: 'Obat-obatan' },
            { key: 'aksesoris', label: 'Aksesoris' },
          ].map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => applyFilters(c.key, search)}
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                border: '1px solid #cbd5e1',
                background: filters.category === c.key ? '#e11d48' : '#ffffff',
                color: filters.category === c.key ? '#ffffff' : '#0f172a',
              }}
            >
              {c.label}
            </button>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault()
              applyFilters(filters.category, search)
            }}
            style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama / kode / merek..."
              style={{
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#0f172a',
                fontSize: 13.5,
              }}
            />
            <button type="submit" className="admin-btn-secondary" style={{ padding: '7px 12px' }}>
              <Search size={15} />
            </button>
          </form>
        </div>
      </div>

      <div className="admin-panel" style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Kode & Nama</th>
              <th>Kategori</th>
              <th>Merek / Kemasan</th>
              <th>Stok</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', color: '#64748b', padding: 28 }}>
                  Belum ada produk pada filter ini.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.imagePath ? (
                      <img
                        src={item.imagePath}
                        alt={item.name}
                        style={{
                          width: 48,
                          height: 48,
                          objectFit: 'contain',
                          borderRadius: 8,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 8,
                          background: '#f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#94a3b8',
                        }}
                      >
                        <Package size={18} />
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{item.code}</div>
                  </td>
                  <td>{categoryLabel(item.category)}</td>
                  <td>
                    <div>{item.brand || '-'}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{item.unitLabel || '-'}</div>
                  </td>
                  <td>
                    <strong style={{ color: item.stock > 0 ? '#16a34a' : '#dc2626' }}>
                      {item.stock}
                    </strong>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatRupiah(item.priceAmount)}</td>
                  <td>
                    <span
                      className={`admin-badge ${
                        item.status === 'available' ? 'is-green' : 'is-gray'
                      }`}
                    >
                      {item.status === 'available'
                        ? 'Tersedia'
                        : item.status === 'out_of_stock'
                          ? 'Habis'
                          : 'Draft'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link
                        href={`/admin/products/${item.id}/edit`}
                        className="admin-btn-secondary"
                        style={{ padding: '6px 10px', fontSize: 12.5 }}
                      >
                        <Edit size={14} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="admin-btn-danger"
                        style={{ padding: '6px 10px', fontSize: 12.5 }}
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
