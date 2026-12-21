import { Head } from '@inertiajs/react'
import { Link } from '@adonisjs/inertia/react'
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Image,
  MessageSquare,
  Receipt,
  Search,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminLayout from '../../components/admin_layout.js'

type TutorialStep = {
  stepNumber: number
  title: string
  instruction: string
  tip?: string
  screenshot?: string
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
          'Setelah berhasil masuk ke Dashboard Admin dari HP, ketuk tombol garis tiga (≡) di kanan atas untuk membuka menu, lalu ketuk menu "Koi".',
        tip: 'Menu Koi berwarna merah jika sedang aktif.',
        screenshot: '/tutorials/step-1-menu-koi.webp',
      },
      {
        stepNumber: 2,
        title: 'Ketuk Tombol "+ Tambah Koi"',
        instruction:
          'Di halaman Kelola Koi, Anda akan melihat daftar semua ikan yang sudah ada. Ketuk tombol merah "+ Tambah Koi" di bagian kanan atas untuk mulai mengisi stok ikan baru.',
        screenshot: '/tutorials/step-2-kelola-koi.webp',
      },
      {
        stepNumber: 3,
        title: 'Isi Data Ikan Koi dengan Lengkap',
        instruction:
          'Isi Kode Koi (misal: MRK-006), Nama Koi (misal: Kohaku Hinata), pilih Varietas, Ukuran (cm), Jenis Kelamin, dan Harga dalam Rupiah utuh (contoh: 8500000 untuk Rp8.500.000).',
        tip: 'Centang "Unggulan di Beranda" jika ingin ikan ini langsung tampil di halaman depan.',
        screenshot: '/tutorials/step-3-isi-form-koi.webp',
      },
      {
        stepNumber: 4,
        title: 'Ambil Foto dari Kamera HP / Galeri (Otomatis 300–500 KB)',
        instruction:
          'Gulir ke kotak "Siapkan Foto Koi". Pilih "Ambil dari Kamera HP" untuk langsung memotret ikan, atau "Pilih dari Galeri Foto" untuk memilih foto dari HP. Foto ukuran berapapun akan disimpan sementara di HP Anda dan otomatis diperkecil ke 300–500 KB hingga muncul label hijau "Siap diupload".',
        tip: 'Anda bisa memilih lebih dari 1 foto sekaligus sebelum menekan tombol simpan.',
        screenshot: '/tutorials/step-4-siap-upload.webp',
      },
      {
        stepNumber: 5,
        title: 'Simpan & Cek Foto Sudah Terupload di Server',
        instruction:
          'Ketuk tombol merah "Simpan Koi & Upload Foto". Sistem akan menyimpan data ikan sekaligus mengunggah foto ke server. Setelah selesai, foto akan muncul di bagian "Foto Tersimpan di Server" dengan tanda "Foto Utama".',
        tip: 'Jika mengupload beberapa foto, Anda bisa mengetuk "Jadikan Utama" pada foto terbaik untuk dijadikan sampul katalog.',
        screenshot: '/tutorials/step-5-berhasil-terupload.webp',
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
          Tutorial Admin (Versi Mudah & Lengkap)
        </h1>
        <p style={{ fontSize: 13.5, opacity: 0.92, marginTop: 6, maxWidth: 680, lineHeight: 1.6 }}>
          Panduan praktis langkah demi langkah lengkap dengan screenshot versi handphone agar siapa
          pun bisa langsung mengelola stok ikan koi, banner, dan transaksi dengan cepat.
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
          <span>Dilengkapi screenshot tampilan HP</span>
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
                                width: 220,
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
                              <img
                                src={step.screenshot}
                                alt={`Langkah ${step.stepNumber}: ${step.title}`}
                                loading="lazy"
                                style={{
                                  width: '100%',
                                  borderRadius: 16,
                                  display: 'block',
                                }}
                              />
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
