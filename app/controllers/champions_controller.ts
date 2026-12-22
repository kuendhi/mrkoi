import type { HttpContext } from '@adonisjs/core/http'
import KoiService from '#services/koi_service'

export default class ChampionsController {
  async index({ inertia }: HttpContext) {
    const service = new KoiService()
    const champions = await service.listChampions()

    return inertia.render(
      'champions',
      { champions },
      {
        ogTitle: 'Wall of Fame Champions — MR KOI Blitar',
        ogDescription:
          'Koleksi koi juara kontes nasional dan internasional milik MR KOI Blitar lengkap dengan rekam jejak prestasi.',
      }
    )
  }
}
