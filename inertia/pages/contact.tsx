import { Head, usePage } from '@inertiajs/react'
import { ExternalLink, MapPin, MessageCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import PublicLayout from '../components/mrkoi_layout.js'
import { useLang } from '../lib/i18n.js'

// Contoh titik koordinat lokasi breeder MR KOI di Blitar, Jawa Timur
const BLITAR_COORDS: [number, number] = [-8.0955, 112.1609]

export default function Contact() {
  const { site } = usePage<{
    site?: { whatsappNumber: string }
  }>().props
  const { t } = useLang()

  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  const waNumber = site?.whatsappNumber ?? '6281235693981'
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    t(
      'Halo MR KOI Blitar, saya ingin berkonsultasi mengenai pembelian koi.',
      'Hello MR KOI Blitar, I would like to consult about purchasing koi.'
    )
  )}`

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: BLITAR_COORDS,
      zoom: 14,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    const pinIcon = L.divIcon({
      className: 'mrkoi-leaflet-pin',
      html: `<div style="width:30px;height:30px;border-radius:999px;background:#d90429;border:3px solid #f9e596;box-shadow:0 4px 14px rgba(217,4,41,0.65);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:12px;">K</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -16],
    })

    const marker = L.marker(BLITAR_COORDS, { icon: pinIcon }).addTo(map)
    marker
      .bindPopup(
        `<div style="font-family:Inter,sans-serif;color:#0f172a;min-width:180px;">
          <strong style="font-size:13.5px;color:#b91c1c;">MR KOI Blitar</strong><br/>
          <span style="font-size:12px;color:#334155;">Breeder & Koi Farm (Contoh Lokasi)</span><br/>
          <span style="font-size:11.5px;color:#64748b;">Blitar, Jawa Timur, Indonesia</span>
        </div>`
      )
      .openPopup()

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  const googleMapsUrl = `https://www.google.com/maps?q=${BLITAR_COORDS[0]},${BLITAR_COORDS[1]}`

  return (
    <PublicLayout activePath="/contact">
      <Head title={t('Kontak — MR KOI Blitar', 'Contact — MR KOI Blitar')} />

      <section className="mrkoi-container mrkoi-section">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 24,
            padding: '18px 20px',
            borderRadius: 18,
            background: 'var(--mrkoi-surface)',
            border: '1px solid var(--mrkoi-border)',
          }}
        >
          <img
            src="/brand/logo-mrkoi.webp"
            alt="Logo Breeder MR KOI Blitar"
            width={76}
            height={76}
            style={{
              borderRadius: '999px',
              objectFit: 'cover',
              border: '2px solid rgba(212, 175, 55, 0.55)',
              boxShadow: '0 8px 22px rgba(0, 0, 0, 0.45)',
              flexShrink: 0,
            }}
          />
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: 'var(--mrkoi-red-bright)',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {t('HUBUNGI BREEDER', 'CONTACT BREEDER')}
            </div>
            <h1 className="mrkoi-section-title" style={{ marginBottom: 4 }}>
              {t('Kontak', 'Contact')} <span>MR KOI Blitar</span>
            </h1>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 13.5 }}>
              {t(
                'Breeder & Farm Koi Pilihan • Blitar, Jawa Timur, Indonesia',
                'Selected Koi Breeder & Farm • Blitar, East Java, Indonesia'
              )}
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
            marginBottom: 24,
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
            <h2 style={{ fontSize: 18, marginTop: 10, marginBottom: 8 }}>
              {t('WhatsApp Penjualan', 'Sales WhatsApp')}
            </h2>
            <p style={{ color: 'var(--mrkoi-muted)', fontSize: 14, marginBottom: 16 }}>
              {t(
                `Nomor resmi: +${waNumber}. Hubungi kami untuk konfirmasi ketersediaan, video terbaru, ongkos kirim, dan karantina.`,
                `Official number: +${waNumber}. Contact us for availability, latest videos, shipping, and quarantine.`
              )}
            </p>
            <a href={waHref} target="_blank" rel="noreferrer" className="mrkoi-btn-primary">
              {t('Chat via WhatsApp →', 'Chat on WhatsApp →')}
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
            <h2 style={{ fontSize: 18, marginTop: 10, marginBottom: 8 }}>
              {t('Lokasi Breeder', 'Breeder Location')}
            </h2>
            <p
              style={{
                color: 'var(--mrkoi-muted)',
                fontSize: 14,
                lineHeight: 1.6,
                marginBottom: 14,
              }}
            >
              {t('Blitar, Jawa Timur, Indonesia.', 'Blitar, East Java, Indonesia.')}
              <br />
              {t(
                'Kunjungan ke kolam dapat dikoordinasikan terlebih dahulu melalui WhatsApp.',
                'Pond visits can be arranged in advance via WhatsApp.'
              )}
            </p>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mrkoi-pill"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#fff' }}
            >
              <span>{t('Buka di Google Maps', 'Open in Google Maps')}</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        <div
          style={{
            background: 'var(--mrkoi-surface)',
            border: '1px solid var(--mrkoi-border)',
            borderRadius: 16,
            padding: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>
                {t(
                  'Peta Lokasi Farm (Leaflet / OpenStreetMap)',
                  'Farm Location Map (Leaflet / OpenStreetMap)'
                )}
              </h2>
              <p style={{ fontSize: 12.5, color: 'var(--mrkoi-muted)' }}>
                {t(
                  'Titik contoh lokasi MR KOI Blitar di Blitar, Jawa Timur (-8.0955, 112.1609)',
                  'Sample pin for MR KOI Blitar in Blitar, East Java (-8.0955, 112.1609)'
                )}
              </p>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            style={{
              width: '100%',
              height: 340,
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--mrkoi-border)',
              zIndex: 1,
            }}
          />
        </div>
      </section>
    </PublicLayout>
  )
}
