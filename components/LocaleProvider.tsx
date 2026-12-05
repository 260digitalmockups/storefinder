'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { type Locale, detectLocale, cacheLocale } from '@/lib/i18n'
import { type T, getT } from '@/lib/translations'

interface LocaleCtx { locale: Locale; t: T }

const Ctx = createContext<LocaleCtx>({ locale: 'en', t: getT('en') })

export function useT(): T { return useContext(Ctx).t }
export function useLocale(): Locale { return useContext(Ctx).locale }

export default function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en')

  useEffect(() => {
    const detected = detectLocale()
    setLocale(detected)
    if (!new URLSearchParams(window.location.search).get('locale')) {
      cacheLocale(detected)
    }
  }, [])

  return (
    <Ctx.Provider value={{ locale, t: getT(locale) }}>
      {children}
    </Ctx.Provider>
  )
}
