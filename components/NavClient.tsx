'use client'

import { useT } from './LocaleProvider'

export default function NavClient() {
  const t = useT()

  return (
    <nav className="nav" aria-label="Primary">
      <div className="nav__pill">
        <a className="nav__brand" href="/" aria-label="Brand home">
          <span className="nav__brand-glyph" data-currency={t.currency}>Logo</span>
          <span>Brand</span>
        </a>
        <div className="nav__links">
          <a className="nav__link" href="/">{t.nav.home}</a>
          <a className="nav__link" href="/services/">{t.nav.services}</a>
          <a className="nav__link" href="/about/">{t.nav.about}</a>
          <a className="nav__link" href="/contact/">{t.nav.contact}</a>
        </div>
        <div className="nav__cta">
          <a className="btn btn--primary btn--sm" href="/contact/">{t.nav.startNow} <span className="arr">→</span></a>
        </div>
        <button className="nav__ham" aria-label="Open menu" aria-expanded="false">
          <span /><span /><span />
        </button>
        <div className="nav__drawer">
          <a className="nav__drawer-link" href="/">{t.nav.home}</a>
          <a className="nav__drawer-link" href="/services/">{t.nav.services}</a>
          <a className="nav__drawer-link" href="/about/">{t.nav.about}</a>
          <a className="nav__drawer-link" href="/contact/">{t.nav.contact}</a>
        </div>
      </div>
    </nav>
  )
}
