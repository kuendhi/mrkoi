export function cleanText(value?: string | null): string {
  if (!value) return ''
  const withoutTags = value.replace(/<[^>]*>/g, '')
  let cleaned = ''
  for (const ch of withoutTags) {
    const code = ch.charCodeAt(0)
    if ((code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13) {
      cleaned += ch
    }
  }
  return cleaned.trim()
}

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&')
}
