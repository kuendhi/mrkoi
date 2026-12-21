import { Head, router, useForm } from '@inertiajs/react'
import { useState } from 'react'
import AdminLayout from '../../components/admin_layout.js'

type BannerData = {
  id: number
  eyebrow: string
  title: string
  subtitle: string
  eventName: string
  eventLocation: string
  koiLabel: string
  koiSizeLabel: string
  originLine: string
  imagePath: string | null
  ctaLabel: string
  ctaUrl: string
  isActive: boolean
} | null

export default function AdminBanners({ banner }: { banner: BannerData }) {
  const form = useForm({
    eyebrow: banner?.eyebrow ?? 'KOLEKSI JUARA',
    title: banner?.title ?? 'JUNIOR 1st CHAMPION',
    subtitle: banner?.subtitle ?? '',
    eventName: banner?.eventName ?? 'ASEAN KOI SHOW 2023',
    eventLocation: banner?.eventLocation ?? 'MALAYSIA',
    koiLabel: banner?.koiLabel ?? 'Taisho Sansoku',
    koiSizeLabel: banner?.koiSizeLabel ?? '35cm',
    originLine: banner?.originLine ?? 'Breeder dari Blitar, Jawa Timur, Indonesia',
    ctaLabel: banner?.ctaLabel ?? 'Lihat Koi Tersedia',
    ctaUrl: banner?.ctaUrl ?? '/available-koi',
    isActive: banner?.isActive ?? true,
  })
  const [imageFile, setImageFile] = useState<File | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (imageFile) {
      const fd = new FormData()
      for (const [k, v] of Object.entries(form.data)) {
        fd.append(k, String(v))
      }
      fd.append('image', imageFile)
      router.post('/admin/banners', fd, { forceFormData: true })
    } else {
      form.post('/admin/banners')
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #d4d4d8',
    background: '#fff',
    fontSize: 13.5,
  }

  return (
    <AdminLayout activePath="/admin/banners">
      <Head title="Banner Hero — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Kelola Banner Hero</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 22,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 14,
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Eyebrow
          </label>
          <input
            type="text"
            value={form.data.eyebrow}
            onChange={(e) => form.setData('eyebrow', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Judul Hero
          </label>
          <input
            type="text"
            value={form.data.title}
            onChange={(e) => form.setData('title', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Nama Ajang
          </label>
          <input
            type="text"
            value={form.data.eventName}
            onChange={(e) => form.setData('eventName', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Lokasi Ajang
          </label>
          <input
            type="text"
            value={form.data.eventLocation}
            onChange={(e) => form.setData('eventLocation', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Nama Koi Hero
          </label>
          <input
            type="text"
            value={form.data.koiLabel}
            onChange={(e) => form.setData('koiLabel', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Label Ukuran
          </label>
          <input
            type="text"
            value={form.data.koiSizeLabel}
            onChange={(e) => form.setData('koiSizeLabel', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Baris Asal Breeder
          </label>
          <input
            type="text"
            value={form.data.originLine}
            onChange={(e) => form.setData('originLine', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Teks Tombol CTA
          </label>
          <input
            type="text"
            value={form.data.ctaLabel}
            onChange={(e) => form.setData('ctaLabel', e.target.value)}
            style={inputStyle}
          />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Gambar Koi Hero (PNG/WebP transparan disarankan)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
          />
          {banner?.imagePath && (
            <div style={{ marginTop: 10 }}>
              <img src={banner.imagePath} alt="Hero" style={{ maxHeight: 140, borderRadius: 8 }} />
            </div>
          )}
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
            Simpan Banner Hero
          </button>
        </div>
      </form>
    </AdminLayout>
  )
}
