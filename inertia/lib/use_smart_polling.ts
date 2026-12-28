import { router } from '@inertiajs/react'
import { useEffect, useRef } from 'react'

type SmartPollingOptions = {
  initialVersion?: string
  only: string[]
  activeIntervalMs?: number
  idleIntervalMs?: number
  deepIdleIntervalMs?: number
}

export function useSmartPolling({
  initialVersion,
  only,
  activeIntervalMs = 8000,
  idleIntervalMs = 20000,
  deepIdleIntervalMs = 45000,
}: SmartPollingOptions) {
  const versionRef = useRef<string | null>(initialVersion ?? null)
  const lastActivityRef = useRef<number>(0)
  const lastScrollRef = useRef<number>(0)
  const timerRef = useRef<number | null>(null)
  const inFlightRef = useRef<boolean>(false)
  const onlyKey = only.join(',')

  useEffect(() => {
    if (initialVersion) {
      versionRef.current = initialVersion
    }
  }, [initialVersion])

  useEffect(() => {
    if (typeof window === 'undefined') return
    lastActivityRef.current = Date.now()

    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    const getNextDelay = () => {
      const idleFor = Date.now() - lastActivityRef.current
      if (idleFor > 120_000) return deepIdleIntervalMs
      if (idleFor > 45_000) return idleIntervalMs
      return activeIntervalMs
    }

    const checkVersion = async () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine || inFlightRef.current) {
        scheduleNext()
        return
      }

      // Defer polling while the user is actively scrolling on mobile so momentum stays smooth
      if (Date.now() - lastScrollRef.current < 1500) {
        clearTimer()
        timerRef.current = window.setTimeout(() => {
          void checkVersion()
        }, 1600)
        return
      }

      inFlightRef.current = true
      try {
        const res = await fetch('/api/live-version', {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })
        if (res.ok) {
          const data = (await res.json()) as { version?: string }
          if (data.version) {
            if (versionRef.current === null) {
              versionRef.current = data.version
            } else if (data.version !== versionRef.current) {
              versionRef.current = data.version
              router.reload({
                only: onlyKey.split(','),
              })
            }
          }
        }
      } catch {
        // Ignore transient network errors and retry on next tick
      } finally {
        inFlightRef.current = false
        scheduleNext()
      }
    }

    const scheduleNext = () => {
      clearTimer()
      if (document.visibilityState !== 'visible') return
      timerRef.current = window.setTimeout(() => {
        void checkVersion()
      }, getNextDelay())
    }

    const markActivity = () => {
      lastActivityRef.current = Date.now()
    }

    const markScroll = () => {
      const now = Date.now()
      lastActivityRef.current = now
      lastScrollRef.current = now
    }

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        lastActivityRef.current = Date.now()
        void checkVersion()
      } else {
        clearTimer()
      }
    }

    const activityEvents = ['pointerdown', 'keydown', 'touchstart'] as const
    for (const evt of activityEvents) {
      window.addEventListener(evt, markActivity, { passive: true })
    }
    window.addEventListener('scroll', markScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityOrFocus)
    window.addEventListener('focus', onVisibilityOrFocus)
    window.addEventListener('online', onVisibilityOrFocus)

    scheduleNext()

    return () => {
      clearTimer()
      for (const evt of activityEvents) {
        window.removeEventListener(evt, markActivity)
      }
      window.removeEventListener('scroll', markScroll)
      document.removeEventListener('visibilitychange', onVisibilityOrFocus)
      window.removeEventListener('focus', onVisibilityOrFocus)
      window.removeEventListener('online', onVisibilityOrFocus)
    }
  }, [onlyKey, activeIntervalMs, idleIntervalMs, deepIdleIntervalMs])
}
