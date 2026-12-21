import type { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'
import ProductService from '#services/product_service'

export default class ProductsController {
  async index({ request, inertia }: HttpContext) {
    const category = request.input('category', 'all') as string
    const search = request.input('search', '') as string
    const sort = request.input('sort', 'featured') as string

    const service = new ProductService()
    const items = await service.listPublicProducts({ category, search, sort })

    return inertia.render('products/index', {
      items,
      filters: { category, search, sort },
    })
  }

  async show({ params, request, inertia }: HttpContext) {
    const service = new ProductService()
    const data = await service.getProductBySlug(params.slug)

    const host = request.host()
    const baseUrl = host ? `${request.protocol()}://${host}` : env.get('APP_URL').replace(/\/$/, '')

    return inertia.render('products/show', data, {
      ogTitle: `${data.product.name} - MR KOI Blitar`,
      ogDescription:
        data.product.description ||
        `${data.product.name} - Rp ${data.product.priceAmount.toLocaleString('id-ID')}`,
      ogImage: data.product.imagePath
        ? `${baseUrl}/og-image/produk/${data.product.slug}.jpg`
        : undefined,
      ogUrl: `${baseUrl}/produk/${data.product.slug}`,
    })
  }
}
