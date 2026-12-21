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
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            background: '#e11d48',
            color: '#ffffff',
            padding: '10px 16px',
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(225, 29, 72, 0.24)',
          }}
        >
          <Plus size={16} />
          Tambah Produk
        </Link>
      </div>

      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          padding: 16,
          marginBottom: 16,
        }}
      >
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
            <button
              type="submit"
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                background: '#0f172a',
                color: '#ffffff',
                border: 0,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Cari produk"
            >
              <Search size={15} />
            </button>
          </form>
        </div>
      </div>

      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {[
                'Foto',
                'Kode & Nama',
                'Kategori',
                'Merek / Kemasan',
                'Stok',
                'Harga',
                'Status',
                'Aksi',
              ].map((head) => (
                <th
                  key={head}
                  style={{
                    padding: '12px 14px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#475569',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {head}
                </th>
              ))}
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
                <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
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
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{item.code}</div>
                  </td>
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background:
                          item.category === 'pakan'
                            ? '#fff1f2'
                            : item.category === 'obat'
                              ? '#e0f2fe'
                              : '#fef3c7',
                        color:
                          item.category === 'pakan'
                            ? '#be123c'
                            : item.category === 'obat'
                              ? '#0369a1'
                              : '#b45309',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {categoryLabel(item.category)}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                    <div style={{ color: '#0f172a', fontWeight: 500 }}>{item.brand || '-'}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{item.unitLabel || '-'}</div>
                  </td>
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                    <strong style={{ color: item.stock > 0 ? '#16a34a' : '#dc2626' }}>
                      {item.stock}
                    </strong>
                  </td>
                  <td
                    style={{
                      padding: '12px 14px',
                      verticalAlign: 'middle',
                      fontWeight: 700,
                      color: '#0f172a',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatRupiah(item.priceAmount)}
                  </td>
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: item.status === 'available' ? '#dcfce7' : '#f1f5f9',
                        color: item.status === 'available' ? '#15803d' : '#475569',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.status === 'available'
                        ? 'Tersedia'
                        : item.status === 'out_of_stock'
                          ? 'Habis'
                          : 'Draft'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link
                        href={`/admin/products/${item.id}/edit`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '7px 10px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#0f172a',
                        }}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Edit size={14} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '7px 10px',
                          borderRadius: 8,
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#dc2626',
                          cursor: 'pointer',
                        }}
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
