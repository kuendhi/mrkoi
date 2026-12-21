import type { HttpContext } from '@adonisjs/core/http'
import Koi from '#models/koi'
import KoiMedia from '#models/koi_media'
import Variety from '#models/variety'
import AdminService from '#services/admin_service'
import MediaService from '#services/media_service'
import AuditService from '#services/audit_service'
import { adminKoiValidator } from '#validators/admin'
import { DateTime } from 'luxon'

export default class AdminKoiController {
  async index({ request, inertia }: HttpContext) {
    const status = String(request.input('status', ''))
    const q = String(request.input('q', ''))
    const service = new AdminService()
    const koi = await service.listKoi(status, q)

    return inertia.render('admin/koi/index', { koi, filters: { status, q } })
  }

  async create({ inertia }: HttpContext) {
    const varieties = await Variety.query().where('is_active', true).orderBy('sort_order', 'asc')
    return inertia.render('admin/koi/form', {
      koi: null,
      varieties: varieties.map((v) => ({ id: v.id, name: v.name, category: v.category })),
    })
  }

  async store({ request, response, auth, session }: HttpContext) {
    const payload = await request.validateUsing(adminKoiValidator)
    const adminService = new AdminService()
    const audit = new AuditService()

    const slug = await adminService.makeUniqueSlug(payload.name, payload.sizeCm, payload.code)
    const koi = await Koi.create({
      code: payload.code,
      slug,
      name: payload.name,
      varietyId: payload.varietyId,
      sizeCm: String(payload.sizeCm),
      sex: payload.sex,
      ageMonths: payload.ageMonths ?? null,
      breeder: payload.breeder || 'MR KOI BLITAR',
      bloodline: payload.bloodline || null,
      priceAmount: payload.priceAmount,
      priceCurrency: 'IDR',
      status: payload.status,
      isFeatured: Boolean(payload.isFeatured),
      isChampion: Boolean(payload.isChampion || payload.championBadge?.trim()),
      championBadge: payload.championBadge?.trim() || null,
      showWhenSold: payload.showWhenSold ?? true,
      description: payload.description || null,
      publishedAt: DateTime.utc(),
    })

    const files = request.files('photos', {
      size: '10mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (files.length > 0) {
      await this.savePhotosForKoi(koi, files)
    }

    await this.syncYoutubeVideoForKoi(koi, payload.youtubeUrl)

    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'koi.created',
      entity: 'koi',
      entityId: koi.id,
      changes: { code: koi.code, name: koi.name, priceAmount: koi.priceAmount },
      ip: request.ip(),
    })

    session.flash('success', `Koi ${koi.name} berhasil ditambahkan.`)
    return response.redirect().toPath(`/admin/koi/${koi.id}/edit`)
  }

  async edit({ params, inertia }: HttpContext) {
    const [koi, varieties] = await Promise.all([
      Koi.query()
        .where('id', params.id)
        .whereNull('deleted_at')
        .preload('media', (m) => m.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc'))
        .firstOrFail(),
      Variety.query().where('is_active', true).orderBy('sort_order', 'asc'),
    ])

    const photoMedia = koi.media.filter((m) => m.type === 'photo')
    const videoMedia = koi.media.find((m) => m.type === 'video' && m.videoUrl)

    return inertia.render('admin/koi/form', {
      koi: {
        id: koi.id,
        code: koi.code,
        slug: koi.slug,
        name: koi.name,
        varietyId: koi.varietyId,
        sizeCm: Number(koi.sizeCm),
        sex: koi.sex as 'female' | 'male' | 'unknown',
        ageMonths: koi.ageMonths ?? '',
        breeder: koi.breeder ?? '',
        bloodline: koi.bloodline ?? '',
        priceAmount: Number(koi.priceAmount),
        status: koi.status as 'available' | 'reserved' | 'sold',
        isFeatured: koi.isFeatured,
        isChampion: koi.isChampion,
        championBadge: koi.championBadge ?? (koi.isChampion ? 'Juara' : ''),
        showWhenSold: koi.showWhenSold,
        description: koi.description ?? '',
        youtubeUrl: videoMedia?.videoUrl ?? '',
        media: photoMedia.map((m) => ({
          id: m.id,
          filePath: m.filePath,
          isPrimary: m.isPrimary,
          altText: m.altText,
        })),
      },
      varieties: varieties.map((v) => ({ id: v.id, name: v.name, category: v.category })),
    })
  }

  async update({ params, request, response, auth, session }: HttpContext) {
    const payload = await request.validateUsing(adminKoiValidator)
    const koi = await Koi.query().where('id', params.id).whereNull('deleted_at').firstOrFail()
    const audit = new AuditService()

    const prevPrice = Number(koi.priceAmount)
    const prevStatus = koi.status

    koi.merge({
      code: payload.code,
      name: payload.name,
      varietyId: payload.varietyId,
      sizeCm: String(payload.sizeCm),
      sex: payload.sex,
      ageMonths: payload.ageMonths ?? null,
      breeder: payload.breeder || 'MR KOI BLITAR',
      bloodline: payload.bloodline || null,
      priceAmount: payload.priceAmount,
      status: payload.status,
      isFeatured: Boolean(payload.isFeatured),
      isChampion: Boolean(payload.isChampion || payload.championBadge?.trim()),
      championBadge: payload.championBadge?.trim() || null,
      showWhenSold: payload.showWhenSold ?? true,
      description: payload.description || null,
    })
    await koi.save()

    await this.syncYoutubeVideoForKoi(koi, payload.youtubeUrl)

    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'koi.updated',
      entity: 'koi',
      entityId: koi.id,
      changes: {
        priceAmount: { from: prevPrice, to: payload.priceAmount },
        status: { from: prevStatus, to: payload.status },
      },
      ip: request.ip(),
    })

    session.flash('success', 'Data koi berhasil diperbarui.')
    return response.redirect().back()
  }

  async quickStatus({ params, request, response, auth, session }: HttpContext) {
    const status = String(request.input('status', ''))
    if (!['available', 'reserved', 'sold'].includes(status)) {
      session.flash('error', 'Status tidak valid.')
      return response.redirect().back()
    }

    const koi = await Koi.query().where('id', params.id).whereNull('deleted_at').firstOrFail()
    const prev = koi.status
    koi.status = status
    await koi.save()

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'koi.status_changed',
      entity: 'koi',
      entityId: koi.id,
      changes: { from: prev, to: status },
      ip: request.ip(),
    })

    session.flash('success', `Status ${koi.name} diubah ke ${status}.`)
    return response.redirect().back()
  }

  async toggleFeatured({ params, response, session }: HttpContext) {
    const koi = await Koi.query().where('id', params.id).whereNull('deleted_at').firstOrFail()
    koi.isFeatured = !koi.isFeatured
    await koi.save()

    session.flash(
      'success',
      `${koi.name} ${koi.isFeatured ? 'ditampilkan' : 'dihapus'} dari unggulan.`
    )
    return response.redirect().back()
  }

  async duplicate({ params, response, auth, request, session }: HttpContext) {
    const adminService = new AdminService()
    const copy = await adminService.duplicateKoi(Number(params.id))

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'koi.duplicated',
      entity: 'koi',
      entityId: copy.id,
      changes: { sourceId: Number(params.id), newCode: copy.code },
      ip: request.ip(),
    })

    session.flash('success', `Koi diduplikasi sebagai ${copy.code}.`)
    return response.redirect().toPath(`/admin/koi/${copy.id}/edit`)
  }

  async destroy({ params, request, response, auth, session }: HttpContext) {
    const koi = await Koi.query().where('id', params.id).whereNull('deleted_at').firstOrFail()
    koi.deletedAt = DateTime.utc()
    await koi.save()

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'koi.deleted',
      entity: 'koi',
      entityId: koi.id,
      changes: { code: koi.code, name: koi.name },
      ip: request.ip(),
    })

    session.flash('success', `Koi ${koi.name} berhasil dihapus.`)
    return response.redirect().back()
  }

  private async syncYoutubeVideoForKoi(koi: Koi, rawUrl?: string | null) {
    const cleanUrl = (rawUrl ?? '').trim()
    const existing = await KoiMedia.query().where('koi_id', koi.id).where('type', 'video').first()

    if (!cleanUrl) {
      if (existing) await existing.delete()
      return
    }

    if (existing) {
      existing.videoUrl = cleanUrl
      await existing.save()
    } else {
      await KoiMedia.create({
        koiId: koi.id,
        type: 'video',
        videoUrl: cleanUrl,
        altText: `Video ${koi.name}`,
        sortOrder: 999,
        isPrimary: false,
      })
    }
  }

  private async savePhotosForKoi(koi: Koi, files: ReturnType<HttpContext['request']['files']>) {
    const mediaService = new MediaService()
    const existingCountRow = await KoiMedia.query()
      .where('koi_id', koi.id)
      .count('* as total')
      .first()
    const order = Number(existingCountRow?.$extras.total ?? 0)
    const hasPrimary = Boolean(
      await KoiMedia.query().where('koi_id', koi.id).where('is_primary', true).first()
    )

    for (const [idx, file] of files.entries()) {
      if (!file.isValid) continue
      const saved = await mediaService.saveWebpImage(file, 'koi')
      await KoiMedia.create({
        koiId: koi.id,
        type: 'photo',
        filePath: saved.filePath,
        altText: `${koi.name} ${Number(koi.sizeCm)} cm`,
        sortOrder: order + idx,
        isPrimary: !hasPrimary && idx === 0,
        width: saved.width,
        height: saved.height,
        sizeBytes: saved.sizeBytes,
      })
    }
  }

  async uploadMedia({ params, request, response, session }: HttpContext) {
    const koi = await Koi.query().where('id', params.id).whereNull('deleted_at').firstOrFail()
    const files = request.files('photos', {
      size: '10mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })

    if (files.length === 0) {
      session.flash('error', 'Pilih minimal 1 foto untuk diunggah.')
      return response.redirect().back()
    }

    await this.savePhotosForKoi(koi, files)

    session.flash('success', 'Foto berhasil diunggah dan dioptimasi ke WebP.')
    return response.redirect().back()
  }

  async setPrimaryMedia({ params, response, session }: HttpContext) {
    const service = new AdminService()
    await service.setPrimaryMedia(Number(params.id), Number(params.mediaId))
    session.flash('success', 'Foto utama berhasil diperbarui.')
    return response.redirect().back()
  }

  async deleteMedia({ params, response, session }: HttpContext) {
    const media = await KoiMedia.query()
      .where('id', params.mediaId)
      .where('koi_id', params.id)
      .firstOrFail()

    const mediaService = new MediaService()
    await mediaService.deletePublicFile(media.filePath)
    await media.delete()

    session.flash('success', 'Foto berhasil dihapus.')
    return response.redirect().back()
  }
}
