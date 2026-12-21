import { Camera, Crop, ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  compressCroppedCanvasToLocal,
  formatBytes,
  removeQueuedPhoto,
} from '../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../lib/local_photo_queue.js'

function QueuedPhotoPreview({ item }: { item: QueuedPhoto }) {
  const url = useMemo(() => URL.createObjectURL(item.blob), [item.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt="Preview Foto"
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

type FreeCropUploaderProps = {
  scope: string
  queued: QueuedPhoto | null
  onChangeQueued: (next: QueuedPhoto | null) => void
  onPickStart?: () => void
  onProcessingChange?: (processing: boolean) => void
}

export default function FreeCropUploader({
  scope,
  queued,
  onChangeQueued,
  onPickStart,
  onProcessingChange,
}: FreeCropUploaderProps) {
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
    onPickStart?.()

    if (cameraRef.current) cameraRef.current.value = ''
    if (galleryRef.current) galleryRef.current.value = ''
  }

  const handleApplyFreeCrop = async () => {
    if (!rawFile || !rawUrl) return
    const widthPct = Math.max(10, 100 - cropLeft - cropRight)
    const heightPct = Math.max(10, 100 - cropTop - cropBottom)

    setProcessing(true)
    onProcessingChange?.(true)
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

      const saved = await compressCroppedCanvasToLocal(scope, rawFile.name, rawFile.size, canvas)
      onChangeQueued(saved)
      setRawFile(null)
      URL.revokeObjectURL(rawUrl)
      setRawUrl(null)
      toast.success(`Foto disimpan lokal & diperkecil (${formatBytes(saved.compressedBytes)}).`)
    } catch {
      toast.error('Gagal memproses foto.')
    } finally {
      setProcessing(false)
      onProcessingChange?.(false)
    }
  }

  return (
    <div>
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
          <div style={{ fontSize: 12, fontWeight: 700, color: '#facc15', marginBottom: 8 }}>
            Free Crop Foto (Default Utuh 100%)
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
              alt="Free Crop"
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
          <QueuedPhotoPreview item={queued} />
          <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginTop: 6 }}>
            Siap diupload ({formatBytes(queued.compressedBytes)}) • Asli:{' '}
            {formatBytes(queued.originalBytes)}
          </div>
          <button
            type="button"
            onClick={() => {
              void removeQueuedPhoto(queued.id)
              onChangeQueued(null)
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
  )
}
