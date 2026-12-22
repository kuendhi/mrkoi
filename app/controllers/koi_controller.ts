import type { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'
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
    const data = await service.listCatalog(filters, page, 6)

    return inertia.render('koi/index', data)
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

    const host = request.host()
    const baseUrl = host ? `${request.protocol()}://${host}` : env.get('APP_URL').replace(/\/$/, '')
    const photoPath = result.koi.primaryPhotoUrl || result.koi.media?.[0]?.filePath

    return inertia.render('koi/show', result, {
      ogTitle: `${result.koi.name} (${result.koi.varietyName}) - MR KOI Blitar`,
      ogDescription: `${result.koi.varietyName}, ${result.koi.sizeCm} cm - Rp ${result.koi.priceAmount.toLocaleString('id-ID')}`,
      ogImage: photoPath ? `${baseUrl}/og-image/koi/${result.koi.slug}.jpg` : undefined,
      ogUrl: `${baseUrl}/koi/${result.koi.slug}`,
    })
  }
}
