import { Head, router, useForm } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { useState } from 'react'
import AdminLayout from '../../../components/admin_layout.js'

type KoiFormValue = {
  id: number
  code: string
  slug: string
  name: string
  varietyId: number
  sizeCm: number
  sex: 'female' | 'male' | 'unknown'
  ageMonths: number | string
  breeder: string
  bloodline: string
  priceAmount: number
  status: 'available' | 'reserved' | 'sold'
  isFeatured: boolean
  isChampion: boolean
  showWhenSold: boolean
  description: string
  media: { id: number; filePath: string | null; isPrimary: boolean; altText: string | null }[]
}

type Props = {
  koi: KoiFormValue | null
  varieties: { id: number; name: string }[]
}

export default function AdminKoiForm({ koi, varieties }: Props) {
  const isEdit = Boolean(koi)
  const form = useForm({
    code: koi?.code ?? '',
    name: koi?.name ?? '',
    varietyId: koi?.varietyId ?? varieties[0]?.id ?? 1,
    sizeCm: koi?.sizeCm ?? 30,
    sex: koi?.sex ?? ('female' as 'female' | 'male' | 'unknown'),
    ageMonths: koi?.ageMonths ?? '',
    breeder: koi?.breeder ?? 'MR KOI BLITAR',
    bloodline: koi?.bloodline ?? '',
    priceAmount: koi?.priceAmount ?? 5000000,
    status: koi?.status ?? ('available' as 'available' | 'reserved' | 'sold'),
    isFeatured: koi?.isFeatured ?? false,
    isChampion: koi?.isChampion ?? false,
    showWhenSold: koi?.showWhenSold ?? true,
    description: koi?.description ?? '',
  })

  const [files, setFiles] = useState<FileList | null>(null)
  const [uploading, setUploading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isEdit && koi) {
      form.post(`/admin/koi/${koi.id}`)
    } else {
      form.post('/admin/koi')
    }
  }

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault()
    if (!koi || !files || files.length === 0) return
    const fd = new FormData()
    for (const file of Array.from(files)) {
      fd.append('photos', file)
    }
    setUploading(true)
    router.post(`/admin/koi/${koi.id}/media`, fd, {
      forceFormData: true,
      onFinish: () => {
        setUploading(false)
        setFiles(null)
      },
    })
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 11px',
    borderRadius: 8,
    border: '1px solid #d4d4d8',
    background: '#fff',
    fontSize: 13.5,
  }

  return (
    <AdminLayout activePath="/admin/koi">
      <Head title={`${isEdit ? 'Edit' : 'Tambah'} Koi — Admin MR KOI`} />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
        }}
      >
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>
          {isEdit ? `Edit ${koi?.name}` : 'Tambah Koi'}
        </h1>
        <Link href="/admin/koi" style={{ fontSize: 13.5, color: '#52525b' }}>
          ← Kembali ke Daftar
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 22,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Kode Koi
          </label>
          <input
            type="text"
            value={form.data.code}
            onChange={(e) => form.setData('code', e.target.value)}
            placeholder="MRK-006"
            style={inputStyle}
          />
          {form.errors.code && <small style={{ color: '#dc2626' }}>{form.errors.code}</small>}
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Nama Koi
          </label>
          <input
            type="text"
            value={form.data.name}
            onChange={(e) => form.setData('name', e.target.value)}
            placeholder="Taisho Sansoku"
            style={inputStyle}
          />
          {form.errors.name && <small style={{ color: '#dc2626' }}>{form.errors.name}</small>}
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Varietas
          </label>
          <select
            value={form.data.varietyId}
            onChange={(e) => form.setData('varietyId', Number(e.target.value))}
            style={inputStyle}
          >
            {varieties.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Ukuran (cm)
          </label>
          <input
            type="number"
            step="0.5"
            value={form.data.sizeCm}
            onChange={(e) => form.setData('sizeCm', Number(e.target.value))}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Jenis Kelamin
          </label>
          <select
            value={form.data.sex}
            onChange={(e) => form.setData('sex', e.target.value as 'female' | 'male' | 'unknown')}
            style={inputStyle}
          >
            <option value="female">Betina</option>
            <option value="male">Jantan</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Harga (IDR / Rupiah)
          </label>
          <input
            type="number"
            value={form.data.priceAmount}
            onChange={(e) => form.setData('priceAmount', Number(e.target.value))}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Status
          </label>
          <select
            value={form.data.status}
            onChange={(e) =>
              form.setData('status', e.target.value as 'available' | 'reserved' | 'sold')
            }
            style={inputStyle}
          >
            <option value="available">Tersedia</option>
            <option value="reserved">Dipesan</option>
            <option value="sold">Terjual</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Breeder
          </label>
          <input
            type="text"
            value={form.data.breeder}
            onChange={(e) => form.setData('breeder', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Bloodline
          </label>
          <input
            type="text"
            value={form.data.bloodline}
            onChange={(e) => form.setData('bloodline', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Umur (bulan)
          </label>
          <input
            type="number"
            value={form.data.ageMonths}
            onChange={(e) => form.setData('ageMonths', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Deskripsi
          </label>
          <textarea
            rows={3}
            value={form.data.description}
            onChange={(e) => form.setData('description', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5 }}>
            <input
              type="checkbox"
              checked={form.data.isFeatured}
              onChange={(e) => form.setData('isFeatured', e.target.checked)}
            />
            Unggulan di Beranda
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5 }}>
            <input
              type="checkbox"
              checked={form.data.isChampion}
              onChange={(e) => form.setData('isChampion', e.target.checked)}
            />
            Badge Juara (Champion)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5 }}>
            <input
              type="checkbox"
              checked={form.data.showWhenSold}
              onChange={(e) => form.setData('showWhenSold', e.target.checked)}
            />
            Tampilkan saat Terjual (Portofolio)
          </label>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <button
            type="submit"
            disabled={form.processing}
            style={{
              background: '#dc2626',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {form.processing ? 'Menyimpan...' : 'Simpan Data Koi'}
          </button>
        </div>
      </form>

      {isEdit && koi && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #e4e4e7',
            borderRadius: 12,
            padding: 22,
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>
            Foto Koi (Otomatis Dikonversi ke WebP)
          </h2>

          <form
            onSubmit={handleUpload}
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              marginBottom: 18,
              flexWrap: 'wrap',
            }}
          >
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFiles(e.target.files)}
            />
            <button
              type="submit"
              disabled={uploading || !files || files.length === 0}
              style={{
                background: '#18181b',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 13.5,
              }}
            >
              {uploading ? 'Mengunggah...' : 'Upload Foto'}
            </button>
          </form>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: 12,
            }}
          >
            {koi.media.map((m) => (
              <div
                key={m.id}
                style={{
                  border: m.isPrimary ? '2px solid #dc2626' : '1px solid #e4e4e7',
                  borderRadius: 10,
                  padding: 8,
                }}
              >
                <img
                  src={m.filePath ?? ''}
                  alt={m.altText ?? koi.name}
                  style={{
                    width: '100%',
                    aspectRatio: '4/5',
                    objectFit: 'contain',
                    background: '#082647',
                    borderRadius: 6,
                  }}
                />
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 8,
                    fontSize: 12,
                  }}
                >
                  {m.isPrimary ? (
                    <span style={{ color: '#dc2626', fontWeight: 700 }}>Foto Utama</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => router.post(`/admin/koi/${koi.id}/media/${m.id}/primary`)}
                      style={{ color: '#2563eb', fontWeight: 600 }}
                    >
                      Jadikan Utama
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => router.delete(`/admin/koi/${koi.id}/media/${m.id}`)}
                    style={{ color: '#dc2626' }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
