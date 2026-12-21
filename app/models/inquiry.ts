import { InquirySchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import InquiryItem from '#models/inquiry_item'

export default class Inquiry extends InquirySchema {
  @hasMany(() => InquiryItem)
  declare items: HasMany<typeof InquiryItem>
}
