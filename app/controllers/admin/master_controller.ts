import db from '@adonisjs/lucid/services/db'
import type { HttpContext } from '@adonisjs/core/http'
import Variety from '#models/variety'
import Champion from '#models/champion'
import ReadyChampion from '#models/ready_champion'
import Banner from '#models/banner'
import Inquiry from '#models/inquiry'
import Setting from '#models/setting'
import AdminService from '#services/admin_service'
import AboutService from '#services/about_service'
import ReadyChampionService, { ensureReadyChampionsTable } from '#services/ready_champion_service'
import MediaService from '#services/media_service'
import AuditService from '#services/audit_service'
import {
  adminBannerValidator,
  adminChampionValidator,
  adminFullJpgBannerValidator,
  adminSettingsValidator,
  adminVarietyValidator,
} from '#validators/admin'
import { DateTime } from 'luxon'

export default class MasterController {
  async varieties({ inertia }: HttpContext) {
    const service = new AdminService()
    const varieties = await service.listVarieties()
    return inertia.render('admin/varieties', { varieties })
  }

  async storeVariety({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(adminVarietyValidator)
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    await Variety.create({
      name: payload.name,
      slug,
      category: payload.category || null,
      showInFilter: payload.showInFilter ?? true,
      sortOrder: payload.sortOrder ?? 0,
      isActive: payload.isActive ?? true,
    })

    session.flash('success', `Varietas ${payload.name} berhasil ditambahkan.`)
    return response.redirect().back()
  }

  async toggleVariety({ params, response, session }: HttpContext) {
    const variety = await Variety.findOrFail(params.id)
    variety.isActive = !variety.isActive
    await variety.save()

    session.flash('success', `Varietas ${variety.name} diperbarui.`)
    return response.redirect().back()
  }

  async champions({ inertia }: HttpContext) {
    const service = new AdminService()
    const data = await service.listChampions()
    return inertia.render('admin/champions', data)
  }

  async storeChampion({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(adminChampionValidator)
    let photoPath: string | null = null
    const photoFile = request.file('photo', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (photoFile && photoFile.isValid) {
      const mediaService = new MediaService()
      const saved = await mediaService.saveWebpImage(photoFile, 'champions')
      photoPath = saved.filePath
    }

    await Champion.create({
      koiId: payload.koiId ?? null,
      title: payload.title,
      eventName: payload.eventName,
      year: payload.year,
      location: payload.location,
      photoPath,
      description: payload.description || null,
      sortOrder: 0,
    })

    session.flash('success', 'Data champion berhasil ditambahkan.')
    return response.redirect().back()
  }

  async updateChampion({ params, request, response, session }: HttpContext) {
    const payload = await request.validateUsing(adminChampionValidator)
    const champion = await Champion.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .firstOrFail()

    const mediaService = new MediaService()
    const photoFile = request.file('photo', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })

    if (photoFile && photoFile.isValid) {
      const saved = await mediaService.saveWebpImage(photoFile, 'champions')
      if (champion.photoPath) {
        await mediaService.deletePublicFile(champion.photoPath)
      }
      champion.photoPath = saved.filePath
    } else if (payload.removePhoto && champion.photoPath) {
      await mediaService.deletePublicFile(champion.photoPath)
      champion.photoPath = null
    }

    champion.merge({
      koiId: payload.koiId ?? null,
      title: payload.title,
      eventName: payload.eventName,
      year: payload.year,
      location: payload.location,
      description: payload.description || null,
    })
    await champion.save()

    session.flash('success', 'Data champion berhasil diperbarui.')
    return response.redirect().back()
  }

  async destroyChampion({ params, response, session }: HttpContext) {
    const champion = await Champion.findOrFail(params.id)
    champion.deletedAt = DateTime.utc()
    await champion.save()

    session.flash('success', 'Data champion dihapus.')
    return response.redirect().back()
  }

  async readyChampions({ inertia }: HttpContext) {
    const service = new ReadyChampionService()
    const data = await service.listAdmin()
    return inertia.render('admin/ready_champions', data)
  }

  async storeReadyChampion({ request, response, session }: HttpContext) {
    await ensureReadyChampionsTable()
    const payload = await request.validateUsing(adminChampionValidator)
    let photoPath: string | null = null
    const photoFile = request.file('photo', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (photoFile && photoFile.isValid) {
      const mediaService = new MediaService()
      const saved = await mediaService.saveWebpImage(photoFile, 'champions')
      photoPath = saved.filePath
    }

    await ReadyChampion.create({
      koiId: payload.koiId ?? null,
      title: payload.title,
      eventName: payload.eventName,
      year: payload.year,
      location: payload.location,
      photoPath,
      description: payload.description || null,
      sortOrder: 0,
    })

    session.flash('success', 'Data Ready for Champion berhasil ditambahkan.')
    return response.redirect().back()
  }

  async updateReadyChampion({ params, request, response, session }: HttpContext) {
    await ensureReadyChampionsTable()
    const payload = await request.validateUsing(adminChampionValidator)
    const item = await ReadyChampion.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .firstOrFail()

    const mediaService = new MediaService()
    const photoFile = request.file('photo', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })

    if (photoFile && photoFile.isValid) {
      const saved = await mediaService.saveWebpImage(photoFile, 'champions')
      if (item.photoPath) {
        await mediaService.deletePublicFile(item.photoPath)
      }
      item.photoPath = saved.filePath
    } else if (payload.removePhoto && item.photoPath) {
      await mediaService.deletePublicFile(item.photoPath)
      item.photoPath = null
    }

    item.merge({
      koiId: payload.koiId ?? null,
      title: payload.title,
      eventName: payload.eventName,
      year: payload.year,
      location: payload.location,
      description: payload.description || null,
    })
    await item.save()

    session.flash('success', 'Data Ready for Champion berhasil diperbarui.')
    return response.redirect().back()
  }

  async destroyReadyChampion({ params, response, session }: HttpContext) {
    await ensureReadyChampionsTable()
    const item = await ReadyChampion.findOrFail(params.id)
    item.deletedAt = DateTime.utc()
    await item.save()

    session.flash('success', 'Data Ready for Champion dihapus.')
    return response.redirect().back()
  }

  async about({ inertia }: HttpContext) {
    const service = new AboutService()
    const [profile, photos] = await Promise.all([service.getProfile(), service.listAllPhotos()])
    return inertia.render('admin/about', { profile, photos })
  }

  async updateAboutProfile({ request, response, session }: HttpContext) {
    const service = new AboutService()
    await service.saveProfile({
      eyebrow: String(request.input('eyebrow', '')),
      titlePrefix: String(request.input('titlePrefix', '')),
      titleHighlight: String(request.input('titleHighlight', '')),
      description: String(request.input('description', '')),
      card1Title: String(request.input('card1Title', '')),
      card1Desc: String(request.input('card1Desc', '')),
      card2Title: String(request.input('card2Title', '')),
      card2Desc: String(request.input('card2Desc', '')),
      card3Title: String(request.input('card3Title', '')),
      card3Desc: String(request.input('card3Desc', '')),
      ctaLabel: String(request.input('ctaLabel', '')),
      ctaUrl: String(request.input('ctaUrl', '/available-koi')) || '/available-koi',
      galleryTitle: String(request.input('galleryTitle', '')),
      gallerySubtitle: String(request.input('gallerySubtitle', '')),
    })
    session.flash('success', 'Profil breeder berhasil diperbarui.')
    return response.redirect().back()
  }

  async uploadAboutPhotos({ request, response, session }: HttpContext) {
    const files = request.files('photos', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    const rawCaptions = request.input('captions')
    const captions: string[] = Array.isArray(rawCaptions)
      ? rawCaptions.map((c) => String(c ?? ''))
      : rawCaptions !== undefined
        ? [String(rawCaptions ?? '')]
        : []

    if (!files || files.length === 0) {
      session.flash('error', 'Pilih minimal satu foto kegiatan untuk diunggah.')
      return response.redirect().back()
    }

    const mediaService = new MediaService()
    const aboutService = new AboutService()
    let uploadedCount = 0

    for (const [i, file] of files.entries()) {
      if (!file || !file.isValid) continue
      const saved = await mediaService.saveWebpImage(file, 'about')
      await aboutService.addPhoto(saved.filePath, captions[i] ?? '')
      uploadedCount++
    }

    if (uploadedCount === 0) {
      session.flash('error', 'Tidak ada foto valid yang dapat diunggah.')
    } else {
      session.flash('success', `${uploadedCount} foto kegiatan berhasil diunggah.`)
    }
    return response.redirect().back()
  }

  async updateAboutPhotoCaption({ params, request, response, session }: HttpContext) {
    const aboutService = new AboutService()
    const caption = String(request.input('caption', ''))
    await aboutService.updateCaption(Number(params.id), caption)
    session.flash('success', 'Keterangan foto diperbarui.')
    return response.redirect().back()
  }

  async destroyAboutPhoto({ params, response, session }: HttpContext) {
    const aboutService = new AboutService()
    const mediaService = new MediaService()
    const row = await aboutService.softDeletePhoto(Number(params.id))
    if (row.imagePath) {
      await mediaService.deletePublicFile(row.imagePath)
    }
    session.flash('success', 'Foto kegiatan dihapus.')
    return response.redirect().back()
  }

  async banners({ inertia }: HttpContext) {
    const service = new AdminService()
    const [banner, fullJpgBanners] = await Promise.all([
      service.getHeroBanner(),
      service.listFullJpgBanners(),
    ])
    return inertia.render('admin/banners', { banner, fullJpgBanners })
  }

  async updateBanner({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(adminBannerValidator)
    const hasOwnerCol = await db.connection().schema.hasColumn('banners', 'owner_name')
    if (!hasOwnerCol) {
      await db.connection().schema.alterTable('banners', (table) => {
        table.string('owner_name', 150).nullable().after('origin_line')
      })
    }

    let banner = await Banner.query().where('placement', 'hero').first()
    if (!banner) {
      banner = new Banner()
      banner.placement = 'hero'
      banner.sortOrder = 1
    }

    const imageFile = request.file('image', {
      size: '8mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    const mediaService = new MediaService()
    if (imageFile && imageFile.isValid) {
      const saved = await mediaService.saveWebpImage(imageFile, 'banners')
      if (banner.imagePath) {
        await mediaService.deletePublicFile(banner.imagePath)
      }
      banner.imagePath = saved.filePath
    } else if (payload.removeImage && banner.imagePath) {
      await mediaService.deletePublicFile(banner.imagePath)
      banner.imagePath = null
    }

    banner.merge({
      eyebrow: payload.eyebrow || null,
      title: payload.title,
      subtitle: payload.subtitle || null,
      eventName: payload.eventName || null,
      eventLocation: payload.eventLocation || null,
      koiLabel: payload.koiLabel || null,
      koiSizeLabel: payload.koiSizeLabel || null,
      originLine: payload.originLine || null,
      ownerName: payload.ownerName || null,
      ctaLabel: payload.ctaLabel || null,
      ctaUrl: payload.ctaUrl || '/available-koi',
      isActive: payload.isActive ?? true,
    })
    await banner.save()

    session.flash('success', 'Banner hero berhasil diperbarui.')
    return response.redirect().back()
  }

  async storeFullJpgBanner({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(adminFullJpgBannerValidator)
    const imageFile = request.file('image', {
      size: '10mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (!imageFile || !imageFile.isValid) {
      session.flash('error', 'Gambar banner JPG wajib diunggah (maks. 10 MB).')
      return response.redirect().back()
    }

    const mediaService = new MediaService()
    const saved = await mediaService.saveJpegBanner(imageFile)

    await Banner.create({
      placement: 'hero_jpg',
      title: payload.title,
      imagePath: saved.filePath,
      ctaUrl: payload.ctaUrl || null,
      sortOrder: payload.sortOrder ?? 1,
      isActive: payload.isActive ?? true,
    })

    session.flash('success', 'Banner Full JPG berhasil ditambahkan.')
    return response.redirect().back()
  }

  async updateFullJpgBanner({ params, request, response, session }: HttpContext) {
    const banner = await Banner.query()
      .where('id', params.id)
      .where('placement', 'hero_jpg')
      .firstOrFail()
    const payload = await request.validateUsing(adminFullJpgBannerValidator)

    const imageFile = request.file('image', {
      size: '10mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (imageFile && imageFile.isValid) {
      const mediaService = new MediaService()
      const saved = await mediaService.saveJpegBanner(imageFile)
      if (banner.imagePath) {
        await mediaService.deletePublicFile(banner.imagePath)
      }
      banner.imagePath = saved.filePath
    }

    banner.merge({
      title: payload.title,
      ctaUrl: payload.ctaUrl || null,
      sortOrder: payload.sortOrder ?? banner.sortOrder,
      isActive: payload.isActive ?? banner.isActive,
    })
    await banner.save()

    session.flash('success', 'Banner Full JPG berhasil diperbarui.')
    return response.redirect().back()
  }

  async destroyFullJpgBanner({ params, response, session }: HttpContext) {
    const banner = await Banner.query()
      .where('id', params.id)
      .where('placement', 'hero_jpg')
      .firstOrFail()
    const mediaService = new MediaService()
    if (banner.imagePath) {
      await mediaService.deletePublicFile(banner.imagePath)
    }
    await banner.delete()

    session.flash('success', 'Banner Full JPG berhasil dihapus.')
    return response.redirect().back()
  }

  async inquiries({ request, inertia }: HttpContext) {
    const status = String(request.input('status', ''))
    const service = new AdminService()
    const inquiries = await service.listInquiries(status)
    return inertia.render('admin/inquiries', { inquiries, activeStatus: status })
  }

  async updateInquiryStatus({ params, request, response, auth, session }: HttpContext) {
    const status = String(request.input('status', ''))
    if (!['new', 'followed_up', 'closed'].includes(status)) {
      session.flash('error', 'Status inquiry tidak valid.')
      return response.redirect().back()
    }

    const inquiry = await Inquiry.findOrFail(params.id)
    const prev = inquiry.status
    inquiry.status = status
    await inquiry.save()

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'inquiry.status_changed',
      entity: 'inquiry',
      entityId: inquiry.id,
      changes: { from: prev, to: status },
      ip: request.ip(),
    })

    session.flash('success', `Status inquiry ${inquiry.code} diubah.`)
    return response.redirect().back()
  }

  async settings({ bouncer, inertia }: HttpContext) {
    await bouncer.with('AdminPolicy').authorize('manageSettings')
    const service = new AdminService()
    const settings = await service.getSettingsMap()
    return inertia.render('admin/settings', { settings })
  }

  async updateSettings({ bouncer, request, response, auth, session }: HttpContext) {
    await bouncer.with('AdminPolicy').authorize('manageSettings')
    const payload = await request.validateUsing(adminSettingsValidator)

    const pairs = [
      { key: 'whatsapp_number', group: 'contact', value: payload.whatsappNumber },
      { key: 'site_title', group: 'seo', value: payload.siteTitle },
      { key: 'seo_description', group: 'seo', value: payload.seoDescription },
      { key: 'whatsapp_template', group: 'contact', value: payload.whatsappTemplate },
    ]

    for (const p of pairs) {
      await Setting.updateOrCreate({ key: p.key }, p)
    }

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'settings.updated',
      entity: 'settings',
      changes: { whatsappNumber: payload.whatsappNumber, siteTitle: payload.siteTitle },
      ip: request.ip(),
    })

    session.flash('success', 'Pengaturan situs berhasil disimpan.')
    return response.redirect().back()
  }

  async activityLogs({ bouncer, inertia }: HttpContext) {
    await bouncer.with('AdminPolicy').authorize('manageUsers')
    const service = new AdminService()
    const logs = await service.listActivityLogs()
    return inertia.render('admin/activity_logs', { logs })
  }

  async tutorials({ inertia }: HttpContext) {
    return inertia.render('admin/tutorials', {})
  }
}
