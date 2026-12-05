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
            <Link href="/" className="sf-brand">
              StoreFinder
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
            <span className="sf-footer-note">USA Farmers Markets Lead Intelligence</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
