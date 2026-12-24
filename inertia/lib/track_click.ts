export type TrackableType = 'koi' | 'product' | 'champion' | 'ready_champion'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

function getCsrfToken(): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

let lastGtagItemKey = ''
let lastGtagSentAt = 0

export function sendGoogleAdsItemConversion(type: TrackableType, id: number): void {
  if (typeof window === 'undefined' || !Number.isInteger(id) || id <= 0) return
  const key = `${type}:${id}`
  const now = Date.now()
  if (lastGtagItemKey === key && now - lastGtagSentAt < 4000) return
  lastGtagItemKey = key
  lastGtagSentAt = now

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'view_item', {
        item_category: type,
        item_id: `${type}_${id}`,
      })
      window.gtag('event', 'conversion', {
        send_to: 'AW-954951329/VDQfCP_uy94BEKHNrccD',
      })
    }
  } catch {
    // Ignore analytics errors
  }
}

export function trackItemClick(type: TrackableType, id: number): void {
  if (typeof window === 'undefined' || !Number.isInteger(id) || id <= 0) return
  sendGoogleAdsItemConversion(type, id)
  try {
    void fetch('/api/item-click', {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        'X-XSRF-TOKEN': getCsrfToken(),
      },
      body: JSON.stringify({ type, id }),
    })
  } catch {
    // Ignore network errors during navigation
  }
}
