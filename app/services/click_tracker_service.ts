import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

export type TrackableItemType = 'koi' | 'product' | 'champion' | 'ready_champion'

export type TopClickedItemDto = {
  type: TrackableItemType
  id: number
  code: string
  name: string
  href: string
  photoUrl: string | null
  totalClicks: number
  clicks10d: number
  daily10d: { date: string; label: string; clicks: number }[]
}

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

let dailyTableEnsured = false
let dailyTablePromise: Promise<void> | null = null

export async function ensureItemClickDailyTable() {
  if (dailyTableEnsured) return
  if (dailyTablePromise) return dailyTablePromise

  dailyTablePromise = (async () => {
    try {
      await db.rawQuery(`
        CREATE TABLE IF NOT EXISTS \`item_click_daily\` (
          \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
          \`item_type\` VARCHAR(32) NOT NULL,
          \`item_id\` INT UNSIGNED NOT NULL,
          \`click_date\` DATE NOT NULL,
          \`clicks\` INT UNSIGNED NOT NULL DEFAULT 0,
          UNIQUE KEY \`uniq_item_click_daily\` (\`item_type\`, \`item_id\`, \`click_date\`),
          KEY \`idx_item_click_date\` (\`click_date\`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `)
      dailyTableEnsured = true
    } catch (err) {
      console.error('[click_tracker] Failed ensuring item_click_daily table:', err)
    }
  })()

  try {
    await dailyTablePromise
  } finally {
    dailyTablePromise = null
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
  await ensureItemClickDailyTable()
  try {
    await db.from(tableName).where('id', id).increment('click_count', 1)
    const todayWib = DateTime.now().setZone('Asia/Jakarta').toISODate()!
    await db.rawQuery(
      `INSERT INTO \`item_click_daily\` (\`item_type\`, \`item_id\`, \`click_date\`, \`clicks\`)
       VALUES (?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE \`clicks\` = \`clicks\` + 1`,
      [type, id, todayWib]
    )
    const row = await db.from(tableName).where('id', id).select('click_count').first()
    return row ? Number(row.click_count ?? 0) : null
  } catch {
    return null
  }
}

export async function getTopClickedItemsWith10DayHistory(limit = 10): Promise<TopClickedItemDto[]> {
  await ensureClickCountColumns()
  await ensureItemClickDailyTable()

  const [koiRows, productRows, championRows, readyRows] = await Promise.all([
    db
      .from('koi')
      .whereNull('deleted_at')
      .select('id', 'code', 'name', 'slug', 'click_count')
      .orderBy('click_count', 'desc')
      .orderBy('id', 'desc')
      .limit(limit)
      .catch(() => []),
    db
      .from('products')
      .whereNull('deleted_at')
      .select('id', 'code', 'name', 'slug', 'image_path', 'click_count')
      .orderBy('click_count', 'desc')
      .orderBy('id', 'desc')
      .limit(limit)
      .catch(() => []),
    db
      .from('champions')
      .whereNull('deleted_at')
      .select('id', 'koi_id', 'title', 'event_name', 'photo_path', 'click_count')
      .orderBy('click_count', 'desc')
      .orderBy('id', 'desc')
      .limit(limit)
      .catch(() => []),
    db
      .from('ready_champions')
      .whereNull('deleted_at')
      .select('id', 'koi_id', 'title', 'event_name', 'photo_path', 'click_count')
      .orderBy('click_count', 'desc')
      .orderBy('id', 'desc')
      .limit(limit)
      .catch(() => []),
  ])

  const koiIdsForPhotos = Array.from(
    new Set([
      ...koiRows.map((r) => Number(r.id)),
      ...championRows.filter((r) => !r.photo_path && r.koi_id).map((r) => Number(r.koi_id)),
      ...readyRows.filter((r) => !r.photo_path && r.koi_id).map((r) => Number(r.koi_id)),
    ])
  ).filter((id) => Number.isInteger(id) && id > 0)

  const koiPhotoMap = new Map<number, string>()
  if (koiIdsForPhotos.length > 0) {
    try {
      const mediaRows = await db
        .from('koi_media')
        .whereIn('koi_id', koiIdsForPhotos)
        .where('type', 'photo')
        .whereNotNull('file_path')
        .select('koi_id', 'file_path')
        .orderBy('is_primary', 'desc')
        .orderBy('sort_order', 'asc')
      for (const m of mediaRows) {
        const kid = Number(m.koi_id)
        if (!koiPhotoMap.has(kid) && m.file_path) {
          koiPhotoMap.set(kid, String(m.file_path))
        }
      }
    } catch {
      // Ignore media lookup failures
    }
  }

  const combined: Omit<TopClickedItemDto, 'clicks10d' | 'daily10d'>[] = [
    ...koiRows.map((r) => ({
      type: 'koi' as const,
      id: Number(r.id),
      code: String(r.code ?? `KOI-${r.id}`),
      name: String(r.name ?? 'Koi'),
      href: r.slug ? `/koi/${r.slug}` : `/admin/koi/${r.id}/edit`,
      photoUrl: koiPhotoMap.get(Number(r.id)) ?? null,
      totalClicks: Number(r.click_count ?? 0),
    })),
    ...productRows.map((r) => ({
      type: 'product' as const,
      id: Number(r.id),
      code: String(r.code ?? `PRD-${r.id}`),
      name: String(r.name ?? 'Produk'),
      href: r.slug ? `/produk/${r.slug}` : `/admin/products/${r.id}/edit`,
      photoUrl: r.image_path ? String(r.image_path) : null,
      totalClicks: Number(r.click_count ?? 0),
    })),
    ...championRows.map((r) => ({
      type: 'champion' as const,
      id: Number(r.id),
      code: `CH-${r.id}`,
      name: `${String(r.title ?? 'Champion')}${r.event_name ? ` — ${String(r.event_name)}` : ''}`,
      href: `/champions#champion-${r.id}`,
      photoUrl: r.photo_path
        ? String(r.photo_path)
        : r.koi_id
          ? (koiPhotoMap.get(Number(r.koi_id)) ?? null)
          : null,
      totalClicks: Number(r.click_count ?? 0),
    })),
    ...readyRows.map((r) => ({
      type: 'ready_champion' as const,
      id: Number(r.id),
      code: `RC-${r.id}`,
      name: `${String(r.title ?? 'Ready Champion')}${r.event_name ? ` — ${String(r.event_name)}` : ''}`,
      href: `/ready-for-champion`,
      photoUrl: r.photo_path
        ? String(r.photo_path)
        : r.koi_id
          ? (koiPhotoMap.get(Number(r.koi_id)) ?? null)
          : null,
      totalClicks: Number(r.click_count ?? 0),
    })),
  ]

  combined.sort((a, b) => b.totalClicks - a.totalClicks || b.id - a.id)
  const top = combined.slice(0, limit)
  if (top.length === 0) return []

  const endDay = DateTime.now().setZone('Asia/Jakarta').startOf('day')
  const startDay = endDay.minus({ days: 9 })
  const days: { iso: string; label: string }[] = []
  for (let i = 0; i < 10; i++) {
    const d = startDay.plus({ days: i })
    days.push({ iso: d.toISODate()!, label: d.toFormat('dd/MM') })
  }

  const startIso = startDay.toISODate()!
  let dailyRows: {
    item_type: string
    item_id: number
    click_date: string
    clicks: number
  }[] = []
  try {
    dailyRows = (await db
      .from('item_click_daily')
      .where('click_date', '>=', startIso)
      .select('item_type', 'item_id', 'clicks')
      .select(db.raw("DATE_FORMAT(click_date, '%Y-%m-%d') as click_date"))) as {
      item_type: string
      item_id: number
      click_date: string
      clicks: number
    }[]
  } catch {
    dailyRows = []
  }

  const lookup = new Map<string, number>()
  const hasAnyDailyRow = new Set<string>()
  for (const row of dailyRows) {
    const dateIso = String(row.click_date).slice(0, 10)
    const keyPrefix = `${row.item_type}:${Number(row.item_id)}`
    hasAnyDailyRow.add(keyPrefix)
    lookup.set(`${keyPrefix}:${dateIso}`, Number(row.clicks ?? 0))
  }

  const todayIso = endDay.toISODate()!
  for (const item of top) {
    const keyPrefix = `${item.type}:${item.id}`
    if (item.totalClicks > 0 && !hasAnyDailyRow.has(keyPrefix)) {
      try {
        await db.rawQuery(
          `INSERT IGNORE INTO \`item_click_daily\` (\`item_type\`, \`item_id\`, \`click_date\`, \`clicks\`)
           VALUES (?, ?, ?, ?)`,
          [item.type, item.id, todayIso, item.totalClicks]
        )
        lookup.set(`${keyPrefix}:${todayIso}`, item.totalClicks)
      } catch {
        // Ignore backfill errors
      }
    }
  }

  return top.map((item) => {
    const daily10d = days.map((d) => ({
      date: d.iso,
      label: d.label,
      clicks: lookup.get(`${item.type}:${item.id}:${d.iso}`) ?? 0,
    }))
    const clicks10d = daily10d.reduce((sum, d) => sum + d.clicks, 0)
    return {
      ...item,
      clicks10d,
      daily10d,
    }
  })
}
