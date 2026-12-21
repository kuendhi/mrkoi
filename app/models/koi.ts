import { KoiSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Variety from '#models/variety'
import KoiMedia from '#models/koi_media'
import Champion from '#models/champion'

export default class Koi extends KoiSchema {
  static table = 'koi'

  @belongsTo(() => Variety)
  declare variety: BelongsTo<typeof Variety>

  @hasMany(() => KoiMedia)
  declare media: HasMany<typeof KoiMedia>

  @hasMany(() => Champion)
  declare champions: HasMany<typeof Champion>
}
