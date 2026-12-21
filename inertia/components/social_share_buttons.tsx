import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n.js'

type SocialShareButtonsProps = {
  title: string
  description: string
  url?: string
}

function getCurrentUrl(fallbackPath?: string) {
  if (typeof window !== 'undefined') return window.location.href
  return fallbackPath ?? ''
}

export default function SocialShareButtons({ title, description, url }: SocialShareButtonsProps) {
  const { t } = useLang()
  const resolveUrl = () => url || getCurrentUrl()
  const shareText = `${title}\n${description}`.trim()

  const copyForPlatform = async (platform: 'Instagram' | 'TikTok', targetUrl: string) => {
    const shareUrl = resolveUrl()
    const payload = `${shareText}\n${shareUrl}`.trim()
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(payload)
        toast.success(
          t(
            'Teks & link disalin! Silakan tempel untuk dibagikan ke ' + platform + '.',
            'Text & link copied! Paste to share on ' + platform + '.'
          )
        )
      }
    } catch {
      toast.info(
        t(`Buka ${platform} untuk membagikan item ini.`, `Open ${platform} to share this item.`)
      )
    }
    window.open(targetUrl, '_blank', 'noopener,noreferrer')
  }

  const handleWhatsApp = () => {
    const shareUrl = resolveUrl()
    const text = `${shareText}\n${shareUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  const handleFacebook = () => {
    const shareUrl = resolveUrl()
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  const handleCopyOnly = async () => {
    const shareUrl = resolveUrl()
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl)
      toast.success(t('Tautan berhasil disalin.', 'Link copied.'))
    }
  }

  const btnStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    padding: 0,
    borderRadius: 11,
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.14)',
    cursor: 'pointer',
  }

  return (
    <div style={{ marginTop: 18 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--mrkoi-muted)',
          marginBottom: 8,
        }}
      >
        {t('Bagikan Item Ini', 'Share This Item')}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button
          type="button"
          onClick={handleWhatsApp}
          aria-label="WhatsApp"
          title="WhatsApp"
          style={{ ...btnStyle, background: '#25D366', color: '#052e16' }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.4 1.3-1.95 1.38-.51.08-1.15.11-1.86-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.31-5.09-4.51-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.89.96-1.2.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.08.12.08.7-.16 1.38z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={handleFacebook}
          aria-label="Facebook"
          title="Facebook"
          style={{ ...btnStyle, background: '#1877F2' }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => void copyForPlatform('Instagram', 'https://www.instagram.com/')}
          aria-label="Instagram"
          title="Instagram"
          style={{
            ...btnStyle,
            background:
              'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
          }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.9 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => void copyForPlatform('TikTok', 'https://www.tiktok.com/')}
          aria-label="TikTok"
          title="TikTok"
          style={{ ...btnStyle, background: '#09090b', borderColor: 'rgba(255,255,255,0.28)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.26 8.26 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.28z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyOnly()}
          aria-label={t('Salin Link', 'Copy Link')}
          title={t('Salin Link', 'Copy Link')}
          style={{ ...btnStyle, background: 'rgba(255,255,255,0.08)' }}
        >
          <Copy size={17} />
        </button>
      </div>
    </div>
  )
}
