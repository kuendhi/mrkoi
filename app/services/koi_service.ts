import Koi from '#models/koi'
import Variety from '#models/variety'
import Champion from '#models/champion'
import { ensureClickCountColumns } from '#services/click_tracker_service'
import { escapeLike } from '../utils/sanitize.js'
import type { ChampionDto, KoiCardDto, VarietyPillDto } from '../dto/home_dto.js'
import type {
  InquiryVerifiedItemDto,
  KoiDetailDto,
  KoiFiltersDto,
  PaginationMetaDto,
} from '../dto/koi_dto.js'

function normalizeChampionBadges(raw: string | null | undefined): string | null {
  if (!raw) return null
  const seen = new Set<string>()
  const unique: string[] = []
  for (const part of raw.split(',')) {
    const cleaned = part.trim().replace(/\bbibit\s+(juara|champion)\b/gi, 'Show Quality')
    if (!cleaned) continue
    const key = cleaned.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(cleaned)
    }
  }
  return unique.length > 0 ? unique.join(', ') : null
}

function mapKoiToCard(k: Koi): KoiCardDto {
  const primaryMedia = k.media?.find((m) => m.type === 'photo' && m.filePath) ?? k.media?.[0]
  const hasVideo = Boolean(k.media?.some((m) => m.type === 'video' && Boolean(m.videoUrl)))
  return {
    id: k.id,
    code: k.code,
    slug: k.slug,
    name: k.name,
    varietyName: k.variety?.name ?? '',
    varietySlug: k.variety?.slug ?? '',
    sizeCm: Number(k.sizeCm),
    sex: k.sex as KoiCardDto['sex'],
    priceAmount: Number(k.priceAmount),
    priceCurrency: k.priceCurrency,
    status: k.status as KoiCardDto['status'],
    isFeatured: Boolean(k.isFeatured),
    isChampion: Boolean(k.isChampion),
    championBadge: normalizeChampionBadges(k.championBadge),
    hasVideo,
    primaryPhotoUrl: primaryMedia?.filePath ?? null,
    clickCount: Number(k.clickCount ?? 0),
  }
}

export default class KoiService {
  async listCatalog(filters: KoiFiltersDto, page = 1, perPage = 10) {
    await ensureClickCountColumns()
    const varietiesRecords = await Variety.query()
      .where('is_active', true)
      .orderBy('sort_order', 'asc')

    const query = Koi.query()
      .whereNull('deleted_at')
      .preload('variety')
      .preload('media', (mediaQuery) => {
        mediaQuery.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
      })

    if (filters.status && ['available', 'reserved', 'sold'].includes(filters.status)) {
      query.where('status', filters.status)
    } else if (filters.status === 'all') {
      query.where((sub) => {
        sub.whereNot('status', 'sold').orWhere('show_when_sold', true)
      })
    } else {
      query.where('status', 'available')
    }

    if (filters.variety && filters.variety !== 'all') {
      if (filters.variety === 'other') {
        const hiddenIds = varietiesRecords.filter((v) => !v.showInFilter).map((v) => v.id)
        if (hiddenIds.length > 0) {
          query.whereIn('variety_id', hiddenIds)
        } else {
          query.whereRaw('1 = 0')
        }
      } else {
        query.whereHas('variety', (vQuery) => {
          vQuery.where('slug', filters.variety)
        })
      }
    }

    if (filters.sex && ['female', 'male', 'unknown'].includes(filters.sex)) {
      query.where('sex', filters.sex)
    }

    const minSize = Number(filters.minSize)
    if (filters.minSize && !Number.isNaN(minSize) && minSize > 0) {
      query.where('size_cm', '>=', minSize)
    }

    const maxSize = Number(filters.maxSize)
    if (filters.maxSize && !Number.isNaN(maxSize) && maxSize > 0) {
      query.where('size_cm', '<=', maxSize)
    }

    const minPrice = Number(filters.minPrice)
    if (filters.minPrice && !Number.isNaN(minPrice) && minPrice > 0) {
      query.where('price_amount', '>=', minPrice)
    }

    const maxPrice = Number(filters.maxPrice)
    if (filters.maxPrice && !Number.isNaN(maxPrice) && maxPrice > 0) {
      query.where('price_amount', '<=', maxPrice)
    }

    if (filters.q.trim()) {
      const term = `%${escapeLike(filters.q.trim())}%`
      query.where((sub) => {
        sub
          .where('name', 'like', term)
          .orWhere('code', 'like', term)
          .orWhere('bloodline', 'like', term)
          .orWhereHas('variety', (vQuery) => {
            vQuery.where('name', 'like', term)
          })
      })
    }

    switch (filters.sort) {
      case 'price_asc':
        query.orderBy('price_amount', 'asc')
        break
      case 'price_desc':
        query.orderBy('price_amount', 'desc')
        break
      case 'size_desc':
        query.orderBy('size_cm', 'desc')
        break
      case 'size_asc':
        query.orderBy('size_cm', 'asc')
        break
      default:
        query.orderBy('is_featured', 'desc').orderBy('id', 'desc')
        break
    }

    const paginator = await query.paginate(Math.max(1, page), perPage)
    const koi: KoiCardDto[] = paginator.all().map(mapKoiToCard)
    const varieties: VarietyPillDto[] = varietiesRecords
      .filter((v) => v.showInFilter)
      .map((v) => ({
        id: v.id,
        name: v.name,
        slug: v.slug,
        showInFilter: v.showInFilter,
      }))

    const meta: PaginationMetaDto = {
      page: paginator.currentPage,
      perPage: paginator.perPage,
      total: paginator.total,
      lastPage: paginator.lastPage,
    }

    return { koi, varieties, filters, meta }
  }

  async getBySlug(slug: string) {
    await ensureClickCountColumns()
    const record = await Koi.query()
      .where('slug', slug)
      .whereNull('deleted_at')
      .preload('variety')
      .preload('media', (mQuery) => {
        mQuery.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
      })
      .preload('champions', (cQuery) => {
        cQuery.whereNull('deleted_at').orderBy('year', 'desc').orderBy('sort_order', 'asc')
      })
      .first()

    if (!record) {
      return null
    }

    const relatedRecords = await Koi.query()
      .whereNull('deleted_at')
      .where('status', 'available')
      .where('id', '!=', record.id)
      .where('variety_id', record.varietyId)
      .preload('variety')
      .preload('media', (mQuery) => {
        mQuery.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
      })
      .orderBy('is_featured', 'desc')
      .limit(4)

    const koi: KoiDetailDto = {
      ...mapKoiToCard(record),
      ageMonths: record.ageMonths,
      breeder: record.breeder,
      bloodline: record.bloodline,
      showWhenSold: record.showWhenSold,
      description: record.description,
      media: record.media.map((m) => ({
        id: m.id,
        type: m.type as 'photo' | 'video',
        filePath: m.filePath,
        videoUrl: m.videoUrl,
        altText: m.altText,
        isPrimary: m.isPrimary,
      })),
      champions: record.champions.map((c) => ({
        id: c.id,
        title: c.title,
        eventName: c.eventName,
        year: c.year,
        location: c.location,
        photoPath: c.photoPath,
        koiName: record.name,
        koiSlug: record.slug,
        clickCount: Number(c.clickCount ?? 0),
      })),
    }

    const related: KoiCardDto[] = relatedRecords.map(mapKoiToCard)
    return { koi, related }
  }

  async verifyCartIds(ids: number[]): Promise<InquiryVerifiedItemDto[]> {
    const cleanIds = [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))].slice(0, 20)
    if (cleanIds.length === 0) {
      return []
    }

    const records = await Koi.query()
      .whereIn('id', cleanIds)
      .whereNull('deleted_at')
      .preload('variety')
      .preload('media', (mQuery) => {
        mQuery.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
      })

    return records.map((k) => {
      const card = mapKoiToCard(k)
      return {
        id: card.id,
        code: card.code,
        slug: card.slug,
        name: card.name,
        varietyName: card.varietyName,
        sizeCm: card.sizeCm,
        sex: card.sex,
        priceAmount: card.priceAmount,
        status: card.status,
        primaryPhotoUrl: card.primaryPhotoUrl,
        isAvailable: card.status === 'available',
      }
    })
  }

  async listChampions(): Promise<ChampionDto[]> {
    await ensureClickCountColumns()
    const records = await Champion.query()
      .whereNull('deleted_at')
      .preload('koi', (kq) => {
        kq.preload('media', (mq) => {
          mq.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
        })
      })
      .orderBy('year', 'desc')
      .orderBy('sort_order', 'asc')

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
}
