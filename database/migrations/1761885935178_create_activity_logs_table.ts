import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'activity_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('admin_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
      table.string('action', 80).notNullable()
      table.string('entity', 50).notNullable()
      table.integer('entity_id').unsigned().nullable()
      table.json('changes').nullable()
      table.string('ip', 45).nullable()

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()

      table.index(['entity', 'entity_id'], 'idx_activity_entity')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
