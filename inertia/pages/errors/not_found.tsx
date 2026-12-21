import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import PublicLayout from '../../components/mrkoi_layout.js'

export default function NotFound() {
  return (
    <PublicLayout>
      <Head title="Halaman Tidak Ditemukan — MR KOI Blitar" />
      <section
        className="mrkoi-container mrkoi-section"
        style={{ textAlign: 'center', padding: '72px 24px' }}
      >
        <div
          style={{
            fontFamily: 'var(--mrkoi-display)',
            fontSize: 72,
            fontWeight: 900,
            color: 'var(--mrkoi-red-bright)',
          }}
        >
          404
        </div>
        <h1 style={{ fontSize: 24, marginBottom: 10 }}>Halaman Tidak Ditemukan</h1>
        <p style={{ color: 'var(--mrkoi-muted)', marginBottom: 24 }}>
          Maaf, halaman atau koi yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/" className="mrkoi-btn-primary">
            Kembali ke Beranda
          </Link>
          <Link
            href="/available-koi"
            className="mrkoi-pill"
            style={{ color: '#fff', padding: '12px 20px' }}
          >
            Lihat Koi Tersedia
          </Link>
        </div>
      </section>
    </PublicLayout>
  )
}
