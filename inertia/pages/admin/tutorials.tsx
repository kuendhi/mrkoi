import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Hand,
  Image,
  MessageSquare,
  Play,
  Receipt,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminLayout from '../../components/admin_layout.js'

type HotspotBox = {
  top: string
  left: string
  width: string
  height: string
  label: string
}

type TutorialStep = {
  stepNumber: number
  title: string
  instruction: string
  tip?: string
  screenshot?: string
  hotspot?: HotspotBox
}

type TutorialItem = {
  id: string
  title: string
  category: string
  duration: string
  summary: string
  keywords: string[]
  actionHref: string
  actionLabel: string
  steps: TutorialStep[]
}

const SYNONYMS: Record<string, string[]> = {
  foto: ['gambar', 'kamera', 'upload', 'kompres', '300', '500', 'galeri', 'hinata'],
  koi: ['ikan', 'stok', 'produk', 'katalog', 'tambah', 'edit'],
  bayar: ['transfer', 'cash', 'tunai', 'bukti', 'transaksi', 'lunas', 'dp'],
  banner: ['hero', 'utama', 'crop', '4:3'],
  wa: ['whatsapp', 'pesan', 'inquiry', 'pelanggan', 'nomor', 'chat'],
  simulasi: ['latihan', 'coba', 'praktik', 'klik'],
}

const TUTORIALS: TutorialItem[] = [
  {
    id: 'upload-koi-baru',
    title: 'Cara Upload Stok Ikan Koi Baru (Panduan Lengkap Versi HP)',
    category: 'Stok Koi',
    duration: '2 Menit',
    summary:
      'Panduan langkah demi langkah setelah login untuk menambahkan ikan koi baru, memotret atau memilih foto dari galeri HP, mengecilkan ukuran otomatis ke 300–500 KB, lalu menguploadnya ke katalog.',
    keywords: [
      'upload',
      'stok',
      'koi',
      'tambah',
      'kamera',
      'galeri',
      'foto',
      '300 kb',
      '500 kb',
      'hp',
      'handphone',
      'admin/koi',
    ],
    actionHref: '/admin/koi/create',
    actionLabel: 'Buka Halaman Tambah Koi →',
    steps: [
      {
        stepNumber: 1,
        title: 'Buka Menu "Koi" Setelah Login',
        instruction:
          'Setelah berhasil masuk ke Dashboard Admin dari HP, ketuk tombol garis tiga (≡) di kanan atas untuk membuka menu, lalu ketuk menu "Koi" yang diberi tanda kotak merah.',
        tip: 'Menu Koi adalah tempat semua daftar stok ikan Anda.',
        screenshot: '/tutorials/step-1-menu-koi.webp',
        hotspot: { top: '26.8%', left: '6%', width: '88%', height: '5.5%', label: 'Klik menu Koi' },
      },
      {
        stepNumber: 2,
        title: 'Ketuk Tombol "+ Tambah Koi"',
        instruction:
          'Di halaman Kelola Koi, ketuk tombol merah "+ Tambah Koi" di pojok kanan atas untuk mulai mengisi data ikan baru.',
        screenshot: '/tutorials/step-2-kelola-koi.webp',
        hotspot: {
          top: '9.8%',
          left: '64.5%',
          width: '33%',
          height: '6%',
          label: 'Klik + Tambah Koi',
        },
      },
      {
        stepNumber: 3,
        title: 'Isi Data Ikan Koi dengan Lengkap',
        instruction:
          'Isi Kode Koi (misal: MRK-006), Nama Koi (misal: Kohaku Hinata), pilih Varietas, Ukuran (cm), Jenis Kelamin, dan Harga dalam Rupiah utuh (contoh: 8500000 untuk Rp8.500.000).',
        tip: 'Centang "Unggulan di Beranda" jika ingin ikan ini langsung tampil di halaman depan.',
        screenshot: '/tutorials/step-3-isi-form-koi.webp',
        hotspot: {
          top: '21.5%',
          left: '6%',
          width: '88%',
          height: '7.8%',
          label: 'Isi form data koi',
        },
      },
      {
        stepNumber: 4,
        title: 'Ambil Foto dari Kamera HP / Galeri (Otomatis 300–500 KB)',
        instruction:
          'Gulir ke kotak "Siapkan Foto Koi". Ketuk "Ambil dari Kamera HP" untuk memotret langsung, atau ketuk "Pilih dari Galeri Foto". Foto ukuran berapapun disimpan di HP Anda dan otomatis diperkecil ke 300–500 KB hingga muncul label hijau "Siap diupload".',
        tip: 'Anda bisa memilih lebih dari 1 foto sekaligus sebelum menekan tombol simpan.',
        screenshot: '/tutorials/step-4-siap-upload.webp',
        hotspot: {
          top: '29.6%',
          left: '7%',
          width: '51%',
          height: '5.5%',
          label: 'Klik Kamera / Galeri',
        },
      },
      {
        stepNumber: 5,
        title: 'Simpan & Cek Foto Sudah Terupload di Server',
        instruction:
          'Ketuk tombol merah "Simpan Data Koi" (atau "Simpan Koi & Upload Foto"). Setelah selesai, foto otomatis muncul di bagian "Foto Tersimpan di Server" sebagai Foto Utama.',
        tip: 'Jika mengupload beberapa foto, ketuk "Jadikan Utama" pada foto terbaik untuk dijadikan sampul katalog.',
        screenshot: '/tutorials/step-5-berhasil-terupload.webp',
        hotspot: {
          top: '2.2%',
          left: '7%',
          width: '42%',
          height: '5.8%',
          label: 'Klik Simpan Koi',
        },
      },
    ],
  },
  {
    id: 'ubah-status-koi',
    title: 'Cara Mengubah Status Koi (Tersedia, Dipesan, Terjual)',
    category: 'Stok Koi',
    duration: '30 Detik',
    summary:
      'Cara cepat mengunci stok ikan agar tidak dibeli dua kali saat pelanggan sudah transfer DP atau lunas.',
    keywords: ['status', 'dipesan', 'terjual', 'sold', 'reserved', 'tersedia', 'unggulan'],
    actionHref: '/admin/koi',
    actionLabel: 'Buka Daftar Koi →',
    steps: [
      {
        stepNumber: 1,
        title: 'Buka Menu Koi',
        instruction: 'Masuk ke menu "Koi" di sidebar admin.',
      },
      {
        stepNumber: 2,
        title: 'Ubah Pilihan di Kolom "Status Cepat"',
        instruction:
          'Pilih "Dipesan" saat pembeli baru membayar DP/booking, atau pilih "Terjual" jika sudah lunas. Perubahan langsung aktif di website publik sehingga tombol beli untuk ikan tersebut otomatis terkunci.',
      },
    ],
  },
  {
    id: 'ganti-banner-hero',
    title: 'Cara Mengganti Banner Hero Halaman Utama (Crop 4:3)',
    category: 'Tampilan',
    duration: '1 Menit',
    summary:
      'Cara mengganti teks juara dan foto utama di bagian paling atas halaman depan website dengan crop rasio terkunci 4:3.',
    keywords: ['banner', 'hero', 'crop', '4:3', 'halaman utama', 'juara', 'champion'],
    actionHref: '/admin/banners',
    actionLabel: 'Buka Banner Hero →',
    steps: [
      {
        stepNumber: 1,
        title: 'Buka Menu "Banner Hero"',
        instruction:
          'Ketuk menu "Banner Hero" lalu sesuaikan teks judul, ajang, dan nama koi jika perlu.',
      },
      {
        stepNumber: 2,
        title: 'Pilih Foto & Atur Bingkai Crop 4:3',
        instruction:
          'Ketuk "Ambil dari Kamera HP" atau "Pilih dari Galeri Foto". Geser posisi X/Y dan Zoom di dalam bingkai merah 4:3 (sama persis dengan ukuran banner halaman utama), lalu ketuk "Terapkan Crop & Perkecil".',
      },
      {
        stepNumber: 3,
        title: 'Simpan Banner',
        instruction:
          'Setelah muncul preview hijau "Siap diupload (300–500 KB)", ketuk "Simpan Banner & Upload Foto".',
      },
    ],
  },
  {
    id: 'catat-transaksi',
    title: 'Cara Mencatat Transaksi & Upload Bukti Transfer (Free Crop)',
    category: 'Penjualan',
    duration: '1 Menit',
    summary:
      'Cara mencatat detail pembelian (pembeli, ikan, alamat kirim, cash/transfer) dan memotong screenshot bukti transfer bank.',
    keywords: [
      'transaksi',
      'bukti',
      'transfer',
      'cash',
      'tunai',
      'free crop',
      'screenshot',
      'bank',
    ],
    actionHref: '/admin/transactions',
    actionLabel: 'Buka Transaksi →',
    steps: [
      {
        stepNumber: 1,
        title: 'Buka Menu "Transaksi" (atau Klik dari Inquiry)',
        instruction:
          'Anda bisa membuka menu "Transaksi" langsung, atau klik tombol "Catat Transaksi →" di halaman Inquiry agar nama pembeli, nomor WA, dan ikan otomatis terisi.',
      },
      {
        stepNumber: 2,
        title: 'Pilih Metode Cash atau Transfer + Free Crop Bukti',
        instruction:
          'Jika pembeli membayar via Transfer, pilih screenshot bukti transfer dari galeri HP, potong bebas (free crop) bagian yang tidak perlu jika mau, ketuk "Terapkan & Perkecil", lalu klik "Simpan Transaksi".',
      },
    ],
  },
  {
    id: 'kelola-inquiry-wa',
    title: 'Cara Cek Inquiry Masuk & Mengubah Nomor WhatsApp Toko',
    category: 'Pengaturan',
    duration: '1 Menit',
    summary:
      'Melihat daftar calon pembeli yang menekan tombol WhatsApp dari website serta cara mengganti nomor WA resmi toko.',
    keywords: ['inquiry', 'whatsapp', 'wa', 'nomor', 'pengaturan', 'pesan', 'checkout'],
    actionHref: '/admin/inquiries',
    actionLabel: 'Buka Daftar Inquiry →',
    steps: [
      {
        stepNumber: 1,
        title: 'Pantau Menu "Inquiry"',
        instruction:
          'Setiap kali pembeli checkout lewat keranjang atau pop-up "+", datanya tercatat di menu "Inquiry". Ubah statusnya ke "Ditindaklanjuti" atau "Selesai" setelah Anda membalas chat mereka.',
      },
      {
        stepNumber: 2,
        title: 'Ubah Nomor WhatsApp di Menu "Pengaturan"',
        instruction:
          'Buka menu "Pengaturan" dan masukkan nomor WhatsApp format internasional tanpa tanda + (contoh: 6285646555212), lalu simpan.',
      },
    ],
  },
]

const QUICK_TAGS = [
  'Upload Koi',
  'Kamera HP',
  '300-500 KB',
  'Status',
  'Banner 4:3',
  'Bukti Transfer',
  'WhatsApp',
]

function matchesSmartSearch(tutorial: TutorialItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return true

  const tokens = q.split(/\s+/).filter(Boolean)
  const haystack = [
    tutorial.title,
    tutorial.category,
    tutorial.summary,
    ...tutorial.keywords,
    ...tutorial.steps.flatMap((s) => [s.title, s.instruction, s.tip ?? '']),
  ]
    .join(' ')
    .toLowerCase()

  return tokens.every((tok) => {
    if (haystack.includes(tok)) return true
    for (const [key, syns] of Object.entries(SYNONYMS)) {
      if (tok === key || syns.includes(tok)) {
        if (haystack.includes(key) || syns.some((s) => haystack.includes(s))) {
          return true
        }
      }
    }
    return false
  })
}

function InteractiveSimulator() {
  const [simMode, setSimMode] = useState<'status' | 'upload'>('status')
  const [step, setStep] = useState(1)

  const reset = (mode: 'status' | 'upload') => {
    setSimMode(mode)
    setStep(1)
  }

  const pulseBtnStyle: React.CSSProperties = {
    border: '2px solid #e11d48',
    boxShadow: '0 0 0 4px rgba(225, 29, 72, 0.25)',
    position: 'relative',
  }

  return (
    <div
      className="admin-card"
      style={{
        border: '1px solid rgba(225, 29, 72, 0.28)',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.96), rgba(255,241,242,0.75))',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11.5,
              fontWeight: 800,
              color: '#e11d48',
              textTransform: 'uppercase',
            }}
          >
            <Play size={13} />
            <span>Simulasi Latihan Interaktif (Aman — Tidak Mengubah Data Asli)</span>
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
            Coba Klik Sendiri Langkah demi Langkah
          </h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => reset('status')}
            style={{
              padding: '7px 13px',
              borderRadius: 10,
              fontSize: 12.5,
              fontWeight: 700,
              background: simMode === 'status' ? '#e11d48' : '#fff',
              color: simMode === 'status' ? '#fff' : '#334155',
              border: '1px solid #e2e8f0',
            }}
          >
            Simulasi 1: Ubah Status Koi
          </button>
          <button
            type="button"
            onClick={() => reset('upload')}
            style={{
              padding: '7px 13px',
              borderRadius: 10,
              fontSize: 12.5,
              fontWeight: 700,
              background: simMode === 'upload' ? '#e11d48' : '#fff',
              color: simMode === 'upload' ? '#fff' : '#334155',
              border: '1px solid #e2e8f0',
            }}
          >
            Simulasi 2: Upload Koi Baru
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 20,
          alignItems: 'center',
        }}
      >
        {/* Left: Guided Instruction */}
        <div>
          {simMode === 'status' ? (
            <>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>
                Langkah {step} dari 3 • Simulasi Ubah Status Koi (Saat Pembeli Sudah Bayar)
              </div>
              {step === 1 && (
                <p style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6 }}>
                  Misalkan ada pembeli sudah transfer untuk <strong>Kohaku Hinata</strong>. Langkah
                  pertama, ketuk menu <strong>&ldquo;Koi&rdquo;</strong> yang berkedip di layar HP
                  sebelah kanan.
                </p>
              )}
              {step === 2 && (
                <p style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6 }}>
                  Bagus! Sekarang Anda sudah masuk ke halaman daftar koi. Ketuk tombol status{' '}
                  <strong>&ldquo;Tersedia → Ubah ke Terjual&rdquo;</strong> yang berkedip merah.
                </p>
              )}
              {step === 3 && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: '#ecfdf5',
                    border: '1px solid #86efac',
                    color: '#065f46',
                  }}
                >
                  <strong>Selesai!</strong> Status koi otomatis berubah menjadi{' '}
                  <strong>Terjual</strong>. Di website publik, tombol beli untuk ikan tersebut
                  otomatis terkunci agar tidak dibeli orang lain.
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>
                Langkah {step} dari 4 • Simulasi Upload Stok Koi Baru
              </div>
              {step === 1 && (
                <p style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6 }}>
                  Ketuk tombol merah <strong>&ldquo;+ Tambah Koi&rdquo;</strong> yang ditandai di
                  layar HP.
                </p>
              )}
              {step === 2 && (
                <p style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6 }}>
                  Data koi sudah diisi (Kohaku Hinata • Rp8.500.000). Sekarang ketuk tombol{' '}
                  <strong>&ldquo;Pilih dari Galeri Foto&rdquo;</strong> yang berkedip.
                </p>
              )}
              {step === 3 && (
                <p style={{ fontSize: 14, color: '#0f172a', lineHeight: 1.6 }}>
                  Foto otomatis disimpan lokal &amp; diperkecil ke <strong>380 KB</strong> (Siap
                  diupload). Ketuk tombol merah{' '}
                  <strong>&ldquo;Simpan Koi &amp; Upload 1 Foto&rdquo;</strong>.
                </p>
              )}
              {step === 4 && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: '#ecfdf5',
                    border: '1px solid #86efac',
                    color: '#065f46',
                  }}
                >
                  <strong>Hebat!</strong> Ikan koi baru + fotonya berhasil tersimpan di server dan
                  langsung tampil di katalog website.
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setStep(1)}
            style={{
              marginTop: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 10,
              background: '#fff',
              border: '1px solid #cbd5e1',
              fontSize: 12.5,
              fontWeight: 700,
              color: '#334155',
            }}
          >
            <RotateCcw size={14} />
            <span>Ulangi Simulasi</span>
          </button>
        </div>

        {/* Right: Interactive Mobile Screen Mockup */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              width: 280,
              background: '#0f172a',
              borderRadius: 28,
              padding: 10,
              boxShadow: '0 18px 40px rgba(15, 23, 42, 0.25)',
            }}
          >
            <div
              style={{
                width: 54,
                height: 4,
                borderRadius: 999,
                background: '#334155',
                margin: '2px auto 8px',
              }}
            />
            <div
              style={{
                background: '#f1f5f9',
                borderRadius: 18,
                padding: 12,
                minHeight: 270,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              {simMode === 'status' && step === 1 && (
                <>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>Menu Admin MR KOI</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: '#fff',
                        fontSize: 12,
                      }}
                    >
                      Dashboard
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="tutorial-hotspot"
                      style={{
                        ...pulseBtnStyle,
                        padding: '9px 10px',
                        borderRadius: 8,
                        background: '#fff1f2',
                        color: '#e11d48',
                        fontWeight: 800,
                        fontSize: 12.5,
                        textAlign: 'left',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>🐟 Koi</span>
                      <span
                        style={{
                          fontSize: 10,
                          background: '#e11d48',
                          color: '#fff',
                          padding: '2px 6px',
                          borderRadius: 999,
                        }}
                      >
                        Klik ini
                      </span>
                    </button>
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: '#fff',
                        fontSize: 12,
                      }}
                    >
                      Transaksi
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    Ketuk menu yang berkedip merah.
                  </div>
                </>
              )}

              {simMode === 'status' && step === 2 && (
                <>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>Daftar Kelola Koi</div>
                  <div
                    style={{
                      background: '#fff',
                      borderRadius: 10,
                      padding: 10,
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13 }}>[MRK-006] Kohaku Hinata</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 10 }}>
                      38 cm • Rp8.500.000
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="tutorial-hotspot"
                      style={{
                        ...pulseBtnStyle,
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: '#fff1f2',
                        color: '#e11d48',
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      Tersedia → Ubah ke Terjual 👆
                    </button>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>Ketuk tombol status di atas.</div>
                </>
              )}

              {simMode === 'status' && step === 3 && (
                <div style={{ margin: 'auto', textAlign: 'center', padding: 14 }}>
                  <CheckCircle2 size={42} color="#10b981" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 800, fontSize: 14, color: '#065f46' }}>
                    Status: Terjual (Sold)
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                    Simulasi selesai! Anda siap melakukannya di menu Koi asli.
                  </div>
                </div>
              )}

              {simMode === 'upload' && step === 1 && (
                <>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong style={{ fontSize: 13 }}>Kelola Koi</strong>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="tutorial-hotspot"
                      style={{
                        ...pulseBtnStyle,
                        background: '#e11d48',
                        color: '#fff',
                        padding: '6px 10px',
                        borderRadius: 8,
                        fontSize: 11.5,
                        fontWeight: 700,
                      }}
                    >
                      + Tambah Koi 👆
                    </button>
                  </div>
                  <div
                    style={{
                      background: '#fff',
                      borderRadius: 10,
                      padding: 12,
                      fontSize: 12,
                      color: '#64748b',
                    }}
                  >
                    Daftar stok ikan Anda tampil di sini.
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    Ketuk + Tambah Koi di kanan atas.
                  </div>
                </>
              )}

              {simMode === 'upload' && step === 2 && (
                <>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>Tambah Koi Baru</div>
                  <div
                    style={{ background: '#fff', borderRadius: 10, padding: 10, fontSize: 11.5 }}
                  >
                    <div>
                      Kode: <strong>MRK-006</strong>
                    </div>
                    <div>
                      Nama: <strong>Kohaku Hinata</strong>
                    </div>
                    <div>
                      Harga: <strong>Rp8.500.000</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="tutorial-hotspot"
                    style={{
                      ...pulseBtnStyle,
                      background: '#fff',
                      color: '#0f172a',
                      padding: '9px 10px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    🖼️ Pilih dari Galeri Foto 👆
                  </button>
                </>
              )}

              {simMode === 'upload' && step === 3 && (
                <>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>Foto Siap Diupload</div>
                  <div
                    style={{
                      background: '#f0fdf4',
                      border: '1px solid #86efac',
                      borderRadius: 10,
                      padding: 10,
                      fontSize: 11.5,
                      color: '#166534',
                    }}
                  >
                    <strong>hinata-1.webp</strong>
                    <div>Siap diupload (380 KB)</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="tutorial-hotspot"
                    style={{
                      ...pulseBtnStyle,
                      background: '#e11d48',
                      color: '#fff',
                      padding: '10px 12px',
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    Simpan Koi &amp; Upload 1 Foto 👆
                  </button>
                </>
              )}

              {simMode === 'upload' && step === 4 && (
                <div style={{ margin: 'auto', textAlign: 'center', padding: 14 }}>
                  <CheckCircle2 size={42} color="#10b981" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 800, fontSize: 14, color: '#065f46' }}>
                    Koi &amp; Foto Tersimpan!
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                    Simulasi selesai! Silakan praktikkan di menu Koi.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminTutorials() {
  const [query, setQuery] = useState('')
  const [openIds, setOpenIds] = useState<string[]>(['upload-koi-baru'])

  const filtered = useMemo(() => TUTORIALS.filter((t) => matchesSmartSearch(t, query)), [query])

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <AdminLayout activePath="/admin/tutorials">
      <Head title="Tutorial & Panduan Admin — MR KOI Blitar" />

      {/* Modern Hero Banner */}
      <div
        className="admin-card"
        style={{
          background:
            'linear-gradient(135deg, rgba(225, 29, 72, 0.96) 0%, rgba(159, 18, 57, 0.98) 100%)',
          color: '#fff',
          border: 'none',
          padding: '24px 24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            fontWeight: 700,
            opacity: 0.9,
          }}
        >
          <Sparkles size={15} />
          <span>PUSAT PANDUAN MR KOI BLITAR</span>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 6, letterSpacing: '-0.02em' }}>
          Tutorial Admin (Versi Mudah &amp; Lengkap)
        </h1>
        <p style={{ fontSize: 13.5, opacity: 0.92, marginTop: 6, maxWidth: 680, lineHeight: 1.6 }}>
          Panduan praktis langkah demi langkah lengkap dengan tanda tombol yang harus diklik pada
          screenshot HP, ditambah simulasi latihan interaktif.
        </p>

        {/* Smart Search Box */}
        <div style={{ marginTop: 18, maxWidth: 620, position: 'relative' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#64748b',
            }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari panduan... (misal: upload koi, kamera, 300 kb, banner, transfer, wa)"
            aria-label="Smart search tutorial"
            style={{
              width: '100%',
              padding: '12px 14px 12px 42px',
              borderRadius: 14,
              border: 'none',
              background: '#fff',
              color: '#0f172a',
              fontSize: 14,
              boxShadow: '0 10px 25px rgba(0,0,0,0.18)',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {QUICK_TAGS.map((tag) => {
            const active = query.toLowerCase() === tag.toLowerCase()
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(active ? '' : tag)}
                style={{
                  padding: '5px 11px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  background: active ? '#fff' : 'rgba(255,255,255,0.18)',
                  color: active ? '#be123c' : '#fff',
                  border: '1px solid rgba(255,255,255,0.28)',
                }}
              >
                {tag}
              </button>
            )
          })}
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                background: '#0f172a',
                color: '#fff',
              }}
            >
              Reset Pencarian
            </button>
          )}
        </div>
      </div>

      {/* Interactive Simulator */}
      <InteractiveSimulator />

      {/* Results Count */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 13,
          color: '#475569',
        }}
      >
        <span>
          Menampilkan <strong>{filtered.length}</strong> dari {TUTORIALS.length} panduan
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Smartphone size={14} color="#e11d48" />
          <span>Setiap tombol yang diklik diberi tanda merah</span>
        </span>
      </div>

      {/* Tutorial Cards */}
      {filtered.length === 0 ? (
        <div className="admin-card" style={{ textAlign: 'center', padding: 36 }}>
          <BookOpen size={28} color="#94a3b8" style={{ margin: '0 auto 10px' }} />
          <div style={{ fontWeight: 700, fontSize: 16 }}>Panduan tidak ditemukan</div>
          <p style={{ fontSize: 13.5, color: '#64748b', marginTop: 4 }}>
            Coba kata kunci lain seperti &ldquo;upload&rdquo;, &ldquo;kamera&rdquo;,
            &ldquo;banner&rdquo;, atau &ldquo;transfer&rdquo;.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((tut) => {
            const isOpen = query.trim().length > 0 || openIds.includes(tut.id)
            const CategoryIcon =
              tut.category === 'Stok Koi'
                ? Camera
                : tut.category === 'Tampilan'
                  ? Image
                  : tut.category === 'Penjualan'
                    ? Receipt
                    : MessageSquare

            return (
              <article
                key={tut.id}
                className="admin-card"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <button
                  type="button"
                  onClick={() => toggleOpen(tut.id)}
                  style={{
                    width: '100%',
                    padding: '18px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, minWidth: 0 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: '#fff1f2',
                        color: '#e11d48',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <CategoryIcon size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          flexWrap: 'wrap',
                          marginBottom: 4,
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: '#f1f5f9',
                            color: '#334155',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          <Tag size={10} />
                          <span>{tut.category}</span>
                        </span>
                        <span style={{ fontSize: 11.5, color: '#64748b' }}>
                          Estimasi {tut.duration} • {tut.steps.length} langkah
                        </span>
                      </div>
                      <h2 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>
                        {tut.title}
                      </h2>
                      <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{tut.summary}</p>
                    </div>
                  </div>
                  <div style={{ flexShrink: 0, color: '#64748b' }}>
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </button>

                {isOpen && (
                  <div
                    style={{
                      borderTop: '1px solid #e2e8f0',
                      padding: '20px',
                      background: '#f8fafc',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 18,
                    }}
                  >
                    {tut.steps.map((step) => (
                      <div
                        key={step.stepNumber}
                        style={{
                          background: '#fff',
                          border: '1px solid #e2e8f0',
                          borderRadius: 16,
                          padding: 18,
                          display: 'grid',
                          gridTemplateColumns: step.screenshot
                            ? 'repeat(auto-fit, minmax(240px, 1fr))'
                            : '1fr',
                          gap: 18,
                          alignItems: 'center',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 8,
                              marginBottom: 8,
                            }}
                          >
                            <span
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: '999px',
                                background: '#e11d48',
                                color: '#fff',
                                fontWeight: 800,
                                fontSize: 13,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {step.stepNumber}
                            </span>
                            <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#0f172a' }}>
                              {step.title}
                            </h3>
                          </div>

                          <p style={{ fontSize: 13.5, color: '#334155', lineHeight: 1.65 }}>
                            {step.instruction}
                          </p>

                          {step.tip && (
                            <div
                              style={{
                                marginTop: 10,
                                display: 'inline-flex',
                                alignItems: 'flex-start',
                                gap: 6,
                                padding: '8px 11px',
                                borderRadius: 10,
                                background: '#ecfdf5',
                                border: '1px solid #a7f3d0',
                                fontSize: 12,
                                color: '#065f46',
                                fontWeight: 600,
                              }}
                            >
                              <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                              <span>Tips: {step.tip}</span>
                            </div>
                          )}
                        </div>

                        {step.screenshot && (
                          <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <div
                              style={{
                                width: 230,
                                background: '#0f172a',
                                borderRadius: 24,
                                padding: 8,
                                boxShadow: '0 14px 32px rgba(15, 23, 42, 0.22)',
                              }}
                            >
                              <div
                                style={{
                                  width: 48,
                                  height: 4,
                                  borderRadius: 999,
                                  background: '#334155',
                                  margin: '2px auto 6px',
                                }}
                              />
                              <div
                                style={{
                                  position: 'relative',
                                  borderRadius: 16,
                                  overflow: 'hidden',
                                }}
                              >
                                <img
                                  src={step.screenshot}
                                  alt={`Langkah ${step.stepNumber}: ${step.title}`}
                                  loading="lazy"
                                  style={{ width: '100%', display: 'block' }}
                                />
                                {step.hotspot && (
                                  <div
                                    className="tutorial-hotspot"
                                    style={{
                                      position: 'absolute',
                                      top: step.hotspot.top,
                                      left: step.hotspot.left,
                                      width: step.hotspot.width,
                                      height: step.hotspot.height,
                                      border: '2.5px solid #e11d48',
                                      borderRadius: 10,
                                      background: 'rgba(225, 29, 72, 0.12)',
                                      pointerEvents: 'none',
                                    }}
                                  >
                                    <span
                                      style={{
                                        position: 'absolute',
                                        bottom: -22,
                                        left: 0,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        background: '#e11d48',
                                        color: '#fff',
                                        fontSize: 10,
                                        fontWeight: 800,
                                        padding: '2px 7px',
                                        borderRadius: 999,
                                        whiteSpace: 'nowrap',
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                                      }}
                                    >
                                      <Hand size={10} />
                                      <span>{step.hotspot.label}</span>
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <div>
                      <Link
                        href={tut.actionHref}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          background: '#e11d48',
                          color: '#fff',
                          padding: '10px 18px',
                          borderRadius: 12,
                          fontSize: 13.5,
                          fontWeight: 700,
                        }}
                      >
                        {tut.actionLabel}
                      </Link>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </AdminLayout>
  )
}
