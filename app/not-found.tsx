import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you were looking for does not exist.',
}

export default function NotFound() {
  return (
    <main style={{ padding: 'var(--space-16)', textAlign: 'center' }}>
      <section style={{ maxWidth: 'var(--container)', margin: '0 auto' }}>
        <h1 style={{ fontSize: 'var(--fs-h1)', marginBottom: 'var(--space-6)' }}>404</h1>
        <p style={{ fontSize: 'var(--fs-body)', color: 'var(--fg-2)', marginBottom: 'var(--space-6)' }}>
          The page you were looking for does not exist.
        </p>
        <Link href="/" style={{ color: 'var(--brand-primary)', textDecoration: 'none', fontWeight: 600 }}>
          Go back home
        </Link>
      </section>
    </main>
  )
}
