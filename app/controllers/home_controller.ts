import type { HttpContext } from '@adonisjs/core/http'
import HomeService from '#services/home_service'

export default class HomeController {
  async index({ request, inertia }: HttpContext) {
    const variety = request.input('variety', 'all') as string
    const service = new HomeService()
    const data = await service.getHomeData(variety)

    return inertia.render('home', data)
  }

  async liveVersion({ response }: HttpContext) {
    const service = new HomeService()
    const version = await service.getLiveVersion()
    response.header('Cache-Control', 'no-store, no-cache, must-revalidate')
    return response.ok({ version })
  }
}
