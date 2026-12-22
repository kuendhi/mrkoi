import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tables = ['koi', 'products', 'champions', 'ready_champions']

  async up() {
    for (const tableName of this.tables) {
      const hasCol = await this.schema.hasColumn(tableName, 'click_count')
      if (!hasCol) {
        this.schema.alterTable(tableName, (table) => {
          table.integer('click_count').unsigned().notNullable().defaultTo(0)
        })
      }
    }
  }

  async down() {
    for (const tableName of this.tables) {
      const hasCol = await this.schema.hasColumn(tableName, 'click_count')
      if (hasCol) {
        this.schema.alterTable(tableName, (table) => {
          table.dropColumn('click_count')
        })
      }
    }
  }
}
