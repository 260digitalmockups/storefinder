export type Locale = 'en' | 'es-ES' | 'es-AR'

export function detectLocale(): Locale {
  if (typeof window === 'undefined') return 'en'

  const params = new URLSearchParams(window.location.search)
  const param = params.get('locale')
  if (param === 'es') return 'es-ES'
  if (param === 'ar') return 'es-AR'
  if (param === 'us') return 'en'

  try {
    const cached = localStorage.getItem('app_locale')
    if (cached === 'en' || cached === 'es-ES' || cached === 'es-AR') return cached
  } catch {}

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (tz === 'Europe/Madrid' || tz === 'Atlantic/Canary' || tz === 'Africa/Ceuta') return 'es-ES'
    if (tz.startsWith('America/Argentina') || tz === 'America/Buenos_Aires') return 'es-AR'
  } catch {}

  return 'en'
}

export function cacheLocale(locale: Locale): void {
  try {
    localStorage.setItem('app_locale', locale)
  } catch {}
}
