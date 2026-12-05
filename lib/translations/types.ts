import type { Locale } from '@/lib/i18n'

export interface T {
  locale: Locale
  currency: string

  nav: {
    home: string
    services: string
    about: string
    contact: string
    startNow: string
  }

  footer: {
    copy: string
    contact: string
    email: string
    phone: string
    address: string
    igUrl: string
  }

  chat: {
    button: string
    header: string
    welcome: string
    greeting: string
    offline: string
    ended: string
    confirm: string
    confirmEnd: string
    name: string
    email: string
    website: string
    message: string
    send: string
    attach: string
    sendFile: string
    transcript: string
    end: string
    ok: string
    errRequired: string
    errEnded: string
    errMessage: string
    errFileSize: string
    errFileReq: string
    errFileSend: string
    errTranscript: string
    errInactivity: string
    okTranscript: string
  }

  // Add more translation sections as needed for your site
}
