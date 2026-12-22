export type ProductCategory = 'pakan' | 'obat' | 'aksesoris'
export type ProductStatus = 'available' | 'out_of_stock' | 'draft'

export interface ProductCardDto {
  id: number
  code: string
  slug: string
  name: string
  category: ProductCategory
  brand: string | null
  unitLabel: string | null
  stock: number
  priceAmount: number
  priceCurrency: string
  status: ProductStatus
  isFeatured: boolean
  imagePath: string | null
  description: string | null
  clickCount: number
}
