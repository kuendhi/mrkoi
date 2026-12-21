const PROFILE_KEY = 'mrkoi_customer_profile'

export type SavedCustomerProfile = {
  customerName: string
  customerWhatsapp: string
  shippingDestination: string
}

export function getSavedCustomerProfile(): SavedCustomerProfile {
  if (typeof window === 'undefined') {
    return { customerName: '', customerWhatsapp: '', shippingDestination: '' }
  }
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY)
    if (!raw) return { customerName: '', customerWhatsapp: '', shippingDestination: '' }
    const parsed = JSON.parse(raw) as Partial<SavedCustomerProfile>
    return {
      customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
      customerWhatsapp: typeof parsed.customerWhatsapp === 'string' ? parsed.customerWhatsapp : '',
      shippingDestination:
        typeof parsed.shippingDestination === 'string' ? parsed.shippingDestination : '',
    }
  } catch {
    return { customerName: '', customerWhatsapp: '', shippingDestination: '' }
  }
}

export function saveCustomerProfile(profile: SavedCustomerProfile) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function clearCustomerProfile() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(PROFILE_KEY)
}
