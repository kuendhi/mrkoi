import db from '@adonisjs/lucid/services/db'

export type TrackableItemType = 'koi' | 'product' | 'champion' | 'ready_champion'

const TABLE_MAP: Record<TrackableItemType, string> = {
  koi: 'koi',
  product: 'products',
  champion: 'champions',
  ready_champion: 'ready_champions',
}

let ensuredOnce = false
let ensurePromise: Promise<void> | null = null

export async function ensureClickCountColumns() {
  if (ensuredOnce) return
  if (ensurePromise) return ensurePromise

  ensurePromise = (async () => {
    let allOk = true
    for (const tableName of Object.values(TABLE_MAP)) {
      try {
        const [tableRows] = (await db.rawQuery('SHOW TABLES LIKE ?', [tableName])) as [unknown[]]
        if (!Array.isArray(tableRows) || tableRows.length === 0) continue

        const [colRows] = (await db.rawQuery(
          `SHOW COLUMNS FROM \`${tableName}\` LIKE 'click_count'`
        )) as [unknown[]]
        if (!Array.isArray(colRows) || colRows.length === 0) {
          await db.rawQuery(
            `ALTER TABLE \`${tableName}\` ADD COLUMN \`click_count\` INT UNSIGNED NOT NULL DEFAULT 0`
          )
        }
      } catch (err) {
        allOk = false
        console.error(`[click_tracker] Failed ensuring click_count on ${tableName}:`, err)
      }
    }
    if (allOk) {
      ensuredOnce = true
    }
  })()

  try {
    await ensurePromise
  } finally {
    ensurePromise = null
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
