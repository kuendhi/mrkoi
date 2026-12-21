import type { HttpContext } from '@adonisjs/core/http'
import Koi from '#models/koi'
import env from '#start/env'

export default class PagesController {
  async about({ inertia }: HttpContext) {
    return inertia.render('about', {})
  }

  async contact({ inertia }: HttpContext) {
    return inertia.render('contact', {})
  }

  async sitemap({ response }: HttpContext) {
    const baseUrl = env.get('APP_URL').replace(/\/$/, '')
    const koiRows = await Koi.query().whereNull('deleted_at').select('slug', 'updated_at')

    const staticPaths = ['/', '/available-koi', '/champions', '/about', '/contact']
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc></url>`),
      ...koiRows.map(
        (k) =>
          `<url><loc>${baseUrl}/koi/${k.slug}</loc>${
            k.updatedAt ? `<lastmod>${k.updatedAt.toISODate()}</lastmod>` : ''
          }</url>`
      ),
    ]

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    return response.header('Content-Type', 'application/xml; charset=utf-8').send(xml)
  }

  async robots({ response }: HttpContext) {
    const baseUrl = env.get('APP_URL').replace(/\/$/, '')
    const txt = `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${baseUrl}/sitemap.xml\n`
    return response.header('Content-Type', 'text/plain; charset=utf-8').send(txt)
  }
}
