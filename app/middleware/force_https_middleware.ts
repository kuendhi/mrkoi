import app from '@adonisjs/core/services/app'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class ForceHttpsMiddleware {
  async handle({ request, response }: HttpContext, next: NextFn) {
    if (app.inProduction) {
      const host = request.host() ?? ''
      const forwardedProto = request.header('x-forwarded-proto')
      const isHttps = request.protocol() === 'https' || forwardedProto === 'https'

      if (host.includes('mrkoiblitar.com') && (!isHttps || host.startsWith('www.'))) {
        const canonicalHost = host.replace(/^www\./, '')
        return response
          .redirect()
          .status(301)
          .toPath(`https://${canonicalHost}${request.url(true)}`)
      }
    }

    return next()
  }
}
