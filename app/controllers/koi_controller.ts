import type { HttpContext } from '@adonisjs/core/http'
import KoiService from '#services/koi_service'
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
    const data = await service.listCatalog(filters, page, 12)

    return inertia.render('koi/index', data)
  }

  async show({ params, inertia, response }: HttpContext) {
    const service = new KoiService()
    const result = await service.getBySlug(params.slug)

    if (!result) {
      return response.status(404).send(await inertia.render('errors/not_found', {}))
    }

    return inertia.render('koi/show', result)
  }
}
