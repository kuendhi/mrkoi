import { createHash } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import Banner from '#models/banner'
import Koi from '#models/koi'
import Variety from '#models/variety'
import Champion from '#models/champion'
import ProductService from '#services/product_service'
import ReadyChampionService, { ensureReadyChampionsTable } from '#services/ready_champion_service'
import { ensureClickCountColumns } from '#services/click_tracker_service'
import type { ChampionDto, HeroBannerDto, KoiCardDto, VarietyPillDto } from '../dto/home_dto.js'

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

let cachedVersion: { value: string; expiresAt: number } | null = null

export default class HomeService {
  async getLiveVersion(): Promise<string> {
    const now = Date.now()
    if (cachedVersion && cachedVersion.expiresAt > now) {
      return cachedVersion.value
    }

    await ensureReadyChampionsTable()
    await ensureClickCountColumns()
    const tables = [
      'koi',
      'koi_media',
      'banners',
      'products',
      'champions',
      'ready_champions',
      'varieties',
      'settings',
    ]
    const results = await Promise.all(
      tables.map(async (tbl) => {
        if (
          tbl === 'koi' ||
          tbl === 'products' ||
          tbl === 'champions' ||
          tbl === 'ready_champions'
        ) {
          try {
            return await db
              .from(tbl)
              .count('* as total')
              .sum('click_count as totalClicks')
              .max('updated_at as lastUpdated')
              .max('deleted_at as lastDeleted')
              .first()
          } catch {
            return await db
              .from(tbl)
              .count('* as total')
              .max('updated_at as lastUpdated')
              .max('deleted_at as lastDeleted')
              .first()
          }
        }
        return db.from(tbl).count('* as total').max('updated_at as lastUpdated').first()
      })
    )

    const rawSignature = results
      .map((row, idx) => {
        const total = Number(row?.total ?? 0)
        const totalClicks = Number(row?.totalClicks ?? 0)
        const updated = row?.lastUpdated ? String(row.lastUpdated) : ''
        const deleted = row?.lastDeleted ? String(row.lastDeleted) : ''
        return `${tables[idx]}:${total}:${totalClicks}:${updated}:${deleted}`
      })
      .join('|')

    const hash = createHash('sha1').update(rawSignature).digest('hex').slice(0, 12)
    cachedVersion = { value: hash, expiresAt: now + 2000 }
    return hash
  }

  async getHomeData(selectedVarietySlug?: string) {
    await ensureClickCountColumns()
    const [heroRecord, varietiesRecords, championsRecords] = await Promise.all([
      Banner.query()
        .where('placement', 'hero')
        .where('is_active', true)
        .orderBy('sort_order', 'asc')
        .first(),
      Variety.query().where('is_active', true).orderBy('sort_order', 'asc'),
      Champion.query()
        .whereNull('deleted_at')
        .preload('koi', (kq) => {
          kq.preload('media', (mq) => {
            mq.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
          })
        })
        .orderBy('year', 'desc')
        .orderBy('sort_order', 'asc'),
    ])

    const koiQuery = Koi.query()
      .whereNull('deleted_at')
      .where((q) => {
        q.where('status', 'available')
          .orWhere('status', 'reserved')
          .orWhere((soldQ) => {
            soldQ.where('status', 'sold').where('show_when_sold', true)
          })
      })
      .preload('variety')
      .preload('media', (mediaQuery) => {
        mediaQuery.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
      })

    if (selectedVarietySlug && selectedVarietySlug !== 'all') {
      if (selectedVarietySlug === 'other') {
        const hiddenIds = varietiesRecords.filter((v) => !v.showInFilter).map((v) => v.id)
        if (hiddenIds.length > 0) {
          koiQuery.whereIn('variety_id', hiddenIds)
        } else {
          koiQuery.whereRaw('1 = 0')
        }
      } else {
        koiQuery.whereHas('variety', (vQuery) => {
          vQuery.where('slug', selectedVarietySlug)
        })
      }
    } else {
      koiQuery.orderBy('is_featured', 'desc')
    }

    const koiRecords = await koiQuery
      .orderByRaw(
        "CASE WHEN status = 'available' THEN 0 WHEN status = 'reserved' THEN 1 ELSE 2 END"
      )
      .orderBy('id', 'asc')

    const hero: HeroBannerDto | null = heroRecord
      ? {
          id: heroRecord.id,
          eyebrow: heroRecord.eyebrow,
          title: heroRecord.title,
          subtitle: heroRecord.subtitle,
          eventName: heroRecord.eventName,
          eventLocation: heroRecord.eventLocation,
          koiLabel: heroRecord.koiLabel,
          koiSizeLabel: heroRecord.koiSizeLabel,
          originLine: heroRecord.originLine,
          ownerName: heroRecord.ownerName ?? null,
          imagePath: heroRecord.imagePath,
          ctaLabel: heroRecord.ctaLabel,
          ctaUrl: heroRecord.ctaUrl,
        }
      : null

    const varieties: VarietyPillDto[] = varietiesRecords
      .filter((v) => v.showInFilter)
      .map((v) => ({
        id: v.id,
        name: v.name,
        slug: v.slug,
        showInFilter: v.showInFilter,
      }))

    const featuredKoi: KoiCardDto[] = koiRecords.map((k) => {
      const primaryMedia = k.media.find((m) => m.type === 'photo' && m.filePath) ?? k.media[0]
      const hasVideo = k.media.some((m) => m.type === 'video' && Boolean(m.videoUrl))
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
    })

    const champions: ChampionDto[] = championsRecords.map((c) => ({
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

    const productService = new ProductService()
    const readyChampionService = new ReadyChampionService()
    const [featuredProducts, readyChampions, liveVersion] = await Promise.all([
      productService.listFeaturedProducts(100),
      readyChampionService.listPublic(),
      this.getLiveVersion(),
    ])

    return {
      hero,
      varieties,
      featuredKoi,
      featuredProducts,
      readyChampions,
      champions,
      activeVariety: selectedVarietySlug || 'all',
      liveVersion,
    }
  }
}
