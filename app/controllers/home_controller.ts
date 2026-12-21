import type { HttpContext } from '@adonisjs/core/http'
import HomeService from '#services/home_service'

export default class HomeController {
  async index({ request, inertia }: HttpContext) {
    const variety = request.input('variety', 'all') as string
    const service = new HomeService()
    const data = await service.getHomeData(variety)

    return inertia.render('home', data)
  }
}
