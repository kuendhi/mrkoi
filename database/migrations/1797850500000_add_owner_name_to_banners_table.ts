import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'banners'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('owner_name', 150).nullable().after('origin_line')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('owner_name')
    })
  }
}
