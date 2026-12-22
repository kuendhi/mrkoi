import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react'
import type { PropsWithChildren } from 'react'

export type Language = 'id' | 'en'

const STORAGE_KEY = 'mrkoi_lang'

type LanguageContextValue = {
  lang: Language
  setLang: (next: Language) => void
  toggleLang: () => void
  t: (idText: string, enText: string) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  t: (idText) => idText,
})

const DYNAMIC_PHRASE_MAP: Array<[RegExp, string]> = [
  [/\bKOLEKSI JUARA\b/gi, 'CHAMPION COLLECTION'],
  [/\bBreeder dari Blitar, Jawa Timur, Indonesia\b/gi, 'Breeder from Blitar, East Java, Indonesia'],
  [/\bBibit Juara\b/gi, 'Show Quality'],
  [/\bJuara\b/gi, 'Champion'],
  [/\bLihat Koi Tersedia\b/gi, 'View Available Koi'],
  [/\bTersedia\b/gi, 'Available'],
  [/\bDipesan\b/gi, 'Reserved'],
  [/\bTerjual\b/gi, 'Sold'],
  [/\bBetina\b/gi, 'Female'],
  [/\bJantan\b/gi, 'Male'],
]

export function translatePhrase(text: string | null | undefined, lang: Language): string {
  if (!text) return ''
  let out = text.replace(/\bbibit\s+(juara|champion)\b/gi, 'Show Quality')
  if (out.includes(',')) {
    const seen = new Set<string>()
    const unique: string[] = []
    for (const part of out.split(',')) {
      const cleaned = part.trim()
      if (!cleaned) continue
      const key = cleaned.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(cleaned)
      }
    }
    out = unique.join(', ')
  }
  if (lang === 'id') return out
  for (const [pattern, replacement] of DYNAMIC_PHRASE_MAP) {
    out = out.replace(pattern, replacement)
  }
  return out
}

const listeners = new Set<() => void>()

function readStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'id'
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

function subscribeLanguage(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

export function LanguageProvider({ children }: PropsWithChildren) {
  const lang = useSyncExternalStore<Language>(subscribeLanguage, readStoredLanguage, () => 'id')

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next: Language) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Ignore storage quota / privacy mode errors
      }
      document.documentElement.lang = next
      listeners.forEach((cb) => cb())
    }
  }, [])

  const toggleLang = useCallback(() => {
    setLang(lang === 'id' ? 'en' : 'id')
  }, [lang, setLang])

  const t = useCallback(
    (idText: string, enText: string) => (lang === 'en' ? enText : idText),
    [lang]
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}
