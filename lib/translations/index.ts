import type { Locale } from '@/lib/i18n'
import type { T } from './types'
import { translations as en } from './en'
import { translations as esES } from './es-ES'
import { translations as esAR } from './es-AR'

export type { T }

const translations: Record<Locale, T> = { en, 'es-ES': esES, 'es-AR': esAR }

export function getT(locale: Locale): T {
  return translations[locale]
}
