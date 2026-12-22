import { Head, router, useForm } from '@inertiajs/react'
import { Edit, Trash2, Trophy, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../components/admin_layout.js'
import FreeCropUploader from '../../components/free_crop_uploader.js'
import { clearQueuedPhotos } from '../../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../../lib/local_photo_queue.js'

type ReadyChampionItem = {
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
  items: ReadyChampionItem[]
  koiOptions: { id: number; label: string }[]
}

const CREATE_SCOPE = 'ready-champion-create'
const EDIT_SCOPE = 'ready-champion-edit'

export default function AdminReadyChampions({ items, koiOptions }: Props) {
  const form = useForm({
    koiId: '' as string | number,
    title: '',
    eventName: '',
    year: new Date().getFullYear(),
    location: '',
    description: '',
  })

  const [createQueued, setCreateQueued] = useState<QueuedPhoto | null>(null)
  const [createProcessing, setCreateProcessing] = useState(false)
  const [submittingCreate, setSubmittingCreate] = useState(false)

  const [editing, setEditing] = useState<ReadyChampionItem | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editEventName, setEditEventName] = useState('')
  const [editYear, setEditYear] = useState(new Date().getFullYear())
  const [editLocation, setEditLocation] = useState('')
  const [editKoiId, setEditKoiId] = useState<string>('')
  const [editDescription, setEditDescription] = useState('')
  const [removePhoto, setRemovePhoto] = useState(false)
  const [editQueued, setEditQueued] = useState<QueuedPhoto | null>(null)
  const [editProcessing, setEditProcessing] = useState(false)
  const [submittingEdit, setSubmittingEdit] = useState(false)

  const openEditModal = (c: ReadyChampionItem) => {
    setEditing(c)
    setEditTitle(c.title)
    setEditEventName(c.eventName)
    setEditYear(c.year)
    setEditLocation(c.location)
    setEditKoiId(c.koiId ? String(c.koiId) : '')
    setEditDescription(c.description ?? '')
    setRemovePhoto(false)
    setEditQueued(null)
    void clearQueuedPhotos(EDIT_SCOPE)
  }

  const closeEditModal = () => {
    setEditing(null)
    setEditQueued(null)
    void clearQueuedPhotos(EDIT_SCOPE)
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData()
    fd.append('title', form.data.title)
    fd.append('eventName', form.data.eventName)
    fd.append('year', String(form.data.year))
    fd.append('location', form.data.location)
    if (form.data.koiId) fd.append('koiId', String(form.data.koiId))
    if (form.data.description.trim()) fd.append('description', form.data.description.trim())
    if (createQueued) {
      const ext = createQueued.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('photo', createQueued.blob, `ready-champion.${ext}`)
    }

    setSubmittingCreate(true)
    router.post('/admin/ready-for-champions', fd, {
      forceFormData: true,
      onSuccess: (page) => {
        const pageFlash = (page.props as { flash?: { error?: string } }).flash
        if (!pageFlash?.error) {
          form.reset('title', 'eventName', 'location', 'description')
          setCreateQueued(null)
          void clearQueuedPhotos(CREATE_SCOPE)
        }
      },
      onError: (errors) => {
        const firstErr = Object.values(errors)[0]
        toast.error(firstErr || 'Gagal menambahkan Ready for Champion. Periksa kembali isian.')
      },
      onFinish: () => setSubmittingCreate(false),
    })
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
    if (editDescription.trim()) fd.append('description', editDescription.trim())
    if (editQueued) {
      const ext = editQueued.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('photo', editQueued.blob, `ready-champion-${editing.id}.${ext}`)
    } else if (removePhoto) {
      fd.append('removePhoto', 'true')
    }

    setSubmittingEdit(true)
    router.post(`/admin/ready-for-champions/${editing.id}`, fd, {
      forceFormData: true,
      onSuccess: () => {
        closeEditModal()
      },
      onError: (errors) => {
        const firstErr = Object.values(errors)[0]
        toast.error(firstErr || 'Gagal menyimpan perubahan Ready for Champion.')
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
    <AdminLayout activePath="/admin/ready-for-champions">
      <Head title="Ready for Champion — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Kelola Ready for Champion</h1>

      <form
        onSubmit={handleCreateSubmit}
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
          required
          placeholder="Predikat / Prospek (mis. Tategoi Show Quality)"
          value={form.data.title}
          onChange={(e) => form.setData('title', e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          required
          placeholder="Target Ajang / Catatan (mis. ZNA / All Indonesia)"
          value={form.data.eventName}
          onChange={(e) => form.setData('eventName', e.target.value)}
          style={inputStyle}
        />
        <input
          type="number"
          required
          placeholder="Tahun"
          value={form.data.year}
          onChange={(e) => form.setData('year', Number(e.target.value))}
          style={inputStyle}
        />
        <input
          type="text"
          required
          placeholder="Lokasi / Farm (Blitar)"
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

        <div
          style={{
            gridColumn: '1 / -1',
            borderTop: '1px solid #e2e8f0',
            paddingTop: 12,
            marginTop: 4,
          }}
        >
          <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
            Upload Foto Ready for Champion (Kamera HP / Galeri • Free Crop • 300–500 KB)
          </div>
          <p style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>
            Terima file ukuran berapa pun, crop bebas (default utuh 100%), simpan lokal lalu
            diperkecil ke 300–500 KB sebelum diunggah.
          </p>
          <FreeCropUploader
            scope={CREATE_SCOPE}
            queued={createQueued}
            onChangeQueued={setCreateQueued}
            onProcessingChange={setCreateProcessing}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <button
            type="submit"
            disabled={submittingCreate || createProcessing}
            style={{
              background: '#dc2626',
              color: '#fff',
              padding: '10px 18px',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
            }}
          >
            {submittingCreate ? 'Menyimpan...' : '+ Tambah Ready for Champion'}
          </button>
        </div>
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
              <th style={{ padding: '12px 14px' }}>Prospek / Gelar</th>
              <th style={{ padding: '12px 14px' }}>Target Ajang</th>
              <th style={{ padding: '12px 14px' }}>Tahun & Lokasi</th>
              <th style={{ padding: '12px 14px' }}>Koi</th>
              <th style={{ padding: '12px 14px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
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
                        if (window.confirm(`Hapus data "${c.title}"?`)) {
                          router.delete(`/admin/ready-for-champions/${c.id}`)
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
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>Edit Ready for Champion</h2>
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
                    Predikat / Prospek *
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
                    Target Ajang / Catatan *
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

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  Foto Ready for Champion (Free Crop • 300–500 KB)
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
                        ? 'Foto Lama Ready for Champion:'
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
                    {editing.photoPath && !editQueued && (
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

                {editing.photoPath && !editQueued && removePhoto && (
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

                <FreeCropUploader
                  scope={EDIT_SCOPE}
                  queued={editQueued}
                  onChangeQueued={setEditQueued}
                  onPickStart={() => setRemovePhoto(false)}
                  onProcessingChange={setEditProcessing}
                />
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
                  disabled={submittingEdit || editProcessing}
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
