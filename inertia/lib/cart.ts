const STORAGE_KEY = 'mrkoi_inquiry_cart'
const EVENT_NAME = 'mrkoi:cart-updated'

export function getCartIds(): number[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0)
  } catch {
    return []
  }
}

function saveCartIds(ids: number[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, 10)))
  window.dispatchEvent(new CustomEvent(EVENT_NAME))
}

export function addToCart(koiId: number): { added: boolean; reason?: string } {
  const current = getCartIds()
  if (current.includes(koiId)) {
    return { added: false, reason: 'Koi sudah ada di keranjang inquiry.' }
  }
  if (current.length >= 10) {
    return { added: false, reason: 'Maksimal 10 koi per inquiry.' }
  }
  saveCartIds([...current, koiId])
  return { added: true }
}

export function removeFromCart(koiId: number) {
  saveCartIds(getCartIds().filter((id) => id !== koiId))
}

export function clearCart() {
  saveCartIds([])
}

export function subscribeCart(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener()
  }
  window.addEventListener(EVENT_NAME, listener)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT_NAME, listener)
    window.removeEventListener('storage', onStorage)
  }
}
