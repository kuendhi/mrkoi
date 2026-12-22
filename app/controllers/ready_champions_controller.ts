import type { HttpContext } from '@adonisjs/core/http'
import ReadyChampionService from '#services/ready_champion_service'

export default class ReadyChampionsController {
  async index({ inertia }: HttpContext) {
    const service = new ReadyChampionService()
    const items = await service.listPublic()
    return inertia.render(
      'ready_champions',
      { items },
      {
        ogTitle: 'Ready for Champion — MR KOI Blitar',
        ogDescription:
          'Kandidat ikan koi tategoi dan show quality pilihan MR KOI Blitar yang dipersiapkan untuk kontes koi show.',
      }
    )
  }
}
