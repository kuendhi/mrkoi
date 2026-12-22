import type { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'
import ProductService from '#services/product_service'
import { incrementItemClick } from '#services/click_tracker_service'

export default class ProductsController {
  async index({ request, inertia }: HttpContext) {
    const category = request.input('category', 'all') as string
    const search = request.input('search', '') as string
    const sort = request.input('sort', 'featured') as string

    const service = new ProductService()
    const items = await service.listPublicProducts({ category, search, sort })

    return inertia.render(
      'products/index',
      {
        items,
        filters: { category, search, sort },
      },
      {
        ogTitle: 'Pakan, Obat & Aksesoris Koi — MR KOI Blitar',
        ogDescription:
          'Belanja pakan koi berkualitas, obat-obatan ikan, dan aksesoris kolam terpercaya dari MR KOI Blitar.',
      }
    )
  }

  async show({ params, request, inertia }: HttpContext) {
    const service = new ProductService()
    const data = await service.getProductBySlug(params.slug)

    const updatedClicks = await incrementItemClick('product', data.product.id)
    if (updatedClicks !== null) {
      data.product.clickCount = updatedClicks
    }

    const host = request.host()
    const baseUrl = host ? `${request.protocol()}://${host}` : env.get('APP_URL').replace(/\/$/, '')

    const cleanDesc = (data.product.description || '')
      .replace(/[*_~`]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    const ogDescription = cleanDesc
      ? cleanDesc.slice(0, 155)
      : `${data.product.name} - Rp ${data.product.priceAmount.toLocaleString('id-ID')}`
    const ogImage = data.product.imagePath
      ? `${baseUrl}/og-image/produk/${data.product.slug}.jpg`
      : undefined
    const ogUrl = `${baseUrl}/produk/${data.product.slug}`
    const ogTitle = `${data.product.name} - MR KOI Blitar`
    const ogProductJsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': data.product.name,
      'description': ogDescription,
      'sku': data.product.code,
      ...(ogImage ? { image: [ogImage] } : {}),
      'brand': { '@type': 'Brand', 'name': data.product.brand || 'MR KOI Blitar' },
      'offers': {
        '@type': 'Offer',
        'url': ogUrl,
        'priceCurrency': 'IDR',
        'price': data.product.priceAmount,
        'availability':
          data.product.status === 'available' && data.product.stock > 0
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

    return inertia.render('products/show', data, {
      ogTitle,
      ogDescription,
      ogImage,
      ogUrl,
      ogProductJsonLd,
    })
  }
}
