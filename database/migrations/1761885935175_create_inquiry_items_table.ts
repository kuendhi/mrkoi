import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'inquiry_items'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('inquiry_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('inquiries')
        .onDelete('CASCADE')
      table
        .integer('koi_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('koi')
        .onDelete('SET NULL')
      table.string('koi_code', 30).notNullable()
      table.string('koi_name', 150).notNullable()
      table.bigInteger('price_amount').unsigned().notNullable()

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
