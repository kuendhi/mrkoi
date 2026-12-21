import { InquiryItemSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Inquiry from '#models/inquiry'
import Koi from '#models/koi'

export default class InquiryItem extends InquiryItemSchema {
  @belongsTo(() => Inquiry)
  declare inquiry: BelongsTo<typeof Inquiry>

  @belongsTo(() => Koi)
  declare koi: BelongsTo<typeof Koi>
}
