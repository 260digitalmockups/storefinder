'use client'

import { useT } from './LocaleProvider'

export default function FooterClient() {
  const t = useT()

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__row">
        <a className="footer__brand" href="/" aria-label="Brand home">
          <span className="nav__brand-glyph footer__brand-glyph" data-currency={t.currency}>Logo</span>
          <span>Brand</span>
        </a>
        <div className="footer__links">
          <a href="/">{t.nav.home}</a>
          <a href="/about/">{t.nav.about}</a>
          <a href="/services/">{t.nav.services}</a>
          <a href="/contact/">{t.nav.contact}</a>
        </div>
        <div className="footer__contact" style={{ padding: '6px 8px', borderRadius: '999px', background: 'rgba(255,255,255,0.5)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--fg-1)', fontSize: '13px', fontWeight: 600, paddingLeft: '8px' }}>{t.footer.contact}</span>
          <a className="footer__email" href={`mailto:${t.footer.email}`}>{t.footer.email}</a>
        </div>
        <div className="footer__icons" aria-label="Follow us">
          <a className="footer__icon" href={t.footer.igUrl} aria-label="Instagram">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" /></svg>
          </a>
        </div>
      </div>
      <div className="footer__bottom">
        <p className="footer__copy">© 2026 Your Brand <span className="live">●</span> {t.footer.copy}</p>
      </div>
    </footer>
  )
}
