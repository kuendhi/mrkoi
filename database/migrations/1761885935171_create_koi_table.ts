import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'koi'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('code', 30).notNullable().unique()
      table.string('slug', 190).notNullable().unique()
      table.string('name', 150).notNullable()
      table
        .integer('variety_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('varieties')
        .onDelete('RESTRICT')
      table.decimal('size_cm', 5, 1).notNullable()
      table.enum('sex', ['female', 'male', 'unknown']).notNullable().defaultTo('unknown')
      table.integer('age_months').unsigned().nullable()
      table.string('breeder', 120).nullable()
      table.string('bloodline', 120).nullable()
      table.bigInteger('price_amount').unsigned().notNullable()
      table.string('price_currency', 3).notNullable().defaultTo('IDR')
      table.enum('status', ['available', 'reserved', 'sold']).notNullable().defaultTo('available')
      table.boolean('is_featured').notNullable().defaultTo(false)
      table.boolean('is_champion').notNullable().defaultTo(false)
      table.boolean('show_when_sold').notNullable().defaultTo(true)
      table.text('description').nullable()
      table.timestamp('published_at').nullable()

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
      table.timestamp('deleted_at').nullable()

      table.index(['status', 'is_featured'], 'idx_koi_status_featured')
      table.index(['variety_id', 'status'], 'idx_koi_variety_status')
      table.index(['deleted_at'], 'idx_koi_deleted_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
