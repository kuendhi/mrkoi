# Rencana Pembangunan Website MR KOI Blitar

**Versi:** 1.1 — keputusan pemilik sudah dikonfirmasi  
**Tanggal:** 21 Desember 2026  
**Referensi visual:** `pasted-image-1.png`  
**Inti proyek:** Website katalog & penjualan koi premium yang tampilannya mengikuti referensi, dibangun **full TypeScript** dari frontend sampai backend, dengan pola arsitektur ala CodeIgniter (Routes → Filters → Controllers → Services → Models → Database).

> Catatan: CodeIgniter (PHP) hanya dipakai sebagai **acuan pola dan alur**, bukan runtime. Seluruh kode aplikasi menggunakan TypeScript.

**Keputusan final pemilik (Revisi 1.1):**
1. Checkout melalui **WhatsApp** (keranjang inquiry → simpan ke database → buka `wa.me`).
2. Mata uang **Rupiah (IDR)**; harga disimpan sebagai integer rupiah utuh.
3. Bahasa **Indonesia sebagai default** dan **English opsional** (dapat dipilih pengunjung).
4. **Logo transparan** digunakan langsung di header/footer pada latar gelap.
5. Hosting **cPanel**: pengembangan dilakukan **lokal di proyek ini** (`F:\xampp\htdocs\mrkoi`), kemudian dideploy ke cPanel **via Git**.
6. Karena target cPanel, package manager monorepo memakai **npm workspaces** (bukan pnpm) agar kompatibel dengan Node.js Selector/Application Manager cPanel.

---

## 1. Ringkasan Eksekutif

Website terdiri dari tiga bagian utama:

1. **Storefront publik** — landing page sesuai screenshot: header, hero "Junior 1st Champion", trust badges, koleksi "Available Koi For Sale" dengan filter, kartu koi, floating WhatsApp, serta halaman katalog, detail koi, champions, contact, favorites, dan pencarian.
2. **Admin CMS** — mengelola koi, foto, kategori/variety, konten hero, trust badge, prestasi juara, inquiry, dan pengaturan situs tanpa menyentuh database.
3. **REST API** — backend Fastify + TypeScript dengan struktur folder dan pembagian tanggung jawab ala CodeIgniter, database MySQL/MariaDB, dan validasi Zod yang dibagi bersama frontend.

**Keputusan arsitektur (final):**

| Keputusan | Pilihan | Alasan |
|---|---|---|
| Frontend | Next.js (App Router) + React + TypeScript + `next-intl` | SSR/ISR untuk SEO katalog, dwibahasa ID/EN, admin bisa satu aplikasi |
| Backend | Fastify + TypeScript, struktur CI-style | Ringan, cepat, kontrol penuh atas lapisan ala CodeIgniter |
| Database | MySQL 8 / MariaDB 10.6+ (XAMPP-friendly) + Drizzle ORM | Familiar di lingkungan XAMPP dan cPanel MySQL, ORM TypeScript-first, migrasi terkelola |
| Validasi & kontrak | Zod di paket `contracts` | Satu sumber tipe & validasi untuk API, form admin, dan storefront |
| Checkout MVP | **Inquiry cart → WhatsApp** (wa.me) + simpan inquiry ke database | Keputusan pemilik; tanpa biaya payment gateway di awal |
| Bahasa | **Indonesia (default)** + **English opsional** | Keputusan pemilik; English memakai naskah screenshot, Indonesia padanan yang disetujui |
| Mata uang | **Rupiah (IDR)**, integer rupiah utuh (tanpa sen) | Keputusan pemilik; format `Rp6.500.000` (ID) / `IDR 6,500,000` (EN) |
| Logo | **Transparan**, langsung di atas latar gelap | Keputusan pemilik; tanpa lingkaran latar solid tambahan |
| Repositori | Monorepo **npm workspaces** + Git | Berbagi tipe/kontrak, satu versi dependency, kompatibel dengan tooling cPanel |
| Hosting | **Lokal dulu** (XAMPP + Node.js) → **cPanel via Git** | Keputusan pemilik; detail prasyarat cPanel di Bagian 11.2 |

**Asumsi utama:** screenshot adalah tampilan desktop yang diperkecil (kanonik desktop 1440px). Naskah pada screenshot adalah versi **English** (`/en`). Halaman default **Indonesia** (`/`) memakai struktur, layout, dan gaya visual yang sama dengan padanan teks Indonesia. Elemen yang tidak terlihat di screenshot — footer, halaman lain, state mobile, modal, dan admin — dirancang dengan bahasa visual yang sama dan perlu disetujui sebelum implementasi.

---

## 2. Ruang Lingkup

### 2.1 Termasuk MVP (Fase 1)

**Storefront**
- Dwibahasa: **Indonesia default** di `/`, **English opsional** di `/en` (dipilih lewat language switcher di header & menu mobile).
- Home: header (logo transparan), hero champion, trust badges, koleksi koi dengan filter, footer, floating WhatsApp.
- Katalog `/koi` (ID) dan `/en/koi` (EN): filter variety, pencarian, urutan, pagination, status koi (`Tersedia` / `Dipesan` / `Terjual`).
- Detail koi `/koi/[slug]` dan `/en/koi/[slug]`: galeri, info lengkap, prestasi, harga Rupiah, status, tombol tambah ke keranjang, tombol chat WhatsApp langsung, koi terkait.
- Halaman champions dan contact dalam dua bahasa; favorites (disimpan di browser).
- Pencarian (modal/overlay), keranjang inquiry (drawer), validasi ketersediaan sebelum checkout.
- Inquiry via WhatsApp: data pelanggan & item disimpan ke database, lalu membuka `wa.me` dengan pesan terisi otomatis sesuai bahasa yang dipilih pengunjung.
- SEO dwibahasa: metadata per locale, hreflang, Open Graph, JSON-LD Product, sitemap, robots.txt, URL bersih.
- Responsif penuh (desktop, tablet, mobile) dan aksesibel.

**Admin CMS** (antarmuka Bahasa Indonesia)
- Login/logout, manajemen sesi, role `admin` dan `editor`.
- Dashboard ringkasan (jumlah koi per status, inquiry baru, inquiry terbaru).
- CRUD koi: informasi, harga Rupiah, ukuran, gender, variety, status, foto (urutkan, jadikan utama), toggle unggulan/hero, prestasi juara, deskripsi dua bahasa (ID wajib, EN opsional).
- CRUD variety, champion records, hero slide, trust badge, termasuk konten dua bahasa.
- Manajemen inquiry: daftar, detail, ubah status, lihat bahasa inquiry.
- Pengaturan situs: nomor WhatsApp, pesan default ID/EN, header koleksi ID/EN, SEO default, sosial media.
- Upload media dengan validasi dan optimasi gambar otomatis.
- Audit log aksi admin (direkomendasikan sejak awal).

**Backend/Platform**
- REST API berversi (`/api/v1`) dengan dukungan `locale=id|en`, dokumentasi OpenAPI/Swagger.
- Migrasi & seeder database, seed konten awal dwibahasa (ID default, EN sesuai screenshot).
- Session auth httpOnly, rate limit, CSRF/origin check, validasi upload, security headers.
- On-demand revalidation cache storefront setelah konten diubah.
- CI: typecheck, lint, unit/integration test, E2E, build, cek kelengkapan kunci terjemahan ID/EN.
- Pengembangan lokal di proyek ini, lalu deploy ke **cPanel via Git** + HTTPS/AutoSSL, backup database harian, monitoring dasar.

### 2.2 Tidak Termasuk MVP (Fase 2+)

- Payment gateway online (Stripe/Xendit/Midtrans) dan perhitungan ongkir otomatis.
- Akun pelanggan, wishlist tersinkron, riwayat pesanan publik.
- Penambahan bahasa lain di luar Indonesia/English dan multi-mata uang (mis. tampilan USD).
- WhatsApp Business Cloud API untuk notifikasi otomatis.
- Blog/artikel SEO, program afiliasi, kupon/diskon.
- Aplikasi mobile.

### 2.3 Status Keputusan

**Sudah final (dikonfirmasi pemilik):**

| Hal | Keputusan |
|---|---|
| Checkout | Via WhatsApp (inquiry cart tersimpan di database → `wa.me`); payment gateway di Fase 2 |
| Mata uang | Rupiah (IDR), integer rupiah utuh; contoh format `Rp6.500.000` |
| Bahasa | Indonesia default (`/`), English opsional (`/en`); admin berbahasa Indonesia |
| Logo | Transparan (PNG/SVG), langsung di atas latar gelap |
| Hosting | cPanel; pengembangan lokal dulu, deploy nanti via Git |
| Package manager | npm workspaces (kompatibel cPanel Node.js Selector) |

**Masih perlu dilengkapi sebelum/di awal implementasi:**

| # | Hal | Keterangan |
|---|---|---|
| 1 | File logo transparan | Sudah dikonfirmasi tersedia; letakkan di `apps/web/public/brand/` (format SVG/PNG resolusi tinggi) |
| 2 | Aset visual lain | Gambar koi hero transparan, foto produk 9:10, favicon |
| 3 | Data bisnis | Nomor WhatsApp resmi, daftar harga Rupiah resmi, konten Champions/Contact/Footer, sosial media |
| 4 | Akses cPanel & domain | Domain, akses cPanel/Git Version Control, database MySQL, dan hasil cek fitur Node.js (lihat Bagian 11.2) |
| 5 | Role admin | Default usulan: `admin` (semua) + `editor` (konten) |
| 6 | Gaya kartu | Default usulan: status `Tersedia`/`Dipesan`/`Terjual` tampil konsisten di semua kartu |

---

## 3. Analisis Desain Referensi

### 3.1 Karakter Visual

- **Tema:** dark premium, hitam pekat dengan aksen merah menyala, glow halus, dan garis lengkung merah seperti sirkuit/orbit.
- **Kesan:** eksklusif, kompetitif (champion), terpercaya untuk ekspor, fokus pada koi sebagai objek utama.
- **Heading:** sans-serif condensed, berat, italic untuk judul utama; angka "1st" besar, merah, italic, dengan glow.
- **Body:** sans-serif bersih, abu-abu terang di latar gelap.
- **Foto produk:** koi tampak atas di kolam biru; hero memakai potongan koi transparan vertikal dengan refleksi/glow merah di bawahnya.

### 3.2 Design Token (estimasi dari screenshot, finalisasi saat implementasi)

```css
:root {
  /* Warna */
  --bg: #050505;
  --bg-elevated: #0a0a0c;
  --surface: #101012;
  --surface-2: #161618;
  --border: rgba(255, 255, 255, 0.09);
  --border-strong: rgba(255, 255, 255, 0.16);
  --text: #f5f5f5;
  --text-muted: #a1a1aa;
  --text-dim: #71717a;
  --brand: #e6282e;
  --brand-bright: #ff3b3f;
  --brand-deep: #a30f16;
  --brand-glow: rgba(230, 40, 46, 0.45);
  --success: #22c55e;
  --gold: #d4a24c;

  /* Tipografi */
  --font-display: "Barlow Condensed", "Arial Narrow", sans-serif;
  --font-body: "Inter", system-ui, sans-serif;

  /* Bentuk & bayangan */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 999px;
  --shadow-card: 0 18px 40px rgba(0, 0, 0, 0.45);
  --glow-brand: 0 0 24px rgba(230, 40, 46, 0.35), 0 0 60px rgba(230, 40, 46, 0.15);

  /* Layout */
  --container: 1200px;
  --gutter: 24px;
  --header-h: 84px;
  --section-y: clamp(56px, 7vw, 96px);
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
```

- Font rekomendasi (gratis, Google Fonts via `next/font`): **Barlow Condensed** (700/800/900 + italic) untuk display, **Inter** (400–700) untuk body. Jika pemilik punya font brand sendiri, gunakan dan sesuaikan token.
- Warna merah, radius, dan spacing wajib dikalibrasi ulang dengan color picker dari file desain/screenshot asli saat implementasi.

### 3.3 Spesifikasi per Bagian (desktop referensi 1440px)

#### A. Header
- **Logo transparan** "MR KOI BLITAR" di kiri, tinggi sekitar 72–80px, tampil langsung di atas latar gelap (tanpa lingkaran/plat latar tambahan).
- Navigasi mengikuti bahasa terpilih — ID: `Beranda`, `Koi Tersedia`, `Juara`, `Kontak`; EN: `Home`, `Available Koi`, `Champions`, `Contact` — teks kecil (13–14px), putih, hover merah.
- Kanan: tombol bahasa (`ID | EN`), ikon search, ikon cart dengan badge jumlah item (merah), tombol pill merah `WhatsApp Kami` (ID) / `WhatsApp Us` (EN) dengan ikon WhatsApp.
- Di bawah header: garis lengkung merah dengan glow (SVG path + gradient + `drop-shadow`), bukan gambar raster.
- Sticky setelah scroll dengan latar hitam semi-transparan + blur; saat di posisi paling atas tampil seperti screenshot.

#### B. Hero
- Grid 2 kolom: kiri ±46% untuk copy, kanan ±54% untuk showcase koi.
- **Kiri, urutan atas ke bawah (naskah EN sesuai screenshot / padanan ID default):**
  1. Eyebrow `CHAMPION COLLECTION` (EN) / `KOLEKSI JUARA` (ID) dengan ikon trophy emas dan garis horizontal tipis di kiri-kanan.
  2. Judul `JUNIOR` / `1st` / `CHAMPION` (EN) atau `JUARA` / `1` / `JUNIOR` (ID) — angka highlight merah besar italic dengan glow; baris `ASEAN KOI SHOW 2023`; baris `MALAYSIA` merah dengan letter-spacing lebar.
  3. Pill koi: `Taisho Sansoku` + `35cm` (ukuran berwarna merah).
  4. Copy kecil: `Breeder from Blitar, East Java, Indonesia` (EN) / `Breeder dari Blitar, Jawa Timur, Indonesia` (ID).
  5. CTA utama pill merah bergradasi dengan glow: `View Available Koi →` (EN) / `Lihat Koi Tersedia →` (ID).
  6. Baris `Worldwide Shipping` (EN) / `Pengiriman Seluruh Dunia` (ID) dengan titik merah dan garis di kiri-kanan.
  7. Tiga trust item sejajar:
     - EN: `Premium Quality / Selected Koi`, `Safe Packaging / For Export`, `Best Breeder / From Blitar`.
     - ID: `Kualitas Premium / Koi Pilihan`, `Kemasan Aman / Untuk Ekspor`, `Breeder Terbaik / Dari Blitar`.
     - Masing-masing dengan ikon dalam lingkaran bergaris.
- **Kanan:** gambar koi transparan vertikal besar (tinggi ±460–540px) dengan glow/refleksi merah di bawahnya; caption `Taisho Sansoku - 35cm` (35cm merah) dan subcaption `Breeder by MR KOI BLITAR` (EN) / `Breeder oleh MR KOI BLITAR` (ID) dengan letter-spacing lebar.
- Semua teks hero berasal dari tabel `hero_slides` dalam format dwibahasa `{id, en}` agar bisa diubah admin tanpa deploy.

#### C. Koleksi "Available Koi For Sale" / "Koi Tersedia Untuk Dijual"
- Eyebrow merah `OUR COLLECTION` (EN) / `KOLEKSI KAMI` (ID) dengan garis tipis.
- Judul: EN `Available Koi For Sale` (`For Sale` merah); ID `Koi Tersedia Untuk Dijual` (`Untuk Dijual` merah).
- Subjudul: EN `Handpicked premium koi from Blitar, ready for worldwide shipping.`; ID `Koi premium pilihan dari Blitar, siap dikirim ke seluruh dunia.`
- Baris kontrol: pill filter di kiri — EN `All`, `Sanke`, `Kohaku`, `Showa`, `Shiro Utsuri`, `Other`; ID `Semua`, `Sanke`, `Kohaku`, `Showa`, `Shiro Utsuri`, `Lainnya` — tautan `View All →` / `Lihat Semua →` di kanan.
- Pill aktif: latar merah, teks putih, glow; pill tidak aktif: gelap dengan border tipis. `Other`/`Lainnya` = koi yang variety-nya tidak ditampilkan sebagai pill utama.
- Grid 4 kolom; kartu:
  - Latar gelap, border tipis, radius 14–16px, padding dalam ±10px, glow merah halus di bagian bawah saat hover.
  - Gambar koi rasio ±9:10, radius 10px, `object-fit: cover`.
  - Badge merah di kiri atas: `CHAMPION` (EN) / `JUARA` (ID), hanya jika koi punya champion record.
  - Tombol heart di kanan atas untuk favorit.
  - Nama koi (15–16px, bold), meta `35 cm • Female` (EN) / `35 cm • Betina` (ID) dengan bullet merah, harga merah (20–22px, bold) dalam Rupiah — `Rp6.500.000` (ID) / `IDR 6,500,000` (EN) — tombol `Detail →` pill outline.
  - Status: hijau `● Tersedia` / `● Available`; `Dipesan` / `Reserved` dan `Terjual` / `Sold` dengan warna berbeda.
- Home menampilkan maksimal 4 kartu per filter; `View All`/`Lihat Semua` menuju `/koi` (ID) atau `/en/koi` (EN) untuk daftar lengkap.
- **Catatan pixel-match:** tampilan `/en` harus mengikuti naskah dan proporsi screenshot; tampilan `/` (ID default) memakai layout yang sama dengan teks Indonesia. Kedua locale wajib diuji agar judul/CTA tidak pecah atau meluber.

#### D. Floating WhatsApp
- Tombol bundar hijau WhatsApp di kanan bawah (fixed, 54–58px) dengan shadow.
- Label putih berteks hijau di sampingnya: `Chat on WhatsApp` (EN) / `Chat via WhatsApp` (ID); di layar kecil cukup ikon atau label dipersingkat.
- Nomor & pesan default diambil dari pengaturan situs (pesan mengikuti bahasa aktif).

#### E. Footer (di luar screenshot — dirancang selaras)
- Logo, deskripsi singkat, tautan navigasi, kontak/WhatsApp, info pengiriman, sosial media, copyright. Latar `--bg-elevated` dengan garis atas gradasi merah tipis.

### 3.4 Responsive & Breakpoint

| Breakpoint | Header | Hero | Grid kartu | Filter |
|---|---|---|---|---|
| ≥ 1200px (desktop) | Navigasi lengkap, logo 72px | 2 kolom | 4 kolom | Satu baris dengan View All |
| 1024–1199px | Navigasi lengkap | 2 kolom, skala judul turun | 4 kolom, gap 16px | Satu baris |
| 640–1023px (tablet) | Hamburger, logo, cart, ikon WA | 1 kolom: copy dulu, showcase di bawah | 2 kolom | Scroll horizontal |
| < 640px (mobile) | Hamburger, logo (lebih kecil), cart | 1 kolom, CTA lebar, trust badges wrap | 1 kolom | Scroll horizontal, View All di baris terpisah |

- Heading memakai `clamp()` agar proporsional; tidak ada horizontal scroll di 360px.
- Drawer mobile, search, cart, dan modal: focus trap, tutup dengan `Esc`, kunci scroll body.

### 3.5 State & Micro-interaction

- Hover kartu: naik 4px, border berubah merah, gambar zoom 1.04, glow muncul (150–250ms, `--ease-out`).
- Hero masuk dengan fade/slide halus saat load; tidak ada animasi berlebihan.
- Filter: pill aktif langsung berubah; grid memuat data; tampilkan skeleton saat fetch.
- Heart: toggle favorit + toast; cart badge bertambah dengan animasi halus.
- `prefers-reduced-motion`: semua animasi/transisi besar dinonaktifkan.
- Fokus keyboard: ring merah terlihat jelas (`:focus-visible`).

### 3.6 Aset yang Harus Disiapkan

- [x] **Logo transparan** — sudah dikonfirmasi pemilik. File final (SVG/PNG transparan resolusi tinggi) diletakkan di `apps/web/public/brand/` dan dipakai di header, footer, serta favicon; tidak diberi latar lingkaran tambahan.
- [ ] Gambar koi hero transparan (PNG/WebP, min 1200×2000px) atau foto resolusi tinggi yang siap di-cutout.
- [ ] Foto produk koi rasio 9:10, min 1080×1200px, latar kolam biru konsisten, pencahayaan seragam.
- [ ] Nomor WhatsApp resmi (format E.164, mis. `6281234567890`) dan pesan pembuka ID/EN.
- [ ] Data produk: nama (ejaan mengikuti konten resmi pemilik), variety, ukuran, gender, **harga Rupiah**, status, breeder, prestasi, deskripsi ID (EN opsional).
- [ ] Konten Champions, Contact, dan Footer (ID; EN opsional).
- [ ] Font brand (jika ada); jika tidak, gunakan Barlow Condensed + Inter.
- [ ] Domain, akses cPanel/Git Version Control, dan database MySQL cPanel.
- [ ] Hasil verifikasi fitur cPanel: Node.js Selector/Application Manager, versi Node.js, SSH/terminal, kemampuan build (checklist di Bagian 11.2).
- [ ] Pastikan hak pakai atas logo dan seluruh foto.

---

## 4. Arsitektur Sistem

```text
                     Pengunjung / Admin
                            │ HTTPS (AutoSSL cPanel)
                            ▼
          ┌────────────────────────────────────────────┐
          │ cPanel — Apache/LiteSpeed + Passenger      │
          │                                            │
          │  /  → Node App: mrkoi-web (Next.js)        │
          │        SSR/ISR + admin + rewrite /api/*    │
          │                         │                  │
          │                         ▼ API_INTERNAL_URL │
          │        Node App: mrkoi-api (Fastify)       │
          │        di subdomain api.<domain>           │
          │        Routes → Filters → Controllers      │
          │        → Services → Models → Drizzle ORM   │
          └───────────┬──────────────────┬─────────────┘
                      │                  │
                      ▼                  ▼
              ┌──────────────┐   ┌──────────────────────┐
              │ MySQL cPanel │   │ Storage upload       │
              │ (cpuser_mrkoi)│  │ (luar public_html /  │
              └──────────────┘   │  R2) + wa.me link    │
                                 └──────────────────────┘
```

- Browser selalu memanggil API lewat origin yang sama: `https://<domain>/api/v1/...` → diteruskan oleh rewrite Next.js ke API internal. Cookie sesi menjadi first-party, tidak perlu CORS.
- **Development (lokal, sekarang):** XAMPP MySQL + Node.js; web di `http://localhost:3000`, api di `http://localhost:4000`; Next.js `rewrites` meneruskan `/api/*` ke `http://localhost:4000`.
- **Production (cPanel, nanti):** dua Node.js app via Node.js Selector/Application Manager — `mrkoi-web` pada domain utama dan `mrkoi-api` pada subdomain `api.<domain>` — lalu `/api/*` di-proxy oleh Next.js ke `API_INTERNAL_URL`. Detail di Bagian 11.2.
- **Revalidasi cache:** setelah admin membuat/mengubah/menghapus konten, API memanggil endpoint revalidasi Next.js (dengan secret) atau memakai ISR pendek; target perubahan tampil < 5 detik.

### 4.1 Stack Final

| Layer | Teknologi |
|---|---|
| Bahasa | TypeScript strict, ESM |
| Runtime | Node.js LTS (target Node 20/22; pastikan tersedia di cPanel) |
| Monorepo | **npm workspaces** (disiapkan agar kompatibel dengan Node.js Selector cPanel) + Git |
| Frontend | Next.js App Router, React, Tailwind CSS, Lucide Icons, **`next-intl`** (ID default, EN opsional) |
| State & form | Zustand (cart/favorites, persist localStorage), React Hook Form + Zod, TanStack Query (admin) |
| Format angka & tanggal | `Intl.NumberFormat` / `Intl.DateTimeFormat` (locale `id-ID` dan `en-US`) |
| Backend | Fastify, Zod, Pino (log), `@fastify/swagger` (OpenAPI), `@fastify/rate-limit`, `@fastify/cookie`, `@fastify/multipart`, `@fastify/helmet` |
| Auth | Session opaque (token acak di cookie httpOnly) + tabel `sessions`, password Argon2id |
| Database | MySQL 8 / MariaDB 10.6+ (lokal XAMPP, produksi MySQL cPanel), Drizzle ORM, drizzle-kit (migrasi) |
| Storage | Abstraksi `Storage` library: lokal (dev) / folder di luar `public_html` pada cPanel / S3-compatible (Cloudflare R2) bila tersedia |
| Gambar | Sharp: resize, konversi WebP/AVIF, hapus EXIF, blur placeholder |
| Testing | Vitest (unit/integration), Fastify `inject`, Playwright (E2E + screenshot), ESLint + Prettier |
| CI/CD | Git (repo privat GitHub/Bitbucket) → cPanel Git Version Control + `.cpanel.yml`; GitHub Actions opsional untuk cek kualitas/build |
| Monitoring | Uptime check `/api/v1/health` (eksternal), log cPanel/Pino, backup harian, error tracking (Sentry opsional) |

---

## 5. Backend: Struktur & Alur ala CodeIgniter

### 5.1 Alur Request

```text
HTTP Request
  → Route           (definisi endpoint, mirip app/Config/Routes.php)
  → Filter          (Auth, Role, CSRF/Origin, RateLimit, Validate)
  → Controller      (hanya membaca request & membentuk response)
  → Service         (logika bisnis, transaksi, aturan status)
  → Model           (query database via Drizzle, tanpa logika bisnis)
  → Database (MySQL)
  → Response envelope JSON
```

Contoh `POST /api/v1/admin/koi`:

```text
Route → AuthFilter → RoleFilter('admin','editor') → CsrfFilter
      → ValidateFilter(createKoiSchema) → KoiController.store
      → KoiService.create (cek slug unik, transaksi) → KoiModel.insert
      → 201 { success: true, data: {...} }
```

Aturan penting:
- Controller **tidak** mengakses database langsung dan tidak berisi logika bisnis.
- Service boleh memanggil beberapa Model dan membungkus operasi dalam transaksi.
- Model hanya berisi query/data access; nama method jelas (`findAvailable`, `findBySlug`, `insert`, `updateStatus`).
- Filter menangani hal lintas-potong (auth, role, CSRF, rate limit, validasi) seperti filter di CodeIgniter 4.
- Error dilempar sebagai error terketik (`AppError`) dan diubah middleware error handler menjadi response seragam.

### 5.2 Pemetaan Konsep CodeIgniter → TypeScript

| CodeIgniter 4 | Backend TypeScript |
|---|---|
| `app/Config/Routes.php` | `src/Routes/api.ts`, `src/Routes/admin.ts` |
| `app/Controllers` | `src/Controllers/Api/V1/*`, `src/Controllers/Admin/*` |
| `app/Models` | `src/Models/*` (query via Drizzle) |
| `app/Libraries`, `app/Services` | `src/Libraries/*`, `src/Services/*` |
| `app/Filters` | `src/Filters/*` |
| `app/Config/*` | `src/Config/*` (env tervalidasi Zod) |
| `app/Database/Migrations` | `src/Database/Migrations/*` |
| `app/Database/Seeds` | `src/Database/Seeders/*` |
| `app/Views` | `apps/web/src/app/*` (Next.js, terpisah dari API) |
| `.env` | `.env` + `env.ts` (validasi wajib saat start) |
| CSRF/Session | `@fastify/cookie` + session table + CSRF token |

Contoh gaya registrasi route (tetap eksplisit seperti `Routes.php`):

```ts
// apps/api/src/Routes/api.ts
api.get("/koi", koiController.index);
api.get("/koi/:slug", koiController.show);
api.post("/inquiries", {
  preHandler: [rateLimit("inquiry"), validate({ body: createInquirySchema })],
}, inquiryController.store);

// apps/api/src/Routes/admin.ts
admin.get("/koi", { preHandler: [auth, role("admin", "editor")] }, koiController.adminIndex);
admin.post("/koi", {
  preHandler: [auth, role("admin", "editor"), csrf, validate({ body: createKoiSchema })],
}, koiController.store);
```

### 5.3 Struktur Folder Monorepo

```text
mrkoi/                                        # root Git repo lokal (F:\xampp\htdocs\mrkoi)
├─ apps/
│  ├─ web/                                    # Next.js — storefront + admin
│  │  ├─ src/app/
│  │  │  ├─ [locale]/                         # id (default, tanpa prefix) & en (/en/...)
│  │  │  │  ├─ layout.tsx                     # root: <html lang> dinamis, font, provider next-intl, Toaster
│  │  │  │  ├─ (storefront)/
│  │  │  │  │  ├─ layout.tsx                  # Header, Footer, CartDrawer, Search, FloatingWA, LocaleSwitcher
│  │  │  │  │  ├─ page.tsx                    # Home
│  │  │  │  │  ├─ koi/page.tsx                # Katalog
│  │  │  │  │  ├─ koi/[slug]/page.tsx         # Detail koi
│  │  │  │  │  ├─ favorites/page.tsx
│  │  │  │  │  ├─ champions/page.tsx
│  │  │  │  │  └─ contact/page.tsx
│  │  │  │  └─ admin/                         # UI admin tetap Bahasa Indonesia
│  │  │  │     ├─ login/page.tsx
│  │  │  │     └─ (dashboard)/
│  │  │  │        ├─ layout.tsx               # guard sesi + sidebar admin
│  │  │  │        ├─ page.tsx                 # Dashboard
│  │  │  │        ├─ koi/{page,new,editing}.tsx
│  │  │  │        ├─ champions/page.tsx
│  │  │  │        ├─ varieties/page.tsx
│  │  │  │        ├─ hero/page.tsx
│  │  │  │        ├─ badges/page.tsx
│  │  │  │        ├─ inquiries/{page,[id]}.tsx
│  │  │  │        └─ settings/page.tsx
│  │  │  └─ api/revalidate/route.ts           # on-demand revalidation
│  │  ├─ src/i18n/ (routing.ts, request.ts, navigation.ts)
│  │  ├─ messages/ (id.json, en.json)         # seluruh UI string ID/EN
│  │  ├─ src/middleware.ts                    # locale routing + guard halaman admin
│  │  ├─ src/components/
│  │  │  ├─ layout/ (SiteHeader, MobileNav, SiteFooter, FloatingWhatsApp, LocaleSwitcher)
│  │  │  ├─ home/ (HeroSection, HeroCopy, HeroShowcase, TrustBadges, CollectionSection)
│  │  │  ├─ koi/ (KoiCard, KoiGrid, VarietyFilterPills, KoiStatusBadge, KoiGallery)
│  │  │  ├─ cart/ (CartDrawer, CartButton, InquiryForm)
│  │  │  ├─ search/ (SearchDialog)
│  │  │  └─ ui/ (Button, Pill, Input, Dialog, Drawer, Skeleton, Toast)
│  │  ├─ src/features/ (cart, favorites, inquiry)
│  │  ├─ src/stores/ (cart-store.ts, favorites-store.ts, ui-store.ts)
│  │  ├─ src/lib/ (api.ts, seo.ts, format.ts, constants.ts)
│  │  ├─ server.ts                            # entry Passenger-compatible (dibangun jadi server.cjs)
│  │  ├─ sitemap.ts, robots.ts (di src/app)
│  │  └─ next.config.ts
│  └─ api/                                    # Fastify — REST API CI-style
│     ├─ src/
│     │  ├─ Config/ (app.ts, database.ts, auth.ts, storage.ts, whatsapp.ts, i18n.ts)
│     │  ├─ Controllers/Api/V1/ (HomeController, KoiController, VarietyController,
│     │  │                         ChampionController, InquiryController, SettingsController)
│     │  ├─ Controllers/Admin/ (AuthController, DashboardController, KoiController,
│     │  │                      MediaController, HeroSlideController, TrustBadgeController,
│     │  │                      ChampionRecordController, VarietyController,
│     │  │                      InquiryController, SettingController, AuditLogController)
│     │  ├─ Filters/ (auth.ts, role.ts, csrf.ts, rateLimit.ts, validate.ts)
│     │  ├─ Models/ (UserModel, SessionModel, KoiModel, KoiImageModel, MediaModel,
│     │  │            VarietyModel, ChampionRecordModel, HeroSlideModel,
│     │  │            TrustBadgeModel, InquiryModel, InquiryItemModel,
│     │  │            SettingModel, AuditLogModel)
│     │  ├─ Services/ (AuthService, KoiService, MediaService, HeroSlideService,
│     │  │              InquiryService, WaLinkService, DashboardService,
│     │  │              SettingService, RevalidateService, AuditService)
│     │  ├─ Libraries/ (Database.ts, Storage.ts, LocalStorage.ts, S3Storage.ts,
│     │  │               ImageProcessor.ts, LocalizedText.ts, ApiResponse.ts,
│     │  │               AppError.ts, Logger.ts)
│     │  ├─ Database/
│     │  │  ├─ schema.ts                      # definisi tabel Drizzle
│     │  │  ├─ Migrations/
│     │  │  └─ Seeders/
│     │  ├─ Routes/ (index.ts, api.ts, admin.ts)
│     │  ├─ Types/ (fastify.d.ts, env.d.ts)
│     │  └─ server.ts                         # membaca process.env.PORT (kompatibel Passenger)
│     ├─ drizzle.config.ts
│     ├─ storage/uploads/                     # dev saja, masuk .gitignore
│     └─ tests/
├─ packages/
│  ├─ contracts/                              # Zod schema + tipe bersama (API ↔ web), termasuk tipe LocalizedText
│  └─ config/                                 # tsconfig & eslint base (opsional)
├─ docs/                                      # ERD, panduan admin, runbook deploy cPanel
├─ .cpanel.yml                                # langkah deploy Git cPanel (disiapkan saat tahap deploy)
├─ package.json                               # npm workspaces: ["apps/*", "packages/*"]
├─ .gitignore                                 # .env, node_modules, .next, dist, storage/uploads
└─ .env.example
```

### 5.4 Format Response & Error

```jsonc
// Sukses
{
  "success": true,
  "data": { /* ... */ },
  "meta": { "page": 1, "perPage": 12, "total": 24, "totalPages": 2 }
}

// Gagal validasi (422)
{
  "success": false,
  "message": "Validation failed",
  "errors": { "priceAmount": ["Harga wajib diisi"] }
}
```

- Status HTTP: 200/201 sukses, 400 request buruk, 401 belum login, 403 tanpa izin, 404 tidak ditemukan, 409 konflik (mis. koi sudah sold), 422 validasi, 429 rate limit, 500 error server.
- Log error memakai Pino dengan redaksi field sensitif (password, cookie, token).

---

## 6. Rancangan Database

Database: `mrkoi` (MySQL 8 / MariaDB 10.6+), engine InnoDB, charset `utf8mb4`. Semua timestamp disimpan UTC; tampilan publik menggunakan zona waktu yang sesuai.

### 6.1 ERD

```mermaid
erDiagram
    users ||--o{ sessions : "has"
    users ||--o{ audit_logs : "performs"
    varieties ||--o{ koi : "classifies"
    koi ||--o{ koi_images : "has"
    media ||--o{ koi_images : "used_in"
    koi ||--o{ champion_records : "wins"
    koi ||--o{ hero_slides : "featured_in"
    media ||--o{ hero_slides : "image_for"
    koi ||--o{ inquiry_items : "ordered_in"
    inquiries ||--o{ inquiry_items : "contains"
```

### 6.2 Tabel

**`users`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| name | VARCHAR(100) | |
| email | VARCHAR(190) UNIQUE | |
| password_hash | VARCHAR(255) | Argon2id |
| role | ENUM('admin','editor') | default `editor` |
| is_active | BOOLEAN | default true |
| last_login_at | DATETIME NULL | |
| created_at, updated_at | DATETIME | |

**`sessions`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | CHAR(64) PK | SHA-256 dari token cookie (token asli tidak disimpan) |
| user_id | BIGINT UNSIGNED FK → users.id | cascade delete |
| expires_at | DATETIME | index |
| ip | VARCHAR(45) NULL | |
| user_agent | VARCHAR(255) NULL | |
| created_at | DATETIME | |

Sesi kedaluwarsa dibersihkan terjadwal (cron job ringan atau saat startup + interval).

**`varieties`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| name | VARCHAR(80) | mis. `Sanke`, `Kohaku`, `Showa`, `Shiro Utsuri` (nama proper, sama di kedua bahasa) |
| slug | VARCHAR(80) UNIQUE | |
| description | JSON NULL | teks terlokalisasi `{"id":"...","en":"..."}` |
| show_in_filter | BOOLEAN | default true; yang `false` masuk grup `Other`/`Lainnya` |
| sort_order | SMALLINT UNSIGNED | default 0 |
| is_active | BOOLEAN | default true |
| created_at, updated_at | DATETIME | |

Seed awal: `Sanke`, `Kohaku`, `Showa`, `Shiro Utsuri` (tampil sebagai pill), plus `Tancho`, `Asagi`, `Ogon` (`show_in_filter = false`, masuk `Other`).

**`koi`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| code | VARCHAR(30) UNIQUE | kode internal, mis. `MK-0001` |
| slug | VARCHAR(190) UNIQUE | untuk URL `/koi/taisho-sansoku-35cm` |
| name | VARCHAR(150) | nama tampilan, mis. `Taisho Sansoku` |
| variety_id | BIGINT UNSIGNED FK → varieties.id | restrict on delete |
| size_cm | DECIMAL(5,2) | ukuran dalam cm |
| gender | ENUM('male','female','unknown') | default `unknown` |
| price_amount | BIGINT UNSIGNED | harga dalam **Rupiah utuh** (tanpa sen), mis. Rp6.500.000 → `6500000` |
| currency | CHAR(3) | default `IDR` |
| breeder | VARCHAR(120) NULL | mis. `MR KOI BLITAR` |
| origin | JSON NULL | `{"id":"Blitar, Jawa Timur, Indonesia","en":"Blitar, East Java, Indonesia"}` |
| description | JSON NULL | `{"id":"...","en":"..."}`; `en` boleh kosong → fallback ke `id` |
| status | ENUM('draft','available','reserved','sold','hidden') | default `draft` |
| is_featured | BOOLEAN | default false; tampil di Home |
| featured_order | SMALLINT UNSIGNED NULL | urutan di Home |
| sold_at | DATETIME NULL | |
| created_by, updated_by | BIGINT UNSIGNED FK → users.id NULL | |
| created_at, updated_at | DATETIME | |
| deleted_at | DATETIME NULL | soft delete |

Index: `(status, is_featured, featured_order)`, `(variety_id, status)`, `(status, price_amount)`, `(status, size_cm)`, `(deleted_at)`.  
Catatan: setiap koi unik (tidak ada stok kuantitas); koi berstatus `available` yang tampil di katalog publik. `reserved` dan `sold` tetap bisa diakses lewat URL langsung dengan badge status, tetapi tidak muncul di daftar "Available Koi".

**`media`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| disk | VARCHAR(20) | `local` / `s3` |
| path | VARCHAR(500) | path objek utama |
| mime | VARCHAR(80) | |
| width, height | INT UNSIGNED | |
| size_bytes | INT UNSIGNED | |
| alt | VARCHAR(255) NULL | |
| variants | JSON NULL | daftar varian lebar + blur placeholder |
| uploaded_by | BIGINT UNSIGNED FK → users.id NULL | |
| created_at | DATETIME | |

**`koi_images`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| koi_id | BIGINT UNSIGNED FK → koi.id | cascade delete |
| media_id | BIGINT UNSIGNED FK → media.id | restrict |
| sort_order | TINYINT UNSIGNED | default 0 |
| is_primary | BOOLEAN | default false |
| created_at | DATETIME | |

Unique `(koi_id, sort_order)`; hanya satu `is_primary = true` per koi (diatur di service dalam transaksi).

**`champion_records`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| koi_id | BIGINT UNSIGNED FK → koi.id | cascade delete |
| title | VARCHAR(150) | mis. `Junior Champion 1st` |
| event_name | VARCHAR(190) | mis. `ASEAN KOI SHOW 2023` |
| location | VARCHAR(120) | mis. `Malaysia` |
| year | SMALLINT UNSIGNED | |
| rank_label | VARCHAR(30) | mis. `1st` |
| is_primary | BOOLEAN | default false; menentukan badge `CHAMPION` di kartu |
| created_at, updated_at | DATETIME | |

**`hero_slides`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| eyebrow | JSON | `{"id":"KOLEKSI JUARA","en":"CHAMPION COLLECTION"}` |
| title_prefix | JSON | `{"id":"JUARA","en":"JUNIOR"}` |
| highlight_text | JSON | `{"id":"1","en":"1st"}` |
| title_suffix | JSON | `{"id":"JUNIOR","en":"CHAMPION"}` |
| event_name | JSON | `{"id":"ASEAN KOI SHOW 2023","en":"ASEAN KOI SHOW 2023"}` |
| event_location | JSON | `{"id":"MALAYSIA","en":"MALAYSIA"}` |
| koi_id | BIGINT UNSIGNED FK → koi.id NULL | sumber data koi (opsional) |
| koi_name_override | VARCHAR(150) NULL | override teks nama jika perlu (nama proper, sama di kedua bahasa) |
| size_label_override | VARCHAR(30) NULL | mis. `35cm` |
| origin_line | JSON | `{"id":"Breeder dari Blitar, Jawa Timur, Indonesia","en":"Breeder from Blitar, East Java, Indonesia"}` |
| caption_name_override | VARCHAR(150) NULL | mis. `Taisho Sansoku` |
| caption_breeder | JSON | `{"id":"Breeder oleh MR KOI BLITAR","en":"Breeder by MR KOI BLITAR"}` |
| cta_label | JSON | `{"id":"Lihat Koi Tersedia","en":"View Available Koi"}` |
| cta_href | VARCHAR(190) | default `/koi` (tanpa prefix locale; frontend menambahkan `/en` otomatis) |
| media_id | BIGINT UNSIGNED FK → media.id | gambar koi hero transparan |
| is_active | BOOLEAN | default true |
| sort_order | SMALLINT UNSIGNED | default 0 |
| created_at, updated_at | DATETIME | |

MVP hanya mengaktifkan satu slide (prioritas `sort_order` terkecil); skema siap untuk slideshow di masa depan. Jika `koi_id` terisi, service menggabungkan data koi dengan field override. Semua field JSON di atas divalidasi Zod (`localizedTextSchema`: `{ id: string, en?: string }`, `id` wajib).

**`trust_badges`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| title | JSON | `{"id":"Kualitas Premium","en":"Premium Quality"}`, dst. |
| subtitle | JSON | `{"id":"Koi Pilihan","en":"Selected Koi"}`, dst. |
| icon | VARCHAR(40) | key ikon, mis. `shield-check`, `package`, `award` |
| sort_order | SMALLINT UNSIGNED | |
| is_active | BOOLEAN | default true |
| created_at, updated_at | DATETIME | |

Seed (ID / EN): `Kualitas Premium / Koi Pilihan` (`Premium Quality / Selected Koi`, shield-check), `Kemasan Aman / Untuk Ekspor` (`Safe Packaging / For Export`, package), `Breeder Terbaik / Dari Blitar` (`Best Breeder / From Blitar`, award).

**`site_settings`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| key | VARCHAR(100) PK | mis. `contact.whatsapp_number` |
| group | VARCHAR(50) | `contact`, `home`, `seo`, `social` |
| value | JSON | tervalidasi Zod saat dibaca |
| updated_by | BIGINT UNSIGNED FK → users.id NULL | |
| updated_at | DATETIME | |

Seed: nomor WhatsApp, pesan default ID/EN, header koleksi dwibahasa — mis. `home.collection_header`:
`{"eyebrow":{"id":"KOLEKSI KAMI","en":"OUR COLLECTION"},"title":{"id":"Koi Tersedia","en":"Available Koi"},"accent":{"id":"Untuk Dijual","en":"For Sale"},"subtitle":{"id":"Koi premium pilihan dari Blitar, siap dikirim ke seluruh dunia.","en":"Handpicked premium koi from Blitar, ready for worldwide shipping."},"ctaLabel":{"id":"Lihat Semua","en":"View All"}}`
— SEO default per locale, dan tautan sosial. Hanya key whitelist yang diekspos lewat endpoint publik.

**`inquiries`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| code | VARCHAR(24) UNIQUE | mis. `INQ-20261221-0001` |
| customer_name | VARCHAR(100) | |
| whatsapp | VARCHAR(30) | |
| email | VARCHAR(190) NULL | |
| country | VARCHAR(100) NULL | |
| note | TEXT NULL | |
| locale | CHAR(2) | `id` (default) atau `en`; menentukan bahasa pesan WhatsApp & template admin |
| subtotal_amount | BIGINT UNSIGNED | dihitung server dari harga terkini, dalam Rupiah utuh |
| currency | CHAR(3) | default `IDR` |
| status | ENUM('new','contacted','confirmed','packed','shipped','completed','cancelled') | default `new` |
| source | VARCHAR(40) | default `website-cart` |
| created_at, updated_at | DATETIME | |

Index: `(status, created_at)`, `(created_at)`, `(whatsapp)`.

**`inquiry_items`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| inquiry_id | BIGINT UNSIGNED FK → inquiries.id | cascade delete |
| koi_id | BIGINT UNSIGNED FK → koi.id NULL | set null jika koi dihapus permanen |
| koi_name | VARCHAR(150) | snapshot |
| variety_name | VARCHAR(80) | snapshot |
| size_cm | DECIMAL(5,2) | snapshot |
| price_amount | BIGINT UNSIGNED | snapshot harga (Rupiah utuh) saat inquiry dibuat |
| currency | CHAR(3) | default `IDR` |
| qty | TINYINT UNSIGNED | default 1 (koi unik) |
| created_at | DATETIME | |

Unique `(inquiry_id, koi_id)`.

**`audit_logs`** (direkomendasikan)

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED PK AI | |
| user_id | BIGINT UNSIGNED FK → users.id NULL | |
| action | VARCHAR(80) | `koi.created`, `koi.updated`, `inquiry.status_changed`, dll. |
| entity_type | VARCHAR(50) | |
| entity_id | BIGINT UNSIGNED NULL | |
| changes | JSON NULL | sebelum/sesudah field penting |
| ip | VARCHAR(45) NULL | |
| created_at | DATETIME | |

### 6.3 Aturan Bisnis Data

- Harga selalu integer **Rupiah utuh** (`price_amount`, tanpa sen/desimal). Format tampilan: `Rp6.500.000` untuk locale `id` dan `IDR 6,500,000` untuk locale `en` (via `Intl.NumberFormat`). Input admin berupa angka Rupiah dengan pemisah ribuan, disimpan sebagai integer.
- **Aturan lokalisasi konten:** semua field teks yang diterjemahkan disimpan sebagai JSON `{"id":"...","en":"..."}`; `id` wajib, `en` opsional dan **fallback ke `id`** bila kosong. Endpoint publik menerima `locale=id|en` (default `id`) dan mengembalikan teks yang sudah dilokalkan; endpoint admin mengembalikan objek JSON lengkap agar kedua bahasa bisa diedit.
- **Label UI** (tombol, menu, status, pesan error, format tanggal) tidak disimpan di database, melainkan di `messages/id.json` dan `messages/en.json`.
- Slug koi dibuat dari nama + ukuran (mis. `taisho-sansoku-35cm`), dijamin unik; jika bentrok tambahkan sufiks; slug sama untuk kedua locale.
- Status koi: `draft` (belum tampil), `available` (tampil di katalog), `reserved` (ditahan untuk pembeli), `sold` (terjual, tampil dengan badge Sold di URL langsung), `hidden` (disembunyikan).
- Saat koi berubah menjadi `reserved`/`sold`/`hidden`/`draft`, koi otomatis hilang dari daftar tersedia dan ditolak saat validasi inquiry.
- Inquiry menyimpan snapshot nama, variety, ukuran, dan harga; perubahan harga setelahnya tidak mengubah riwayat.
- Pembuatan inquiry dilakukan dalam transaksi: validasi semua item masih `available`, hitung ulang subtotal dari database, insert `inquiries` + `inquiry_items`. Jika ada item tidak tersedia → `409` dengan daftar item bermasalah.
- Maksimal 10 item per inquiry dan 1 item per koi (unik).
- Perubahan status inquiry tidak otomatis mengubah status koi kecuali dipilih admin (dialog konfirmasi: "Tandai koi terkait sebagai reserved/sold?").

### 6.4 Seed Konten Awal (dwibahasa)

- **Hero slide:**
  - ID (default): eyebrow `KOLEKSI JUARA`; judul `JUARA` + `1` + `JUNIOR`; event `ASEAN KOI SHOW 2023`; lokasi `MALAYSIA`; origin `Breeder dari Blitar, Jawa Timur, Indonesia`; caption `Taisho Sansoku - 35cm`; breeder `Breeder oleh MR KOI BLITAR`; CTA `Lihat Koi Tersedia` → `/koi`.
  - EN (sesuai screenshot): eyebrow `CHAMPION COLLECTION`; judul `JUNIOR` + `1st` + `CHAMPION`; event `ASEAN KOI SHOW 2023`; lokasi `MALAYSIA`; origin `Breeder from Blitar, East Java, Indonesia`; caption `Taisho Sansoku - 35cm`; breeder `Breeder by MR KOI BLITAR`; CTA `View Available Koi` → `/koi`.
- **Header koleksi:**
  - ID: eyebrow `KOLEKSI KAMI`; judul `Koi Tersedia` + aksen `Untuk Dijual`; subjudul `Koi premium pilihan dari Blitar, siap dikirim ke seluruh dunia.`; tautan `Lihat Semua` → `/koi`.
  - EN: eyebrow `OUR COLLECTION`; judul `Available Koi` + aksen `For Sale`; subjudul `Handpicked premium koi from Blitar, ready for worldwide shipping.`; tautan `View All` → `/koi`.
- **4 koi unggulan** (diambil dari screenshot; **harga Rupiah di bawah hanya contoh format dan wajib diganti daftar harga resmi pemilik**):

| Koi | Variety | Ukuran | Gender | Harga demo (IDR) | Penanda |
|---|---|---|---|---|---|
| Taisho Sansoku | Sanke | 35 cm | Female | `Rp6.500.000` | Champion |
| Kohaku | Kohaku | 32 cm | Male | `Rp4.750.000` | — |
| Showa | Showa | 30 cm | Male | `Rp6.500.000` | — |
| Shiro Utsuri | Shiro Utsuri | 28 cm | Female | `Rp8.900.000` | — |

- 1 koi tambahan non-unggulan (mis. Tancho) agar filter `Other`/`Lainnya` dapat diuji.
- Akun admin awal dibuat lewat seeder yang membaca `ADMIN_EMAIL` dan `ADMIN_PASSWORD` dari environment (tidak di-hardcode di repo).

---

## 7. Rancangan API

Base URL: `/api/v1`. Dokumentasi OpenAPI tersedia di `/api/docs` (di produksi dibatasi untuk admin atau dimatikan).

**Lokalisasi:** semua endpoint publik menerima query `locale=id|en` (default `id`). Teks terlokalisasi dikembalikan sesuai locale dengan fallback ke `id`; nama proper (nama koi, variety, event) tidak diterjemahkan. Endpoint admin mengembalikan field JSON `{id, en}` lengkap untuk keperluan edit. Nominal selalu dalam Rupiah utuh (`priceAmount`, `subtotalAmount`, `currency: "IDR"`); formatting tampilan dilakukan frontend.

### 7.1 Endpoint Publik

| Method | Path | Deskripsi |
|---|---|---|
| GET | `/health` | Health check (DB, storage) |
| GET | `/home?locale=id` | Data agregat Home: hero aktif, trust badges, header koleksi, koi unggulan (maks. 4), pengaturan publik — sudah dilokalkan |
| GET | `/varieties?locale=id` | Daftar variety aktif untuk pill filter |
| GET | `/koi?locale=id` | Daftar koi; query: `variety` (slug atau `other`), `q`, `sort` (`featured`\|`newest`\|`price_asc`\|`price_desc`\|`size_asc`\|`size_desc`), `page`, `per_page` (maks. 24). Default hanya `status=available`; `featured=true` untuk Home |
| GET | `/koi/:slug?locale=id` | Detail koi + gambar + variety + champion records + koi terkait (maks. 4) |
| GET | `/champions?locale=id` | Daftar koi dengan champion records; query `year`, `page` |
| GET | `/settings/public?locale=id` | Whitelist pengaturan publik: nomor WhatsApp, pesan default, sosial, SEO default |
| POST | `/cart/validate` | Body `{ koiIds: number[] }` → status & harga terkini tiap koi (maks. 20): `{ koiId, slug, name, status, priceAmount, currency, sizeCm }` |
| POST | `/inquiries` | Buat inquiry; body: `{ customerName, whatsapp, email?, country?, note?, locale: "id"\|"en", items: [{ koiId }] }`; response: `{ code, locale, subtotalAmount, currency: "IDR", whatsappUrl, items }` |

Catatan:
- `GET /koi` mengembalikan `meta` pagination dan `facets` (jumlah koi available per variety) untuk label filter. `variety=other` mengembalikan koi dengan variety yang `show_in_filter = false`.
- `POST /inquiries` dilindungi rate limit (mis. 5 request / 10 menit / IP), honeypot field, dan opsional Cloudflare Turnstile jika spam mulai muncul.
- `whatsappUrl` dibentuk server: `https://wa.me/<nomor>?text=<pesan ter-encode>` sesuai `locale` inquiry. Contoh untuk `locale=id`:

```text
Halo MR KOI Blitar, saya ingin memesan koi berikut:

Kode Inquiry: INQ-20261221-0001
1. Taisho Sansoku — 35 cm — Rp6.500.000
2. Kohaku — 32 cm — Rp4.750.000
Subtotal: Rp11.250.000

Nama: Budi
Negara: Indonesia
Catatan: Mohon info ongkir ke Jakarta.
```

Untuk `locale=en`, template dan format nominal berbahasa Inggris (`Hello MR KOI Blitar, I would like to order the following koi:`, `IDR 6,500,000`, `Subtotal: IDR 11,250,000`), dengan data item yang sama. `locale` disimpan di tabel `inquiries`.

### 7.2 Endpoint Admin

Semua endpoint `/api/v1/admin/*` (kecuali login) melewati filter `auth`, `role`, dan CSRF untuk request non-GET.

| Method | Path | Role | Deskripsi |
|---|---|---|---|
| POST | `/auth/login` | publik | Login; set cookie sesi httpOnly |
| POST | `/auth/logout` | auth | Hapus sesi |
| GET | `/auth/me` | auth | Profil admin + CSRF token |
| PATCH | `/auth/password` | auth | Ganti password sendiri |
| GET | `/dashboard` | admin, editor | Ringkasan jumlah koi, inquiry baru, inquiry terbaru |
| GET | `/koi` | admin, editor | Daftar koi admin (semua status), query `q`, `status`, `variety`, `page` |
| POST | `/koi` | admin, editor | Buat koi |
| GET | `/koi/:id` | admin, editor | Detail koi untuk form edit |
| PATCH | `/koi/:id` | admin, editor | Ubah koi |
| DELETE | `/koi/:id` | admin, editor | Soft delete koi |
| POST | `/koi/:id/images` | admin, editor | Upload 1–8 gambar (multipart) |
| PATCH | `/koi/:id/images/order` | admin, editor | Urutkan ulang gambar |
| PATCH | `/koi/:id/images/:imageId/primary` | admin, editor | Jadikan gambar utama |
| DELETE | `/koi/:id/images/:imageId` | admin, editor | Hapus gambar dari koi |
| POST | `/media` | admin, editor | Upload media umum (mis. gambar hero) |
| DELETE | `/media/:id` | admin, editor | Hapus media yang tidak dipakai |
| GET/POST/PATCH/DELETE | `/varieties`, `/varieties/:id` | admin, editor | CRUD variety |
| GET/POST/PATCH/DELETE | `/hero-slides`, `/hero-slides/:id` | admin, editor | CRUD hero slide |
| GET/POST/PATCH/DELETE | `/trust-badges`, `/trust-badges/:id` | admin, editor | CRUD trust badge |
| GET/POST/PATCH/DELETE | `/champion-records`, `/champion-records/:id` | admin, editor | CRUD prestasi juara |
| GET | `/inquiries` | admin, editor | Daftar inquiry; query `status`, `q`, `page` |
| GET | `/inquiries/:id` | admin, editor | Detail inquiry + item |
| PATCH | `/inquiries/:id/status` | admin, editor | Ubah status; opsional `syncKoiStatus: "reserved" \| "sold"` |
| GET | `/settings` | admin | Semua pengaturan situs |
| PATCH | `/settings` | admin | Ubah pengaturan situs |
| GET | `/users` | admin | (Opsional) kelola akun admin/editor |
| GET | `/audit-logs` | admin | Riwayat aksi admin |

### 7.3 Kontrak Bersama (`packages/contracts`)

- Skema Zod: `koiSchema`, `createKoiSchema`, `updateKoiSchema`, `koiListQuerySchema`, `inquiryCreateSchema`, `loginSchema`, `heroSlideSchema`, `settingSchema`, dll.
- Tipe TypeScript di-`infer` dari skema (`z.infer<typeof ...>`) dan dipakai di backend (validasi request) serta frontend (tipe response & validasi form).
- Response DTO ditulis eksplisit agar field sensitif (mis. `password_hash`, `whatsapp` pelanggan) tidak pernah bocor ke publik.

---

## 8. Frontend

### 8.1 Peta Halaman

| Halaman | Route ID (default) | Route EN (opsional) | Rendering | Isi |
|---|---|---|---|---|
| Home | `/` | `/en` | Server Component + ISR/on-demand | Header, Hero, Trust badges, koleksi + filter, Footer, Floating WA |
| Katalog | `/koi` | `/en/koi` | SSR dengan `searchParams` | Filter, pencarian, sort, grid, pagination/load more, empty state |
| Detail koi | `/koi/[slug]` | `/en/koi/[slug]` | SSG/ISR + `generateMetadata` | Galeri, detail, harga IDR, status, prestasi juara, CTA keranjang & WA, koi terkait, JSON-LD Product |
| Champions | `/champions` | `/en/champions` | ISR | Daftar koi juara beserta event, tahun, lokasi |
| Contact | `/contact` | `/en/contact` | ISR | Informasi kontak, WhatsApp, lokasi Blitar, CTA |
| Favorites | `/favorites` | `/en/favorites` | Client | Koi favorit dari localStorage + validasi status via API |
| Admin | `/admin/login`, `/admin`, `/admin/koi`, `/admin/koi/new`, `/admin/koi/[id]`, `/admin/champions`, `/admin/varieties`, `/admin/hero`, `/admin/badges`, `/admin/inquiries`, `/admin/inquiries/[id]`, `/admin/settings` | — | Client (terproteksi) | Admin CMS; UI tetap Bahasa Indonesia |

### 8.2 Internasionalisasi: Indonesia Default, English Opsional

| Aspek | Ketentuan |
|---|---|
| Library | `next-intl` (App Router) |
| Locale | `id` = default, `en` = opsional |
| URL | `localePrefix: "as-needed"` → ID tanpa prefix (`/`, `/koi`, `/koi/taisho-sansoku-35cm`), EN berprefix `/en` (`/en`, `/en/koi`, `/en/koi/taisho-sansoku-35cm`) |
| Language switcher | Tombol `ID \| EN` di header desktop dan drawer mobile; mengganti locale pada path + query yang sama (mis. `/koi?variety=showa` ↔ `/en/koi?variety=showa`); menyimpan preferensi di cookie `NEXT_LOCALE`; pengunjung yang membuka `/` selalu mendapat ID kecuali memilih EN |
| UI string | `messages/id.json` dan `messages/en.json`; tidak ada teks UI yang di-hardcode di komponen |
| Konten dari database | Field JSON `{id, en}`; API mengembalikan teks sesuai `locale`; EN kosong → fallback ke ID |
| Nama proper | Nama koi, variety (`Sanke`, `Kohaku`, `Showa`, `Shiro Utsuri`), nama event/lokasi tidak diterjemahkan |
| Format angka | IDR: `Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })` → `Rp6.500.000`; EN: `Intl.NumberFormat("en-US", …)` → `IDR 6,500,000` |
| Format tanggal | `id-ID` / `en-US`, zona waktu `Asia/Jakarta` |
| Seo | `hreflang` `id`, `en`, `x-default` (ID); canonical per locale; `sitemap.xml` memuat URL kedua locale; `og:locale` (`id_ID` / `en_US`); `<html lang>` dinamis |
| WhatsApp | Inquiry mengirim `locale` aktif; API membentuk pesan & format nominal sesuai locale tersebut |
| Admin | UI Bahasa Indonesia; form konten menyediakan input ID (wajib) dan EN (opsional) untuk field yang dapat diterjemahkan; EN kosong ditandai "akan memakai teks Indonesia"; route `/admin` berada di locale `id` dan `/en/admin` diarahkan ke `/admin` |
| Pengujian | CI memeriksa kunci `id.json` dan `en.json` identik; E2E menguji perpindahan bahasa mempertahankan halaman/filter |

**Contoh pemetaan teks utama:**

| Kunci | Indonesia (default) | English (opsional, sesuai screenshot) |
|---|---|---|
| Nav | Beranda, Koi Tersedia, Juara, Kontak | Home, Available Koi, Champions, Contact |
| Header CTA | WhatsApp Kami | WhatsApp Us |
| Hero eyebrow | KOLEKSI JUARA | CHAMPION COLLECTION |
| Hero title | JUARA / 1 / JUNIOR | JUNIOR / 1st / CHAMPION |
| Hero CTA | Lihat Koi Tersedia | View Available Koi |
| Shipping strip | Pengiriman Seluruh Dunia | Worldwide Shipping |
| Koleksi — judul | Koi Tersedia Untuk Dijual | Available Koi For Sale |
| Filter | Semua, Sanke, Kohaku, Showa, Shiro Utsuri, Lainnya | All, Sanke, Kohaku, Showa, Shiro Utsuri, Other |
| Lihat semua | Lihat Semua | View All |
| Status koi | Tersedia / Dipesan / Terjual | Available / Reserved / Sold |
| Badge juara | JUARA | CHAMPION |
| Tombol keranjang | Tambah ke Keranjang / Lihat Keranjang | Add to Inquiry / View Cart |
| Floating WA | Chat via WhatsApp | Chat on WhatsApp |

### 8.3 Strategi Rendering & Data

- **Home & detail koi:** Server Component mengambil data dari API internal (`API_INTERNAL_URL`) dengan `locale` aktif, sehingga HTML pertama sudah berisi konten untuk SEO dan LCP cepat. Tag cache: `home:<locale>`, `koi:<locale>`, `koi:<slug>:<locale>`, `champions:<locale>`, `settings`; saat admin mengubah konten, revalidasi tag `home`, `koi`, `champions`, dan `settings` untuk kedua locale sekaligus.
- **Katalog `/koi` & `/en/koi`:** filter disimpan di URL (`?variety=showa&q=&sort=&page=`) sebagai source of truth; perubahan filter memicu navigasi/refetch; hasil dapat di-share dan tombol back browser bekerja.
- **Filter di Home:** komponen client `KoiCollectionExplorer` menerima data awal dari server; klik pill memanggil `GET /api/v1/koi?locale=<locale>&featured=true&variety=...&per_page=4` (tanpa reload halaman), menampilkan skeleton saat memuat.
- **Admin:** semua request lewat TanStack Query; form memakai React Hook Form + resolver Zod dari `contracts`; setelah mutasi sukses, invalidate query terkait + API memicu revalidasi storefront (kedua locale).
- **Search:** dialog dengan debounce 300ms ke `GET /api/v1/koi?locale=<locale>&q=...&per_page=6`; hasil menampilkan thumbnail, nama, ukuran, harga Rupiah, status; shortcut `Ctrl/Cmd + K`; `Esc` menutup.
- **Cart & favorites:** disimpan di localStorage via Zustand `persist`. Untuk menghindari hydration mismatch, jumlah badge dirender setelah mount atau memakai `skipHydration`. Item cart menyimpan `priceAmount` + `currency: "IDR"`; tampilan harga diformat ulang mengikuti locale aktif. Server tetap menghitung ulang harga saat inquiry dibuat.
- **Validasi cart:** saat drawer dibuka atau sebelum submit, panggil `/cart/validate`; item yang sudah tidak tersedia ditandai merah dan tidak diikutkan ke inquiry.
- **Helper format:** `formatPrice(6500000, "id")` → `Rp6.500.000`; `formatPrice(6500000, "en")` → `IDR 6,500,000`; `formatSize(35)` → `35 cm`; `formatGender("female", "id")` → `Betina`; `formatGender("female", "en")` → `Female`; `formatStatus("available", locale)` → `Tersedia`/`Available`.

### 8.4 Struktur Komponen Utama

```text
<LocaleLayout>                 ([locale]: id default, en di /en)
  ├─ NextIntlClientProvider + font + <html lang={locale}>
  └─ <StorefrontLayout>
      ├─ <SiteHeader>            (client: scroll state, cart badge, buka search/cart)
      │   ├─ <Logo />            (logo transparan)
      │   ├─ <MainNav />         (label dari messages)
      │   ├─ <LocaleSwitcher />  (ID | EN)
      │   └─ <HeaderActions />   (SearchButton, CartButton, WhatsAppButton)
      ├─ {children}
      │   └─ Home:
      │       ├─ <HeroSection>
      │       │   ├─ <HeroCopy />       (eyebrow, judul, pill, CTA, worldwide, trust badges)
      │       │   └─ <HeroShowcase />   (gambar koi, glow, caption)
      │       └─ <CollectionSection>
      │           ├─ <SectionHeading />
      │           └─ <KoiCollectionExplorer> (client)
      │               ├─ <VarietyFilterPills />
      │               ├─ <KoiGrid> → <KoiCard />*
      │               └─ <ViewAllLink />
      ├─ <SiteFooter />
      ├─ <FloatingWhatsApp />
      ├─ <SearchDialog />
      └─ <CartDrawer>
          ├─ <CartItemList />
          ├─ <InquiryForm />     (nama, WhatsApp, email opsional, negara, catatan)
          └─ <WhatsAppFallback /> (tautan manual + copy pesan bila popup diblokir)
```

### 8.5 Halaman Detail Koi

- Breadcrumb terlokalisasi: ID `Beranda / Koi Tersedia / Taisho Sansoku`; EN `Home / Available Koi / Taisho Sansoku`.
- Galeri: gambar utama + thumbnail (mendukung geser di mobile), klik untuk zoom/lightbox.
- Panel kanan: badge status, nama, variety, meta (ukuran, gender, breeder, origin), harga Rupiah, tombol `Tambah ke Keranjang`/`Add to Inquiry` (atau `Terjual`/`Sold` nonaktif), tombol `Chat via WhatsApp`/`Chat on WhatsApp` (pesan otomatis menyebut nama & ukuran koi), tombol favorit, bagian prestasi juara (jika ada), deskripsi sesuai locale.
- Koi terkait: maksimal 4 kartu dari variety sama atau unggulan lain.
- `generateMetadata`: title, description, canonical, alternates `hreflang` (id/en), Open Graph image (gambar utama koi); JSON-LD `Product` dengan `offers` (`price` = harga Rupiah, `priceCurrency: "IDR"`, availability `InStock`/`OutOfStock`) dan `inLanguage`.

### 8.6 Alur Inquiry via WhatsApp

1. Pengunjung menekan heart (favorit) atau `Tambah ke Keranjang`/`Add to Inquiry` dari kartu/detail.
2. Drawer keranjang terbuka; item tampil dengan harga Rupiah terformat, ukuran, dan tombol hapus.
3. Pengunjung mengisi nama, nomor WhatsApp, email (opsional), negara (opsional), catatan (opsional).
4. Frontend memanggil `POST /api/v1/cart/validate`; jika ada item tidak tersedia, minta pengunjung menghapus item tersebut.
5. Frontend memanggil `POST /api/v1/inquiries` dengan `locale` aktif (`id` atau `en`).
6. API memvalidasi ulang, menyimpan inquiry + item (termasuk `locale` dan snapshot harga Rupiah), mengembalikan `code`, `subtotalAmount`, `currency`, dan `whatsappUrl` berbahasa sesuai locale.
7. Frontend membuka `whatsappUrl` di tab baru (setelah submit sukses), mengosongkan cart, dan menampilkan panel sukses berisi kode inquiry, ringkasan, tombol buka WhatsApp ulang, dan tombol salin pesan.
8. Admin melihat inquiry baru di dashboard (dengan badge bahasa `ID`/`EN`) dan menindaklanjuti via WhatsApp.

Edge case:
- Popup diblokir → tampilkan tombol manual buka WhatsApp + salin pesan.
- Item sold saat proses → API mengembalikan `409`, UI menandai item dan memperbarui keranjang.
- Submit ganda → tombol disabled saat request berjalan + idempotency sederhana (nonce per cart) opsional.
- Pesan terlalu panjang → batasi 10 item; jika melebihi batas, tolak di UI.
- Locale berganti saat drawer terbuka → teks drawer ikut berganti; item cart tidak hilang.

### 8.7 Admin CMS (UX Ringkas)

- **Login:** form email + password (Bahasa Indonesia), error jelas, loading state, redirect ke `/admin` setelah sukses.
- **Dashboard:** kartu statistik (Tersedia, Dipesan, Terjual, Inquiry Baru), tabel 5 inquiry terbaru, pintasan "Tambah Koi".
- **Daftar Koi:** tabel dengan thumbnail, nama, variety, ukuran, harga Rupiah, status badge, toggle Unggulan, aksi edit/hapus; filter status & variety; pencarian; pagination.
- **Form Koi:** dibagi beberapa kartu: Informasi Dasar (nama, kode, slug), Deskripsi (tab/dua kolom `ID` wajib & `EN` opsional), Harga & Status (input Rupiah dengan pemisah ribuan, disimpan integer), Klasifikasi (variety, ukuran, gender), Prestasi (champion records), Publikasi (unggulan, urutan), Foto (drag-and-drop upload, pilih utama, urutkan, hapus), Preview kartu koi dalam dua bahasa.
- **Hero:** edit semua field hero dalam dua bahasa (ID & EN) + upload gambar koi transparan + preview; toggle aktif.
- **Champions / Varieties / Badges:** tabel + form sederhana dengan field dwibahasa bila diperlukan.
- **Inquiry:** daftar dengan filter status & locale; halaman detail dengan tautan `wa.me` ke nomor pelanggan, item, total Rupiah, catatan, tombol ubah status + opsi sinkronisasi status koi.
- **Settings:** nomor WhatsApp divalidasi format E.164, pesan default ID/EN, header koleksi ID/EN, SEO default per locale, sosial media.
- **Media:** upload divalidasi (JPG/PNG/WebP, maks. 8 MB, min. 800×800, tidak menerima SVG), di-resize dan dikonversi server ke WebP/AVIF; tampilkan versi teroptimasi; logo transparan dikelola sebagai aset brand.
- Tema admin gelap selaras brand, menggunakan komponen UI internal (tanpa menambah library berat).

---

## 9. Keamanan, Performa, SEO, Aksesibilitas

### 9.1 Keamanan

- **Password:** Argon2id; kebijakan minimal 10 karakter; tidak ada password default di kode.
- **Sesi:** token acak 256-bit di cookie `httpOnly; Secure; SameSite=Lax; Path=/`; yang disimpan di DB hanya hash SHA-256; rotasi token saat login; kedaluwarsa 8 jam (idle) / 7 hari (remember me); logout menghapus sesi di DB.
- **Otorisasi:** cek role di setiap route admin (filter), bukan hanya di UI; `editor` tidak bisa mengubah settings/users.
- **CSRF:** token per sesi dikirim via header `X-CSRF-Token` untuk request non-GET admin + verifikasi `Origin`/`Referer`.
- **Rate limit:** global per IP, login (5 percobaan / 15 menit per IP+email), pembuatan inquiry (5 / 10 menit / IP), upload.
- **Input:** semua body/query/params divalidasi Zod; ukuran body dibatasi; ORM parameterized (tidak ada raw SQL tanpa binding).
- **Upload:** validasi MIME + magic bytes, batas ukuran, re-encode dengan Sharp (menghapus metadata/EXIF), nama file acak, tidak ada eksekusi file; SVG ditolak.
- **Header:** Helmet + konfigurasi cPanel/Apache — CSP ketat (whitelist domain gambar, WhatsApp, analytics), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`.
- **Konten:** React meng-escape output; deskripsi koi berupa teks biasa (bukan HTML mentah). Jika rich text ditambahkan nanti, sanitasi dengan allowlist.
- **Kebocoran data:** DTO eksplisit; field internal (`password_hash`, `deleted_at`) tidak pernah dikirim; nomor WhatsApp pelanggan hanya untuk admin.
- **Audit & backup:** audit log aksi admin; backup MySQL harian (retensi 7–30 hari) + backup mingguan offsite; uji restore sebelum launch.
- **Khusus cPanel:** file aplikasi, `.env`, dan folder upload berada di luar `public_html` (atau di direktori yang tidak dapat diakses langsung); hanya aset publik yang diekspos; direktori upload tidak mengeksekusi script; akses SSH/terminal memakai kunci yang aman; password database dan `SESSION_SECRET` dibuat acak dan kuat; `API_INTERNAL_URL` tidak diekspos sebagai endpoint publik tanpa proteksi; file `.git` tidak berada di dalam `public_html`.
- **Cookie di belakang proxy:** cookie sesi tidak menyetel atribut `Domain` (host-only) sehingga tetap first-party pada domain utama saat API diakses lewat rewrite `/api/*`; `trustProxy` di Fastify diaktifkan agar IP klien dan `Secure` terbaca benar.
- **Lain-lain:** dependency audit berkala, secret di environment (tidak masuk git), akses database produksi dibatasi, staging (jika ada) dilindungi password directory cPanel + `noindex`.

### 9.2 Performa

- Target Core Web Vitals: LCP < 2.5s (4G), CLS < 0.1, INP < 200ms.
- Hero image: `next/image` dengan `priority`, `fetchPriority="high"`, format AVIF/WebP, ukuran responsif; koi hero ditampilkan pada dimensi yang tepat agar tidak ada layout shift.
- Semua gambar produk memakai varian responsif (mis. 320/640/960/1280px) + `sizes` yang sesuai grid + blur placeholder.
- `next/font` untuk self-host font, `font-display: swap`, hanya memuat weight yang dipakai.
- Lazy load gambar di bawah fold, `dynamic import` untuk dialog admin yang berat, komponen client dibatasi ke area interaktif saja.
- Cache: API `Cache-Control` untuk endpoint publik (mis. `s-maxage`, `stale-while-revalidate`) + tag revalidasi Next.js; CDN di depan media.
- Budget awal: JS storefront first load wajar (< ±180 KB gzipped), Lighthouse Performance ≥ 90 desktop / ≥ 85 mobile.

### 9.3 SEO

- Metadata unik per halaman dan per locale; `generateMetadata` untuk detail koi.
- JSON-LD: `Organization` + `WebSite` di Home; `Product` + `Offer` (`priceCurrency: "IDR"`, `price` dalam Rupiah utuh) di detail koi; `BreadcrumbList`; `inLanguage` sesuai locale.
- `sitemap.xml` dinamis memuat pasangan URL ID & EN (Home, `/koi`, semua koi available/sold yang publik, champions, contact) dengan `xhtml:link` `hreflang`; `robots.txt` mengizinkan storefront, melarang `/admin` dan `/api`.
- URL bersih dan deskriptif; **ID default tanpa prefix**, **EN di `/en/...`**; canonical per locale; alternate `hreflang` `id`, `en`, `x-default` (ID); `<html lang="id">` atau `<html lang="en">`; Open Graph/Twitter card dengan `og:locale` dan gambar koi.
- Konten SSR sehingga crawler melihat daftar koi dan detail tanpa menunggu JavaScript, di kedua locale.
- 404 yang ramah dan terlokalisasi + redirect jika slug berubah (opsional tabel alias).
- Halaman admin dan halaman terautentikasi diberi `noindex`.

### 9.4 Aksesibilitas

- Struktur heading hierarkis (satu `h1` per halaman), landmark `header/nav/main/footer`.
- Alt text bermakna untuk foto koi (diisi admin, fallback dari nama + ukuran koi); gambar dekoratif `alt=""`.
- Kontras teks minimal 4.5:1 untuk teks normal; merah sebagai teks kecil diuji dan diganti `--brand-bright` bila belum lolos.
- Semua kontrol dapat diakses keyboard; drawer/dialog: focus trap, `Esc`, kembalikan fokus ke pemicu.
- Label eksplisit untuk input form; error diumumkan (`aria-live`), status tombol jelas.
- `prefers-reduced-motion` dihormati; target Lighthouse Accessibility ≥ 95.

---

## 10. Pengujian & Kriteria Penerimaan

### 10.1 Strategi Pengujian

| Jenis | Tools | Cakupan |
|---|---|---|
| Unit | Vitest | Service (harga IDR, filter, transisi status, pembentukan pesan WA ID/EN), validator Zod, helper `formatPrice`/`formatGender`/`formatStatus`, fallback lokalisasi |
| Integrasi API | Vitest + Fastify `inject` + MySQL test | Auth, CRUD koi, upload, filter/katalog, `locale=id|en` + fallback, inquiry per locale (termasuk koi sold → 409), rate limit |
| E2E | Playwright | Home → filter → detail → favorit → cart → inquiry → intercept redirect WhatsApp (ID & EN); language switcher mempertahankan path/query; alur admin login → CRUD koi → tampil di storefront; mobile menu |
| Visual regression | Playwright screenshot | Home `/en` dan `/` di 1440, 1024, 768, 390px dibandingkan baseline yang disetujui |
| Paritas terjemahan | Script CI | Semua kunci `messages/id.json` ada di `messages/en.json` dan sebaliknya; tidak ada teks UI hardcode |
| Manual | Checklist QA | Cross-browser (Chrome, Safari, Firefox, Edge), perangkat mobile nyata, uji keyboard |

### 10.2 Definition of Done

**Visual**
- [ ] Pada 1440px, tampilan **`/en`** (English) sesuai screenshot: susunan header, hero, trust badges, koleksi, kartu, dan floating WhatsApp, dengan logo transparan tampil bersih di latar gelap.
- [ ] Tampilan **`/`** (Indonesia default) memakai layout yang sama dengan padanan teks Indonesia yang disetujui; tidak ada judul/CTA yang pecah atau meluber.
- [ ] Warna, tipografi, glow, dan spacing mengikuti design token; tidak ada elemen pecah/overlap.
- [ ] Tampilan kedua locale rapi di 360–1920px, tanpa horizontal scroll.
- [ ] State hover, focus, active, loading, empty, error, sold/reserved tersedia.

**Fungsional**
- [ ] Home mengambil hero, badge, header koleksi, dan 4 koi unggulan dari API/CMS sesuai locale aktif.
- [ ] Bahasa default Indonesia di `/`; English di `/en`; language switcher berpindah bahasa pada halaman/filter yang sama dan preferensi tersimpan.
- [ ] Seluruh teks UI tersedia dalam ID dan EN; konten EN yang kosong jatuh ke teks ID; nama proper tetap konsisten.
- [ ] Filter `Semua/All`, `Sanke`, `Kohaku`, `Showa`, `Shiro Utsuri`, `Lainnya/Other` berfungsi di Home dan katalog, tersinkron dengan URL di katalog.
- [ ] Search, favorit, dan cart berfungsi; cart tervalidasi terhadap status koi terbaru; harga tampil dalam Rupiah (`Rp6.500.000` / `IDR 6,500,000`).
- [ ] Submit inquiry menyimpan data (termasuk locale dan snapshot harga Rupiah) ke DB lalu membuka WhatsApp dengan pesan sesuai bahasa aktif; fallback manual tersedia.
- [ ] Detail koi SSR dengan metadata dwibahasa, hreflang, & JSON-LD; koi terjual menonaktifkan pembelian.
- [ ] Admin dapat mengelola seluruh konten (ID & EN) tanpa akses database; perubahan tampil di storefront setelah revalidasi.
- [ ] Upload gambar tervalidasi, teroptimasi, dan tampil di beberapa ukuran.

**Non-fungsional & Deployment**
- [ ] TypeScript strict tanpa error; lint bersih; seluruh test lulus; build produksi sukses.
- [ ] Lighthouse: Performance ≥ 90 desktop / ≥ 85 mobile, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95 (diuji di `/` dan `/en`).
- [ ] Tidak ada kerentanan kritis pada checklist keamanan (auth, CSRF, upload, rate limit, header).
- [ ] **cPanel:** deploy via Git berhasil; dua Node.js app (`mrkoi-web`, `mrkoi-api`) berjalan; migrasi DB sukses; `https://<domain>/api/v1/health` OK; AutoSSL aktif; upload tersimpan di luar repo dan tetap ada setelah deploy ulang; admin dapat login.
- [ ] Rollback ke commit sebelumnya dapat dilakukan sesuai runbook.
- [ ] Backup database berhasil dibuat dan diuji restore.
- [ ] Dokumentasi: README setup lokal, `.env.example`, dokumen API (`/api/docs`), panduan admin, runbook deploy/rollback/restore cPanel.

---

## 11. Deployment & Operasional

### 11.1 Lingkungan Lokal (Windows + XAMPP) — dikerjakan sekarang

Semua pengembangan awal dilakukan di folder proyek ini: `F:\xampp\htdocs\mrkoi`.

1. Aktifkan MySQL/MariaDB dari XAMPP; buat database `mrkoi` dan user khusus (mis. `mrkoi_user`) melalui phpMyAdmin.
2. Pastikan Node.js LTS (target versi mayor yang sama dengan yang tersedia di cPanel, mis. Node 20 atau 22) dan Git terpasang. Package manager memakai **npm** bawaan Node (tanpa pnpm).
3. Dari root proyek jalankan `npm install` (npm workspaces memasang dependency `apps/web`, `apps/api`, `packages/*`).
4. Salin `.env.example` → `.env` pada `apps/api` dan `apps/web`; isi kredensial DB lokal, `SESSION_SECRET`, `REVALIDATE_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `STORAGE_PATH`, `API_INTERNAL_URL=http://localhost:4000`.
5. Jalankan migrasi + seeder: `npm run db:migrate` lalu `npm run db:seed`.
6. Jalankan `npm run dev` (paralel: web `http://localhost:3000`, api `http://localhost:4000`; rewrite Next.js meneruskan `/api/*` ke API).
7. Akses:
   - `http://localhost:3000` → **Indonesia (default)**
   - `http://localhost:3000/en` → **English**
   - `http://localhost:3000/admin` → Admin CMS (Bahasa Indonesia)
8. Inisialisasi Git lokal (`git init`, commit awal). `.gitignore` wajib mengecualikan `.env`, `node_modules`, `.next`, `dist`, `storage/uploads`, dan file build lain. Remote diarahkan ke repositori privat GitHub/Bitbucket (atau repo cPanel bila tersedia).

### 11.2 Hosting cPanel — dikerjakan nanti, deploy via Git

> **Prinsip:** lokal dulu sampai seluruh fitur dan konten siap; cPanel baru dipakai saat deploy. Meski begitu, **prasyarat cPanel wajib dicek sejak Tahap 0** agar arsitektur tidak perlu diubah di akhir.

#### 11.2.1 Prasyarat cPanel yang Harus Diverifikasi

| # | Kebutuhan | Cara cek | Jika tidak tersedia |
|---|---|---|---|
| 1 | Node.js Selector / Application Manager dengan Node.js LTS (target Node 20/22) | Menu cPanel → Setup Node.js App / Application Manager | Minta hosting upgrade / gunakan VPS; Node versi lama tidak didukung Next.js terbaru |
| 2 | Dua aplikasi Node.js (domain utama + subdomain `api`) atau kemampuan setara | Coba buat 2 aplikasi / subdomain | Gabung ke satu proses Node (lebih rumit) atau VPS |
| 3 | Git Version Control (clone/pull repo privat, `.cpanel.yml`) | Menu cPanel → Git Version Control | Clone manual via SSH/Terminal, atau VPS |
| 4 | SSH/Terminal atau minimal kemampuan menjalankan `npm ci`, build, migrasi | Menu cPanel → Terminal / SSH Access | Build artifact di GitHub Actions, cPanel hanya pull & restart |
| 5 | MySQL database + user | Menu cPanel → MySQL Databases | Tidak bisa lanjut di cPanel tersebut |
| 6 | AutoSSL untuk domain & subdomain | Menu cPanel → SSL/TLS Status | Gunakan SSL berbayar/Let's Encrypt manual |
| 7 | Resource CPU/RAM cukup untuk build Next.js | Tanya hosting / uji build di staging | Build di CI, deploy artifact |
| 8 | Akses untuk mengatur environment variables aplikasi | Node.js Selector / file `.env` di luar `public_html` | Sesuaikan dengan fitur hosting |

Jika poin 1–3 tidak terpenuhi, cPanel tersebut tidak cocok untuk arsitektur Next.js + Fastify; rencana fallback-nya adalah VPS/hosting Node.js lain tanpa mengubah kode aplikasi.

#### 11.2.2 Topologi di cPanel

- **Aplikasi `mrkoi-web` (Next.js):** dipasang pada domain utama (atau addon domain) melalui Node.js Selector/Application Manager. Application root mengarah ke kode `apps/web` (hasil build produksi), startup file Passenger-compatible `server.cjs` (dibangun dari `server.ts`) yang membaca `process.env.PORT`.
- **Aplikasi `mrkoi-api` (Fastify):** dipasang pada subdomain `api.<domain>` (mis. `api.mrkoi.com`). Application root mengarah ke `apps/api`, startup file `dist/server.js`; Fastify mendengarkan `process.env.PORT` pada host `0.0.0.0` sesuai Passenger.
- **Jika Node.js Selector tidak cocok dengan struktur monorepo:** `.cpanel.yml` (atau CI) menyalin hasil build mandiri ke application root terpisah — mis. `/home/<cpuser>/apps/mrkoi-web` dan `/home/<cpuser>/apps/mrkoi-api` — sedangkan source repo tetap satu monorepo. Ini ditentukan setelah verifikasi Tahap 0.
- **Routing request:** browser memanggil `https://<domain>/api/v1/...` (origin yang sama) → rewrite Next.js (`/api/:path*` → `${API_INTERNAL_URL}/api/:path*`) meneruskan ke `API_INTERNAL_URL=https://api.<domain>` → Fastify. Server Component juga memanggil `API_INTERNAL_URL`. Subdomain API tidak untuk diindeks mesin pencari.
- **Cookie sesi:** host-only (tanpa atribut `Domain`) di domain utama karena browser selalu lewat origin utama; Fastify mengaktifkan `trustProxy`.
- **Database:** dibuat lewat MySQL Databases cPanel, mis. `cpuser_mrkoi` + user `cpuser_mrkoi`; `DATABASE_URL` produksi memakai host `localhost`.
- **Penyimpanan upload:** folder `/home/<cpuser>/mrkoi-storage/uploads` **di luar repo dan di luar `public_html`**; API mengaksesnya lewat `STORAGE_PATH` dan menyajikan media melalui route `/uploads/*` (dengan cache header) atau object storage R2 bila tersedia. Dengan begitu upload tidak hilang saat deploy ulang.
- **Environment:** semua secret (`DATABASE_URL`, `SESSION_SECRET`, `REVALIDATE_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `API_INTERNAL_URL`, `STORAGE_PATH`) disimpan di environment cPanel atau file `.env` di luar `public_html`; tidak pernah di-commit ke Git.
- **HTTPS:** AutoSSL untuk domain utama dan subdomain API; redirect paksa HTTP → HTTPS.

#### 11.2.3 Alur Git Push → Deploy cPanel

1. **Remote utama:** repo privat di GitHub/Bitbucket. Dari lokal: `git push origin main`.
2. **Clone di cPanel:** menu **Git Version Control → Create** untuk meng-clone repo ke `/home/<cpuser>/repos/mrkoi` (di luar `public_html`). Jika hosting mengizinkan remote Git langsung ke cPanel via SSH, alur push langsung dapat dipakai; jika tidak, cPanel melakukan **Pull / Deploy HEAD Commit** dari repo utama.
3. **Konfigurasi `.cpanel.yml`** di root repo (disiapkan pada tahap deploy). Ilustrasi:

```yaml
---
deployment:
  tasks:
    - export REPOPATH=/home/<cpuser>/repos/mrkoi
    - cd $REPOPATH
    - npm ci
    - npm run build
    - npm run db:migrate
```

   Setelah tugas selesai, restart aplikasi lewat tombol **Restart** di Node.js Selector atau `touch tmp/restart.txt` pada application root masing-masing (Passenger). Path dan perintah final disesuaikan dengan hasil verifikasi cPanel.

4. **Jika build di cPanel terlalu berat:** GitHub Actions menjalankan install, typecheck, test, dan build; hasil build (`apps/web` siap jalan + `apps/api/dist` + production dependencies) dipublikasikan ke branch/artefak deploy; cPanel menarik branch deploy dan `.cpanel.yml` hanya menyalin artefak, menjalankan migrasi, dan restart.
5. **Deploy pertama:** buat database & user, isi environment, jalankan migrasi, buat akun admin via seeder (`ADMIN_EMAIL`/`ADMIN_PASSWORD` produksi), aktifkan AutoSSL, lalu smoke test: `/api/v1/health`, Home ID & EN, detail koi, upload gambar, login admin, inquiry → WhatsApp.
6. **Deploy berikutnya:** `git push` → cPanel Pull/Deploy → `npm ci` + build + migrasi + restart → smoke test otomatis/manual. Target perubahan tampil di storefront setelah revalidasi.
7. **Rollback:** deploy ulang commit/tag stabil sebelumnya melalui Git Version Control; migrasi database dibuat backward-compatible (hindari drop kolom langsung) dan backup diambil sebelum migrasi besar.

#### 11.2.4 Operasional, Backup, dan Monitoring cPanel

- **Backup:** aktifkan cPanel Backup Wizard/cron harian `mysqldump` untuk database + arsip folder upload; simpan salinan offsite (Google Drive/S3/R2) dengan retensi 7–30 hari; uji restore sebelum go-live dan berkala.
- **Monitoring:** uptime check eksternal ke `https://<domain>/api/v1/health` dan homepage; pantau error log cPanel + log Pino; alert ke email/WhatsApp; Sentry opsional.
- **Staging:** bila tersedia, subdomain `staging.<domain>` dengan database terpisah dan proteksi Directory Privacy + `noindex`; bila tidak, review dilakukan lokal dan deploy produksi dijadwalkan dengan backup sebelum rilis.
- **Email transaksional:** belum diperlukan di MVP; disiapkan di Fase 2 untuk reset password/notifikasi.
- **Keamanan tambahan:** pastikan `.git`, `.env`, `storage`, dan file konfigurasi tidak dapat diakses dari web; nonaktifkan directory listing; batasi akses `/api/docs` di produksi.

---

## 12. Rencana Implementasi & Estimasi

Estimasi untuk **1 developer full-stack berpengalaman**: **± 28–40 hari kerja (6–8 minggu)**; dengan 2 developer (FE & BE paralel setelah fondasi) sekitar 4–5 minggu. Angka bersifat indikatif dan bergantung pada kesiapan aset, verifikasi fitur cPanel, serta jumlah revisi.

| Tahap | Durasi indikatif | Output utama |
|---|---|---|
| 0. Discovery, aset & verifikasi cPanel | 2–4 hari | Scope final, cek prasyarat cPanel (Node.js, 2 app, Git, MySQL, SSH), aset terkumpul (logo transparan, koi hero, foto), repo Git & data harga IDR |
| 1. Fondasi & design system | 3–5 hari | Monorepo npm workspaces, lint/typecheck/test/CI, koneksi DB, migrasi awal, scaffold `next-intl` (ID/EN), design token, skeleton layout + logo transparan |
| 2. Backend inti | 5–7 hari | Auth + session, CRUD koi & master data, upload media, endpoint publik ber-locale, IDR, inquiry + WA link ID/EN, OpenAPI, seeder dwibahasa |
| 3. Storefront | 7–9 hari | Home pixel-match (`/en`) & padanan Indonesia (`/`), language switcher, katalog/filter, detail, champions, contact, favorites, search, cart + alur WA, responsive |
| 4. Admin CMS | 4–6 hari | Dashboard, form koi + manajemen foto, form dwibahasa hero/variety/badges/champions, inquiry, settings, optimasi upload |
| 5. QA & polish | 4–5 hari | Unit/integration/E2E, paritas terjemahan, visual regression dua locale, Lighthouse, accessibility, security review, konten final |
| 6. Launch & handover (cPanel via Git) | 3–4 hari | Setup Git Version Control + 2 Node.js app + MySQL + AutoSSL, migrasi & seeder, deploy via Git, backup + uji restore, monitoring, pelatihan admin, dokumentasi |
| **Total** | **± 28–40 hari kerja (6–8 minggu)** | Website live di cPanel dan dapat dikelola tim |

### Urutan Pengerjaan (Milestone)

1. **M0 — Prasyarat siap:** repo Git aktif, fitur cPanel terverifikasi, file logo transparan & aset visual terkumpul, nomor WhatsApp dan daftar harga Rupiah resmi tersedia.
2. **M1 — Fondasi hijau:** `npm run dev` jalan, DB termigrasi, `/api/v1/health` OK, skeleton layout dengan logo transparan, routing locale ID/EN dasar, CI lulus.
3. **M2 — API lengkap:** semua endpoint publik & admin teruji, dukungan `locale=id|en` + fallback, nominal IDR, seeder dwibahasa tersedia.
4. **M3 — Home pixel-match:** `/en` sesuai screenshot, `/` padanan Indonesia default, language switcher berfungsi, header/hero/badges/koleksi/kartu/floating WA responsif dan terhubung API.
5. **M4 — Transaksi:** detail koi, favorit, search, cart, inquiry tersimpan (locale + harga Rupiah), redirect WhatsApp berbahasa sesuai pilihan.
6. **M5 — Admin siap pakai:** seluruh konten (ID & EN) dapat dikelola; upload gambar teroptimasi; revalidasi bekerja.
7. **M6 — Siap rilis & deploy cPanel:** QA checklist lulus, review lokal/staging disetujui, deploy ke cPanel via Git, AutoSSL aktif, backup + uji restore, monitoring aktif.

---

## 13. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Logo transparan sudah ada, tetapi gambar koi hero & foto produk belum tersedia | Tidak bisa "persis" dengan screenshot | Placeholder sementara di Tahap 0; jadwalkan foto/retouch; logo asli langsung dipakai |
| Screenshot hanya menampilkan Home desktop versi English | Bagian lain atau versi Indonesia bisa salah ekspektasi | Baseline `/en` = screenshot; naskah ID default disetujui di awal; desain footer, mobile, detail, admin disetujui sebelum coding |
| Teks Indonesia lebih panjang dan merusak layout hero/kartu | Tampilan tidak rapi di `/` | Review visual kedua locale; gunakan `clamp()`, line-height, dan lebar kolom yang diuji; naskah ID final disepakati |
| Konten English belum lengkap | Halaman EN terasa kosong/campur | Fallback otomatis ke `id`; admin menandai field EN kosong; prioritas terjemahan untuk hero, header koleksi, tombol, deskripsi koi unggulan |
| Perbedaan font/logo | Tampilan terasa berbeda | Barlow Condensed + Inter (atau font brand asli); logo memakai file transparan resmi; sesuaikan ukuran/clear space |
| Gambar besar memperlambat halaman | LCP buruk, bounce naik | Sharp/AVIF/WebP, responsive sizes, preload hero, CDN/object storage, budget performa |
| cPanel tidak mendukung Node.js LTS, dua aplikasi Node, atau Git deploy | Deploy gagal | Verifikasi prasyarat di Tahap 0 (Bagian 11.2.1); fallback: build artifact via CI, satu proses Node, atau pindah ke VPS tanpa ubah kode |
| Build Next.js terlalu berat untuk resource cPanel | Deploy/build gagal | Build di GitHub Actions, deploy artifact; atau minta resource memadai; uji build di staging sebelum go-live |
| Versi Node.js lokal berbeda dengan cPanel | Aplikasi berjalan beda saat deploy | Samakan versi mayor (target Node 20/22) sejak Tahap 0; kunci `engines` di `package.json` |
| Upload gambar hilang saat deploy ulang | Konten rusak | Simpan upload di luar repo dan `public_html` (atau R2), backup harian, uji restore |
| Double-sale karena pembayaran manual via WA | Dua pembeli merasa memiliki koi yang sama | Status reserved/sold, validasi ulang saat inquiry, transaksi DB, admin konfirmasi cepat; payment + auto-reserve di Fase 2 |
| Popup WhatsApp diblokir / pengguna tanpa WhatsApp | Lead hilang | Simpan inquiry di DB sebelum redirect; tampilkan tombol buka ulang & salin pesan; kontak alternatif |
| Spam inquiry | Data kotor | Rate limit, honeypot, validasi, opsional Turnstile |
| Perubahan konten tidak langsung tampil | Admin bingung | On-demand revalidation kedua locale + indikator "last updated"; dokumentasi di panduan admin |
| Celah keamanan admin | Konten/data rusak | Checklist keamanan, dependency audit, least privilege, `.env` & storage di luar `public_html`, backup teruji |
| Hak cipta aset referensi | Masalah legal | Pastikan logo, foto, dan font memiliki izin pemilik; jangan menyalin aset pihak ketiga tanpa hak |

---

## 14. Langkah Berikutnya

1. **Keputusan utama sudah final** (Bagian 2.3): checkout WhatsApp, Rupiah, Indonesia default + English opsional, logo transparan, lokal dulu lalu cPanel via Git.
2. **Lengkapi bahan** sesuai checklist Bagian 3.6: file logo transparan, gambar koi hero, 4 foto produk, daftar harga Rupiah resmi, nomor WhatsApp, konten EN opsional, domain & akses cPanel.
3. **Verifikasi fitur cPanel** (Bagian 11.2.1) agar strategi deploy via Git tidak berubah di tengah jalan.
4. **Scaffold repositori** `apps/web`, `apps/api`, `packages/contracts` dengan npm workspaces dan mulai Milestone 0–1 di folder proyek ini.
5. **Review Home** `/en` (pixel-match screenshot) dan `/` (Indonesia default) di 1440px serta mobile, lalu lanjut ke detail, cart/WA, dan admin.
6. **Deploy ke cPanel via Git** setelah QA lulus: dua Node.js app, MySQL cPanel, AutoSSL, migrasi, backup, monitoring, pelatihan admin.

---

*Dokumen ini adalah blueprint kerja (Revisi 1.1, 21 Desember 2026). Setiap perubahan scope setelah disetujui dicatat sebagai revisi dengan dampak pada timeline.*
