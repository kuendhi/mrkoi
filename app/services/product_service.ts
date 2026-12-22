import Product from '#models/product'
import { ensureClickCountColumns } from '#services/click_tracker_service'
import type { ProductCardDto, ProductCategory, ProductStatus } from '../dto/product_dto.js'
import { escapeLike } from '../utils/sanitize.js'

function toProductDto(p: Product): ProductCardDto {
  return {
    id: p.id,
    code: p.code,
    slug: p.slug,
    name: p.name,
    category: p.category as ProductCategory,
    brand: p.brand,
    unitLabel: p.unitLabel,
    stock: Number(p.stock),
    priceAmount: Number(p.priceAmount),
    priceCurrency: p.priceCurrency,
    status: p.status as ProductStatus,
    isFeatured: Boolean(p.isFeatured),
    imagePath: p.imagePath,
    description: p.description,
    clickCount: Number(p.clickCount ?? 0),
  }
}

export default class ProductService {
  async listPublicProducts(filters: { category?: string; search?: string; sort?: string }) {
    await ensureClickCountColumns()
    const query = Product.query().whereNull('deleted_at').whereNot('status', 'draft')

    if (filters.category && ['pakan', 'obat', 'aksesoris'].includes(filters.category)) {
      query.where('category', filters.category)
    }

    if (filters.search && filters.search.trim().length > 0) {
      const term = `%${escapeLike(filters.search.trim())}%`
      query.where((sub) => {
        sub.where('name', 'like', term).orWhere('code', 'like', term).orWhere('brand', 'like', term)
      })
    }

    if (filters.sort === 'price_asc') {
      query.orderBy('price_amount', 'asc')
    } else if (filters.sort === 'price_desc') {
      query.orderBy('price_amount', 'desc')
    } else {
      query.orderBy('is_featured', 'desc').orderBy('id', 'desc')
    }

    const rows = await query
    return rows.map(toProductDto)
  }

  async listFeaturedProducts(limit = 4) {
    await ensureClickCountColumns()
    const rows = await Product.query()
      .whereNull('deleted_at')
      .where('status', 'available')
      .orderBy('is_featured', 'desc')
      .orderBy('id', 'asc')
      .limit(limit)

    return rows.map(toProductDto)
  }

  async getProductBySlug(slug: string) {
    await ensureClickCountColumns()
    const row = await Product.query()
      .where('slug', slug)
      .whereNull('deleted_at')
      .whereNot('status', 'draft')
      .firstOrFail()

    const relatedRows = await Product.query()
      .whereNull('deleted_at')
      .where('status', 'available')
      .where('category', row.category)
      .whereNot('id', row.id)
      .orderBy('id', 'desc')
      .limit(4)

    return {
      product: toProductDto(row),
      related: relatedRows.map(toProductDto),
    }
  }
}
