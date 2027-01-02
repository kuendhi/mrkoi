import { Head, router, useForm } from '@inertiajs/react'
import { Camera, Crop, ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../components/admin_layout.js'
import {
  clearQueuedPhotos,
  compressCroppedCanvasToLocal,
  formatBytes,
  listQueuedPhotos,
  removeQueuedPhoto,
} from '../../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../../lib/local_photo_queue.js'

type FullJpgBannerItem = {
  id: number
  title: string
  imagePath: string
  ctaUrl: string
  sortOrder: number
  isActive: boolean
}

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
  ownerName: string
  imagePath: string | null
  ctaLabel: string
  ctaUrl: string
  isActive: boolean
} | null

const BANNER_SCOPE = 'hero-banner'
const BANNER_ASPECT = 4 / 3

function CroppedPreview({ item }: { item: QueuedPhoto }) {
  const url = useMemo(() => URL.createObjectURL(item.blob), [item.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt="Preview Banner Crop"
      style={{
        width: '100%',
        maxWidth: 320,
        aspectRatio: '4 / 3',
        objectFit: 'cover',
        borderRadius: 10,
        border: '1px solid #cbd5e1',
      }}
    />
  )
}

function FullJpgBannerRow({
  item,
  inputStyle,
}: {
  item: FullJpgBannerItem
  inputStyle: React.CSSProperties
}) {
  const [title, setTitle] = useState(item.title)
  const [ctaUrl, setCtaUrl] = useState(item.ctaUrl)
  const [sortOrder, setSortOrder] = useState(String(item.sortOrder))
  const [isActive, setIsActive] = useState(item.isActive)
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Judul banner wajib diisi.')
      return
    }
    const fd = new FormData()
    fd.append('title', title.trim())
    fd.append('ctaUrl', ctaUrl.trim())
    fd.append('sortOrder', String(Math.max(0, Number(sortOrder) || 0)))
    fd.append('isActive', isActive ? '1' : '0')
    if (file) fd.append('image', file)

    setSaving(true)
    router.post(`/admin/banners/full-jpg/${item.id}`, fd, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        setFile(null)
        toast.success('Banner Full JPG diperbarui.')
      },
      onFinish: () => setSaving(false),
    })
  }

  const handleDelete = () => {
    if (!window.confirm(`Hapus banner "${item.title}"?`)) return
    router.delete(`/admin/banners/full-jpg/${item.id}`, {
      preserveScroll: true,
    })
  }

  return (
    <form
      onSubmit={handleUpdate}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 14,
        padding: 14,
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        background: '#f8fafc',
        alignItems: 'flex-start',
        width: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <div style={{ flex: '1 1 200px', maxWidth: 240, width: '100%', minWidth: 0 }}>
        <img
          src={item.imagePath}
          alt={item.title}
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            objectFit: 'cover',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: '#050203',
            display: 'block',
          }}
        />
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginTop: 8,
            fontSize: 12,
            fontWeight: 600,
            color: '#0f172a',
            cursor: 'pointer',
          }}
        >
          <ImagePlus size={14} />
          <span>{file ? file.name : 'Ganti Gambar JPG'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      <div
        style={{
          flex: '999 1 260px',
          minWidth: 0,
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
          gap: 10,
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            Judul / Keterangan Banner
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            Link Tujuan Saat Diklik (Opsional)
          </label>
          <input
            type="text"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            placeholder="/available-koi"
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            Urutan Tampil
          </label>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 20 }}>
          <input
            id={`jpg-active-${item.id}`}
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <label htmlFor={`jpg-active-${item.id}`} style={{ fontSize: 13, fontWeight: 600 }}>
            Aktif di Beranda
          </label>
        </div>
        <div
          style={{
            gridColumn: '1 / -1',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 4,
          }}
        >
          <button
            type="submit"
            disabled={saving}
            style={{
              background: '#0f172a',
              color: '#fff',
              padding: '7px 14px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#fef2f2',
              color: '#dc2626',
              border: '1px solid #fecaca',
              padding: '7px 12px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            <Trash2 size={14} />
            <span>Hapus</span>
          </button>
        </div>
      </div>
    </form>
  )
}

export default function AdminBanners({
  banner,
  fullJpgBanners = [],
}: {
  banner: BannerData
  fullJpgBanners?: FullJpgBannerItem[]
}) {
  const form = useForm({
    eyebrow: banner?.eyebrow ?? 'KOLEKSI JUARA',
    title: banner?.title ?? 'JUNIOR 1st CHAMPION',
    subtitle: banner?.subtitle ?? '',
    eventName: banner?.eventName ?? 'ASEAN KOI SHOW 2023',
    eventLocation: banner?.eventLocation ?? 'MALAYSIA',
    koiLabel: banner?.koiLabel ?? 'Taisho Sansoku',
    koiSizeLabel: banner?.koiSizeLabel ?? '35cm',
    originLine: banner?.originLine ?? 'Blitar, Jawa Timur, Indonesia',
    ownerName: banner?.ownerName ?? '',
    ctaLabel: banner?.ctaLabel ?? 'Lihat Koi Tersedia',
    ctaUrl: banner?.ctaUrl ?? '/available-koi',
    isActive: banner?.isActive ?? true,
  })

  const [queued, setQueued] = useState<QueuedPhoto | null>(null)
  const [rawFile, setRawFile] = useState<File | null>(null)
  const [rawUrl, setRawUrl] = useState<string | null>(null)
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const [offsetX, setOffsetX] = useState(0)
  const [offsetY, setOffsetY] = useState(0)
  const [processing, setProcessing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [removeImage, setRemoveImage] = useState(false)

  const cameraRef = useRef<HTMLInputElement | null>(null)
  const galleryRef = useRef<HTMLInputElement | null>(null)

  const [jpgTitle, setJpgTitle] = useState('')
  const [jpgCtaUrl, setJpgCtaUrl] = useState('/available-koi')
  const [jpgSortOrder, setJpgSortOrder] = useState('1')
  const [jpgIsActive, setJpgIsActive] = useState(true)
  const [jpgFile, setJpgFile] = useState<File | null>(null)
  const [jpgPreview, setJpgPreview] = useState<string | null>(null)
  const [jpgSubmitting, setJpgSubmitting] = useState(false)
  const jpgCameraRef = useRef<HTMLInputElement | null>(null)
  const jpgGalleryRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (jpgPreview) URL.revokeObjectURL(jpgPreview)
    }
  }, [jpgPreview])

  const handlePickJpgFile = (files: FileList | null) => {
    const picked = files?.[0]
    if (!picked) return
    if (jpgPreview) URL.revokeObjectURL(jpgPreview)
    setJpgFile(picked)
    setJpgPreview(URL.createObjectURL(picked))
    if (jpgCameraRef.current) jpgCameraRef.current.value = ''
    if (jpgGalleryRef.current) jpgGalleryRef.current.value = ''
  }

  const handleCreateFullJpg = (e: React.FormEvent) => {
    e.preventDefault()
    if (!jpgTitle.trim()) {
      toast.error('Judul Banner Full JPG wajib diisi.')
      return
    }
    if (!jpgFile) {
      toast.error('Pilih gambar JPG/PNG/WebP terlebih dahulu.')
      return
    }
    const fd = new FormData()
    fd.append('title', jpgTitle.trim())
    fd.append('ctaUrl', jpgCtaUrl.trim())
    fd.append('sortOrder', String(Math.max(0, Number(jpgSortOrder) || 1)))
    fd.append('isActive', jpgIsActive ? '1' : '0')
    fd.append('image', jpgFile)

    setJpgSubmitting(true)
    router.post('/admin/banners/full-jpg', fd, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        setJpgTitle('')
        setJpgCtaUrl('/available-koi')
        setJpgSortOrder('1')
        setJpgIsActive(true)
        setJpgFile(null)
        if (jpgPreview) URL.revokeObjectURL(jpgPreview)
        setJpgPreview(null)
        toast.success('Banner Full JPG ditambahkan.')
      },
      onFinish: () => setJpgSubmitting(false),
    })
  }

  useEffect(() => {
    let active = true
    void listQueuedPhotos(BANNER_SCOPE).then((items) => {
      if (active && items[0]) setQueued(items[0])
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (rawUrl) URL.revokeObjectURL(rawUrl)
    }
  }, [rawUrl])

  const handlePickFile = (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (rawUrl) URL.revokeObjectURL(rawUrl)
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight })
      setZoom(1)
      setOffsetX(0)
      setOffsetY(0)
      setRawFile(file)
      setRawUrl(url)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      toast.error('Gagal membaca file gambar.')
    }
    img.src = url

    if (cameraRef.current) cameraRef.current.value = ''
    if (galleryRef.current) galleryRef.current.value = ''
  }

  const handleApplyCrop = async () => {
    if (!rawFile || !rawUrl || imgSize.w === 0) return
    setProcessing(true)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error('Gagal memuat gambar.'))
        el.src = rawUrl
      })

      // Output canvas locked to 4:3 (exact homepage hero banner ratio)
      const outW = 1400
      const outH = Math.round(outW / BANNER_ASPECT)
      const canvas = document.createElement('canvas')
      canvas.width = outW
      canvas.height = outH
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas tidak tersedia.')

      const baseScale = Math.max(outW / img.naturalWidth, outH / img.naturalHeight)
      const drawW = img.naturalWidth * baseScale * zoom
      const drawH = img.naturalHeight * baseScale * zoom

      const maxShiftX = Math.max(0, (drawW - outW) / 2)
      const maxShiftY = Math.max(0, (drawH - outH) / 2)
      const drawX = (outW - drawW) / 2 + (offsetX / 100) * maxShiftX
      const drawY = (outH - drawH) / 2 + (offsetY / 100) * maxShiftY

      ctx.drawImage(img, drawX, drawY, drawW, drawH)

      const saved = await compressCroppedCanvasToLocal(
        BANNER_SCOPE,
        rawFile.name,
        rawFile.size,
        canvas
      )
      setQueued(saved)
      setRawFile(null)
      URL.revokeObjectURL(rawUrl)
      setRawUrl(null)
      toast.success(
        `Banner di-crop 4:3, disimpan lokal & diperkecil (${formatBytes(saved.compressedBytes)}).`
      )
    } catch {
      toast.error('Gagal memproses crop banner.')
    } finally {
      setProcessing(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData()
    for (const [k, v] of Object.entries(form.data)) {
      fd.append(k, String(v))
    }
    if (queued) {
      const ext = queued.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('image', queued.blob, `hero-banner.${ext}`)
    } else if (removeImage) {
      fd.append('removeImage', 'true')
    }
    setSubmitting(true)
    router.post('/admin/banners', fd, {
      forceFormData: true,
      onSuccess: () => {
        void clearQueuedPhotos(BANNER_SCOPE)
        setQueued(null)
        setRemoveImage(false)
      },
      onFinish: () => setSubmitting(false),
    })
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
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
        className="admin-card"
        style={{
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
            Owner
          </label>
          <input
            type="text"
            placeholder="Contoh: Mr. Koi Blitar / Bapak Andi"
            value={form.data.ownerName}
            onChange={(e) => form.setData('ownerName', e.target.value)}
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

        {/* Fixed 4:3 Banner Upload + Cropper */}
        <div
          style={{
            gridColumn: '1 / -1',
            borderTop: '1px solid #e2e8f0',
            paddingTop: 16,
            marginTop: 6,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
            Foto Banner Hero (Crop Terkunci Rasio 4:3 Sesuai Halaman Utama • 300–500 KB)
          </div>
          <p style={{ fontSize: 12.5, color: '#64748b', marginBottom: 12 }}>
            Ambil dari kamera HP atau galeri (ukuran berapapun diterima), crop sesuai bingkai banner
            halaman utama, simpan lokal, dan otomatis diperkecil ke 300–500 KB.
          </p>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handlePickFile(e.target.files)}
            style={{ display: 'none' }}
          />
          <input
            ref={galleryRef}
            type="file"
            accept="image/*"
            onChange={(e) => handlePickFile(e.target.files)}
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#18181b',
                color: '#fff',
                padding: '9px 14px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <Camera size={15} />
              <span>Ambil dari Kamera HP</span>
            </button>

            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                color: '#0f172a',
                padding: '9px 14px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <ImagePlus size={15} />
              <span>Pilih dari Galeri Foto</span>
            </button>
          </div>

          {rawUrl && (
            <div
              style={{
                background: '#0f172a',
                color: '#fff',
                borderRadius: 14,
                padding: 16,
                marginBottom: 16,
                maxWidth: 460,
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10, color: '#fda4af' }}>
                Bingkai Crop Banner (Rasio Terkunci 4:3)
              </div>

              <div
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  overflow: 'hidden',
                  borderRadius: 12,
                  border: '2px solid #e11d48',
                  position: 'relative',
                  background: '#020617',
                  marginBottom: 12,
                }}
              >
                <img
                  src={rawUrl}
                  alt="Crop Banner"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${zoom}) translate(${offsetX / 2}%, ${offsetY / 2}%)`,
                    transformOrigin: 'center center',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gap: 8, fontSize: 12, marginBottom: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 70 }}>Zoom ({zoom.toFixed(1)}×)</span>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 70 }}>Geser X</span>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 70 }}>Geser Y</span>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                </label>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => void handleApplyCrop()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: '#e11d48',
                    color: '#fff',
                    padding: '8px 14px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  <Crop size={15} />
                  <span>{processing ? 'Memproses...' : 'Terapkan Crop & Perkecil'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (rawUrl) URL.revokeObjectURL(rawUrl)
                    setRawUrl(null)
                    setRawFile(null)
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontSize: 12.5,
                  }}
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          {queued && (
            <div
              style={{
                border: '1px solid #86efac',
                background: '#f0fdf4',
                borderRadius: 12,
                padding: 12,
                marginBottom: 14,
                maxWidth: 360,
              }}
            >
              <CroppedPreview item={queued} />
              <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginTop: 8 }}>
                Siap diupload ({formatBytes(queued.compressedBytes)}) • Rasio 4:3
              </div>
              <div style={{ fontSize: 11, color: '#475569' }}>
                Asli: {formatBytes(queued.originalBytes)} → {queued.width}×{queued.height}
              </div>
              <button
                type="button"
                onClick={() => {
                  void removeQueuedPhoto(queued.id)
                  setQueued(null)
                }}
                style={{
                  marginTop: 6,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 12,
                  color: '#dc2626',
                  fontWeight: 600,
                }}
              >
                <Trash2 size={13} />
                <span>Hapus</span>
              </button>
            </div>
          )}

          {banner?.imagePath && !queued && !removeImage && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
                Banner Aktif Saat Ini:
              </div>
              <img
                src={banner.imagePath}
                alt="Hero"
                style={{
                  width: 260,
                  aspectRatio: '4 / 3',
                  objectFit: 'cover',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  display: 'block',
                }}
              />
              <button
                type="button"
                onClick={() => setRemoveImage(true)}
                style={{
                  marginTop: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: '1px solid #fecaca',
                  background: '#fef2f2',
                  color: '#dc2626',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Trash2 size={13} />
                <span>Hapus Gambar Ikan</span>
              </button>
            </div>
          )}

          {banner?.imagePath && !queued && removeImage && (
            <div
              style={{
                marginTop: 8,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #fecaca',
                background: '#fef2f2',
                color: '#991b1b',
                fontSize: 12.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                maxWidth: 380,
              }}
            >
              <span>Gambar ikan akan dihapus saat Anda klik Simpan Banner Hero.</span>
              <button
                type="button"
                onClick={() => setRemoveImage(false)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                  color: '#0f172a',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Urungkan
              </button>
            </div>
          )}
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <button
            type="submit"
            disabled={submitting || processing}
            style={{
              background: '#e11d48',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            {submitting
              ? 'Menyimpan...'
              : queued
                ? 'Simpan Banner & Upload Foto'
                : 'Simpan Banner Hero'}
          </button>
        </div>
      </form>

      <section className="admin-card" style={{ marginTop: 24 }}>
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: 19, fontWeight: 800, marginBottom: 4 }}>
            Banner Full JPG (Slide Gambar Penuh)
          </h2>
          <p style={{ fontSize: 13, color: '#64748b' }}>
            Upload banner desain utuh (format JPG/JPEG) seperti ucapan hari besar atau promo khusus.
            Banner ini akan tampil bergantian otomatis bersama Banner Hero &amp; Banner Produk di
            halaman utama.
          </p>
        </div>

        <form
          onSubmit={handleCreateFullJpg}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: 12,
            padding: 14,
            borderRadius: 12,
            border: '1px dashed #cbd5e1',
            background: '#f8fafc',
            marginBottom: 18,
            boxSizing: 'border-box',
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              Judul Banner Full JPG
            </label>
            <input
              type="text"
              value={jpgTitle}
              onChange={(e) => setJpgTitle(e.target.value)}
              placeholder="Contoh: Promo Spesial / Tahun Baru 2027"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              Link Tujuan Saat Diklik (Opsional)
            </label>
            <input
              type="text"
              value={jpgCtaUrl}
              onChange={(e) => setJpgCtaUrl(e.target.value)}
              placeholder="/available-koi"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              Urutan Tampil
            </label>
            <input
              type="number"
              min={0}
              value={jpgSortOrder}
              onChange={(e) => setJpgSortOrder(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 20 }}>
            <input
              id="new-jpg-active"
              type="checkbox"
              checked={jpgIsActive}
              onChange={(e) => setJpgIsActive(e.target.checked)}
            />
            <label htmlFor="new-jpg-active" style={{ fontSize: 13, fontWeight: 600 }}>
              Aktifkan Sekarang
            </label>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <input
                ref={jpgCameraRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handlePickJpgFile(e.target.files)}
                style={{ display: 'none' }}
              />
              <input
                ref={jpgGalleryRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handlePickJpgFile(e.target.files)}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => jpgCameraRef.current?.click()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Camera size={15} />
                <span>Ambil Foto Kamera</span>
              </button>
              <button
                type="button"
                onClick={() => jpgGalleryRef.current?.click()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <ImagePlus size={15} />
                <span>Pilih Gambar JPG dari Galeri</span>
              </button>
            </div>

            {jpgPreview && (
              <div style={{ marginTop: 12 }}>
                <img
                  src={jpgPreview}
                  alt="Preview Banner Full JPG"
                  style={{
                    width: '100%',
                    maxWidth: 420,
                    aspectRatio: '16 / 9',
                    objectFit: 'contain',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    background: '#050203',
                  }}
                />
              </div>
            )}
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <button
              type="submit"
              disabled={jpgSubmitting}
              style={{
                background: '#e11d48',
                color: '#fff',
                padding: '9px 18px',
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 13.5,
              }}
            >
              {jpgSubmitting ? 'Mengunggah...' : 'Tambah Banner Full JPG'}
            </button>
          </div>
        </form>

        <div style={{ display: 'grid', gap: 12 }}>
          {fullJpgBanners.length === 0 ? (
            <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada Banner Full JPG.</p>
          ) : (
            fullJpgBanners.map((item) => (
              <FullJpgBannerRow key={item.id} item={item} inputStyle={inputStyle} />
            ))
          )}
        </div>
      </section>
    </AdminLayout>
  )
}
