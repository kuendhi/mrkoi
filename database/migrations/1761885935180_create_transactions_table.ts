import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'transactions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('code', 30).notNullable().unique()
      table
        .integer('inquiry_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('inquiries')
        .onDelete('SET NULL')
      table.string('buyer_name', 120).notNullable()
      table.string('buyer_whatsapp', 30).nullable()
      table.string('shipping_destination', 255).nullable()
      table.text('items_summary').notNullable()
      table.bigInteger('total_amount').unsigned().notNullable().defaultTo(0)
      table.enum('payment_method', ['cash', 'transfer']).notNullable().defaultTo('transfer')
      table
        .enum('payment_status', ['pending', 'paid', 'cancelled'])
        .notNullable()
        .defaultTo('pending')
      table.text('payment_note').nullable()
      table.string('transfer_proof_path', 500).nullable()
      table.timestamp('paid_at').nullable()

      table.timestamp('created_at').notNullable().defaultTo(this.now())
      table.timestamp('updated_at').nullable()

      table.index(['payment_status', 'created_at'], 'idx_transactions_status_created')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
