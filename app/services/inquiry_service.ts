import db from '@adonisjs/lucid/services/db'
import Koi from '#models/koi'
import Inquiry from '#models/inquiry'
import InquiryItem from '#models/inquiry_item'
import Setting from '#models/setting'
import { incrementItemClick } from '#services/click_tracker_service'
import { DateTime } from 'luxon'
import { cleanText } from '../utils/sanitize.js'

export type CreateInquiryInput = {
  source: 'detail' | 'cart'
  customerName?: string
  customerWhatsapp?: string
  shippingDestination?: string
  note?: string
  koiIds: number[]
  baseUrl: string
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatSex(sex: string) {
  if (sex === 'female') return 'Betina'
  if (sex === 'male') return 'Jantan'
  return 'Unknown'
}

export default class InquiryService {
  async createInquiry(input: CreateInquiryInput) {
    const uniqueIds = [...new Set(input.koiIds)]

    const koiRecords = await Koi.query()
      .whereIn('id', uniqueIds)
      .whereNull('deleted_at')
      .preload('variety')
      .preload('media', (mediaQuery) => {
        mediaQuery.orderBy('is_primary', 'desc').orderBy('sort_order', 'asc')
      })

    if (koiRecords.length !== uniqueIds.length) {
      return {
        ok: false as const,
        status: 404 as const,
        message: 'Sebagian koi tidak ditemukan di katalog.',
        unavailableIds: uniqueIds.filter((id) => !koiRecords.some((k) => k.id === id)),
      }
    }

    const unavailable = koiRecords.filter((k) => k.status !== 'available')
    if (unavailable.length > 0) {
      return {
        ok: false as const,
        status: 409 as const,
        message: 'Sebagian koi sudah dipesan atau terjual. Silakan perbarui keranjang Anda.',
        unavailableIds: unavailable.map((k) => k.id),
      }
    }

    const subtotalAmount = koiRecords.reduce((sum, k) => sum + Number(k.priceAmount), 0)
    const now = DateTime.utc()
    const datePart = now.toFormat('yyyyLLdd')
    const randomPart = String(Math.floor(1000 + Math.random() * 9000))
    const code = `INQ-${datePart}-${randomPart}`

    const cleanName = cleanText(input.customerName)
    const cleanWa = cleanText(input.customerWhatsapp)
    const cleanShipping = cleanText(input.shippingDestination)
    const cleanNote = cleanText(input.note)
    const combinedNote = [cleanShipping ? `Pengiriman: ${cleanShipping}` : '', cleanNote]
      .filter(Boolean)
      .join(' | ')

    await db.transaction(async (trx) => {
      const inquiry = new Inquiry()
      inquiry.useTransaction(trx)
      inquiry.code = code
      inquiry.source = input.source
      inquiry.customerName = cleanName || null
      inquiry.customerWhatsapp = cleanWa || null
      inquiry.subtotalAmount = subtotalAmount
      inquiry.currency = 'IDR'
      inquiry.note = combinedNote || null
      inquiry.status = 'new'
      inquiry.sentAt = now
      await inquiry.save()

      for (const k of koiRecords) {
        const item = new InquiryItem()
        item.useTransaction(trx)
        item.inquiryId = inquiry.id
        item.koiId = k.id
        item.koiCode = k.code
        item.koiName = k.name
        item.priceAmount = Number(k.priceAmount)
        await item.save()
      }
    })

    await Promise.all(koiRecords.map((k) => incrementItemClick('koi', k.id)))

    const waSetting = await Setting.findBy('key', 'whatsapp_number')
    const waNumber = waSetting?.value || '6281235693981'

    const firstPageUrl = koiRecords[0] ? `${input.baseUrl}/koi/${koiRecords[0].slug}` : ''
    const dividerEq = '===================='
    const dividerDash = '------------------------'

    const itemLines = koiRecords.flatMap((k, idx) => [
      `${idx + 1}. [${k.code}] ${k.name}`,
      `   ${k.variety?.name ?? '-'} • ${Number(k.sizeCm)} cm • ${formatSex(k.sex)}`,
      `   Harga: ${formatRupiah(Number(k.priceAmount))}`,
    ])

    const messageParts = [
      ...(firstPageUrl ? [firstPageUrl, ''] : []),
      dividerEq,
      '    MR KOI BLITAR    ',
      ' Blitar, Jawa Timur  ',
      dividerEq,
      'INQUIRY / ORDER KOI',
      `No. Ref : ${code}`,
      dividerDash,
      ...itemLines,
      dividerDash,
      `TOTAL   : ${formatRupiah(subtotalAmount)}`,
      dividerEq,
    ]

    const customerLines = [
      cleanName ? `Nama    : ${cleanName}` : '',
      cleanWa ? `WA      : ${cleanWa}` : '',
      cleanShipping ? `Kirim   : ${cleanShipping}` : '',
      cleanNote ? `Catatan : ${cleanNote}` : '',
    ].filter(Boolean)

    if (customerLines.length > 0) {
      messageParts.push('DATA PELANGGAN', ...customerLines, dividerDash)
    }

    messageParts.push('Mohon info ketersediaan & ongkir. Terima kasih!')

    const message = messageParts.join('\n')
    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`

    return {
      ok: true as const,
      data: {
        code,
        subtotalAmount,
        currency: 'IDR',
        whatsappUrl,
        message,
      },
    }
  }
}
