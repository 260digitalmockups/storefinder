import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-body' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });

export const metadata: Metadata = {
  title: { default: 'StoreFinder', template: '%s — StoreFinder' },
  description: 'Herramienta de prospección para encontrar negocios locales sin sitio web en Farmers Markets de EE. UU.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${jakarta.variable} ${spaceGrotesk.variable}`}>
      <body>
        <header className="sf-header">
          <nav className="sf-nav">
            <Link href="/" className="sf-brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="sfProBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0F172A" />
                    <stop offset="55%" stopColor="#064E3B" />
                    <stop offset="100%" stopColor="#4C1D95" />
                  </linearGradient>
                  <linearGradient id="sfProPin" x1="14" y1="8" x2="34" y2="38" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="50%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#FDE047" />
                  </linearGradient>
                </defs>
                <ellipse cx="24" cy="25" rx="19" ry="6.5" transform="rotate(-22 24 25)" stroke="#059669" strokeWidth="1.8" strokeDasharray="4 2.5" opacity="0.9" />
                <ellipse cx="24" cy="25" rx="17" ry="5.5" transform="rotate(18 24 25)" stroke="#A78BFA" strokeWidth="1.2" opacity="0.6" />
                <path d="M24 7L34 17.5L24 40L14 17.5L24 7Z" fill="url(#sfProPin)" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M24 7L24 40M14 17.5H34" stroke="#0F172A" strokeWidth="1.2" opacity="0.35" />
                <circle cx="24" cy="18" r="3.2" fill="#0F172A" stroke="#FDE047" strokeWidth="1.5" />
                <path d="M9 11L11 13M39 10L37 12M9 36L11 34M39 36L37 34" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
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
