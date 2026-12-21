import { Head, router, useForm } from '@inertiajs/react'
import { Camera, Crop, Edit, ImagePlus, Trash2, Trophy, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../components/admin_layout.js'
import {
  clearQueuedPhotos,
  compressCroppedCanvasToLocal,
  formatBytes,
  removeQueuedPhoto,
} from '../../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../../lib/local_photo_queue.js'

type ChampionItem = {
  id: number
  koiId: number | null
  koiName: string | null
  title: string
  eventName: string
  year: number
  location: string
  photoPath: string | null
  linkedKoiPhotoPath?: string | null
  description: string | null
}

type Props = {
  champions: ChampionItem[]
  koiOptions: { id: number; label: string }[]
}

const CHAMPION_SCOPE = 'champion-edit'

function ChampionPhotoPreview({ item }: { item: QueuedPhoto }) {
  const url = useMemo(() => URL.createObjectURL(item.blob), [item.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt="Preview Foto Champion"
      style={{
        maxHeight: 220,
        maxWidth: '100%',
        objectFit: 'contain',
        borderRadius: 8,
        border: '1px solid #cbd5e1',
      }}
    />
  )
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

  const [editing, setEditing] = useState<ChampionItem | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editEventName, setEditEventName] = useState('')
  const [editYear, setEditYear] = useState(new Date().getFullYear())
  const [editLocation, setEditLocation] = useState('')
  const [editKoiId, setEditKoiId] = useState<string>('')
  const [editDescription, setEditDescription] = useState('')
  const [removePhoto, setRemovePhoto] = useState(false)
  const [submittingEdit, setSubmittingEdit] = useState(false)

  // Free crop + local queue state for editing photo
  const [queued, setQueued] = useState<QueuedPhoto | null>(null)
  const [rawFile, setRawFile] = useState<File | null>(null)
  const [rawUrl, setRawUrl] = useState<string | null>(null)
  const [cropTop, setCropTop] = useState(0)
  const [cropBottom, setCropBottom] = useState(0)
  const [cropLeft, setCropLeft] = useState(0)
  const [cropRight, setCropRight] = useState(0)
  const [processing, setProcessing] = useState(false)

  const cameraRef = useRef<HTMLInputElement | null>(null)
  const galleryRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (rawUrl) URL.revokeObjectURL(rawUrl)
    }
  }, [rawUrl])

  const openEditModal = (c: ChampionItem) => {
    setEditing(c)
    setEditTitle(c.title)
    setEditEventName(c.eventName)
    setEditYear(c.year)
    setEditLocation(c.location)
    setEditKoiId(c.koiId ? String(c.koiId) : '')
    setEditDescription(c.description ?? '')
    setRemovePhoto(false)
    setQueued(null)
    if (rawUrl) URL.revokeObjectURL(rawUrl)
    setRawFile(null)
    setRawUrl(null)
    void clearQueuedPhotos(CHAMPION_SCOPE)
  }

  const closeEditModal = () => {
    setEditing(null)
    if (rawUrl) URL.revokeObjectURL(rawUrl)
    setRawFile(null)
    setRawUrl(null)
    setQueued(null)
    void clearQueuedPhotos(CHAMPION_SCOPE)
  }

  const handlePickFile = (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (rawUrl) URL.revokeObjectURL(rawUrl)
    const url = URL.createObjectURL(file)
    // Default free crop: full uncropped photo (0% trim on all sides)
    setCropTop(0)
    setCropBottom(0)
    setCropLeft(0)
    setCropRight(0)
    setRawFile(file)
    setRawUrl(url)
    setRemovePhoto(false)

    if (cameraRef.current) cameraRef.current.value = ''
    if (galleryRef.current) galleryRef.current.value = ''
  }

  const handleApplyFreeCrop = async () => {
    if (!rawFile || !rawUrl) return
    const widthPct = Math.max(10, 100 - cropLeft - cropRight)
    const heightPct = Math.max(10, 100 - cropTop - cropBottom)

    setProcessing(true)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image()
        el.onload = () => resolve(el)
        el.onerror = () => reject(new Error('Gagal memuat gambar.'))
        el.src = rawUrl
      })

      const sx = Math.round((cropLeft / 100) * img.naturalWidth)
      const sy = Math.round((cropTop / 100) * img.naturalHeight)
      const sw = Math.max(10, Math.round((widthPct / 100) * img.naturalWidth))
      const sh = Math.max(10, Math.round((heightPct / 100) * img.naturalHeight))

      const canvas = document.createElement('canvas')
      canvas.width = sw
      canvas.height = sh
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas tidak tersedia.')

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)

      const saved = await compressCroppedCanvasToLocal(
        CHAMPION_SCOPE,
        rawFile.name,
        rawFile.size,
        canvas
      )
      setQueued(saved)
      setRawFile(null)
      URL.revokeObjectURL(rawUrl)
      setRawUrl(null)
      toast.success(
        `Foto champion disimpan lokal & diperkecil (${formatBytes(saved.compressedBytes)}).`
      )
    } catch {
      toast.error('Gagal memproses foto champion.')
    } finally {
      setProcessing(false)
    }
  }

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const fd = new FormData()
    fd.append('title', editTitle)
    fd.append('eventName', editEventName)
    fd.append('year', String(editYear))
    fd.append('location', editLocation)
    if (editKoiId) fd.append('koiId', editKoiId)
    fd.append('description', editDescription)
    if (queued) {
      const ext = queued.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('photo', queued.blob, `champion-${editing.id}.${ext}`)
    } else if (removePhoto) {
      fd.append('removePhoto', 'true')
    }

    setSubmittingEdit(true)
    router.post(`/admin/champions/${editing.id}`, fd, {
      forceFormData: true,
      onSuccess: () => {
        closeEditModal()
      },
      onFinish: () => setSubmittingEdit(false),
    })
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #d4d4d8',
    background: '#fff',
    color: '#0f172a',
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

      <div
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e4e4e7', color: '#71717a' }}>
              <th style={{ padding: '12px 14px' }}>Foto</th>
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
                <td style={{ padding: '10px 14px' }}>
                  {c.photoPath || c.linkedKoiPhotoPath ? (
                    <img
                      src={c.photoPath || c.linkedKoiPhotoPath || ''}
                      alt={c.title}
                      style={{
                        width: 48,
                        height: 48,
                        objectFit: 'contain',
                        borderRadius: 8,
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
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
                      <Trophy size={18} />
                    </div>
                  )}
                </td>
                <td style={{ padding: '10px 14px', fontWeight: 700 }}>{c.title}</td>
                <td style={{ padding: '10px 14px' }}>{c.eventName}</td>
                <td style={{ padding: '10px 14px' }}>
                  {c.year} • {c.location}
                </td>
                <td style={{ padding: '10px 14px' }}>{c.koiName ?? '-'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(c)}
                      aria-label={`Edit ${c.title}`}
                      title="Edit"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 34,
                        height: 34,
                        padding: 0,
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#0f172a',
                        cursor: 'pointer',
                      }}
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus prestasi "${c.title}"?`)) {
                          router.delete(`/admin/champions/${c.id}`)
                        }
                      }}
                      aria-label={`Hapus ${c.title}`}
                      title="Hapus"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 34,
                        height: 34,
                        padding: 0,
                        borderRadius: 8,
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditModal()
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 14,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 620,
              maxHeight: '92vh',
              overflowY: 'auto',
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: 16,
              padding: 20,
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>Edit Prestasi Champion</h2>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Tutup modal edit"
                style={{ padding: 6, color: '#64748b', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                  >
                    Gelar Champion *
                  </label>
                  <input
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                  >
                    Nama Ajang *
                  </label>
                  <input
                    required
                    value={editEventName}
                    onChange={(e) => setEditEventName(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                  >
                    Tahun *
                  </label>
                  <input
                    type="number"
                    required
                    value={editYear}
                    onChange={(e) => setEditYear(Number(e.target.value))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                  >
                    Lokasi *
                  </label>
                  <input
                    required
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                  >
                    Tautan Item Koi
                  </label>
                  <select
                    value={editKoiId}
                    onChange={(e) => setEditKoiId(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="">Tanpa tautan koi</option>
                    {koiOptions.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                >
                  Keterangan / Catatan
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  style={inputStyle}
                />
              </div>

              {/* Foto Champion: Hapus / Kamera / Galeri + Free Crop 300-500 KB */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  Foto Khusus Champion (Free Crop • 300–500 KB)
                </div>
                <p style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>
                  Ambil dari kamera HP atau galeri (ukuran berapa pun diterima). Default crop utuh
                  100%, bebas disesuaikan, lalu otomatis diperkecil ke 300–500 KB.
                </p>

                {(editing.photoPath || editing.linkedKoiPhotoPath) && !removePhoto && (
                  <div style={{ marginBottom: 12 }}>
                    <div
                      style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}
                    >
                      {editing.photoPath
                        ? 'Foto Lama Champion:'
                        : 'Foto Saat Ini (dari Item Koi Tertaut):'}
                    </div>
                    <img
                      src={editing.photoPath || editing.linkedKoiPhotoPath || ''}
                      alt={editing.title}
                      style={{
                        maxHeight: 180,
                        borderRadius: 10,
                        border: '1px solid #cbd5e1',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                    {editing.photoPath && !queued && (
                      <button
                        type="button"
                        onClick={() => setRemovePhoto(true)}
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
                        <span>Hapus Foto Ini</span>
                      </button>
                    )}
                  </div>
                )}

                {editing.photoPath && !queued && removePhoto && (
                  <div
                    style={{
                      marginBottom: 12,
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid #fecaca',
                      background: '#fef2f2',
                      color: '#991b1b',
                      fontSize: 12.5,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>Foto akan dihapus saat klik Simpan Perubahan.</span>
                    <button
                      type="button"
                      onClick={() => setRemovePhoto(false)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: 6,
                        border: '1px solid #cbd5e1',
                        background: '#fff',
                        color: '#0f172a',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      Urungkan
                    </button>
                  </div>
                )}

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

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <button
                    type="button"
                    onClick={() => cameraRef.current?.click()}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: '#0f172a',
                      color: '#fff',
                      padding: '8px 12px',
                      borderRadius: 8,
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Camera size={14} />
                    <span>Ambil dari Kamera HP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryRef.current?.click()}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      color: '#0f172a',
                      padding: '8px 12px',
                      borderRadius: 8,
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <ImagePlus size={14} />
                    <span>Pilih dari Galeri Foto</span>
                  </button>
                </div>

                {rawUrl && (
                  <div
                    style={{
                      background: '#0f172a',
                      color: '#fff',
                      borderRadius: 12,
                      padding: 14,
                      marginBottom: 12,
                    }}
                  >
                    <div
                      style={{ fontSize: 12, fontWeight: 700, color: '#facc15', marginBottom: 8 }}
                    >
                      Free Crop Foto Champion (Default Utuh 100%)
                    </div>
                    <div
                      style={{
                        position: 'relative',
                        display: 'inline-block',
                        maxWidth: '100%',
                        marginBottom: 10,
                        overflow: 'hidden',
                        borderRadius: 8,
                        background: '#020617',
                      }}
                    >
                      <img
                        src={rawUrl}
                        alt="Free Crop Champion"
                        style={{ maxHeight: 240, maxWidth: '100%', display: 'block' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: `${cropTop}%`,
                          bottom: `${cropBottom}%`,
                          left: `${cropLeft}%`,
                          right: `${cropRight}%`,
                          border: '2px solid #facc15',
                          boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
                          pointerEvents: 'none',
                        }}
                      />
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 8,
                        fontSize: 11.5,
                        marginBottom: 10,
                      }}
                    >
                      <label>
                        Potong Atas ({cropTop}%)
                        <input
                          type="range"
                          min={0}
                          max={45}
                          value={cropTop}
                          onChange={(e) => setCropTop(Number(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                      <label>
                        Potong Bawah ({cropBottom}%)
                        <input
                          type="range"
                          min={0}
                          max={45}
                          value={cropBottom}
                          onChange={(e) => setCropBottom(Number(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                      <label>
                        Potong Kiri ({cropLeft}%)
                        <input
                          type="range"
                          min={0}
                          max={45}
                          value={cropLeft}
                          onChange={(e) => setCropLeft(Number(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                      <label>
                        Potong Kanan ({cropRight}%)
                        <input
                          type="range"
                          min={0}
                          max={45}
                          value={cropRight}
                          onChange={(e) => setCropRight(Number(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => void handleApplyFreeCrop()}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          background: '#e11d48',
                          color: '#fff',
                          padding: '7px 12px',
                          borderRadius: 8,
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <Crop size={14} />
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
                          padding: '7px 12px',
                          borderRadius: 8,
                          background: 'rgba(255,255,255,0.12)',
                          color: '#fff',
                          fontSize: 12.5,
                          cursor: 'pointer',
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
                      borderRadius: 10,
                      padding: 10,
                    }}
                  >
                    <ChampionPhotoPreview item={queued} />
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginTop: 6 }}>
                      Siap diupload ({formatBytes(queued.compressedBytes)}) • Asli:{' '}
                      {formatBytes(queued.originalBytes)}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void removeQueuedPhoto(queued.id)
                        setQueued(null)
                      }}
                      style={{
                        marginTop: 4,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 12,
                        color: '#dc2626',
                        fontWeight: 600,
                      }}
                    >
                      <Trash2 size={13} />
                      <span>Hapus Foto Antrean</span>
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  onClick={closeEditModal}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: '#fff',
                    color: '#0f172a',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingEdit || processing}
                  style={{
                    background: '#e11d48',
                    color: '#fff',
                    padding: '9px 18px',
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: 'pointer',
                  }}
                >
                  {submittingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
