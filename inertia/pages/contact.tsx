import { Head, usePage } from '@inertiajs/react'
import { MapPin, MessageCircle } from 'lucide-react'
import PublicLayout from '../components/mrkoi_layout.js'

export default function Contact() {
  const { site } = usePage<{
    site?: { whatsappNumber: string }
  }>().props

  const waNumber = site?.whatsappNumber ?? '6285646555212'
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Halo MR KOI Blitar, saya ingin berkonsultasi mengenai pembelian koi.'
  )}`

  return (
    <PublicLayout activePath="/contact">
      <Head title="Kontak — MR KOI Blitar" />

      <section className="mrkoi-container mrkoi-section">
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: 'var(--mrkoi-red-bright)',
            textTransform: 'uppercase',
            marginBottom: 6,
          }}
        >
          HUBUNGI KAMI
        </div>
        <h1 className="mrkoi-section-title" style={{ marginBottom: 20 }}>
          Kontak <span>MR KOI Blitar</span>
        </h1>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <MessageCircle size={24} color="#25d366" />
            <h2 style={{ fontSize: 18, marginTop: 10, marginBottom: 8 }}>WhatsApp Penjualan</h2>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 14, marginBottom: 16 }}>
              Nomor resmi: <strong>+{waNumber}</strong>. Hubungi kami untuk konfirmasi ketersediaan,
              video terbaru, ongkos kirim, dan karantina.
            </p>
            <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-btn-primary">
              Chat via WhatsApp →
            </a>
          </div>

          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <MapPin size={24} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 18, marginTop: 10, marginBottom: 8 }}>Lokasi Breeder</h2>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 14, lineHeight: 1.6 }}>
              Blitar, Jawa Timur, Indonesia.
              <br />
              Kunjungan ke kolam dapat dikoordinasikan terlebih dahulu melalui WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
