import { Head, router } from '@inertiajs/react'
import { Camera, Crop, ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import AdminLayout from '../../components/admin_layout.js'
import { formatRupiah } from '../../lib/format.js'
import {
  clearQueuedPhotos,
  compressCroppedCanvasToLocal,
  formatBytes,
  listQueuedPhotos,
  removeQueuedPhoto,
} from '../../lib/local_photo_queue.js'
import type { QueuedPhoto } from '../../lib/local_photo_queue.js'

type TransactionRow = {
  id: number
  code: string
  inquiryId: number | null
  buyerName: string
  buyerWhatsapp: string | null
  shippingDestination: string | null
  itemsSummary: string
  totalAmount: number
  paymentMethod: 'cash' | 'transfer'
  paymentStatus: 'pending' | 'paid' | 'cancelled'
  paymentNote: string | null
  transferProofPath: string | null
  paidAt: string | null
  createdAt: string
}

type InquiryOption = {
  id: number
  label: string
  buyerName: string
  buyerWhatsapp: string
  itemsSummary: string
  totalAmount: number
  note: string
}

type Prefill = {
  inquiryId: number
  buyerName: string
  buyerWhatsapp: string
  shippingDestination: string
  itemsSummary: string
  totalAmount: number
} | null

type Props = {
  transactions: TransactionRow[]
  inquiryOptions: InquiryOption[]
  prefill: Prefill
}

const PROOF_SCOPE = 'transaction-proof'

function ProofPreview({ item }: { item: QueuedPhoto }) {
  const url = useMemo(() => URL.createObjectURL(item.blob), [item.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <img
      src={url}
      alt="Preview Bukti Transfer"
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

export default function AdminTransactions({ transactions, inquiryOptions, prefill }: Props) {
  const [inquiryId, setInquiryId] = useState<string>(prefill ? String(prefill.inquiryId) : '')
  const [buyerName, setBuyerName] = useState(prefill?.buyerName ?? '')
  const [buyerWhatsapp, setBuyerWhatsapp] = useState(prefill?.buyerWhatsapp ?? '')
  const [shippingDestination, setShippingDestination] = useState(prefill?.shippingDestination ?? '')
  const [itemsSummary, setItemsSummary] = useState(prefill?.itemsSummary ?? '')
  const [totalAmount, setTotalAmount] = useState<number>(prefill?.totalAmount ?? 0)
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer'>('transfer')
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'paid' | 'cancelled'>('pending')
  const [paymentNote, setPaymentNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Free crop + local queue state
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
    let active = true
    void listQueuedPhotos(PROOF_SCOPE).then((items) => {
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

  const handleSelectInquiry = (idStr: string) => {
    setInquiryId(idStr)
    const found = inquiryOptions.find((o) => String(o.id) === idStr)
    if (!found) return
    setBuyerName(found.buyerName)
    setBuyerWhatsapp(found.buyerWhatsapp)
    setItemsSummary(found.itemsSummary)
    setTotalAmount(found.totalAmount)
    const match = found.note.match(/^Pengiriman:\s*([^|]+)/)
    if (match) setShippingDestination(match[1].trim())
  }

  const handlePickFile = (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (rawUrl) URL.revokeObjectURL(rawUrl)
    const url = URL.createObjectURL(file)
    setCropTop(0)
    setCropBottom(0)
    setCropLeft(0)
    setCropRight(0)
    setRawFile(file)
    setRawUrl(url)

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
        PROOF_SCOPE,
        rawFile.name,
        rawFile.size,
        canvas
      )
      setQueued(saved)
      setRawFile(null)
      URL.revokeObjectURL(rawUrl)
      setRawUrl(null)
      toast.success(
        `Bukti transfer disimpan lokal & diperkecil (${formatBytes(saved.compressedBytes)}).`
      )
    } catch {
      toast.error('Gagal memproses bukti transfer.')
    } finally {
      setProcessing(false)
    }
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData()
    if (inquiryId) fd.append('inquiryId', inquiryId)
    fd.append('buyerName', buyerName)
    fd.append('buyerWhatsapp', buyerWhatsapp)
    fd.append('shippingDestination', shippingDestination)
    fd.append('itemsSummary', itemsSummary)
    fd.append('totalAmount', String(totalAmount))
    fd.append('paymentMethod', paymentMethod)
    fd.append('paymentStatus', paymentStatus)
    fd.append('paymentNote', paymentNote)
    if (paymentMethod === 'transfer' && queued) {
      const ext = queued.blob.type === 'image/webp' ? 'webp' : 'jpg'
      fd.append('transferProof', queued.blob, `bukti-transfer.${ext}`)
    }

    setSubmitting(true)
    router.post('/admin/transactions', fd, {
      forceFormData: true,
      onSuccess: () => {
        void clearQueuedPhotos(PROOF_SCOPE)
        setQueued(null)
        setInquiryId('')
        setBuyerName('')
        setBuyerWhatsapp('')
        setShippingDestination('')
        setItemsSummary('')
        setTotalAmount(0)
        setPaymentNote('')
      },
      onFinish: () => setSubmitting(false),
    })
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
    <AdminLayout activePath="/admin/transactions">
      <Head title="Transaksi Penjualan — Admin MR KOI" />
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 18 }}>Transaksi Penjualan</h1>

      <form
        onSubmit={handleCreate}
        className="admin-card"
        style={{
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
        }}
      >
        <div style={{ gridColumn: '1 / -1', fontWeight: 700, fontSize: 16 }}>
          Catat Transaksi Baru
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Ambil dari Inquiry (Opsional)
          </label>
          <select
            value={inquiryId}
            onChange={(e) => handleSelectInquiry(e.target.value)}
            style={inputStyle}
          >
            <option value="">-- Input Manual --</option>
            {inquiryOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Nama Pembeli
          </label>
          <input
            type="text"
            required
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder="Budi"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            WhatsApp Pembeli
          </label>
          <input
            type="text"
            value={buyerWhatsapp}
            onChange={(e) => setBuyerWhatsapp(e.target.value)}
            placeholder="0812..."
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Pengiriman Ke Mana
          </label>
          <input
            type="text"
            value={shippingDestination}
            onChange={(e) => setShippingDestination(e.target.value)}
            placeholder="Surabaya, Jawa Timur"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Total Harga (IDR)
          </label>
          <input
            type="number"
            required
            min={0}
            value={totalAmount}
            onChange={(e) => setTotalAmount(Number(e.target.value))}
            style={inputStyle}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Koi yang Dibeli
          </label>
          <input
            type="text"
            required
            value={itemsSummary}
            onChange={(e) => setItemsSummary(e.target.value)}
            placeholder="[MRK-001] Taisho Sansoku (35 cm)"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Metode Pembayaran
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'transfer')}
            style={inputStyle}
          >
            <option value="transfer">Transfer Bank / QRIS</option>
            <option value="cash">Cash / Tunai</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Status Pembayaran
          </label>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value as 'pending' | 'paid' | 'cancelled')}
            style={inputStyle}
          >
            <option value="pending">Menunggu Pembayaran</option>
            <option value="paid">Lunas (Paid)</option>
            <option value="cancelled">Dibatalkan</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Catatan Pembayaran
          </label>
          <input
            type="text"
            value={paymentNote}
            onChange={(e) => setPaymentNote(e.target.value)}
            placeholder="Mis. DP 50% / Transfer BCA / Lunas"
            style={inputStyle}
          />
        </div>

        {paymentMethod === 'transfer' && (
          <div
            style={{
              gridColumn: '1 / -1',
              borderTop: '1px solid #e2e8f0',
              paddingTop: 14,
              marginTop: 4,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
              Bukti Transfer (Kamera / Screenshot Galeri → Free Crop → Otomatis 300–500 KB)
            </div>
            <p style={{ fontSize: 12.5, color: '#64748b', marginBottom: 10 }}>
              Bebas ukuran file, otomatis mengikuti rasio screenshot bank Anda atau potong bebas
              (free crop), simpan lokal, dan diperkecil ke 300–500 KB.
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

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#18181b',
                  color: '#fff',
                  padding: '8px 14px',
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
                  padding: '8px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <ImagePlus size={15} />
                <span>Pilih Screenshot / Galeri</span>
              </button>
            </div>

            {rawUrl && (
              <div
                style={{
                  background: '#0f172a',
                  color: '#fff',
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 14,
                  maxWidth: 420,
                }}
              >
                <div
                  style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10, color: '#fda4af' }}
                >
                  Free Crop Bukti Transfer (Otomatis Mengikuti Rasio Gambar)
                </div>

                <div
                  style={{
                    position: 'relative',
                    display: 'inline-block',
                    width: '100%',
                    marginBottom: 12,
                    borderRadius: 8,
                    overflow: 'hidden',
                    background: '#020617',
                  }}
                >
                  <img
                    src={rawUrl}
                    alt="Crop Bukti Transfer"
                    style={{
                      width: '100%',
                      maxHeight: 360,
                      objectFit: 'contain',
                      display: 'block',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: `${cropTop}%`,
                      bottom: `${cropBottom}%`,
                      left: `${cropLeft}%`,
                      right: `${cropRight}%`,
                      border: '2px solid #e11d48',
                      boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.52)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 6, fontSize: 12, marginBottom: 12 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 85 }}>Potong Atas</span>
                    <input
                      type="range"
                      min={0}
                      max={75}
                      value={cropTop}
                      onChange={(e) =>
                        setCropTop(Math.min(Number(e.target.value), 85 - cropBottom))
                      }
                      style={{ flex: 1 }}
                    />
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 85 }}>Potong Bawah</span>
                    <input
                      type="range"
                      min={0}
                      max={75}
                      value={cropBottom}
                      onChange={(e) =>
                        setCropBottom(Math.min(Number(e.target.value), 85 - cropTop))
                      }
                      style={{ flex: 1 }}
                    />
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 85 }}>Potong Kiri</span>
                    <input
                      type="range"
                      min={0}
                      max={75}
                      value={cropLeft}
                      onChange={(e) =>
                        setCropLeft(Math.min(Number(e.target.value), 85 - cropRight))
                      }
                      style={{ flex: 1 }}
                    />
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 85 }}>Potong Kanan</span>
                    <input
                      type="range"
                      min={0}
                      max={75}
                      value={cropRight}
                      onChange={(e) =>
                        setCropRight(Math.min(Number(e.target.value), 85 - cropLeft))
                      }
                      style={{ flex: 1 }}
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
                      padding: '8px 14px',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    <Crop size={15} />
                    <span>{processing ? 'Memproses...' : 'Terapkan & Perkecil'}</span>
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
                  maxWidth: 340,
                }}
              >
                <ProofPreview item={queued} />
                <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginTop: 8 }}>
                  Siap diupload ({formatBytes(queued.compressedBytes)})
                </div>
                <div style={{ fontSize: 11, color: '#475569' }}>
                  Asli: {formatBytes(queued.originalBytes)} • {queued.width}×{queued.height}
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
          </div>
        )}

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
            {submitting ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {transactions.length === 0 ? (
          <div className="admin-card" style={{ color: '#64748b' }}>
            Belum ada transaksi tercatat.
          </div>
        ) : (
          transactions.map((t) => (
            <div key={t.id} className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <strong>{t.code}</strong> • {t.createdAt}
                  <div style={{ fontSize: 14, marginTop: 4 }}>
                    Pembeli: <strong>{t.buyerName}</strong>{' '}
                    {t.buyerWhatsapp ? `(${t.buyerWhatsapp})` : ''}
                  </div>
                  <div style={{ fontSize: 13.5, color: '#52525b', marginTop: 2 }}>
                    Item: {t.itemsSummary}
                  </div>
                  {t.shippingDestination && (
                    <div style={{ fontSize: 13, color: '#52525b', marginTop: 2 }}>
                      Pengiriman ke: <strong>{t.shippingDestination}</strong>
                    </div>
                  )}
                  {t.paymentNote && (
                    <div style={{ fontSize: 13, color: '#71717a', marginTop: 4 }}>
                      Catatan bayar: {t.paymentNote}
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#e11d48' }}>
                    {formatRupiah(t.totalAmount)}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#52525b', marginTop: 4 }}>
                    Metode: <strong>{t.paymentMethod === 'cash' ? 'Cash' : 'Transfer'}</strong>
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      display: 'flex',
                      gap: 8,
                      justifyContent: 'flex-end',
                      flexWrap: 'wrap',
                    }}
                  >
                    <select
                      value={t.paymentStatus}
                      onChange={(e) =>
                        router.post(`/admin/transactions/${t.id}/payment`, {
                          paymentStatus: e.target.value,
                          paymentMethod: t.paymentMethod,
                          paymentNote: t.paymentNote ?? '',
                        })
                      }
                      style={{
                        padding: '5px 8px',
                        borderRadius: 6,
                        border: '1px solid #d4d4d8',
                        background: '#fff',
                        fontSize: 12.5,
                      }}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Lunas</option>
                      <option value="cancelled">Batal</option>
                    </select>
                  </div>
                </div>
              </div>

              {t.transferProofPath && (
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #f4f4f5' }}>
                  <div style={{ fontSize: 12, color: '#71717a', marginBottom: 6 }}>
                    Bukti Transfer:
                  </div>
                  <a href={t.transferProofPath} target="_blank" rel="noreferrer">
                    <img
                      src={t.transferProofPath}
                      alt={`Bukti ${t.code}`}
                      style={{ maxHeight: 160, borderRadius: 8, border: '1px solid #e4e4e7' }}
                    />
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  )
}
