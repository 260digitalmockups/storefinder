import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Cookies',
  description: 'Información detallada sobre el uso de cookies y su configuración según la directiva ePrivacy y la AEPD.',
  robots: 'noindex, nofollow',
}

export default function PoliticaCookiesPage() {
  return (
    <main style={{ padding: '64px 24px', maxWidth: '800px', margin: '0 auto', color: 'var(--text-primary, #111827)' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '24px', textAlign: 'center', textTransform: 'uppercase' }}>
        Política de Cookies
      </h1>
      
      <section style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '15px', lineHeight: '1.7' }}>
        <p>
          Este sitio web utiliza cookies para facilitar la navegación del usuario y recopilar métricas analíticas agregadas y anónimas. Cumpliendo con el artículo 22.2 de la Ley 34/2002 (LSSI-CE) y las directrices de la Agencia Española de Protección de Datos (AEPD), le explicamos qué son y cómo gestionarlas.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          1. ¿Qué son las cookies?
        </h2>
        <p>
          Una cookie es un pequeño fichero descargado en su dispositivo al acceder a determinadas páginas web. Permiten a un sitio web almacenar y recuperar información sobre los hábitos de navegación de un usuario o de su equipo para garantizar el funcionamiento técnico y personalizar la experiencia.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          2. Tipos de Cookies utilizadas
        </h2>
        <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <strong>Cookies Técnicas y Estrictamente Necesarias:</strong> Permiten la navegación a través de la página web, el uso de sus diferentes opciones o servicios (ej. control del tráfico, gestión de sesiones y almacenamiento de su preferencia de cookies). Están exentas del requisito de consentimiento previo.
          </li>
          <li>
            <strong>Cookies de Análisis / Medición:</strong> Permiten el seguimiento y análisis del comportamiento de los usuarios en el sitio de forma agregada y anónima para optimizar la web. Solo se instalan si el usuario las acepta expresamente a través de nuestro banner.
          </li>
        </ul>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          3. Gestión, Desactivación y Revocación del Consentimiento
        </h2>
        <p>
          Puede rechazar el uso de cookies analíticas en cualquier momento mediante el botón "Rechazar" de nuestro banner de cookies. Asimismo, puede permitir, bloquear o eliminar las cookies instaladas en su equipo mediante la configuración de las opciones del navegador instalado en su ordenador o dispositivo móvil:
        </p>
        <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <li><strong>Google Chrome:</strong> Configuración &gt; Privacidad y seguridad &gt; Cookies y otros datos de sitios.</li>
          <li><strong>Mozilla Firefox:</strong> Opciones &gt; Privacidad y Seguridad &gt; Cookies y datos del sitio.</li>
          <li><strong>Safari:</strong> Preferencias &gt; Privacidad.</li>
          <li><strong>Microsoft Edge:</strong> Configuración &gt; Privacidad, búsqueda y servicios &gt; Cookies.</li>
        </ul>
      </section>
    </main>
  )
}
