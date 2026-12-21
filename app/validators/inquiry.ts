import vine from '@vinejs/vine'

export const createInquiryValidator = vine.compile(
  vine.object({
    source: vine.enum(['detail', 'cart'] as const).optional(),
    customerName: vine.string().trim().maxLength(120).optional(),
    customerWhatsapp: vine
      .string()
      .trim()
      .regex(/^[0-9+\s()-]{6,25}$/)
      .optional(),
    shippingDestination: vine.string().trim().maxLength(255).optional(),
    note: vine.string().trim().maxLength(1000).optional(),
    website: vine.string().maxLength(0).optional(),
    koiIds: vine.array(vine.number().positive()).minLength(1).maxLength(10),
  })
)
