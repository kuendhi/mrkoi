import { TransactionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Inquiry from '#models/inquiry'

export default class Transaction extends TransactionSchema {
  @belongsTo(() => Inquiry)
  declare inquiry: BelongsTo<typeof Inquiry>
}
