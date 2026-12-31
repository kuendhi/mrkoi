export interface HeroBannerDto {
  id: number
  eyebrow: string | null
  title: string
  subtitle: string | null
  eventName: string | null
  eventLocation: string | null
  koiLabel: string | null
  koiSizeLabel: string | null
  originLine: string | null
  ownerName: string | null
  imagePath: string | null
  ctaLabel: string | null
  ctaUrl: string | null
}

export interface FullJpgBannerDto {
  id: number
  title: string
  imagePath: string
  ctaUrl: string | null
}

export interface VarietyPillDto {
  id: number
  name: string
  slug: string
  showInFilter: boolean
}

export interface KoiCardDto {
  id: number
  code: string
  slug: string
  name: string
  varietyName: string
  varietySlug: string
  sizeCm: number
  sex: 'female' | 'male' | 'unknown'
  priceAmount: number
  priceCurrency: string
  status: 'available' | 'reserved' | 'sold'
  isFeatured: boolean
  isChampion: boolean
  championBadge: string | null
  hasVideo?: boolean
  primaryPhotoUrl: string | null
  clickCount: number
}

export interface ChampionDto {
  id: number
  title: string
  eventName: string
  year: number
  location: string
  photoPath: string | null
  koiId?: number | null
  koiCode?: string | null
  koiName: string | null
  koiSlug: string | null
  clickCount: number
}
