import { BaseSeeder } from '@adonisjs/lucid/seeders'
import env from '#start/env'
import User from '#models/user'
import Variety from '#models/variety'
import Setting from '#models/setting'
import Banner from '#models/banner'
import Koi from '#models/koi'
import Champion from '#models/champion'
import { DateTime } from 'luxon'

export default class MainSeeder extends BaseSeeder {
  async run() {
    const adminEmail = env.get('ADMIN_EMAIL') ?? 'admin@mrkoiblitar.com'
    const adminPassword = env.get('ADMIN_PASSWORD') ?? 'AdminMrKoi2026!'

    await User.updateOrCreate(
      { email: adminEmail },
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
      { name: 'Sanke', slug: 'sanke', showInFilter: true, sortOrder: 1, isActive: true },
      { name: 'Kohaku', slug: 'kohaku', showInFilter: true, sortOrder: 2, isActive: true },
      { name: 'Showa', slug: 'showa', showInFilter: true, sortOrder: 3, isActive: true },
      {
        name: 'Shiro Utsuri',
        slug: 'shiro-utsuri',
        showInFilter: true,
        sortOrder: 4,
        isActive: true,
      },
      { name: 'Tancho', slug: 'tancho', showInFilter: false, sortOrder: 5, isActive: true },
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
      { key: 'whatsapp_number', group: 'contact', value: '6285646555212' },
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
  }
}
