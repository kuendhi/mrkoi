import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'varieties'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('category', 60).nullable().after('slug')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('category')
    })
  }
}
