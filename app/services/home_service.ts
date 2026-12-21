import Banner from '#models/banner'
import Koi from '#models/koi'
import Variety from '#models/variety'
import Champion from '#models/champion'
import ProductService from '#services/product_service'
import type { ChampionDto, HeroBannerDto, KoiCardDto, VarietyPillDto } from '../dto/home_dto.js'

export default class HomeService {
  async getHomeData(selectedVarietySlug?: string) {
    const [heroRecord, varietiesRecords, championsRecords] = await Promise.all([
      Banner.query()
        .where('placement', 'hero')
        .where('is_active', true)
        .orderBy('sort_order', 'asc')
        .first(),
      Variety.query().where('is_active', true).orderBy('sort_order', 'asc'),
      Champion.query().whereNull('deleted_at').preload('koi').orderBy('sort_order', 'asc').limit(4),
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
      koiQuery.where('is_featured', true)
    }

    const koiRecords = await koiQuery
      .orderByRaw(
        "CASE WHEN status = 'available' THEN 0 WHEN status = 'reserved' THEN 1 ELSE 2 END"
      )
      .orderBy('id', 'asc')
      .limit(8)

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
      const primaryMedia = k.media[0]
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
        championBadge: k.championBadge ?? null,
        primaryPhotoUrl: primaryMedia?.filePath ?? null,
      }
    })

    const champions: ChampionDto[] = championsRecords.map((c) => ({
      id: c.id,
      title: c.title,
      eventName: c.eventName,
      year: c.year,
      location: c.location,
      photoPath: c.photoPath,
      koiName: c.koi?.name ?? null,
      koiSlug: c.koi?.slug ?? null,
    }))

    const productService = new ProductService()
    const featuredProducts = await productService.listFeaturedProducts(4)

    return {
      hero,
      varieties,
      featuredKoi,
      featuredProducts,
      champions,
      activeVariety: selectedVarietySlug || 'all',
    }
  }
}
