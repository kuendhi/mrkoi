import { KoiMediaSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Koi from '#models/koi'

export default class KoiMedia extends KoiMediaSchema {
  static table = 'koi_media'

  @belongsTo(() => Koi)
  declare koi: BelongsTo<typeof Koi>
}
