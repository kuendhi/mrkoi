import { CheckCircle2, Headset, MessageCircle, Pencil, Send, Sparkles, X } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useMemo, useState } from 'react'
import { getSavedCustomerProfile, saveCustomerProfile } from '../lib/customer_profile.js'
import { useLang } from '../lib/i18n.js'

export function openWaTicketDesk() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mrkoi:open-ticket-desk'))
  }
}

type WaTicketDeskModalProps = {
  onClose: () => void
  waNumber: string
}

function generateTicketNumber(): string {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `MRK-CS-${yy}${mm}${dd}-${rand}`
}

const TOPICS_ID = [
  'Ketersediaan & Harga Koi',
  'Konsultasi Pakan & Obat',
  'Cek Ongkir & Pengiriman',
  'Status Pesanan / Lainnya',
]

const TOPICS_EN = [
  'Koi Availability & Pricing',
  'Feed & Medication Advice',
  'Shipping & Export Inquiry',
  'Order Status / Other',
]

export default function WaTicketDeskModal({ onClose, waNumber }: WaTicketDeskModalProps) {
  const { lang, t } = useLang()

  const [savedInitial] = useState(() => getSavedCustomerProfile())
  const [ticketNo] = useState<string>(() => generateTicketNumber())
  const [step, setStep] = useState<1 | 2>(1)
  const [topic, setTopic] = useState<string>(() => (lang === 'en' ? TOPICS_EN[0] : TOPICS_ID[0]))
  const [customerName, setCustomerName] = useState(savedInitial.customerName)
  const [customerWhatsapp, setCustomerWhatsapp] = useState(savedInitial.customerWhatsapp)
  const [hasSavedWa, setHasSavedWa] = useState(() => Boolean(savedInitial.customerWhatsapp.trim()))
  const [editingProfile, setEditingProfile] = useState(() => !savedInitial.customerWhatsapp.trim())
  const [detailMessage, setDetailMessage] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [qrDataUrl, setQrDataUrl] = useState<string>('')

  const topics = useMemo(() => (lang === 'en' ? TOPICS_EN : TOPICS_ID), [lang])

  useEffect(() => {
    let active = true
    const qrPayload = `https://wa.me/${waNumber}?text=${encodeURIComponent(`Tiket ${ticketNo}`)}`
    QRCode.toDataURL(qrPayload, {
      width: 112,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        if (active) setQrDataUrl('')
      })
    return () => {
      active = false
    }
  }, [ticketNo, waNumber])

  const handleNextStep = () => {
    const cleanName = customerName.trim()
    const cleanWa = customerWhatsapp.trim()
    if (!cleanName) {
      setErrorMsg(t('Mohon isi nama Anda terlebih dahulu.', 'Please enter your name first.'))
      return
    }
    if (!cleanWa || cleanWa.replace(/\D/g, '').length < 8) {
      setErrorMsg(
        t('Mohon masukkan nomor WhatsApp yang valid.', 'Please enter a valid WhatsApp number.')
      )
      return
    }

    const saved = getSavedCustomerProfile()
    saveCustomerProfile({
      customerName: cleanName,
      customerWhatsapp: cleanWa,
      shippingDestination: saved.shippingDestination || '',
    })
    setHasSavedWa(true)
    setEditingProfile(false)
    setErrorMsg('')
    setStep(2)
  }

  const handleSendToWhatsApp = () => {
    const cleanMsg = detailMessage.trim()
    if (!cleanMsg) {
      setErrorMsg(
        t(
          'Mohon tuliskan detail pertanyaan atau kebutuhan Anda.',
          'Please enter the details of your inquiry.'
        )
      )
      return
    }

    const cleanName = customerName.trim()
    const cleanWa = customerWhatsapp.trim()
    const saved = getSavedCustomerProfile()
    saveCustomerProfile({
      customerName: cleanName,
      customerWhatsapp: cleanWa,
      shippingDestination: saved.shippingDestination || '',
    })

    const divider = '===================='
    const lines = [
      divider,
      'MR KOI BLITAR - CS TICKET',
      divider,
      `No. Tiket : ${ticketNo}`,
      `Topik     : ${topic}`,
      `Nama      : ${cleanName}`,
      `No. WA    : ${cleanWa}`,
      '--------------------',
      'Detail Kebutuhan:',
      cleanMsg,
      divider,
    ]
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`
    window.open(waUrl, '_blank', 'noopener,noreferrer')
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-ticket-desk-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(2, 6, 23, 0.76)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 460,
          background: 'var(--mrkoi-surface, #111827)',
          color: 'var(--mrkoi-text, #f8fafc)',
          border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.12))',
          borderRadius: 18,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)',
          overflow: 'hidden',
        }}
      >
        {/* Top Enterprise Ticket Header with CS Agent Icon + Ticket No + Small QR Code */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #7f1d1d 100%)',
            color: '#ffffff',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.12)',
                  border: '1.5px solid rgba(255,255,255,0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Headset size={22} color="#ffffff" />
              </div>
              <span
                title="Online"
                style={{
                  position: 'absolute',
                  bottom: 1,
                  right: 1,
                  width: 11,
                  height: 11,
                  borderRadius: '999px',
                  background: '#22c55e',
                  border: '2px solid #0f172a',
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#fca5a5',
                }}
              >
                MR KOI Support Desk
              </div>
              <h2
                id="wa-ticket-desk-title"
                style={{
                  margin: '2px 0 4px',
                  fontSize: 16,
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: '#ffffff',
                }}
              >
                {t('Layanan Tiket Customer Service', 'Customer Service Ticket Desk')}
              </h2>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.5,
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  background: 'rgba(255,255,255,0.12)',
                  padding: '3px 8px',
                  borderRadius: 6,
                  color: '#fde68a',
                }}
              >
                <span>{ticketNo}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, flexShrink: 0 }}>
            {qrDataUrl && (
              <div
                title={ticketNo}
                style={{
                  background: '#ffffff',
                  padding: 3,
                  borderRadius: 8,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                  lineHeight: 0,
                }}
              >
                <img
                  src={qrDataUrl}
                  alt={`QR ${ticketNo}`}
                  width={52}
                  height={52}
                  style={{ display: 'block', borderRadius: 4 }}
                />
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Tutup', 'Close')}
              style={{
                width: 30,
                height: 30,
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Step Progress Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 18px',
            fontSize: 11.5,
            fontWeight: 600,
            background: 'rgba(148, 163, 184, 0.08)',
            borderBottom: '1px solid var(--mrkoi-border, rgba(255,255,255,0.08))',
            color: 'var(--mrkoi-muted, #94a3b8)',
          }}
        >
          <span style={{ color: step === 1 ? '#22c55e' : 'var(--mrkoi-text, #f8fafc)' }}>
            1. {t('Topik & Identitas', 'Topic & Identity')}
          </span>
          <span style={{ opacity: 0.45 }}>→</span>
          <span style={{ color: step === 2 ? '#22c55e' : 'var(--mrkoi-muted, #94a3b8)' }}>
            2. {t('Detail & Kirim WhatsApp', 'Details & Send to WhatsApp')}
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: 18, display: 'grid', gap: 14 }}>
          {step === 1 ? (
            <>
              {/* CS Dialog 1 */}
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  background: 'rgba(34, 197, 94, 0.08)',
                  border: '1px solid rgba(34, 197, 94, 0.25)',
                  borderRadius: 12,
                  padding: '12px 14px',
                  fontSize: 13.5,
                  lineHeight: 1.5,
                }}
              >
                <Sparkles size={18} style={{ color: '#22c55e', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12, color: '#22c55e', marginBottom: 3 }}>
                    {t('Customer Service MR KOI Blitar', 'MR KOI Blitar Customer Service')}
                  </div>
                  <span>
                    {t(
                      'Halo, selamat datang di Ticket Desk kami. Ada yang bisa kami bantu hari ini? Silakan pilih topik kebutuhan Anda di bawah ini.',
                      'Hello, welcome to our Support Ticket Desk. How may we assist you today? Please select your inquiry topic below.'
                    )}
                  </span>
                </div>
              </div>

              {/* Topic Selection */}
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    marginBottom: 8,
                    color: 'var(--mrkoi-muted, #94a3b8)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  {t('Pilih Topik Bantuan', 'Select Support Topic')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {topics.map((item) => {
                    const active = topic === item
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        style={{
                          textAlign: 'left',
                          padding: '9px 10px',
                          borderRadius: 10,
                          fontSize: 12.5,
                          fontWeight: active ? 700 : 500,
                          cursor: 'pointer',
                          border: active
                            ? '1.5px solid #d90429'
                            : '1px solid var(--mrkoi-border, rgba(255,255,255,0.14))',
                          background: active
                            ? 'rgba(217, 4, 41, 0.14)'
                            : 'var(--mrkoi-bg, rgba(15,23,42,0.45))',
                          color: 'var(--mrkoi-text, #f8fafc)',
                        }}
                      >
                        {item}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Auto-detected Customer WA vs Form */}
              {hasSavedWa && !editingProfile ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(148, 163, 184, 0.08)',
                    border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.12))',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <CheckCircle2 size={18} color="#22c55e" style={{ flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 11.5, color: '#22c55e', fontWeight: 700 }}>
                        {t('WhatsApp Pelanggan Terdeteksi', 'Customer WhatsApp Detected')}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {customerName || t('Pelanggan', 'Customer')} • {customerWhatsapp}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      padding: '5px 9px',
                      borderRadius: 8,
                      border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.16))',
                      background: 'transparent',
                      color: 'var(--mrkoi-text, #f8fafc)',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <Pencil size={12} />
                    <span>{t('Ubah', 'Edit')}</span>
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  <div>
                    <label
                      htmlFor="wa-ticket-name"
                      style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                    >
                      {t('Nama Lengkap', 'Full Name')}
                    </label>
                    <input
                      id="wa-ticket-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t('Contoh: Budi Santoso', 'Example: Budi Santoso')}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.18))',
                        background: 'var(--mrkoi-bg, #0f172a)',
                        color: 'var(--mrkoi-text, #f8fafc)',
                        fontSize: 14,
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wa-ticket-phone"
                      style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}
                    >
                      {t('Nomor WhatsApp Anda', 'Your WhatsApp Number')}
                    </label>
                    <input
                      id="wa-ticket-phone"
                      type="tel"
                      value={customerWhatsapp}
                      onChange={(e) => setCustomerWhatsapp(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.18))',
                        background: 'var(--mrkoi-bg, #0f172a)',
                        color: 'var(--mrkoi-text, #f8fafc)',
                        fontSize: 14,
                      }}
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <div style={{ fontSize: 12.5, color: '#f87171', fontWeight: 600 }}>{errorMsg}</div>
              )}

              <button
                type="button"
                onClick={handleNextStep}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 11,
                  border: 'none',
                  background: '#d90429',
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t('Lanjutkan ke Detail Kebutuhan →', 'Continue to Inquiry Details →')}
              </button>
            </>
          ) : (
            <>
              {/* CS Dialog 2 */}
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  background: 'rgba(34, 197, 94, 0.08)',
                  border: '1px solid rgba(34, 197, 94, 0.25)',
                  borderRadius: 12,
                  padding: '12px 14px',
                  fontSize: 13.5,
                  lineHeight: 1.5,
                }}
              >
                <Headset size={18} style={{ color: '#22c55e', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12, color: '#22c55e', marginBottom: 3 }}>
                    {t('Customer Service MR KOI Blitar', 'MR KOI Blitar Customer Service')}
                  </div>
                  <span>
                    {t(
                      `Baik Kak ${customerName}, tiket ${ticketNo} untuk topik "${topic}" sudah siap. Silakan tuliskan detail yang ingin Anda ketahui di bawah ini agar langsung terhubung ke WhatsApp tim kami.`,
                      `Thank you ${customerName}, ticket ${ticketNo} for "${topic}" is ready. Please write your detailed request below to connect directly with our team on WhatsApp.`
                    )}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="wa-ticket-detail"
                  style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}
                >
                  {t(
                    'Apa yang ingin Anda tanyakan atau butuhkan?',
                    'What would you like to ask or request?'
                  )}
                </label>
                <textarea
                  id="wa-ticket-detail"
                  rows={4}
                  value={detailMessage}
                  onChange={(e) => setDetailMessage(e.target.value)}
                  placeholder={t(
                    'Contoh: Saya ingin cek ketersediaan Kohaku ukuran 35-45 cm dan estimasi ongkir ke Surabaya.',
                    'Example: I would like to check Kohaku 35-45 cm availability and shipping cost to Jakarta.'
                  )}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.18))',
                    background: 'var(--mrkoi-bg, #0f172a)',
                    color: 'var(--mrkoi-text, #f8fafc)',
                    fontSize: 14,
                    resize: 'vertical',
                  }}
                />
              </div>

              {errorMsg && (
                <div style={{ fontSize: 12.5, color: '#f87171', fontWeight: 600 }}>{errorMsg}</div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('')
                    setStep(1)
                  }}
                  style={{
                    padding: '11px 14px',
                    borderRadius: 11,
                    border: '1px solid var(--mrkoi-border, rgba(255,255,255,0.16))',
                    background: 'transparent',
                    color: 'var(--mrkoi-text, #f8fafc)',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ← {t('Kembali', 'Back')}
                </button>
                <button
                  type="button"
                  onClick={handleSendToWhatsApp}
                  style={{
                    flex: 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '12px 16px',
                    borderRadius: 11,
                    border: 'none',
                    background: '#16a34a',
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <MessageCircle size={17} />
                  <span>{t('Kirim ke WhatsApp', 'Send to WhatsApp')}</span>
                  <Send size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
