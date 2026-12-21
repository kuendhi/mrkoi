import app from '@adonisjs/core/services/app'
import type { HttpContext } from '@adonisjs/core/http'
import { readFile } from 'node:fs/promises'
import { join, normalize } from 'node:path'
import sharp from 'sharp'
import Koi from '#models/koi'
import Product from '#models/product'

async function sendJpegFromPublicPath(response: HttpContext['response'], relPath: string | null) {
  if (!relPath) {
    return response.notFound('Image not found')
  }

  const sanitized = normalize(relPath).replace(/^([/\\])+/, '')
  if (sanitized.includes('..')) {
    return response.badRequest('Invalid path')
  }

  const fullPath = join(app.publicPath(), sanitized)
  try {
    const raw = await readFile(fullPath)
    const jpeg = await sharp(raw)
      .rotate()
      .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer()

    return response
      .header('Content-Type', 'image/jpeg')
      .header('Cache-Control', 'public, max-age=86400')
      .send(jpeg)
  } catch {
    return response.notFound('Image not found')
  }
}

export default class OgImageController {
  async koi({ params, response }: HttpContext) {
    const slug = String(params.slug || '').replace(/\.jpg$/i, '')
    const koi = await Koi.query()
      .where('slug', slug)
      .whereNull('deleted_at')
      .preload('media', (q) => q.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc'))
      .first()

    const photoPath = koi?.media?.[0]?.filePath ?? null
    return sendJpegFromPublicPath(response, photoPath)
  }

  async product({ params, response }: HttpContext) {
    const slug = String(params.slug || '').replace(/\.jpg$/i, '')
    const product = await Product.query().where('slug', slug).whereNull('deleted_at').first()

    return sendJpegFromPublicPath(response, product?.imagePath ?? null)
  }
}
