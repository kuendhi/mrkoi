import { ChampionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Koi from '#models/koi'

export default class Champion extends ChampionSchema {
  @belongsTo(() => Koi)
  declare koi: BelongsTo<typeof Koi>
}
