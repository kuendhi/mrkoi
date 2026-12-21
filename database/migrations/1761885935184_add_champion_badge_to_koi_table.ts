import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'koi'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('champion_badge', 190).nullable().after('is_champion')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('champion_badge')
    })
  }
}
