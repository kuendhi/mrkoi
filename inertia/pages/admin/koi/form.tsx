import { Head, router, useForm } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Camera, ImagePlus, PlayCircle, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../../components/admin_layout.js'
import { extractYoutubeId, getYoutubeThumbnail } from '../../../lib/youtube.js'
import {
  clearQueuedPhotos,
  formatBytes,
  listQueuedPhotos,
  processAndSaveLocalPhotos,
  removeQueuedPhoto,
} from '../../../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../../../lib/local_photo_queue.js'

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
  championBadge?: string
  showWhenSold: boolean
  description: string
  youtubeUrl?: string
  media: { id: number; filePath: string | null; isPrimary: boolean; altText: string | null }[]
}

type Props = {
  koi: KoiFormValue | null
  varieties: { id: number; name: string; category: string | null }[]
}

function QueuedThumb({ item }: { item: QueuedPhoto }) {
  const url = useMemo(() => URL.createObjectURL(item.blob), [item.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt={item.originalName}
      style={{
        width: '100%',
        aspectRatio: '4/5',
        objectFit: 'contain',
        background: '#082647',
        borderRadius: 6,
      }}
    />
  )
}

export default function AdminKoiForm({ koi, varieties }: Props) {
  const isEdit = Boolean(koi)
  const groupedVarieties = useMemo(() => {
    const groups = new Map<string, { id: number; name: string }[]>()
    for (const v of varieties) {
      const cat = v.category || 'Lainnya'
      const arr = groups.get(cat) ?? []
      arr.push({ id: v.id, name: v.name })
      groups.set(cat, arr)
    }
    return Array.from(groups.entries())
  }, [varieties])
  const queueScope = koi ? `koi-${koi.id}` : 'new'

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
    championBadge: Array.from(
      new Set(
        (koi?.championBadge ?? (koi?.isChampion ? 'Juara' : ''))
          .split(',')
          .map((s) => s.trim().replace(/\bbibit\s+(juara|champion)\b/gi, 'Show Quality'))
          .filter(Boolean)
      )
    ).join(', '),
    showWhenSold: koi?.showWhenSold ?? true,
    description: koi?.description ?? '',
    youtubeUrl: koi?.youtubeUrl ?? '',
  })

  const [queued, setQueued] = useState<QueuedPhoto[]>([])
  const [compressing, setCompressing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    let active = true
    void listQueuedPhotos(queueScope).then((items) => {
      if (active) setQueued(items)
    })
    return () => {
      active = false
    }
  }, [queueScope])

  const handleSelectFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)
    setCompressing(true)
    try {
      await processAndSaveLocalPhotos(queueScope, files)
      const latest = await listQueuedPhotos(queueScope)
      setQueued(latest)
      toast.success(`${files.length} foto disimpan di lokal & diperkecil ke 300–500 KB.`)
    } catch {
      toast.error('Sebagian foto gagal diproses.')
    } finally {
      setCompressing(false)
      if (cameraInputRef.current) cameraInputRef.current.value = ''
      if (galleryInputRef.current) galleryInputRef.current.value = ''
    }
  }

  const handleRemoveQueued = async (id: string) => {
    await removeQueuedPhoto(id)
    setQueued((prev) => prev.filter((item) => item.id !== id))
  }

  const appendQueuedToFormData = (fd: FormData) => {
    for (const [idx, item] of queued.entries()) {
      const ext = item.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('photos', item.blob, `koi-${idx + 1}.${ext}`)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isEdit && koi) {
      form.post(`/admin/koi/${koi.id}`)
      return
    }

    const fd = new FormData()
    for (const [k, v] of Object.entries(form.data)) {
      if (v !== '' && v !== null && v !== undefined) {
        fd.append(k, typeof v === 'boolean' ? (v ? '1' : '0') : String(v))
      }
    }
    appendQueuedToFormData(fd)

    router.post('/admin/koi', fd, {
      forceFormData: true,
      onSuccess: () => {
        void clearQueuedPhotos(queueScope)
        setQueued([])
      },
    })
  }

  const handleUploadQueued = () => {
    if (!koi || queued.length === 0) return
    const fd = new FormData()
    appendQueuedToFormData(fd)
    setUploading(true)
    router.post(`/admin/koi/${koi.id}/media`, fd, {
      forceFormData: true,
      onSuccess: () => {
        void clearQueuedPhotos(queueScope)
        setQueued([])
      },
      onFinish: () => setUploading(false),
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
            {groupedVarieties.map(([category, items]) => (
              <optgroup key={category} label={category}>
                {items.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </optgroup>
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

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Link Video YouTube Koi (Opsional — cukup tempel link YouTube)
          </label>
          <input
            type="url"
            value={form.data.youtubeUrl}
            onChange={(e) => form.setData('youtubeUrl', e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
            style={inputStyle}
          />
          {(() => {
            const ytId = extractYoutubeId(form.data.youtubeUrl)
            if (form.data.youtubeUrl.trim() && !ytId) {
              return (
                <div style={{ fontSize: 12, color: '#dc2626', marginTop: 6 }}>
                  Format link YouTube belum dikenali. Gunakan link youtube.com atau youtu.be.
                </div>
              )
            }
            if (!ytId) return null
            return (
              <div
                style={{
                  marginTop: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 8,
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: 96,
                    height: 54,
                    borderRadius: 6,
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={getYoutubeThumbnail(ytId)}
                    alt="Preview Thumbnail YouTube"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <PlayCircle
                    size={20}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      margin: 'auto',
                      color: '#fff',
                      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.65))',
                    }}
                  />
                </div>
                <div style={{ fontSize: 12.5, color: '#0f172a' }}>
                  <div style={{ fontWeight: 700 }}>Video YouTube Terdeteksi</div>
                  <div style={{ color: '#64748b' }}>ID: {ytId}</div>
                </div>
              </div>
            )
          })()}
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
              checked={form.data.showWhenSold}
              onChange={(e) => form.setData('showWhenSold', e.target.checked)}
            />
            Tampilkan saat Terjual (Portofolio)
          </label>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', marginBottom: 8 }}>
            Opsi Show Quality / Prestasi (Opsional)
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              'Show Quality',
              'Ready for Show',
              'Juara',
              'Champion',
              'Best in Size',
              'Best in Variety',
            ].map((opt) => {
              const selectedList = form.data.championBadge
                ? form.data.championBadge
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                : []
              const isChecked = selectedList.includes(opt)
              return (
                <label
                  key={opt}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    fontSize: 13.5,
                    padding: '7px 12px',
                    borderRadius: 10,
                    border: isChecked ? '1px solid #dc2626' : '1px solid #cbd5e1',
                    background: isChecked ? '#fef2f2' : '#ffffff',
                    color: '#0f172a',
                    fontWeight: isChecked ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...selectedList, opt]
                        : selectedList.filter((item) => item !== opt)
                      form.setData((prev) => ({
                        ...prev,
                        championBadge: next.join(', '),
                        isChampion: next.length > 0,
                      }))
                    }}
                  />
                  {opt}
                </label>
              )
            })}
          </div>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <button
            type="submit"
            disabled={form.processing || compressing}
            style={{
              background: '#dc2626',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {form.processing
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Data Koi'
                : queued.length > 0
                  ? `Simpan Koi & Upload ${queued.length} Foto`
                  : 'Simpan Data Koi'}
          </button>
        </div>
      </form>

      <div
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 22,
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>
          Siapkan Foto Koi (Kamera / Galeri → Simpan Lokal → Otomatis 300–500 KB)
        </h2>
        <p style={{ fontSize: 13, color: '#71717a', marginBottom: 14 }}>
          Foto ukuran berapapun diterima, disimpan sementara di perangkat Anda, lalu otomatis
          diperkecil menjadi 300–500 KB sebelum siap diunggah ke server.
        </p>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => void handleSelectFiles(e.target.files)}
          style={{ display: 'none' }}
        />
        <input
          ref={galleryInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => void handleSelectFiles(e.target.files)}
          style={{ display: 'none' }}
        />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <button
            type="button"
            disabled={compressing}
            onClick={() => cameraInputRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#18181b',
              color: '#fff',
              padding: '9px 15px',
              borderRadius: 8,
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <Camera size={16} />
            <span>Ambil dari Kamera HP</span>
          </button>

          <button
            type="button"
            disabled={compressing}
            onClick={() => galleryInputRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#f4f4f5',
              border: '1px solid #d4d4d8',
              color: '#18181b',
              padding: '9px 15px',
              borderRadius: 8,
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <ImagePlus size={16} />
            <span>Pilih dari Galeri Foto</span>
          </button>

          {isEdit && queued.length > 0 && (
            <button
              type="button"
              disabled={uploading || compressing}
              onClick={handleUploadQueued}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#dc2626',
                color: '#fff',
                padding: '9px 16px',
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              <Upload size={16} />
              <span>{uploading ? 'Mengunggah...' : `Upload ${queued.length} Foto Siap Kirim`}</span>
            </button>
          )}
        </div>

        {compressing && (
          <div style={{ fontSize: 13, color: '#2563eb', fontWeight: 600, marginBottom: 12 }}>
            Sedang menyimpan lokal & memperkecil foto ke 300–500 KB...
          </div>
        )}

        {queued.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: 12,
              marginBottom: isEdit && koi && koi.media.length > 0 ? 22 : 0,
            }}
          >
            {queued.map((item) => (
              <div
                key={item.id}
                style={{
                  border: '1px solid #86efac',
                  background: '#f0fdf4',
                  borderRadius: 10,
                  padding: 8,
                }}
              >
                <QueuedThumb item={item} />
                <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 700, marginTop: 6 }}>
                  Siap diupload ({formatBytes(item.compressedBytes)})
                </div>
                <div style={{ fontSize: 11, color: '#52525b' }}>
                  Asli: {formatBytes(item.originalBytes)} • {item.width}×{item.height}
                </div>
                <button
                  type="button"
                  onClick={() => void handleRemoveQueued(item.id)}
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
            ))}
          </div>
        )}

        {isEdit && koi && koi.media.length > 0 && (
          <>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 18, marginBottom: 10 }}>
              Foto Tersimpan di Server
            </h3>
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
          </>
        )}
      </div>
    </AdminLayout>
  )
}
