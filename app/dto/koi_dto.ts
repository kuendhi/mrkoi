import type { ChampionDto, KoiCardDto } from './home_dto.js'

export type KoiMediaDto = {
  id: number
  type: 'photo' | 'video'
  filePath: string | null
  videoUrl: string | null
  altText: string | null
  isPrimary: boolean
}

export type KoiDetailDto = KoiCardDto & {
  ageMonths: number | null
  breeder: string | null
  bloodline: string | null
  showWhenSold: boolean
  description: string | null
  media: KoiMediaDto[]
  champions: ChampionDto[]
}

export type KoiFiltersDto = {
  variety: string
  sex: string
  status: string
  minSize: string
  maxSize: string
  minPrice: string
  maxPrice: string
  sort: string
  q: string
}

export type PaginationMetaDto = {
  page: number
  perPage: number
  total: number
  lastPage: number
}

export type InquiryVerifiedItemDto = {
  id: number
  code: string
  slug: string
  name: string
  varietyName: string
  sizeCm: number
  sex: 'female' | 'male' | 'unknown'
  priceAmount: number
  status: 'available' | 'reserved' | 'sold'
  primaryPhotoUrl: string | null
  isAvailable: boolean
}
