import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'StoreFinder', template: '%s — StoreFinder' },
  description: 'Herramienta de prospección para encontrar negocios locales sin sitio web en Farmers Markets de EE. UU.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="sf-header">
          <nav className="sf-nav">
            <Link href="/" className="sf-brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="sfWackyBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#059669" />
                    <stop offset="50%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#EC4899" />
                  </linearGradient>
                  <linearGradient id="sfWackyPin" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FDE047" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
                <rect width="48" height="48" rx="14" fill="url(#sfWackyBg)" />
                <ellipse cx="24" cy="25" rx="18" ry="7" transform="rotate(-18 24 25)" stroke="#FDE047" strokeWidth="1.8" strokeDasharray="3 2" />
                <path d="M24 7C17 7 12 12.2 12 19C12 28 24 40 24 40C24 40 36 28 36 19C36 12.2 31 7 24 7Z" fill="url(#sfWackyPin)" stroke="#0F172A" strokeWidth="2" />
                <circle cx="19.5" cy="18" r="3.6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
                <circle cx="28.5" cy="16.5" r="4.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
                <circle cx="20.3" cy="18.3" r="1.4" fill="#0F172A" />
                <circle cx="27.5" cy="17.2" r="1.7" fill="#EC4899" />
                <path d="M18 24.5C20.5 27.5 27.5 27 30 23.5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
                <path d="M9 11L12 14M39 10L35 13M8 34L12 31M40 35L36 31" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
                <circle cx="10" cy="22" r="1.6" fill="#34D399" />
                <circle cx="39" cy="22" r="1.8" fill="#FDE047" />
              </svg>
              <span>StoreFinder</span>
            </Link>
            <div className="sf-nav-links">
              <Link href="/" className="sf-nav-link">
                Inicio
              </Link>
              <Link href="/scout" className="sf-nav-link">
                Scout Engine
              </Link>
              <Link href="/marca" className="sf-nav-link">
                Manual de Marca
              </Link>
            </div>
            <Link href="/scout" className="sf-btn sf-btn-primary">
              Abrir Scout
            </Link>
          </nav>
        </header>

        <div className="sf-main">{children}</div>

        <footer className="sf-footer">
          <div className="sf-footer-inner">
            <span className="sf-brand">StoreFinder</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
