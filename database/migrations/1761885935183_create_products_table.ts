import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'products'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('code', 30).notNullable().unique()
      table.string('slug', 190).notNullable().unique()
      table.string('name', 150).notNullable()
      table.enum('category', ['pakan', 'obat', 'aksesoris']).notNullable().defaultTo('pakan')
      table.string('brand', 100).nullable()
      table.string('unit_label', 60).nullable()
      table.integer('stock').unsigned().notNullable().defaultTo(0)
      table.bigInteger('price_amount').unsigned().notNullable()
      table.string('price_currency', 3).notNullable().defaultTo('IDR')
      table
        .enum('status', ['available', 'out_of_stock', 'draft'])
        .notNullable()
        .defaultTo('available')
      table.boolean('is_featured').notNullable().defaultTo(false)
      table.string('image_path', 255).nullable()
      table.text('description').nullable()

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
      table.timestamp('deleted_at').nullable()

      table.index(['category', 'status'], 'idx_products_category_status')
      table.index(['deleted_at'], 'idx_products_deleted_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
