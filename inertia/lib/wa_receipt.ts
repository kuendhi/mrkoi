import { formatRupiah } from './format.js'

export type ThermalItem = {
  code: string
  name: string
  spec: string
  qty?: number
  unitPrice: number
  subtotal: number
}

export type ThermalReceiptInput = {
  previewUrl: string
  heading: string
  refCode?: string
  items: ThermalItem[]
  totalAmount: number
  customerName?: string
  customerWhatsapp?: string
  shippingDestination?: string
  note?: string
  footerLine?: string
}

export function buildThermalWhatsAppMessage(input: ThermalReceiptInput): string {
  const dividerEq = '=============================='
  const dividerDash = '------------------------------'

  const lines: string[] = []
  if (input.previewUrl) {
    lines.push(input.previewUrl, '')
  }

  lines.push(
    dividerEq,
    '        MR KOI BLITAR         ',
    '   Blitar, Jawa Timur, ID     ',
    dividerEq,
    input.heading
  )

  if (input.refCode) {
    lines.push(`No. Ref : ${input.refCode}`)
  }

  lines.push(dividerDash)

  input.items.forEach((item, idx) => {
    lines.push(`${idx + 1}. [${item.code}] ${item.name}`)
    if (item.spec) {
      lines.push(`   ${item.spec}`)
    }
    if (item.qty && item.qty > 1) {
      lines.push(`   Qty: ${item.qty} x ${formatRupiah(item.unitPrice)}`)
      lines.push(`   Sub: ${formatRupiah(item.subtotal)}`)
    } else {
      lines.push(`   Harga: ${formatRupiah(item.subtotal)}`)
    }
  })

  lines.push(dividerDash, `TOTAL   : ${formatRupiah(input.totalAmount)}`, dividerEq)

  const customerLines = [
    input.customerName ? `Nama    : ${input.customerName}` : '',
    input.customerWhatsapp ? `WA      : ${input.customerWhatsapp}` : '',
    input.shippingDestination ? `Kirim   : ${input.shippingDestination}` : '',
    input.note ? `Catatan : ${input.note}` : '',
  ].filter(Boolean)

  if (customerLines.length > 0) {
    lines.push('DATA PELANGGAN', ...customerLines, dividerDash)
  }

  lines.push(input.footerLine || 'Mohon info ketersediaan & ongkir. Terima kasih!')
  return lines.join('\n')
}
