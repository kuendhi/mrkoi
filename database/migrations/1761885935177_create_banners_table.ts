import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'banners'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('placement', 40).notNullable().defaultTo('hero')
      table.string('eyebrow', 100).nullable()
      table.string('title', 180).notNullable()
      table.string('subtitle', 255).nullable()
      table.string('event_name', 150).nullable()
      table.string('event_location', 120).nullable()
      table.string('koi_label', 150).nullable()
      table.string('koi_size_label', 40).nullable()
      table.string('origin_line', 190).nullable()
      table.string('image_path', 500).nullable()
      table.string('cta_label', 80).nullable()
      table.string('cta_url', 255).nullable()
      table.boolean('is_active').notNullable().defaultTo(true)
      table.integer('sort_order').unsigned().notNullable().defaultTo(0)

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
