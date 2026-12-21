import type { Language } from './i18n.js'

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatSex(sex: 'female' | 'male' | 'unknown', lang: Language = 'id'): string {
  if (sex === 'female') return lang === 'en' ? 'Female' : 'Betina'
  if (sex === 'male') return lang === 'en' ? 'Male' : 'Jantan'
  return 'Unknown'
}

export function formatStatus(
  status: 'available' | 'reserved' | 'sold',
  lang: Language = 'id'
): string {
  if (status === 'available') return lang === 'en' ? 'Available' : 'Tersedia'
  if (status === 'reserved') return lang === 'en' ? 'Reserved' : 'Dipesan'
  return lang === 'en' ? 'Sold' : 'Terjual'
}
