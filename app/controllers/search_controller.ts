import type { HttpContext } from '@adonisjs/core/http'
import KoiService from '#services/koi_service'

export default class SearchController {
  async index({ request, inertia }: HttpContext) {
    const q = String(request.input('q', '')).trim()
    const page = Number(request.input('page', 1)) || 1

    const service = new KoiService()
    const data = await service.listCatalog(
      {
        variety: 'all',
        sex: '',
        status: 'all',
        minSize: '',
        maxSize: '',
        minPrice: '',
        maxPrice: '',
        sort: 'featured',
        q,
      },
      page,
      10
    )

    return inertia.render('search', {
      q,
      koi: data.koi,
      meta: data.meta,
    })
  }

  async searchJson({ request, response }: HttpContext) {
    const q = String(request.input('q', '')).trim()
    const page = Number(request.input('page', 1)) || 1

    const service = new KoiService()
    const data = await service.listCatalog(
      {
        variety: 'all',
        sex: '',
        status: 'all',
        minSize: '',
        maxSize: '',
        minPrice: '',
        maxPrice: '',
        sort: 'featured',
        q,
      },
      page,
      10
    )

    return response.json({
      koi: data.koi,
      meta: data.meta,
    })
  }
}
