import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import AboutPhoto from '#models/about_photo'
import Setting from '#models/setting'

export type BreederProfileData = {
  eyebrow: string
  titlePrefix: string
  titleHighlight: string
  description: string
  card1Title: string
  card1Desc: string
  card2Title: string
  card2Desc: string
  card3Title: string
  card3Desc: string
  ctaLabel: string
  ctaUrl: string
  galleryTitle: string
  gallerySubtitle: string
}

export const DEFAULT_BREEDER_PROFILE: BreederProfileData = {
  eyebrow: 'PROFIL BREEDER',
  titlePrefix: 'Tentang',
  titleHighlight: 'MR KOI Blitar',
  description:
    'MR KOI Blitar adalah breeder dan penjual ikan koi pilihan dari Blitar, Jawa Timur, Indonesia. Setiap koi diseleksi berdasarkan pola, kualitas warna, bentuk tubuh, dan kesehatan sebelum ditawarkan melalui katalog resmi kami.',
  card1Title: 'Seleksi Ketat',
  card1Desc: 'Koi dikarantina dan dipantau kesehatannya sebelum siap dikirim ke pembeli.',
  card2Title: 'Pengemasan Aman',
  card2Desc:
    'Konfirmasi ongkir, karantina, dan jadwal kirim dilakukan langsung bersama tim kami lewat WhatsApp.',
  card3Title: 'Kualitas Kontes',
  card3Desc: 'Tersedia pilihan koi hobi hingga kualitas kontes dari berbagai varietas favorit.',
  ctaLabel: 'Lihat Katalog Koi Tersedia →',
  ctaUrl: '/available-koi',
  galleryTitle: 'Galeri Foto Kegiatan',
  gallerySubtitle:
    'Dokumentasi panen kolam, seleksi koi, kontes, dan aktivitas harian MR KOI Blitar.',
}

const SETTING_KEY = 'breeder_profile'

export async function ensureAboutPhotosTable() {
  const exists = await db.connection().schema.hasTable('about_photos')
  if (exists) return

  await db.connection().schema.createTable('about_photos', (table) => {
    table.increments('id').notNullable()
    table.string('image_path', 500).notNullable()
    table.string('caption', 500).nullable()
    table.integer('sort_order').unsigned().notNullable().defaultTo(0)
    table.timestamp('created_at').notNullable().defaultTo(db.connection().getWriteClient().fn.now())
    table.timestamp('updated_at').nullable()
    table.timestamp('deleted_at').nullable()
  })
}

export default class AboutService {
  async getProfile(): Promise<BreederProfileData> {
    const row = await Setting.findBy('key', SETTING_KEY)
    if (!row?.value) return { ...DEFAULT_BREEDER_PROFILE }
    try {
      const parsed = JSON.parse(row.value) as Partial<BreederProfileData>
      return { ...DEFAULT_BREEDER_PROFILE, ...parsed }
    } catch {
      return { ...DEFAULT_BREEDER_PROFILE }
    }
  }

  async saveProfile(data: Partial<BreederProfileData>) {
    const current = await this.getProfile()
    const merged: BreederProfileData = {
      ...current,
      ...Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
      ),
    } as BreederProfileData

    await Setting.updateOrCreate({ key: SETTING_KEY }, { value: JSON.stringify(merged) })
    return merged
  }

  async listPhotosPaginated(offset = 0, limit = 5) {
    await ensureAboutPhotosTable()
    const safeOffset = Math.max(0, offset)
    const safeLimit = Math.min(20, Math.max(1, limit))

    const [rows, countRow] = await Promise.all([
      AboutPhoto.query()
        .whereNull('deleted_at')
        .orderBy('sort_order', 'asc')
        .orderBy('id', 'desc')
        .offset(safeOffset)
        .limit(safeLimit),
      AboutPhoto.query().whereNull('deleted_at').count('* as total').first(),
    ])

    const total = Number((countRow?.$extras as { total?: number | string } | undefined)?.total ?? 0)
    return {
      items: rows.map((r) => ({
        id: r.id,
        imagePath: r.imagePath,
        caption: r.caption ?? '',
      })),
      total,
      hasMore: safeOffset + rows.length < total,
    }
  }

  async listAllPhotos() {
    await ensureAboutPhotosTable()
    const rows = await AboutPhoto.query()
      .whereNull('deleted_at')
      .orderBy('sort_order', 'asc')
      .orderBy('id', 'desc')

    return rows.map((r) => ({
      id: r.id,
      imagePath: r.imagePath,
      caption: r.caption ?? '',
    }))
  }

  async addPhoto(imagePath: string, caption?: string | null) {
    await ensureAboutPhotosTable()
    return AboutPhoto.create({
      imagePath,
      caption: caption?.trim() || null,
      sortOrder: 0,
    })
  }

  async updateCaption(id: number, caption: string) {
    await ensureAboutPhotosTable()
    const row = await AboutPhoto.query().where('id', id).whereNull('deleted_at').firstOrFail()
    row.caption = caption.trim() || null
    await row.save()
    return row
  }

  async softDeletePhoto(id: number) {
    await ensureAboutPhotosTable()
    const row = await AboutPhoto.query().where('id', id).whereNull('deleted_at').firstOrFail()
    row.deletedAt = DateTime.utc()
    await row.save()
    return row
  }
}
