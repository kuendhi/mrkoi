import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AdminLayout from '../../components/admin_layout.js'
import { formatRupiah } from '../../lib/format.js'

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
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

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
    if (proofFile) fd.append('transferProof', proofFile)

    setSubmitting(true)
    router.post('/admin/transactions', fd, {
      forceFormData: true,
      onSuccess: () => {
        setInquiryId('')
        setBuyerName('')
        setBuyerWhatsapp('')
        setShippingDestination('')
        setItemsSummary('')
        setTotalAmount(0)
        setPaymentNote('')
        setProofFile(null)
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
        style={{
          background: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 12,
          padding: 20,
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
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              Bukti Transfer (JPG/PNG/WebP)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
              style={{ maxWidth: '100%' }}
            />
          </div>
        )}

        <div style={{ gridColumn: '1 / -1' }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              background: '#dc2626',
              color: '#fff',
              padding: '10px 20px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {submitting ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {transactions.length === 0 ? (
          <div style={{ background: '#fff', padding: 24, borderRadius: 12, color: '#71717a' }}>
            Belum ada transaksi tercatat.
          </div>
        ) : (
          transactions.map((t) => (
            <div
              key={t.id}
              style={{
                background: '#fff',
                border: '1px solid #e4e4e7',
                borderRadius: 12,
                padding: 18,
              }}
            >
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
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#dc2626' }}>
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
                      style={{ maxHeight: 140, borderRadius: 8, border: '1px solid #e4e4e7' }}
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
