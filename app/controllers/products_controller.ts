import type { HttpContext } from '@adonisjs/core/http'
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

  async show({ params, inertia }: HttpContext) {
    const service = new ProductService()
    const data = await service.getProductBySlug(params.slug)

    return inertia.render('products/show', data)
  }
}
