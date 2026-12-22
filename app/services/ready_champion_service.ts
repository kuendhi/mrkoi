import db from '@adonisjs/lucid/services/db'
import ReadyChampion from '#models/ready_champion'
import Koi from '#models/koi'
import { ensureClickCountColumns } from '#services/click_tracker_service'
import type { ChampionDto } from '../dto/home_dto.js'

export async function ensureReadyChampionsTable() {
  const exists = await db.connection().schema.hasTable('ready_champions')
  if (exists) return

  await db.connection().schema.createTable('ready_champions', (table) => {
    table.increments('id').notNullable()
    table
      .integer('koi_id')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('koi')
      .onDelete('SET NULL')
    table.string('title', 150).notNullable()
    table.string('event_name', 190).notNullable()
    table.integer('year').unsigned().notNullable()
    table.string('location', 120).notNullable()
    table.string('photo_path', 500).nullable()
    table.text('description').nullable()
    table.integer('sort_order').unsigned().notNullable().defaultTo(0)
    table.timestamp('created_at').notNullable().defaultTo(db.connection().getWriteClient().fn.now())
    table.timestamp('updated_at').nullable()
    table.timestamp('deleted_at').nullable()
  })
}

export default class ReadyChampionService {
  async listPublic(): Promise<ChampionDto[]> {
    await ensureReadyChampionsTable()
    await ensureClickCountColumns()
    const records = await ReadyChampion.query()
      .whereNull('deleted_at')
      .preload('koi', (kq) => {
        kq.preload('media', (mq) => {
          mq.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
        })
      })
      .orderBy('year', 'desc')
      .orderBy('sort_order', 'asc')
      .orderBy('id', 'desc')

    return records.map((c) => ({
      id: c.id,
      title: c.title,
      eventName: c.eventName,
      year: c.year,
      location: c.location,
      photoPath: c.photoPath || c.koi?.media?.[0]?.filePath || null,
      koiId: c.koi?.id ?? null,
      koiCode: c.koi?.code ?? null,
      koiName: c.koi?.name ?? null,
      koiSlug: c.koi?.slug ?? null,
      clickCount: Number(c.clickCount ?? 0),
    }))
  }

  async listAdmin() {
    await ensureReadyChampionsTable()
    const [items, koiList] = await Promise.all([
      ReadyChampion.query()
        .whereNull('deleted_at')
        .preload('koi', (kq) => {
          kq.preload('media', (mq) => {
            mq.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
          })
        })
        .orderBy('year', 'desc')
        .orderBy('id', 'desc'),
      Koi.query().whereNull('deleted_at').select('id', 'code', 'name').orderBy('id', 'desc'),
    ])

    return {
      items: items.map((c) => ({
        id: c.id,
        koiId: c.koiId,
        koiName: c.koi?.name ?? null,
        title: c.title,
        eventName: c.eventName,
        year: c.year,
        location: c.location,
        photoPath: c.photoPath ?? null,
        linkedKoiPhotoPath: c.koi?.media?.[0]?.filePath ?? null,
        description: c.description,
      })),
      koiOptions: koiList.map((k) => ({ id: k.id, label: `[${k.code}] ${k.name}` })),
    }
  }
}
