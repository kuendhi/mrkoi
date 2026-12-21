import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

export default class HealthController {
  async index({ response }: HttpContext) {
    try {
      await db.rawQuery('SELECT 1')
      return response.ok({
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      })
    } catch {
      return response.serviceUnavailable({
        status: 'error',
        database: 'disconnected',
      })
    }
  }
}
