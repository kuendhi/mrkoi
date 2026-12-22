import type { HttpContext } from '@adonisjs/core/http'
import { incrementItemClick, type TrackableItemType } from '#services/click_tracker_service'

const VALID_TYPES = new Set<TrackableItemType>(['koi', 'product', 'champion', 'ready_champion'])

export default class ClickController {
  async store({ request, response }: HttpContext) {
    const rawType = String(request.input('type', '')) as TrackableItemType
    const id = Number(request.input('id', 0))

    if (!VALID_TYPES.has(rawType) || !Number.isInteger(id) || id <= 0) {
      return response.badRequest({ ok: false })
    }

    const clickCount = await incrementItemClick(rawType, id)
    return response.json({ ok: true, clickCount })
  }
}
