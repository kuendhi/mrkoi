import { Download, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'mrkoi_pwa_banner_dismissed'
const INSTALLED_KEY = 'mrkoi_pwa_installed'

function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return true
  const standaloneMedia = window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone = (window.navigator as { standalone?: boolean }).standalone === true
  const wasInstalled = window.localStorage.getItem(INSTALLED_KEY) === '1'
  return standaloneMedia || iosStandalone || wasInstalled
}

export default function PwaInstallBanner() {
  const [visible, setVisible] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    if (checkIsStandalone()) {
      return
    }
    if (window.sessionStorage.getItem(DISMISS_KEY) === '1') {
      return
    }

    const showTimer = window.setTimeout(() => setVisible(true), 0)

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setVisible(true)
    }

    const onAppInstalled = () => {
      window.localStorage.setItem(INSTALLED_KEY, '1')
      setDeferredPrompt(null)
      setVisible(false)
    }

    const mediaQuery = window.matchMedia('(display-mode: standalone)')
    const onDisplayChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        window.localStorage.setItem(INSTALLED_KEY, '1')
        setVisible(false)
      }
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onAppInstalled)
    mediaQuery.addEventListener('change', onDisplayChange)

    return () => {
      window.clearTimeout(showTimer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onAppInstalled)
      mediaQuery.removeEventListener('change', onDisplayChange)
    }
  }, [])

  if (!visible) return null

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      if (choice.outcome === 'accepted') {
        window.localStorage.setItem(INSTALLED_KEY, '1')
        setVisible(false)
      }
      setDeferredPrompt(null)
      return
    }

    toast.info('Buka menu browser lalu pilih "Tambahkan ke Layar Utama" / "Install App".')
  }

  const handleClose = () => {
    window.sessionStorage.setItem(DISMISS_KEY, '1')
    setVisible(false)
  }

  return (
    <div
      role="region"
      aria-label="Penawaran instalasi aplikasi MR KOI Blitar"
      style={{
        background: 'linear-gradient(90deg, #1b0b0f 0%, #141418 100%)',
        borderBottom: '1px solid rgba(217, 4, 41, 0.45)',
        padding: '8px 0',
        fontSize: 13,
      }}
    >
      <div
        className="mrkoi-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <img
            src="/brand/logo-mrkoi.webp"
            alt="MR KOI"
            width={28}
            height={28}
            style={{ borderRadius: '999px', flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <strong style={{ color: '#fff', fontSize: 13 }}>Aplikasi MR KOI Blitar</strong>
            <span style={{ color: '#a1a1aa', marginLeft: 8, fontSize: 12 }}>
              Akses cepat stok koi real-time
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            onClick={handleInstall}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--mrkoi-red)',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Download size={13} />
            <span>Install</span>
          </button>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup banner instalasi aplikasi"
            style={{
              width: 28,
              height: 28,
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.16)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#d4d4d8',
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
