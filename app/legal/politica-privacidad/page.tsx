import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Privacidad',
  description: 'Tratamiento de datos personales y política de privacidad conforme al RGPD y la LOPDGDD.',
  robots: 'noindex, nofollow',
}

export default function PoliticaPrivacidadPage() {
  return (
    <main style={{ padding: '64px 24px', maxWidth: '800px', margin: '0 auto', color: 'var(--text-primary, #111827)' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '24px', textAlign: 'center', textTransform: 'uppercase' }}>
        Política de Privacidad
      </h1>
      
      <section style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '15px', lineHeight: '1.7' }}>
        <p>
          En cumplimiento del Reglamento General de Protección de Datos (RGPD UE 2016/679) y la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD), le informamos sobre el tratamiento de sus datos personales.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          1. Responsable del Tratamiento
        </h2>
        <p>
          El responsable del tratamiento de los datos recabados en este sitio web es <strong>[Nombre o Razón Social]</strong>, con NIF/CIF <strong>[NIF o CIF]</strong>, domicilio en <strong>[Domicilio Social Completo, España]</strong> y correo electrónico de contacto: <strong>[Email de Privacidad/Contacto]</strong>.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          2. Finalidad del Tratamiento y Base Jurídica
        </h2>
        <p>
          Tratamos sus datos personales con las siguientes finalidades:
        </p>
        <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <li>
            <strong>Gestión de solicitudes y consultas:</strong> Responder a las peticiones recibidas a través de formularios de contacto, mensajería o email. <em>Base jurídica: consentimiento expreso del interesado.</em>
          </li>
          <li>
            <strong>Prestación de servicios y comercio electrónico:</strong> Gestionar la contratación de servicios, pedidos, facturación y envíos. <em>Base jurídica: ejecución de una relación contractual.</em>
          </li>
        </ul>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          3. Conservación de los Datos
        </h2>
        <p>
          Los datos personales se conservarán mientras se mantenga la relación comercial o durante el tiempo estrictamente necesario para cumplir con las obligaciones legales aplicables en España (plazos de garantía de 3 años, obligaciones tributarias y contables).
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          4. Comunicación de Datos a Terceros
        </h2>
        <p>
          Sus datos no se cederán a terceros salvo obligación legal expresa o cuando sea estrictamente necesario para la prestación del servicio (proveedores de pasarelas de pago, empresas de logística y transporte, o servicios de hosting bajo acuerdos de encargado de tratamiento).
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          5. Derechos del Usuario (ARCO-POL)
        </h2>
        <p>
          Usted puede ejercer en cualquier momento sus derechos de <strong>Acceso, Rectificación, Supresión (Derecho al olvido), Limitación del tratamiento, Oposición y Portabilidad</strong> de sus datos.
        </p>
        <p>
          Para ejercer estos derechos, envíe una solicitud por escrito a <strong>[Email de Privacidad/Contacto]</strong> indicando en el asunto "Protección de Datos" y adjuntando documento acreditativo de su identidad. Asimismo, tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary, #0284c7)', textDecoration: 'underline' }}>www.aepd.es</a>).
        </p>
      </section>
    </main>
  )
}
