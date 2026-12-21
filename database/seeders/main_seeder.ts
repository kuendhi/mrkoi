import { BaseSeeder } from '@adonisjs/lucid/seeders'
import env from '#start/env'
import User from '#models/user'
import Variety from '#models/variety'
import Setting from '#models/setting'
import Banner from '#models/banner'
import Koi from '#models/koi'
import Product from '#models/product'
import Champion from '#models/champion'
import { DateTime } from 'luxon'

export default class MainSeeder extends BaseSeeder {
  async run() {
    const adminEmail = env.get('ADMIN_EMAIL') ?? 'admin@mrkoiblitar.com'
    const adminPassword = env.get('ADMIN_PASSWORD') ?? 'katakunci1234'

    await User.updateOrCreate(
      { username: 'admin' },
      {
        fullName: 'Pemilik MR KOI Blitar',
        username: 'admin',
        email: adminEmail,
        password: adminPassword,
        role: 'super_admin',
        isActive: true,
      }
    )

    await User.updateOrCreate(
      { username: 'ai' },
      {
        fullName: 'AI Assistant MR KOI',
        username: 'ai',
        email: 'ai@mrkoiblitar.com',
        password: 'katakunci1234',
        role: 'super_admin',
        isActive: true,
      }
    )

    const varietiesData = [
      // A - GOSANKE
      {
        name: 'Kohaku',
        slug: 'kohaku',
        category: 'A - GOSANKE',
        showInFilter: true,
        sortOrder: 1,
        isActive: true,
      },
      {
        name: 'Showa Sanshoku',
        slug: 'showa',
        category: 'A - GOSANKE',
        showInFilter: true,
        sortOrder: 2,
        isActive: true,
      },
      {
        name: 'Taisho Sanshoku',
        slug: 'sanke',
        category: 'A - GOSANKE',
        showInFilter: true,
        sortOrder: 3,
        isActive: true,
      },
      // B - MELATI
      {
        name: 'Shiro Utsuri',
        slug: 'shiro-utsuri',
        category: 'B - MELATI',
        showInFilter: true,
        sortOrder: 4,
        isActive: true,
      },
      {
        name: 'Goshiki',
        slug: 'goshiki',
        category: 'B - MELATI',
        showInFilter: false,
        sortOrder: 5,
        isActive: true,
      },
      {
        name: 'Koromo',
        slug: 'koromo',
        category: 'B - MELATI',
        showInFilter: false,
        sortOrder: 6,
        isActive: true,
      },
      {
        name: 'Kujaku',
        slug: 'kujaku',
        category: 'B - MELATI',
        showInFilter: false,
        sortOrder: 7,
        isActive: true,
      },
      {
        name: 'Kin Ginrin A',
        slug: 'kin-ginrin-a',
        category: 'B - MELATI',
        showInFilter: false,
        sortOrder: 8,
        isActive: true,
      },
      {
        name: 'Ochiba',
        slug: 'ochiba',
        category: 'B - MELATI',
        showInFilter: false,
        sortOrder: 9,
        isActive: true,
      },
      // C - ANGGREK
      {
        name: 'Tancho',
        slug: 'tancho',
        category: 'C - ANGGREK',
        showInFilter: true,
        sortOrder: 10,
        isActive: true,
      },
      {
        name: 'Kin Ginrin B',
        slug: 'kin-ginrin-b',
        category: 'C - ANGGREK',
        showInFilter: false,
        sortOrder: 11,
        isActive: true,
      },
      {
        name: 'Hikari Moyomono',
        slug: 'hikari-moyomono',
        category: 'C - ANGGREK',
        showInFilter: false,
        sortOrder: 12,
        isActive: true,
      },
      {
        name: 'Kawarimono A',
        slug: 'kawarimono-a',
        category: 'C - ANGGREK',
        showInFilter: false,
        sortOrder: 13,
        isActive: true,
      },
      {
        name: 'Doitsu A',
        slug: 'doitsu-a',
        category: 'C - ANGGREK',
        showInFilter: false,
        sortOrder: 14,
        isActive: true,
      },
      // D - CEMPAKA
      {
        name: 'Asagi',
        slug: 'asagi',
        category: 'D - CEMPAKA',
        showInFilter: false,
        sortOrder: 15,
        isActive: true,
      },
      {
        name: 'Shusui',
        slug: 'shusui',
        category: 'D - CEMPAKA',
        showInFilter: false,
        sortOrder: 16,
        isActive: true,
      },
      {
        name: 'Bekko',
        slug: 'bekko',
        category: 'D - CEMPAKA',
        showInFilter: false,
        sortOrder: 17,
        isActive: true,
      },
      {
        name: 'Hi/Ki Utsuri',
        slug: 'hi-ki-utsuri',
        category: 'D - CEMPAKA',
        showInFilter: false,
        sortOrder: 18,
        isActive: true,
      },
      {
        name: 'Doitsu B',
        slug: 'doitsu-b',
        category: 'D - CEMPAKA',
        showInFilter: false,
        sortOrder: 19,
        isActive: true,
      },
      {
        name: 'Hikari Utsurimono',
        slug: 'hikari-utsurimono',
        category: 'D - CEMPAKA',
        showInFilter: false,
        sortOrder: 20,
        isActive: true,
      },
      // E - KAMBOJA
      {
        name: 'Hikari Mujimono',
        slug: 'hikari-mujimono',
        category: 'E - KAMBOJA',
        showInFilter: false,
        sortOrder: 21,
        isActive: true,
      },
      {
        name: 'Kawarimono B',
        slug: 'kawarimono-b',
        category: 'E - KAMBOJA',
        showInFilter: false,
        sortOrder: 22,
        isActive: true,
      },
      {
        name: 'Kin Ginrin C',
        slug: 'kin-ginrin-c',
        category: 'E - KAMBOJA',
        showInFilter: false,
        sortOrder: 23,
        isActive: true,
      },
      {
        name: 'Doitsu C',
        slug: 'doitsu-c',
        category: 'E - KAMBOJA',
        showInFilter: false,
        sortOrder: 24,
        isActive: true,
      },
    ]

    for (const item of varietiesData) {
      await Variety.updateOrCreate({ slug: item.slug }, item)
    }

    const sanke = await Variety.findByOrFail('slug', 'sanke')
    const kohaku = await Variety.findByOrFail('slug', 'kohaku')
    const showa = await Variety.findByOrFail('slug', 'showa')
    const shiro = await Variety.findByOrFail('slug', 'shiro-utsuri')
    const tancho = await Variety.findByOrFail('slug', 'tancho')

    const settingsData = [
      { key: 'whatsapp_number', group: 'contact', value: '6281235693981' },
      { key: 'default_currency', group: 'general', value: 'IDR' },
      { key: 'site_title', group: 'seo', value: 'MR KOI Blitar — Katalog Koi Premium' },
      {
        key: 'seo_description',
        group: 'seo',
        value:
          'Katalog resmi MR KOI Blitar. Koi pilihan berkualitas kontes langsung dari breeder Blitar, Jawa Timur, siap kirim ke seluruh Indonesia dan mancanegara.',
      },
      {
        key: 'whatsapp_template',
        group: 'contact',
        value:
          'Halo MR KOI Blitar, saya tertarik dengan koi berikut:\n\n{items}\nSubtotal: {subtotal}\n\nMohon info ketersediaan & estimasi ongkir.',
      },
    ]

    for (const s of settingsData) {
      await Setting.updateOrCreate({ key: s.key }, s)
    }

    await Banner.updateOrCreate(
      { placement: 'hero', sortOrder: 1 },
      {
        placement: 'hero',
        eyebrow: 'KOLEKSI JUARA',
        title: 'JUNIOR 1st CHAMPION',
        subtitle: 'Koi pilihan berkualitas kontes langsung dari kolam Blitar.',
        eventName: 'ASEAN KOI SHOW 2023',
        eventLocation: 'MALAYSIA',
        koiLabel: 'Taisho Sansoku',
        koiSizeLabel: '35cm',
        originLine: 'Breeder dari Blitar, Jawa Timur, Indonesia',
        ctaLabel: 'Lihat Koi Tersedia',
        ctaUrl: '/available-koi',
        isActive: true,
        sortOrder: 1,
      }
    )

    const koiSeed = [
      {
        code: 'MRK-001',
        slug: 'taisho-sansoku-35cm-mrk001',
        name: 'Taisho Sansoku',
        varietyId: sanke.id,
        sizeCm: '35.0',
        sex: 'female' as const,
        ageMonths: 14,
        breeder: 'MR KOI BLITAR',
        bloodline: 'Blitar Selection',
        priceAmount: 6500000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        isChampion: true,
        showWhenSold: true,
        description: '[Contoh] Taisho Sansoku pola seimbang, sumi tegas, kualitas kontes.',
        publishedAt: DateTime.utc(),
      },
      {
        code: 'MRK-002',
        slug: 'kohaku-32cm-mrk002',
        name: 'Kohaku',
        varietyId: kohaku.id,
        sizeCm: '32.0',
        sex: 'male' as const,
        ageMonths: 12,
        breeder: 'MR KOI BLITAR',
        bloodline: 'Blitar Selection',
        priceAmount: 4800000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        isChampion: false,
        showWhenSold: true,
        description: '[Contoh] Kohaku merah pekat dengan shiroji bersih.',
        publishedAt: DateTime.utc(),
      },
      {
        code: 'MRK-003',
        slug: 'showa-30cm-mrk003',
        name: 'Showa',
        varietyId: showa.id,
        sizeCm: '30.0',
        sex: 'male' as const,
        ageMonths: 11,
        breeder: 'MR KOI BLITAR',
        bloodline: 'Blitar Selection',
        priceAmount: 6500000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        isChampion: false,
        showWhenSold: true,
        description: '[Contoh] Showa dengan komposisi hi, sumi, dan shiro seimbang.',
        publishedAt: DateTime.utc(),
      },
      {
        code: 'MRK-004',
        slug: 'shiro-utsuri-28cm-mrk004',
        name: 'Shiro Utsuri',
        varietyId: shiro.id,
        sizeCm: '28.0',
        sex: 'female' as const,
        ageMonths: 10,
        breeder: 'MR KOI BLITAR',
        bloodline: 'Blitar Selection',
        priceAmount: 9200000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        isChampion: false,
        showWhenSold: true,
        description: '[Contoh] Shiro Utsuri kontras hitam-putih tajam.',
        publishedAt: DateTime.utc(),
      },
      {
        code: 'MRK-005',
        slug: 'tancho-kohaku-34cm-mrk005',
        name: 'Tancho Kohaku',
        varietyId: tancho.id,
        sizeCm: '34.0',
        sex: 'female' as const,
        ageMonths: 13,
        breeder: 'MR KOI BLITAR',
        bloodline: 'Blitar Selection',
        priceAmount: 7500000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: false,
        isChampion: false,
        showWhenSold: true,
        description: '[Contoh] Tancho dengan bulatan hi simetris di kepala.',
        publishedAt: DateTime.utc(),
      },
    ]

    for (const k of koiSeed) {
      await Koi.updateOrCreate({ code: k.code }, k)
    }

    const championKoi = await Koi.findByOrFail('code', 'MRK-001')
    await Champion.updateOrCreate(
      { eventName: 'ASEAN KOI SHOW 2023', title: 'Junior Champion 1st' },
      {
        koiId: championKoi.id,
        title: 'Junior Champion 1st',
        eventName: 'ASEAN KOI SHOW 2023',
        year: 2023,
        location: 'Malaysia',
        description: '[Contoh] Juara 1 kelas Junior pada ASEAN Koi Show 2023 di Malaysia.',
        sortOrder: 1,
      }
    )

    const productsSeed = [
      {
        code: 'PKN-001',
        slug: 'hikari-wheat-germ-5kg',
        name: 'Hikari Wheat Germ Floating 5kg',
        category: 'pakan' as const,
        brand: 'Hikari',
        unitLabel: '5 kg',
        stock: 15,
        priceAmount: 650000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        description:
          '[Simulasi] Pakan koi premium mudah cerna untuk pertumbuhan optimal dan menjaga kualitas air.',
      },
      {
        code: 'PKN-002',
        slug: 'takari-koi-color-1kg',
        name: 'Takari Koi Color Enhancer 1kg',
        category: 'pakan' as const,
        brand: 'Takari',
        unitLabel: '1 kg',
        stock: 30,
        priceAmount: 85000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: false,
        description:
          '[Simulasi] Pelet pakan harian dengan spirulina untuk mencerahkan warna merah dan putih koi.',
      },
      {
        code: 'OBT-001',
        slug: 'elbayou-obat-jamur-koi-50gr',
        name: 'Elbayou Obat Jamur & Luka Koi',
        category: 'obat' as const,
        brand: 'Nippon Pet',
        unitLabel: '50 gr',
        stock: 20,
        priceAmount: 120000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        description:
          '[Simulasi] Obat karantina ampuh untuk mengatasi jamur, borok, fin rot, dan infeksi bakteri pada koi.',
      },
      {
        code: 'OBT-002',
        slug: 'dimilin-anti-kutu-kolam-100gr',
        name: 'Dimilin Anti Kutu & Parasit Kolam',
        category: 'obat' as const,
        brand: 'Sakaime',
        unitLabel: '100 gr',
        stock: 12,
        priceAmount: 145000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: false,
        description:
          '[Simulasi] Pembasmi kutu jarum (Lernaea) dan kutu bulat (Argulus) aman untuk kolam koi.',
      },
      {
        code: 'AKS-001',
        slug: 'seser-koi-bulat-50cm',
        name: 'Seser Koi Bulat Premium 50cm',
        category: 'aksesoris' as const,
        brand: 'MR KOI Gear',
        unitLabel: '1 pcs (50 cm)',
        stock: 8,
        priceAmount: 275000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: true,
        description:
          '[Simulasi] Serokan / seser jaring halus anti-lecet dengan gagang aluminium ringan dan kokoh.',
      },
      {
        code: 'AKS-002',
        slug: 'bak-ukur-koi-80cm',
        name: 'Bak Ukur Koi Fiberglass 80cm',
        category: 'aksesoris' as const,
        brand: 'MR KOI Gear',
        unitLabel: '80 cm',
        stock: 5,
        priceAmount: 490000,
        priceCurrency: 'IDR',
        status: 'available' as const,
        isFeatured: false,
        description:
          '[Simulasi] Bak ukur fiberglass biru standar kontes dengan skala centimeter jelas untuk foto dan ukur koi.',
      },
    ]

    for (const p of productsSeed) {
      await Product.updateOrCreate({ code: p.code }, p)
    }
  }
}
