import { VarietySchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Koi from '#models/koi'

export default class Variety extends VarietySchema {
  @hasMany(() => Koi)
  declare koi: HasMany<typeof Koi>
}
