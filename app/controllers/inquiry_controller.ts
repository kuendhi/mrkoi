import type { HttpContext } from '@adonisjs/core/http'
import KoiService from '#services/koi_service'
import InquiryService from '#services/inquiry_service'
import { createInquiryValidator } from '#validators/inquiry'
import env from '#start/env'

export default class InquiryController {
  async index({ inertia }: HttpContext) {
    return inertia.render('inquiry', {})
  }

  async verify({ request, response }: HttpContext) {
    const rawIds = request.input('koiIds', [])
    const ids = Array.isArray(rawIds) ? rawIds.slice(0, 50).map(Number) : []
    const service = new KoiService()
    const items = await service.verifyCartIds(ids)

    return response.ok({ items })
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(createInquiryValidator)
    const baseUrl = env.get('APP_URL').replace(/\/$/, '')

    const service = new InquiryService()
    const result = await service.createInquiry({
      source: payload.source ?? 'cart',
      customerName: payload.customerName,
      customerWhatsapp: payload.customerWhatsapp,
      shippingDestination: payload.shippingDestination,
      note: payload.note,
      koiIds: payload.koiIds,
      baseUrl,
    })

    if (!result.ok) {
      return response.status(result.status).json({
        message: result.message,
        unavailableIds: result.unavailableIds,
      })
    }

    return response.created(result.data)
  }
}
