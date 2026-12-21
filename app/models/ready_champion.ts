import { ReadyChampionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Koi from '#models/koi'

export default class ReadyChampion extends ReadyChampionSchema {
  @belongsTo(() => Koi)
  declare koi: BelongsTo<typeof Koi>
}
