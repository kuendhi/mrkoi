import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'inquiries'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('code', 30).notNullable().unique()
      table.enum('source', ['detail', 'cart']).notNullable().defaultTo('cart')
      table.string('customer_name', 120).nullable()
      table.string('customer_whatsapp', 30).nullable()
      table.bigInteger('subtotal_amount').unsigned().notNullable().defaultTo(0)
      table.string('currency', 3).notNullable().defaultTo('IDR')
      table.text('note').nullable()
      table.enum('status', ['new', 'followed_up', 'closed']).notNullable().defaultTo('new')
      table.timestamp('sent_at').notNullable().defaultTo(this.now())

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()

      table.index(['status', 'created_at'], 'idx_inquiries_status_created')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
