import type { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'
import KoiService from '#services/koi_service'
import { incrementItemClick } from '#services/click_tracker_service'
import type { KoiFiltersDto } from '../dto/koi_dto.js'

export default class KoiController {
  async index({ request, inertia }: HttpContext) {
    const filters: KoiFiltersDto = {
      variety: String(request.input('variety', 'all')),
      sex: String(request.input('sex', '')),
      status: String(request.input('status', 'available')),
      minSize: String(request.input('minSize', '')),
      maxSize: String(request.input('maxSize', '')),
      minPrice: String(request.input('minPrice', '')),
      maxPrice: String(request.input('maxPrice', '')),
      sort: String(request.input('sort', 'featured')),
      q: String(request.input('q', '')),
    }

    const page = Number(request.input('page', 1)) || 1
    const service = new KoiService()
    const data = await service.listCatalog(filters, page, 6)

    return inertia.render('koi/index', data, {
      ogTitle: 'Koi Pilihan untuk Anda — MR KOI Blitar',
      ogDescription:
        'Jelajahi katalog ikan koi pilihan dari MR KOI Blitar: Kohaku, Showa, Sanke, Shiro Utsuri, Tancho, dan lainnya siap kirim ke seluruh Indonesia.',
    })
  }

  async catalogJson({ request, response }: HttpContext) {
    const filters: KoiFiltersDto = {
      variety: String(request.input('variety', 'all')),
      sex: String(request.input('sex', '')),
      status: String(request.input('status', 'available')),
      minSize: String(request.input('minSize', '')),
      maxSize: String(request.input('maxSize', '')),
      minPrice: String(request.input('minPrice', '')),
      maxPrice: String(request.input('maxPrice', '')),
      sort: String(request.input('sort', 'featured')),
      q: String(request.input('q', '')),
    }

    const page = Number(request.input('page', 1)) || 1
    const service = new KoiService()
    const data = await service.listCatalog(filters, page, 6)

    return response.json({ koi: data.koi, meta: data.meta })
  }

  async show({ params, request, inertia, response }: HttpContext) {
    const service = new KoiService()
    const result = await service.getBySlug(params.slug)

    if (!result) {
      return response.status(404).send(await inertia.render('errors/not_found', {}))
    }

    const updatedClicks = await incrementItemClick('koi', result.koi.id)
    if (updatedClicks !== null) {
      result.koi.clickCount = updatedClicks
    }

    const host = request.host()
    const baseUrl = host ? `${request.protocol()}://${host}` : env.get('APP_URL').replace(/\/$/, '')
    const photoPath = result.koi.primaryPhotoUrl || result.koi.media?.[0]?.filePath

    const ogImage = photoPath ? `${baseUrl}/og-image/koi/${result.koi.slug}.jpg` : undefined
    const ogUrl = `${baseUrl}/koi/${result.koi.slug}`
    const ogTitle = `${result.koi.name} (${result.koi.varietyName}) - MR KOI Blitar`
    const ogDescription = `${result.koi.varietyName}, ${result.koi.sizeCm} cm - Rp ${result.koi.priceAmount.toLocaleString('id-ID')}`
    const ogProductJsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': `${result.koi.name} (${result.koi.varietyName})`,
      'description': result.koi.description || ogDescription,
      'sku': result.koi.code,
      ...(ogImage ? { image: [ogImage] } : {}),
      'brand': { '@type': 'Brand', 'name': result.koi.breeder || 'MR KOI Blitar' },
      'offers': {
        '@type': 'Offer',
        'url': ogUrl,
        'priceCurrency': 'IDR',
        'price': result.koi.priceAmount,
        'availability':
          result.koi.status === 'available'
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        'shippingDetails': {
          '@type': 'OfferShippingDetails',
          'shippingDestination': {
            '@type': 'DefinedRegion',
            'addressCountry': 'ID',
          },
        },
        'hasMerchantReturnPolicy': {
          '@type': 'MerchantReturnPolicy',
          'applicableCountry': 'ID',
          'returnPolicyCategory': 'https://schema.org/MerchantReturnNotPermitted',
        },
      },
    })

    return inertia.render('koi/show', result, {
      ogTitle,
      ogDescription,
      ogImage,
      ogUrl,
      ogProductJsonLd,
    })
  }
}
