import app from '@adonisjs/core/services/app'
import type { MultipartFile } from '@adonisjs/core/bodyparser'
import { randomUUID } from 'node:crypto'
import { mkdir, stat, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

export default class MediaService {
  async saveWebpImage(
    file: MultipartFile,
    folder: 'koi' | 'banners' | 'champions' | 'proofs' | 'products' | 'about'
  ) {
    const allowedExts = ['jpg', 'jpeg', 'png', 'webp']
    const ext = (file.extname ?? '').toLowerCase()
    if (!allowedExts.includes(ext)) {
      throw new Error('Format gambar harus JPG, PNG, atau WebP.')
    }
    if (!file.tmpPath) {
      throw new Error('File upload sementara tidak ditemukan.')
    }

    const uploadDir = app.publicPath('uploads', folder)
    await mkdir(uploadDir, { recursive: true })

    const filename = `${randomUUID()}.webp`
    const destPath = join(uploadDir, filename)

    const processed = await sharp(file.tmpPath)
      .rotate()
      .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(destPath)

    const fileStat = await stat(destPath)

    return {
      filePath: `/uploads/${folder}/${filename}`,
      width: processed.width,
      height: processed.height,
      sizeBytes: fileStat.size,
    }
  }

  async deletePublicFile(filePath: string | null) {
    if (!filePath || !filePath.startsWith('/uploads/')) return
    const relative = filePath.replace(/^\/+/, '')
    const abs = app.publicPath(relative)
    try {
      await unlink(abs)
    } catch {
      // Ignore missing file on disk
    }
  }
}
