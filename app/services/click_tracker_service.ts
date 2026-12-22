import db from '@adonisjs/lucid/services/db'

export type TrackableItemType = 'koi' | 'product' | 'champion' | 'ready_champion'

const TABLE_MAP: Record<TrackableItemType, string> = {
  koi: 'koi',
  product: 'products',
  champion: 'champions',
  ready_champion: 'ready_champions',
}

let ensuredOnce = false

export async function ensureClickCountColumns() {
  if (ensuredOnce) return
  const schema = db.connection().schema
  let allOk = true
  for (const tableName of Object.values(TABLE_MAP)) {
    try {
      const hasTable = await schema.hasTable(tableName)
      if (!hasTable) continue
      const hasCol = await schema.hasColumn(tableName, 'click_count')
      if (!hasCol) {
        await schema.alterTable(tableName, (table) => {
          table.integer('click_count').unsigned().notNullable().defaultTo(0)
        })
      }
    } catch {
      allOk = false
    }
  }
  if (allOk) {
    ensuredOnce = true
  }
}

export async function incrementItemClick(
  type: TrackableItemType,
  id: number
): Promise<number | null> {
  if (!Number.isInteger(id) || id <= 0) return null
  const tableName = TABLE_MAP[type]
  if (!tableName) return null

  await ensureClickCountColumns()
  try {
    await db.from(tableName).where('id', id).increment('click_count', 1)
    const row = await db.from(tableName).where('id', id).select('click_count').first()
    return row ? Number(row.click_count ?? 0) : null
  } catch {
    return null
  }
}
