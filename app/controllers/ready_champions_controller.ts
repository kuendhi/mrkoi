import type { HttpContext } from '@adonisjs/core/http'
import ReadyChampionService from '#services/ready_champion_service'

export default class ReadyChampionsController {
  async index({ inertia }: HttpContext) {
    const service = new ReadyChampionService()
    const items = await service.listPublic()
    return inertia.render('ready_champions', { items })
  }
}
