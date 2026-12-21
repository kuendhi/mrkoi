import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'ready_champions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('koi_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('koi')
        .onDelete('SET NULL')
      table.string('title', 150).notNullable()
      table.string('event_name', 190).notNullable()
      table.integer('year').unsigned().notNullable()
      table.string('location', 120).notNullable()
      table.string('photo_path', 500).nullable()
      table.text('description').nullable()
      table.integer('sort_order').unsigned().notNullable().defaultTo(0)

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
      table.timestamp('deleted_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
