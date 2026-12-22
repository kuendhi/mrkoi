export type TrackableType = 'koi' | 'product' | 'champion' | 'ready_champion'

function getCsrfToken(): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

export function trackItemClick(type: TrackableType, id: number): void {
  if (typeof window === 'undefined' || !Number.isInteger(id) || id <= 0) return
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
