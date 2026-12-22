import { Head, router, useForm } from '@inertiajs/react'
import { Camera, ImagePlus, Loader2, Save, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../components/admin_layout.js'
import {
  clearQueuedPhotos,
  formatBytes,
  listQueuedPhotos,
  processAndSaveGalleryPhotos,
  removeQueuedPhoto,
} from '../../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../../lib/local_photo_queue.js'

type BreederProfileData = {
  eyebrow: string
  titlePrefix: string
  titleHighlight: string
  description: string
  card1Title: string
  card1Desc: string
  card2Title: string
  card2Desc: string
  card3Title: string
  card3Desc: string
  ctaLabel: string
  ctaUrl: string
  galleryTitle: string
  gallerySubtitle: string
}

type AboutPhotoItem = {
  id: number
  imagePath: string
  caption: string
}

type Props = {
  profile: BreederProfileData
  photos: AboutPhotoItem[]
}

const ABOUT_SCOPE = 'about-gallery'

function QueuedThumb({ item }: { item: QueuedPhoto }) {
  const url = useMemo(() => URL.createObjectURL(item.blob), [item.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt={item.originalName}
      style={{
        width: '100%',
        aspectRatio: '4 / 3',
        objectFit: 'cover',
        borderRadius: 8,
        border: '1px solid #cbd5e1',
      }}
    />
  )
}

export default function AdminAbout({ profile, photos }: Props) {
  const form = useForm<BreederProfileData>({ ...profile })
  const [queued, setQueued] = useState<QueuedPhoto[]>([])
  const [captionsMap, setCaptionsMap] = useState<Record<string, string>>({})
  const [compressing, setCompressing] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [editCaptions, setEditCaptions] = useState<Record<number, string>>({})

  const cameraRef = useRef<HTMLInputElement | null>(null)
  const galleryRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    let active = true
    void listQueuedPhotos(ABOUT_SCOPE).then((items) => {
      if (active) setQueued(items)
    })
    return () => {
      active = false
    }
  }, [])

  const handlePickFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setCompressing(true)
    try {
      await processAndSaveGalleryPhotos(ABOUT_SCOPE, Array.from(files), 200 * 1024)
      const all = await listQueuedPhotos(ABOUT_SCOPE)
      setQueued(all)
      toast.success(`${files.length} foto diproses lokal (maks 200 KB) & siap diunggah.`)
    } catch {
      toast.error('Gagal memproses foto galeri.')
    } finally {
      setCompressing(false)
      if (cameraRef.current) cameraRef.current.value = ''
      if (galleryRef.current) galleryRef.current.value = ''
    }
  }

  const handleUploadAll = () => {
    if (queued.length === 0) return
    const fd = new FormData()
    queued.forEach((item) => {
      const ext = item.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('photos', item.blob, `${item.id}.${ext}`)
      fd.append('captions', captionsMap[item.id] ?? '')
    })

    setUploading(true)
    router.post('/admin/about/photos', fd, {
      forceFormData: true,
      onSuccess: async () => {
        await clearQueuedPhotos(ABOUT_SCOPE)
        setQueued([])
        setCaptionsMap({})
      },
      onFinish: () => setUploading(false),
    })
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: '#fff',
    color: '#0f172a',
    fontSize: 13.5,
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 12.5,
    fontWeight: 600,
    color: '#0f172a',
    marginBottom: 4,
  }

  return (
    <AdminLayout activePath="/admin/about">
      <Head title="Profil Breeder — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>
        Kelola Halaman Profil Breeder (Tentang)
      </h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.post('/admin/about/profile')
        }}
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: 18,
          display: 'grid',
          gap: 12,
          marginBottom: 22,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700 }}>Informasi Profil Breeder</div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 10,
          }}
        >
          <div>
            <label style={labelStyle}>Eyebrow</label>
            <input
              value={form.data.eyebrow}
              onChange={(e) => form.setData('eyebrow', e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Judul (Awal)</label>
            <input
              value={form.data.titlePrefix}
              onChange={(e) => form.setData('titlePrefix', e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Judul (Sorotan Merah)</label>
            <input
              value={form.data.titleHighlight}
              onChange={(e) => form.setData('titleHighlight', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Deskripsi Utama Breeder</label>
          <textarea
            rows={3}
            value={form.data.description}
            onChange={(e) => form.setData('description', e.target.value)}
            style={inputStyle}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 12,
          }}
        >
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <label style={labelStyle}>Kartu 1 — Judul</label>
            <input
              value={form.data.card1Title}
              onChange={(e) => form.setData('card1Title', e.target.value)}
              style={{ ...inputStyle, marginBottom: 8 }}
            />
            <label style={labelStyle}>Kartu 1 — Keterangan</label>
            <textarea
              rows={2}
              value={form.data.card1Desc}
              onChange={(e) => form.setData('card1Desc', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <label style={labelStyle}>Kartu 2 — Judul</label>
            <input
              value={form.data.card2Title}
              onChange={(e) => form.setData('card2Title', e.target.value)}
              style={{ ...inputStyle, marginBottom: 8 }}
            />
            <label style={labelStyle}>Kartu 2 — Keterangan</label>
            <textarea
              rows={2}
              value={form.data.card2Desc}
              onChange={(e) => form.setData('card2Desc', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <label style={labelStyle}>Kartu 3 — Judul</label>
            <input
              value={form.data.card3Title}
              onChange={(e) => form.setData('card3Title', e.target.value)}
              style={{ ...inputStyle, marginBottom: 8 }}
            />
            <label style={labelStyle}>Kartu 3 — Keterangan</label>
            <textarea
              rows={2}
              value={form.data.card3Desc}
              onChange={(e) => form.setData('card3Desc', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 10,
          }}
        >
          <div>
            <label style={labelStyle}>Teks Tombol CTA</label>
            <input
              value={form.data.ctaLabel}
              onChange={(e) => form.setData('ctaLabel', e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>URL Tombol CTA</label>
            <input
              value={form.data.ctaUrl}
              onChange={(e) => form.setData('ctaUrl', e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Judul Galeri Kegiatan</label>
            <input
              value={form.data.galleryTitle}
              onChange={(e) => form.setData('galleryTitle', e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Subjudul Galeri Kegiatan</label>
            <input
              value={form.data.gallerySubtitle}
              onChange={(e) => form.setData('gallerySubtitle', e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={form.processing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: '#e11d48',
              color: '#fff',
              padding: '10px 18px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
            }}
          >
            <Save size={15} />
            <span>{form.processing ? 'Menyimpan...' : 'Simpan Profil Breeder'}</span>
          </button>
        </div>
      </form>

      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: 18,
          marginBottom: 22,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
          Upload Foto Kegiatan Breeder (Multi Gambar • Maks 200 KB)
        </div>
        <p style={{ fontSize: 12.5, color: '#64748b', marginBottom: 12 }}>
          Ambil langsung dari kamera HP atau pilih banyak foto sekaligus dari galeri (ukuran &
          jumlah berapa pun diterima), disimpan lokal, dan otomatis dikonversi maksimal 200 KB.
        </p>

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => void handlePickFiles(e.target.files)}
          style={{ display: 'none' }}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => void handlePickFiles(e.target.files)}
          style={{ display: 'none' }}
        />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: '#0f172a',
              color: '#fff',
              padding: '9px 14px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Camera size={15} />
            <span>Kamera HP</span>
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              color: '#0f172a',
              padding: '9px 14px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ImagePlus size={15} />
            <span>Pilih Banyak dari Galeri</span>
          </button>
        </div>

        {compressing && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              marginBottom: 10,
            }}
          >
            <Loader2 size={15} className="animate-spin" />
            <span>Mengonversi & memperkecil foto di perangkat (maks 200 KB)...</span>
          </div>
        )}

        {queued.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
                gap: 12,
                marginBottom: 12,
              }}
            >
              {queued.map((q) => (
                <div
                  key={q.id}
                  style={{
                    border: '1px solid #bbf7d0',
                    background: '#f0fdf4',
                    borderRadius: 10,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <QueuedThumb item={q} />
                  <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 700 }}>
                    {formatBytes(q.originalBytes)} → {formatBytes(q.compressedBytes)}
                  </div>
                  <input
                    type="text"
                    placeholder="Keterangan kegiatan..."
                    value={captionsMap[q.id] ?? ''}
                    onChange={(e) =>
                      setCaptionsMap((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void removeQueuedPhoto(q.id)
                      setQueued((prev) => prev.filter((item) => item.id !== q.id))
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      color: '#dc2626',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Hapus</span>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={uploading}
              onClick={handleUploadAll}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                background: '#e11d48',
                color: '#fff',
                padding: '10px 18px',
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
              }}
            >
              <Upload size={15} />
              <span>{uploading ? 'Mengunggah...' : `Upload ${queued.length} Foto Kegiatan`}</span>
            </button>
          </div>
        )}

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
            Daftar Foto Kegiatan ({photos.length})
          </div>
          {photos.length === 0 ? (
            <p style={{ fontSize: 13, color: '#64748b' }}>Belum ada foto kegiatan diunggah.</p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                gap: 12,
              }}
            >
              {photos.map((p) => (
                <div
                  key={p.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: 10,
                    background: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <img
                    src={p.imagePath}
                    alt={p.caption || 'Kegiatan MR KOI'}
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 3',
                      objectFit: 'cover',
                      borderRadius: 8,
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Keterangan foto..."
                    value={editCaptions[p.id] ?? p.caption}
                    onChange={(e) =>
                      setEditCaptions((prev) => ({ ...prev, [p.id]: e.target.value }))
                    }
                    style={inputStyle}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() =>
                        router.post(`/admin/about/photos/${p.id}`, {
                          caption: editCaptions[p.id] ?? p.caption,
                        })
                      }
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: '#0f172a',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Simpan Ket.
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Hapus foto kegiatan ini?')) {
                          router.delete(`/admin/about/photos/${p.id}`)
                        }
                      }}
                      aria-label="Hapus foto kegiatan"
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
