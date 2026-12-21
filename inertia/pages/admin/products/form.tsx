import { Head, router, useForm } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { ArrowLeft, Camera, ImagePlus, Loader2, Package, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../../components/admin_layout.js'
import {
  formatBytes,
  listQueuedPhotos,
  processAndSaveLocalPhotos,
  removeQueuedPhoto,
  type QueuedPhoto,
} from '../../../lib/local_photo_queue.js'

type ProductFormItem = {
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
  description: string
}

type Props = {
  product: ProductFormItem | null
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  color: '#0f172a',
  fontSize: 14,
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: '#0f172a',
  marginBottom: 6,
}

const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 20,
  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
}

const primaryBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '11px 18px',
  borderRadius: 10,
  border: 0,
  background: '#e11d48',
  color: '#ffffff',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(225, 29, 72, 0.24)',
}

const secondaryBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '9px 14px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#0f172a',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
}

function QueuedPhotoThumb({ blob, alt }: { blob: Blob; alt: string }) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt={alt}
      style={{ maxHeight: 220, margin: '0 auto', objectFit: 'contain', borderRadius: 8 }}
    />
  )
}

export default function AdminProductForm({ product }: Props) {
  const isEdit = Boolean(product)
  const queueScope = product ? `product_${product.id}` : 'product_new'

  const form = useForm({
    code: product?.code ?? '',
    name: product?.name ?? '',
    category: product?.category ?? ('pakan' as 'pakan' | 'obat' | 'aksesoris'),
    brand: product?.brand ?? '',
    unitLabel: product?.unitLabel ?? '',
    stock: product?.stock ?? 10,
    priceAmount: product?.priceAmount ?? 100000,
    status: product?.status ?? ('available' as 'available' | 'out_of_stock' | 'draft'),
    isFeatured: product?.isFeatured ?? false,
    description: product?.description ?? '',
  })

  const [queued, setQueued] = useState<QueuedPhoto[]>([])
  const [compressing, setCompressing] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  useEffect(() => {
    listQueuedPhotos(queueScope)
      .then(setQueued)
      .catch(() => setQueued([]))
  }, [queueScope])

  const handleSelectFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setCompressing(true)
    try {
      const processed = await processAndSaveLocalPhotos(queueScope, Array.from(files))
      setQueued(processed)
      toast.success('Foto dikompres lokal (300–500 KB) dan siap diunggah.')
    } catch {
      toast.error('Gagal memproses foto di perangkat.')
    } finally {
      setCompressing(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isEdit && product) {
      form.post(`/admin/products/${product.id}`)
      return
    }

    const fd = new FormData()
    fd.append('code', form.data.code)
    fd.append('name', form.data.name)
    fd.append('category', form.data.category)
    fd.append('brand', form.data.brand)
    fd.append('unitLabel', form.data.unitLabel)
    fd.append('stock', String(form.data.stock))
    fd.append('priceAmount', String(form.data.priceAmount))
    fd.append('status', form.data.status)
    fd.append('isFeatured', form.data.isFeatured ? 'true' : 'false')
    fd.append('description', form.data.description)
    if (queued[0]) {
      fd.append('photo', queued[0].blob, `${form.data.code || 'produk'}.webp`)
    }

    router.post('/admin/products', fd, {
      forceFormData: true,
      onSuccess: async (page) => {
        const pageFlash = (page.props as { flash?: { error?: string } }).flash
        if (!pageFlash?.error && queued[0]) {
          await removeQueuedPhoto(queued[0].id)
          setQueued([])
        }
      },
    })
  }

  const handleUploadPhotoOnEdit = async () => {
    if (!product || !queued[0]) return
    setUploadingPhoto(true)
    const fd = new FormData()
    fd.append('photo', queued[0].blob, `${product.code}.webp`)
    router.post(`/admin/products/${product.id}/photo`, fd, {
      forceFormData: true,
      onSuccess: async () => {
        await removeQueuedPhoto(queued[0].id)
        setQueued([])
      },
      onFinish: () => setUploadingPhoto(false),
    })
  }

  return (
    <AdminLayout activePath="/admin/products">
      <Head title={isEdit ? `Edit ${product?.name}` : 'Tambah Produk Baru'} />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          marginBottom: 18,
          flexWrap: 'wrap',
        }}
      >
        <h1 className="admin-title" style={{ marginBottom: 0 }}>
          {isEdit ? `Edit Produk: ${product?.name}` : 'Tambah Pakan / Obat / Aksesoris'}
        </h1>
        <Link
          href="/admin/products"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#475569' }}
        >
          <ArrowLeft size={15} />
          Kembali ke Daftar Produk
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 18,
          alignItems: 'start',
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Kode Produk *</label>
              <input
                required
                value={form.data.code}
                onChange={(e) => form.setData('code', e.target.value)}
                placeholder="PKN-001 / OBT-001"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Kategori *</label>
              <select
                value={form.data.category}
                onChange={(e) =>
                  form.setData('category', e.target.value as 'pakan' | 'obat' | 'aksesoris')
                }
                style={inputStyle}
              >
                <option value="pakan">Pakan Koi</option>
                <option value="obat">Obat-obatan</option>
                <option value="aksesoris">Aksesoris & Kolam</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Nama Produk *</label>
            <input
              required
              value={form.data.name}
              onChange={(e) => form.setData('name', e.target.value)}
              placeholder="Contoh: Hikari Wheat Germ 5kg"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Merek / Brand</label>
              <input
                value={form.data.brand}
                onChange={(e) => form.setData('brand', e.target.value)}
                placeholder="Hikari, Takari, Sakaime..."
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Kemasan / Ukuran</label>
              <input
                value={form.data.unitLabel}
                onChange={(e) => form.setData('unitLabel', e.target.value)}
                placeholder="5 kg / 100 ml / 1 pcs"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Stok *</label>
              <input
                type="number"
                min={0}
                required
                value={form.data.stock}
                onChange={(e) => form.setData('stock', Number(e.target.value) || 0)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Harga (IDR) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.data.priceAmount}
                onChange={(e) => form.setData('priceAmount', Number(e.target.value) || 0)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Status *</label>
              <select
                value={form.data.status}
                onChange={(e) =>
                  form.setData('status', e.target.value as 'available' | 'out_of_stock' | 'draft')
                }
                style={inputStyle}
              >
                <option value="available">Tersedia</option>
                <option value="out_of_stock">Stok Habis</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.data.isFeatured}
              onChange={(e) => form.setData('isFeatured', e.target.checked)}
            />
            <span style={{ fontSize: 13.5, fontWeight: 600, color: '#0f172a' }}>
              Tampilkan di Halaman Beranda (Unggulan)
            </span>
          </label>

          <div>
            <label style={labelStyle}>Deskripsi Produk</label>
            <textarea
              rows={4}
              value={form.data.description}
              onChange={(e) => form.setData('description', e.target.value)}
              placeholder="Manfaat, dosis pemakaian, atau spesifikasi aksesoris..."
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={form.processing} style={primaryBtnStyle}>
            {form.processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
          </button>
        </form>

        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <strong style={{ fontSize: 15, color: '#0f172a' }}>Foto Produk (300–500 KB)</strong>

          {queued[0] ? (
            <div
              style={{
                borderRadius: 12,
                border: '1px solid #bbf7d0',
                background: '#f0fdf4',
                padding: 12,
                textAlign: 'center',
              }}
            >
              <QueuedPhotoThumb blob={queued[0].blob} alt={queued[0].originalName} />
              <div style={{ fontSize: 12, color: '#15803d', fontWeight: 600, marginTop: 8 }}>
                Preview Foto Siap Upload
              </div>
            </div>
          ) : product?.imagePath ? (
            <div
              style={{
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                padding: 12,
                textAlign: 'center',
              }}
            >
              <img
                src={product.imagePath}
                alt={product.name}
                style={{ maxHeight: 220, margin: '0 auto', objectFit: 'contain' }}
              />
            </div>
          ) : (
            <div
              style={{
                borderRadius: 12,
                border: '1px dashed #cbd5e1',
                padding: 24,
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <Package size={32} style={{ margin: '0 auto 6px' }} />
              <div style={{ fontSize: 13 }}>Belum ada foto produk terunggah.</div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label style={secondaryBtnStyle}>
              <Camera size={15} />
              <span>Kamera HP</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(e) => handleSelectFiles(e.target.files)}
              />
            </label>

            <label style={secondaryBtnStyle}>
              <ImagePlus size={15} />
              <span>Pilih dari Galeri</span>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleSelectFiles(e.target.files)}
              />
            </label>
          </div>

          {compressing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <Loader2 size={15} className="animate-spin" />
              <span>Mengompres foto ke 300–500 KB di perangkat...</span>
            </div>
          )}

          {queued.map((q) => (
            <div
              key={q.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: 10,
                borderRadius: 10,
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
              }}
            >
              <div style={{ fontSize: 12.5, color: '#0f172a' }}>
                <div style={{ fontWeight: 700 }}>{q.originalName}</div>
                <div style={{ color: '#64748b' }}>
                  {formatBytes(q.originalBytes)} → <strong>{formatBytes(q.compressedBytes)}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await removeQueuedPhoto(q.id)
                  setQueued((prev) => prev.filter((item) => item.id !== q.id))
                }}
                style={{ color: '#dc2626', padding: 4 }}
                aria-label="Hapus foto antrean"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          {isEdit && queued.length > 0 && (
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={handleUploadPhotoOnEdit}
              style={primaryBtnStyle}
            >
              <Upload size={15} />
              <span>{uploadingPhoto ? 'Mengunggah...' : 'Upload Foto Produk Sekarang'}</span>
            </button>
          )}

          {!isEdit && queued.length > 0 && (
            <div style={{ fontSize: 12.5, color: '#16a34a', fontWeight: 600 }}>
              Foto siap! Klik &ldquo;Simpan Produk&rdquo; untuk menyimpan produk beserta fotonya.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
