import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import { Award, PackageCheck, ShieldCheck } from 'lucide-react'
import PublicLayout from '../components/mrkoi_layout.js'

export default function About() {
  return (
    <PublicLayout activePath="/about">
      <Head title="Tentang MR KOI Blitar" />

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
          PROFIL BREEDER
        </div>
        <h1 className="mrkoi-section-title" style={{ marginBottom: 18 }}>
          Tentang <span>MR KOI Blitar</span>
        </h1>
        <p
          style={{ maxWidth: 740, color: 'var(--mrkoi-muted)', lineHeight: 1.7, marginBottom: 28 }}
        >
          MR KOI Blitar adalah breeder dan penjual ikan koi pilihan dari Blitar, Jawa Timur,
          Indonesia. Setiap koi diseleksi berdasarkan pola, kualitas warna, bentuk tubuh, dan
          kesehatan sebelum ditawarkan melalui katalog resmi kami.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 18,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <ShieldCheck size={22} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 17, marginTop: 10, marginBottom: 6 }}>Seleksi Ketat</h2>
            <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', lineHeight: 1.6 }}>
              Koi dikarantina dan dipantau kesehatannya sebelum siap dikirim ke pembeli.
            </p>
          </div>
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <PackageCheck size={22} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 17, marginTop: 10, marginBottom: 6 }}>Pengemasan Aman</h2>
            <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', lineHeight: 1.6 }}>
              Konfirmasi ongkir, karantina, dan jadwal kirim dilakukan langsung bersama tim kami
              lewat WhatsApp.
            </p>
          </div>
          <div
            style={{
              background: 'var(--mrkoi-surface)',
              border: '1px solid var(--mrkoi-border)',
              borderRadius: 16,
              padding: 20,
            }}
          >
            <Award size={22} color="var(--mrkoi-red-bright)" />
            <h2 style={{ fontSize: 17, marginTop: 10, marginBottom: 6 }}>Kualitas Kontes</h2>
            <p style={{ fontSize: 13.5, color: 'var(--mrkoi-muted)', lineHeight: 1.6 }}>
              Tersedia pilihan koi hobi hingga kualitas kontes dari berbagai varietas favorit.
            </p>
          </div>
        </div>

        <Link href="/available-koi" className="mrkoi-btn-primary">
          Lihat Katalog Koi Tersedia →
        </Link>
      </section>
    </PublicLayout>
  )
}
