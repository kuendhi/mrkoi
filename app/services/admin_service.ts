import Koi from '#models/koi'
import KoiMedia from '#models/koi_media'
import Variety from '#models/variety'
import Champion from '#models/champion'
import Banner from '#models/banner'
import Inquiry from '#models/inquiry'
import Transaction from '#models/transaction'
import Setting from '#models/setting'
import ActivityLog from '#models/activity_log'
import { getTopClickedItemsWith10DayHistory } from '#services/click_tracker_service'
import { ensureDefaultFullJpgBanner } from '#services/home_service'
import { DateTime } from 'luxon'
import { escapeLike } from '../utils/sanitize.js'

export default class AdminService {
  async getDashboardData() {
    const start14d = DateTime.utc().minus({ days: 13 }).startOf('day')

    const [
      availableRow,
      reservedRow,
      soldRow,
      totalInqRow,
      newInqRow,
      pendingTrxRow,
      paidTrxRow,
      revenueRow,
      noPhotoRows,
      recentInquiries,
      recentTransactions,
      inquiries14d,
      transactions14d,
      topClickedItems,
    ] = await Promise.all([
      Koi.query().whereNull('deleted_at').where('status', 'available').count('* as total').first(),
      Koi.query().whereNull('deleted_at').where('status', 'reserved').count('* as total').first(),
      Koi.query().whereNull('deleted_at').where('status', 'sold').count('* as total').first(),
      Inquiry.query().count('* as total').first(),
      Inquiry.query().where('status', 'new').count('* as total').first(),
      Transaction.query().where('payment_status', 'pending').count('* as total').first(),
      Transaction.query().where('payment_status', 'paid').count('* as total').first(),
      Transaction.query().where('payment_status', 'paid').sum('total_amount as total').first(),
      Koi.query()
        .whereNull('deleted_at')
        .whereDoesntHave('media', () => {})
        .select('id', 'code', 'name')
        .limit(6),
      Inquiry.query().preload('items').orderBy('id', 'desc').limit(5),
      Transaction.query().orderBy('id', 'desc').limit(5),
      Inquiry.query().where('created_at', '>=', start14d.toSQL()!),
      Transaction.query().where('created_at', '>=', start14d.toSQL()!),
      getTopClickedItemsWith10DayHistory(10),
    ])

    const chartDays: { date: string; label: string; revenue: number; inquiries: number }[] = []
    for (let i = 0; i < 14; i++) {
      const d = start14d.plus({ days: i })
      const iso = d.toISODate()!
      const dayInq = inquiries14d.filter((r) => r.createdAt.toISODate() === iso).length
      const dayRev = transactions14d
        .filter((r) => r.paymentStatus === 'paid' && r.createdAt.toISODate() === iso)
        .reduce((sum, r) => sum + Number(r.totalAmount), 0)
      chartDays.push({
        date: iso,
        label: d.toFormat('dd/MM'),
        revenue: dayRev,
        inquiries: dayInq,
      })
    }

    return {
      stats: {
        available: Number(availableRow?.$extras.total ?? 0),
        reserved: Number(reservedRow?.$extras.total ?? 0),
        sold: Number(soldRow?.$extras.total ?? 0),
        totalInquiries: Number(totalInqRow?.$extras.total ?? 0),
        newInquiries: Number(newInqRow?.$extras.total ?? 0),
        pendingTransactions: Number(pendingTrxRow?.$extras.total ?? 0),
        paidTransactions: Number(paidTrxRow?.$extras.total ?? 0),
        totalRevenue: Number(revenueRow?.$extras.total ?? 0),
      },
      chartDays,
      topClickedItems,
      koiWithoutPhoto: noPhotoRows.map((k) => ({ id: k.id, code: k.code, name: k.name })),
      recentInquiries: recentInquiries.map((inq) => ({
        id: inq.id,
        code: inq.code,
        customerName: inq.customerName,
        customerWhatsapp: inq.customerWhatsapp,
        subtotalAmount: Number(inq.subtotalAmount),
        status: inq.status,
        itemCount: inq.items.length,
        createdAt: inq.createdAt.toFormat('dd LLL HH:mm'),
      })),
      recentTransactions: recentTransactions.map((t) => ({
        id: t.id,
        code: t.code,
        buyerName: t.buyerName,
        itemsSummary: t.itemsSummary,
        totalAmount: Number(t.totalAmount),
        paymentMethod: t.paymentMethod,
        paymentStatus: t.paymentStatus,
        createdAt: t.createdAt.toFormat('dd LLL HH:mm'),
      })),
    }
  }

  async listKoi(statusFilter?: string, q?: string) {
    const query = Koi.query()
      .whereNull('deleted_at')
      .preload('variety')
      .preload('media', (m) => m.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc'))
      .orderBy('id', 'desc')

    if (statusFilter && ['available', 'reserved', 'sold'].includes(statusFilter)) {
      query.where('status', statusFilter)
    }
    if (q && q.trim()) {
      const term = `%${escapeLike(q.trim())}%`
      query.where((sub) => sub.where('name', 'like', term).orWhere('code', 'like', term))
    }

    const rows = await query
    return rows.map((k) => ({
      id: k.id,
      code: k.code,
      slug: k.slug,
      name: k.name,
      varietyName: k.variety?.name ?? '-',
      sizeCm: Number(k.sizeCm),
      sex: k.sex as 'female' | 'male' | 'unknown',
      priceAmount: Number(k.priceAmount),
      status: k.status as 'available' | 'reserved' | 'sold',
      isFeatured: Boolean(k.isFeatured),
      isChampion: Boolean(k.isChampion),
      championBadge: k.championBadge ?? null,
      primaryPhotoUrl: k.media[0]?.filePath ?? null,
    }))
  }

  async makeUniqueSlug(baseName: string, sizeCm: number, code: string, ignoreId?: number) {
    const raw = `${baseName}-${sizeCm}cm-${code}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    let candidate = raw || `koi-${Date.now()}`
    let counter = 1
    while (true) {
      const existing = await Koi.query()
        .where('slug', candidate)
        .if(ignoreId, (q) => q.whereNot('id', ignoreId!))
        .first()
      if (!existing) return candidate
      counter += 1
      candidate = `${raw}-${counter}`
    }
  }

  async duplicateKoi(id: number) {
    const src = await Koi.query().where('id', id).whereNull('deleted_at').firstOrFail()
    const suffix = String(Math.floor(100 + Math.random() * 900))
    const newCode = `${src.code}-${suffix}`.slice(0, 30)
    const newSlug = await this.makeUniqueSlug(src.name, Number(src.sizeCm), newCode)

    const copy = await Koi.create({
      code: newCode,
      slug: newSlug,
      name: `${src.name} (Salinan)`,
      varietyId: src.varietyId,
      sizeCm: src.sizeCm,
      sex: src.sex,
      ageMonths: src.ageMonths,
      breeder: src.breeder,
      bloodline: src.bloodline,
      priceAmount: src.priceAmount,
      priceCurrency: src.priceCurrency,
      status: 'available',
      isFeatured: false,
      isChampion: src.isChampion,
      championBadge: src.championBadge,
      showWhenSold: src.showWhenSold,
      description: src.description,
      publishedAt: DateTime.utc(),
    })

    return copy
  }

  async setPrimaryMedia(koiId: number, mediaId: number) {
    await KoiMedia.query().where('koi_id', koiId).update({ isPrimary: false })
    await KoiMedia.query().where('koi_id', koiId).where('id', mediaId).update({ isPrimary: true })
  }

  async listVarieties() {
    const rows = await Variety.query().orderBy('sort_order', 'asc').orderBy('id', 'asc')
    return rows.map((v) => ({
      id: v.id,
      name: v.name,
      slug: v.slug,
      category: v.category,
      showInFilter: v.showInFilter,
      sortOrder: v.sortOrder,
      isActive: v.isActive,
    }))
  }

  async listChampions() {
    const [champions, koiList] = await Promise.all([
      Champion.query()
        .whereNull('deleted_at')
        .preload('koi', (kq) => {
          kq.preload('media', (mq) => {
            mq.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
          })
        })
        .orderBy('year', 'desc'),
      Koi.query().whereNull('deleted_at').select('id', 'code', 'name').orderBy('id', 'desc'),
    ])

    return {
      champions: champions.map((c) => ({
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

  async getHeroBanner() {
    const banner = await Banner.query()
      .where('placement', 'hero')
      .orderBy('sort_order', 'asc')
      .first()
    return banner
      ? {
          id: banner.id,
          eyebrow: banner.eyebrow ?? '',
          title: banner.title,
          subtitle: banner.subtitle ?? '',
          eventName: banner.eventName ?? '',
          eventLocation: banner.eventLocation ?? '',
          koiLabel: banner.koiLabel ?? '',
          koiSizeLabel: banner.koiSizeLabel ?? '',
          originLine: banner.originLine ?? '',
          ownerName: banner.ownerName ?? '',
          imagePath: banner.imagePath ?? null,
          ctaLabel: banner.ctaLabel ?? '',
          ctaUrl: banner.ctaUrl ?? '/available-koi',
          isActive: banner.isActive,
        }
      : null
  }

  async listFullJpgBanners() {
    await ensureDefaultFullJpgBanner()
    const rows = await Banner.query()
      .where('placement', 'hero_jpg')
      .orderBy('sort_order', 'asc')
      .orderBy('id', 'desc')
    return rows.map((b) => ({
      id: b.id,
      title: b.title,
      imagePath: b.imagePath ?? '',
      ctaUrl: b.ctaUrl ?? '',
      sortOrder: b.sortOrder,
      isActive: Boolean(b.isActive),
    }))
  }

  async listInquiries(status?: string) {
    const query = Inquiry.query().preload('items').orderBy('id', 'desc')
    if (status && ['new', 'followed_up', 'closed'].includes(status)) {
      query.where('status', status)
    }
    const rows = await query
    return rows.map((inq) => ({
      id: inq.id,
      code: inq.code,
      source: inq.source,
      customerName: inq.customerName,
      customerWhatsapp: inq.customerWhatsapp,
      subtotalAmount: Number(inq.subtotalAmount),
      note: inq.note,
      status: inq.status,
      createdAt: inq.createdAt.toFormat('dd LLL yyyy HH:mm'),
      items: inq.items.map((it) => ({
        id: it.id,
        koiCode: it.koiCode,
        koiName: it.koiName,
        priceAmount: Number(it.priceAmount),
      })),
    }))
  }

  async getSettingsMap() {
    const rows = await Setting.query()
    return Object.fromEntries(rows.map((r) => [r.key, r.value]))
  }

  async listActivityLogs() {
    const rows = await ActivityLog.query().preload('admin').orderBy('id', 'desc').limit(100)
    return rows.map((l) => ({
      id: l.id,
      adminEmail: l.admin?.email ?? 'Sistem',
      action: l.action,
      entity: l.entity,
      entityId: l.entityId,
      changes: l.changes,
      ip: l.ip,
      createdAt: l.createdAt.toFormat('dd LLL yyyy HH:mm'),
    }))
  }
}
