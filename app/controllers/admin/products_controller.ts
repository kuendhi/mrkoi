import type { HttpContext } from '@adonisjs/core/http'
import Product from '#models/product'
import MediaService from '#services/media_service'
import AuditService from '#services/audit_service'
import { adminProductValidator } from '#validators/admin'
import { cleanText, escapeLike } from '../../utils/sanitize.js'
import string from '@adonisjs/core/helpers/string'
import { DateTime } from 'luxon'

export default class AdminProductsController {
  async index({ request, inertia }: HttpContext) {
    const search = cleanText(request.input('search', ''))
    const category = cleanText(request.input('category', 'all'))

    const query = Product.query().whereNull('deleted_at')

    if (['pakan', 'obat', 'aksesoris'].includes(category)) {
      query.where('category', category)
    }

    if (search) {
      const term = `%${escapeLike(search)}%`
      query.where((sub) => {
        sub.where('name', 'like', term).orWhere('code', 'like', term).orWhere('brand', 'like', term)
      })
    }

    const rows = await query.orderBy('id', 'desc')

    return inertia.render('admin/products/index', {
      items: rows.map((p) => ({
        id: p.id,
        code: p.code,
        slug: p.slug,
        name: p.name,
        category: p.category as 'pakan' | 'obat' | 'aksesoris',
        brand: p.brand ?? '',
        unitLabel: p.unitLabel ?? '',
        stock: Number(p.stock),
        priceAmount: Number(p.priceAmount),
        status: p.status as 'available' | 'out_of_stock' | 'draft',
        isFeatured: Boolean(p.isFeatured),
        imagePath: p.imagePath,
      })),
      filters: { search, category },
    })
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('admin/products/form', {
      product: null,
    })
  }

  async store({ request, response, auth, session }: HttpContext) {
    const payload = await request.validateUsing(adminProductValidator)
    const audit = new AuditService()

    const baseSlug = string.slug(`${payload.name}-${payload.code}`, { lower: true })
    const existingSlug = await Product.findBy('slug', baseSlug)
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug

    const existingCode = await Product.findBy('code', payload.code)
    if (existingCode) {
      session.flash('error', `Kode produk "${payload.code}" sudah digunakan.`)
      return response.redirect().back()
    }

    let imagePath: string | null = null
    const photo = request.file('photo', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (photo && photo.isValid) {
      const mediaService = new MediaService()
      const saved = await mediaService.saveWebpImage(photo, 'products')
      imagePath = saved.filePath
    }

    const product = await Product.create({
      code: cleanText(payload.code),
      slug,
      name: cleanText(payload.name),
      category: payload.category,
      brand: cleanText(payload.brand) || null,
      unitLabel: cleanText(payload.unitLabel) || null,
      stock: payload.stock,
      priceAmount: payload.priceAmount,
      priceCurrency: 'IDR',
      status: payload.status,
      isFeatured: Boolean(payload.isFeatured),
      imagePath,
      description: cleanText(payload.description) || null,
    })

    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'product.create',
      entity: 'product',
      entityId: product.id,
      changes: { code: product.code, name: product.name, category: product.category },
      ip: request.ip(),
    })

    session.flash('success', `Produk "${product.name}" berhasil ditambahkan.`)
    return response.redirect().toRoute('admin.products.edit', { id: product.id })
  }

  async edit({ params, inertia }: HttpContext) {
    const product = await Product.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .firstOrFail()

    return inertia.render('admin/products/form', {
      product: {
        id: product.id,
        code: product.code,
        slug: product.slug,
        name: product.name,
        category: product.category as 'pakan' | 'obat' | 'aksesoris',
        brand: product.brand ?? '',
        unitLabel: product.unitLabel ?? '',
        stock: Number(product.stock),
        priceAmount: Number(product.priceAmount),
        status: product.status as 'available' | 'out_of_stock' | 'draft',
        isFeatured: Boolean(product.isFeatured),
        imagePath: product.imagePath,
        description: product.description ?? '',
      },
    })
  }

  async update({ params, request, response, auth, session }: HttpContext) {
    const payload = await request.validateUsing(adminProductValidator)
    const product = await Product.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .firstOrFail()
    const audit = new AuditService()

    const duplicateCode = await Product.query()
      .where('code', payload.code)
      .whereNot('id', product.id)
      .first()
    if (duplicateCode) {
      session.flash('error', `Kode produk "${payload.code}" sudah dipakai produk lain.`)
      return response.redirect().back()
    }

    product.merge({
      code: cleanText(payload.code),
      name: cleanText(payload.name),
      category: payload.category,
      brand: cleanText(payload.brand) || null,
      unitLabel: cleanText(payload.unitLabel) || null,
      stock: payload.stock,
      priceAmount: payload.priceAmount,
      status: payload.status,
      isFeatured: Boolean(payload.isFeatured),
      description: cleanText(payload.description) || null,
    })
    await product.save()

    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'product.update',
      entity: 'product',
      entityId: product.id,
      changes: { code: product.code, name: product.name, stock: product.stock },
      ip: request.ip(),
    })

    session.flash('success', `Produk "${product.name}" berhasil diperbarui.`)
    return response.redirect().back()
  }

  async uploadPhoto({ params, request, response, session }: HttpContext) {
    const product = await Product.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .firstOrFail()

    const photo = request.file('photo', {
      size: '15mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })

    if (!photo || !photo.isValid) {
      session.flash('error', photo?.errors?.[0]?.message ?? 'File foto tidak valid.')
      return response.redirect().back()
    }

    const mediaService = new MediaService()
    const saved = await mediaService.saveWebpImage(photo, 'products')

    if (product.imagePath) {
      await mediaService.deletePublicFile(product.imagePath)
    }

    product.imagePath = saved.filePath
    await product.save()

    session.flash('success', 'Foto produk berhasil diunggah.')
    return response.redirect().back()
  }

  async destroy({ params, request, response, auth, session }: HttpContext) {
    const product = await Product.query()
      .where('id', params.id)
      .whereNull('deleted_at')
      .firstOrFail()
    const audit = new AuditService()

    product.deletedAt = DateTime.utc()
    await product.save()

    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'product.delete',
      entity: 'product',
      entityId: product.id,
      changes: { deletedCode: product.code, deletedName: product.name },
      ip: request.ip(),
    })

    session.flash('success', `Produk "${product.name}" berhasil dihapus.`)
    return response.redirect().toRoute('admin.products.index')
  }
}
