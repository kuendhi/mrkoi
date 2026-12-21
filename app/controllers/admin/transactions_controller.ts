import type { HttpContext } from '@adonisjs/core/http'
import Inquiry from '#models/inquiry'
import Transaction from '#models/transaction'
import MediaService from '#services/media_service'
import AuditService from '#services/audit_service'
import { adminTransactionValidator } from '#validators/admin'
import { cleanText } from '../../utils/sanitize.js'
import { DateTime } from 'luxon'

export default class TransactionsController {
  async index({ request, inertia }: HttpContext) {
    const prefillInquiryId = Number(request.input('inquiryId', 0)) || null

    const [transactions, inquiries] = await Promise.all([
      Transaction.query().orderBy('id', 'desc').limit(100),
      Inquiry.query().preload('items').orderBy('id', 'desc').limit(30),
    ])

    let prefill: {
      inquiryId: number
      buyerName: string
      buyerWhatsapp: string
      shippingDestination: string
      itemsSummary: string
      totalAmount: number
    } | null = null

    if (prefillInquiryId) {
      const inq = inquiries.find((i) => i.id === prefillInquiryId)
      if (inq) {
        const noteText = inq.note ?? ''
        const shipMatch = noteText.match(/^Pengiriman:\s*([^|]+)/)
        prefill = {
          inquiryId: inq.id,
          buyerName: inq.customerName ?? '',
          buyerWhatsapp: inq.customerWhatsapp ?? '',
          shippingDestination: shipMatch ? shipMatch[1].trim() : '',
          itemsSummary: inq.items.map((it) => `[${it.koiCode}] ${it.koiName}`).join(', '),
          totalAmount: Number(inq.subtotalAmount),
        }
      }
    }

    return inertia.render('admin/transactions', {
      transactions: transactions.map((t) => ({
        id: t.id,
        code: t.code,
        inquiryId: t.inquiryId,
        buyerName: t.buyerName,
        buyerWhatsapp: t.buyerWhatsapp,
        shippingDestination: t.shippingDestination,
        itemsSummary: t.itemsSummary,
        totalAmount: Number(t.totalAmount),
        paymentMethod: t.paymentMethod as 'cash' | 'transfer',
        paymentStatus: t.paymentStatus as 'pending' | 'paid' | 'cancelled',
        paymentNote: t.paymentNote,
        transferProofPath: t.transferProofPath,
        paidAt: t.paidAt ? t.paidAt.toFormat('dd LLL yyyy HH:mm') : null,
        createdAt: t.createdAt.toFormat('dd LLL yyyy HH:mm'),
      })),
      inquiryOptions: inquiries.map((i) => ({
        id: i.id,
        label: `${i.code} — ${i.customerName || 'Tanpa Nama'}`,
        buyerName: i.customerName ?? '',
        buyerWhatsapp: i.customerWhatsapp ?? '',
        itemsSummary: i.items.map((it) => `[${it.koiCode}] ${it.koiName}`).join(', '),
        totalAmount: Number(i.subtotalAmount),
        note: i.note ?? '',
      })),
      prefill,
    })
  }

  async store({ request, response, auth, session }: HttpContext) {
    const payload = await request.validateUsing(adminTransactionValidator)
    const proofFile = request.file('transferProof', {
      size: '8mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })

    let transferProofPath: string | null = null
    if (proofFile && proofFile.isValid) {
      const mediaService = new MediaService()
      const saved = await mediaService.saveWebpImage(proofFile, 'proofs')
      transferProofPath = saved.filePath
    }

    const now = DateTime.utc()
    const code = `TRX-${now.toFormat('yyyyLLdd')}-${Math.floor(1000 + Math.random() * 9000)}`

    const trx = await Transaction.create({
      code,
      inquiryId: payload.inquiryId ?? null,
      buyerName: cleanText(payload.buyerName),
      buyerWhatsapp: cleanText(payload.buyerWhatsapp) || null,
      shippingDestination: cleanText(payload.shippingDestination) || null,
      itemsSummary: cleanText(payload.itemsSummary),
      totalAmount: payload.totalAmount,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentStatus,
      paymentNote: cleanText(payload.paymentNote) || null,
      transferProofPath,
      paidAt: payload.paymentStatus === 'paid' ? now : null,
    })

    if (payload.inquiryId) {
      await Inquiry.query().where('id', payload.inquiryId).update({ status: 'closed' })
    }

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'transaction.created',
      entity: 'transaction',
      entityId: trx.id,
      changes: {
        code: trx.code,
        buyerName: trx.buyerName,
        totalAmount: trx.totalAmount,
        paymentMethod: trx.paymentMethod,
      },
      ip: request.ip(),
    })

    session.flash('success', `Transaksi ${trx.code} berhasil dicatat.`)
    return response.redirect().toPath('/admin/transactions')
  }

  async updatePayment({ params, request, response, auth, session }: HttpContext) {
    const trx = await Transaction.findOrFail(params.id)
    const paymentStatus = String(request.input('paymentStatus', trx.paymentStatus))
    const paymentMethod = String(request.input('paymentMethod', trx.paymentMethod))
    const paymentNote = cleanText(String(request.input('paymentNote', trx.paymentNote ?? '')))

    if (!['pending', 'paid', 'cancelled'].includes(paymentStatus)) {
      session.flash('error', 'Status pembayaran tidak valid.')
      return response.redirect().back()
    }
    if (!['cash', 'transfer'].includes(paymentMethod)) {
      session.flash('error', 'Metode pembayaran tidak valid.')
      return response.redirect().back()
    }

    const proofFile = request.file('transferProof', {
      size: '8mb',
      extnames: ['jpg', 'jpeg', 'png', 'webp'],
    })
    if (proofFile && proofFile.isValid) {
      const mediaService = new MediaService()
      const saved = await mediaService.saveWebpImage(proofFile, 'proofs')
      if (trx.transferProofPath) {
        await mediaService.deletePublicFile(trx.transferProofPath)
      }
      trx.transferProofPath = saved.filePath
    }

    const prevStatus = trx.paymentStatus
    trx.paymentMethod = paymentMethod
    trx.paymentStatus = paymentStatus
    trx.paymentNote = paymentNote || null
    if (paymentStatus === 'paid' && !trx.paidAt) {
      trx.paidAt = DateTime.utc()
    }
    await trx.save()

    const audit = new AuditService()
    await audit.log({
      adminId: auth.user?.id ?? null,
      action: 'transaction.updated',
      entity: 'transaction',
      entityId: trx.id,
      changes: { from: prevStatus, to: paymentStatus, paymentMethod },
      ip: request.ip(),
    })

    session.flash('success', `Pembayaran ${trx.code} diperbarui.`)
    return response.redirect().back()
  }
}
