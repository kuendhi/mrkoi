import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'koi_media'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('koi_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('koi')
        .onDelete('CASCADE')
      table.enum('type', ['photo', 'video']).notNullable().defaultTo('photo')
      table.string('file_path', 500).nullable()
      table.string('video_url', 500).nullable()
      table.string('alt_text', 255).nullable()
      table.integer('sort_order').unsigned().notNullable().defaultTo(0)
      table.boolean('is_primary').notNullable().defaultTo(false)
      table.integer('width').unsigned().nullable()
      table.integer('height').unsigned().nullable()
      table.integer('size_bytes').unsigned().nullable()

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()

      table.index(['koi_id', 'sort_order'], 'idx_koi_media_order')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
