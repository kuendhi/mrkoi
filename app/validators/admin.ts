import vine from '@vinejs/vine'

export const adminKoiValidator = vine.compile(
  vine.object({
    code: vine.string().trim().minLength(2).maxLength(30),
    name: vine.string().trim().minLength(2).maxLength(150),
    varietyId: vine.number().positive(),
    sizeCm: vine.number().positive().max(200),
    sex: vine.enum(['female', 'male', 'unknown'] as const),
    ageMonths: vine.number().min(0).max(600).optional(),
    breeder: vine.string().trim().maxLength(120).optional(),
    bloodline: vine.string().trim().maxLength(120).optional(),
    priceAmount: vine.number().min(0),
    status: vine.enum(['available', 'reserved', 'sold'] as const),
    isFeatured: vine.boolean().optional(),
    isChampion: vine.boolean().optional(),
    championBadge: vine.string().trim().maxLength(190).nullable().optional(),
    showWhenSold: vine.boolean().optional(),
    description: vine.string().trim().maxLength(5000).optional(),
    youtubeUrl: vine.string().trim().maxLength(500).nullable().optional(),
  })
)

export const adminVarietyValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(80),
    category: vine.string().trim().maxLength(60).optional(),
    showInFilter: vine.boolean().optional(),
    sortOrder: vine.number().min(0).optional(),
    isActive: vine.boolean().optional(),
  })
)

export const adminChampionValidator = vine.compile(
  vine.object({
    koiId: vine.number().positive().nullable().optional(),
    title: vine.string().trim().minLength(2).maxLength(150),
    eventName: vine.string().trim().minLength(2).maxLength(190),
    year: vine.number().min(1990).max(2100),
    location: vine.string().trim().minLength(2).maxLength(120),
    description: vine.string().trim().maxLength(2000).nullable().optional(),
    removePhoto: vine.boolean().nullable().optional(),
  })
)

export const adminBannerValidator = vine.compile(
  vine.object({
    eyebrow: vine.string().trim().maxLength(100).optional(),
    title: vine.string().trim().minLength(2).maxLength(180),
    subtitle: vine.string().trim().maxLength(255).optional(),
    eventName: vine.string().trim().maxLength(150).optional(),
    eventLocation: vine.string().trim().maxLength(120).optional(),
    koiLabel: vine.string().trim().maxLength(150).optional(),
    koiSizeLabel: vine.string().trim().maxLength(40).optional(),
    originLine: vine.string().trim().maxLength(190).optional(),
    ownerName: vine.string().trim().maxLength(150).optional(),
    ctaLabel: vine.string().trim().maxLength(80).optional(),
    ctaUrl: vine.string().trim().maxLength(255).optional(),
    isActive: vine.boolean().optional(),
    removeImage: vine.boolean().optional(),
  })
)

export const adminFullJpgBannerValidator = vine.compile(
  vine.object({
    title: vine.string().trim().minLength(2).maxLength(180),
    ctaUrl: vine.string().trim().maxLength(255).optional(),
    sortOrder: vine.number().min(0).max(9999).optional(),
    isActive: vine.boolean().optional(),
  })
)

export const adminSettingsValidator = vine.compile(
  vine.object({
    whatsappNumber: vine.string().trim().minLength(8).maxLength(25),
    siteTitle: vine.string().trim().minLength(2).maxLength(150),
    seoDescription: vine.string().trim().minLength(10).maxLength(400),
    whatsappTemplate: vine.string().trim().minLength(10).maxLength(1000),
  })
)

export const adminTransactionValidator = vine.compile(
  vine.object({
    inquiryId: vine.number().positive().nullable().optional(),
    buyerName: vine.string().trim().minLength(2).maxLength(120),
    buyerWhatsapp: vine.string().trim().maxLength(30).optional(),
    shippingDestination: vine.string().trim().maxLength(255).optional(),
    itemsSummary: vine.string().trim().minLength(2).maxLength(2000),
    totalAmount: vine.number().min(0),
    paymentMethod: vine.enum(['cash', 'transfer'] as const),
    paymentStatus: vine.enum(['pending', 'paid', 'cancelled'] as const),
    paymentNote: vine.string().trim().maxLength(2000).optional(),
  })
)

export const adminProductValidator = vine.compile(
  vine.object({
    code: vine.string().trim().minLength(2).maxLength(30),
    name: vine.string().trim().minLength(2).maxLength(150),
    category: vine.enum(['pakan', 'obat', 'aksesoris'] as const),
    brand: vine.string().trim().maxLength(100).optional(),
    unitLabel: vine.string().trim().maxLength(60).optional(),
    stock: vine.number().min(0).max(100000),
    priceAmount: vine.number().min(0),
    status: vine.enum(['available', 'out_of_stock', 'draft'] as const),
    isFeatured: vine.boolean().optional(),
    description: vine.string().trim().maxLength(5000).optional(),
  })
)
