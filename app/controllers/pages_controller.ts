import type { HttpContext } from '@adonisjs/core/http'
import Koi from '#models/koi'
import Product from '#models/product'
import AboutService from '#services/about_service'
import env from '#start/env'

export default class PagesController {
  async about({ inertia }: HttpContext) {
    const service = new AboutService()
    const [profile, gallery] = await Promise.all([
      service.getProfile(),
      service.listPhotosPaginated(0, 5),
    ])
    return inertia.render(
      'about',
      {
        profile,
        initialPhotos: gallery.items,
        totalPhotos: gallery.total,
        hasMorePhotos: gallery.hasMore,
      },
      {
        ogTitle: 'Profil Breeder & Galeri Kegiatan — MR KOI Blitar',
        ogDescription:
          'Kenali profil breeder MR KOI Blitar, standar karantina, pengemasan aman, serta galeri foto kegiatan kolam di Blitar.',
      }
    )
  }

  async aboutPhotos({ request, response }: HttpContext) {
    const offset = Math.max(0, Number(request.input('offset', 0)) || 0)
    const limit = Math.min(20, Math.max(1, Number(request.input('limit', 5)) || 5))
    const service = new AboutService()
    const data = await service.listPhotosPaginated(offset, limit)
    return response.json(data)
  }

  async contact({ inertia }: HttpContext) {
    return inertia.render(
      'contact',
      {},
      {
        ogTitle: 'Kontak & Lokasi Breeder — MR KOI Blitar',
        ogDescription:
          'Hubungi tim MR KOI Blitar via WhatsApp dan lihat peta lokasi farm koi kami di Blitar, Jawa Timur.',
      }
    )
  }

  async sitemap({ request, response }: HttpContext) {
    const host = request.host()
    const baseUrl = host ? `${request.protocol()}://${host}` : env.get('APP_URL').replace(/\/$/, '')
    const [koiRows, productRows] = await Promise.all([
      Koi.query().whereNull('deleted_at').select('slug', 'updated_at'),
      Product.query()
        .whereNull('deleted_at')
        .whereNot('status', 'draft')
        .select('slug', 'updated_at'),
    ])

    const staticPaths = [
      '/',
      '/available-koi',
      '/produk',
      '/champions',
      '/ready-for-champion',
      '/about',
      '/contact',
    ]
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc></url>`),
      ...koiRows.map(
        (k) =>
          `<url><loc>${baseUrl}/koi/${k.slug}</loc>${
            k.updatedAt ? `<lastmod>${k.updatedAt.toISODate()}</lastmod>` : ''
          }</url>`
      ),
      ...productRows.map(
        (p) =>
          `<url><loc>${baseUrl}/produk/${p.slug}</loc>${
            p.updatedAt ? `<lastmod>${p.updatedAt.toISODate()}</lastmod>` : ''
          }</url>`
      ),
    ]

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    return response.header('Content-Type', 'application/xml; charset=utf-8').send(xml)
  }

  async robots({ request, response }: HttpContext) {
    const host = request.host()
    const baseUrl = host ? `${request.protocol()}://${host}` : env.get('APP_URL').replace(/\/$/, '')
    const txt = `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
    return response.header('Content-Type', 'text/plain; charset=utf-8').send(txt)
  }
}
