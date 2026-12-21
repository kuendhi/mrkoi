export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatSex(sex: 'female' | 'male' | 'unknown'): string {
  if (sex === 'female') return 'Betina'
  if (sex === 'male') return 'Jantan'
  return 'Unknown'
}

export function formatStatus(status: 'available' | 'reserved' | 'sold'): string {
  if (status === 'available') return 'Tersedia'
  if (status === 'reserved') return 'Dipesan'
  return 'Terjual'
}
