'use client'

import React, { useState, useEffect } from 'react'

export default function LegalAvisoPage() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    let metaRobots = document.querySelector('meta[name="robots"]')
    if (!metaRobots) {
      metaRobots = document.createElement('meta')
      metaRobots.setAttribute('name', 'robots')
      document.head.appendChild(metaRobots)
    }
    metaRobots.setAttribute('content', 'noindex, nofollow')
  }, [])

  return (
    <main style={{ padding: '64px 24px', maxWidth: '800px', margin: '0 auto', color: 'var(--text-primary, #111827)' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '24px', textAlign: 'center', textTransform: 'uppercase' }}>
        Aviso Legal
      </h1>
      
      <section style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '15px', lineHeight: '1.7' }}>
        <p>
          En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE), se exponen a continuación los datos identificativos del titular del sitio web:
        </p>

        {/* Acordeón para datos de titularidad (LSSI-CE) */}
        <div style={{ border: '1.5px solid var(--border-subtle, #e5e7eb)', borderRadius: 'var(--radius-md, 8px)', overflow: 'hidden' }}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="owner-details"
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px 20px',
              backgroundColor: 'var(--surface-muted, #f9fafb)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontWeight: 600,
              fontSize: '14.5px',
              color: 'var(--text-primary, #111827)'
            }}
          >
            <span>Ver datos de información general y titularidad</span>
            <span style={{ fontSize: '12px', transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}>▼</span>
          </button>

          {isOpen && (
            <div 
              id="owner-details"
              style={{ 
                padding: '20px', 
                borderTop: '1.5px solid var(--border-subtle, #e5e7eb)',
                backgroundColor: 'var(--surface-card, #ffffff)',
                display: 'flex', 
                flexDirection: 'column', 
                gap: '10px',
                fontSize: '14px'
              }}
            >
              <div><strong>Titular / Razón Social:</strong> [Nombre del Titular o Empresa]</div>
              <div><strong>NIF / CIF:</strong> [NIF o CIF]</div>
              <div><strong>Domicilio Social:</strong> [Dirección Completa, Código Postal, Ciudad, España]</div>
              <div><strong>Email de Contacto:</strong> [Email de Contacto]</div>
              <div><strong>Teléfono:</strong> [Teléfono de Contacto]</div>
              <div><strong>Registro Mercantil:</strong> [Datos de inscripción registral si procede]</div>
            </div>
          )}
        </div>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          1. Condiciones de Uso
        </h2>
        <p>
          El acceso y uso de este sitio web atribuye la condición de usuario, implicando la aceptación plena y sin reservas de todas y cada una de las disposiciones incluidas en este Aviso Legal. El usuario se compromete a hacer un uso adecuado de los contenidos y servicios de conformidad con la ley, la moral, el orden público y las buenas costumbres.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          2. Propiedad Intelectual e Industrial
        </h2>
        <p>
          Todos los derechos de propiedad industrial e intelectual del contenido de este sitio web, sus diseños gráficos, logotipos, imágenes, textos, marcas y códigos fuente son titularidad del titular del sitio web o de sus respectivos licenciantes. Queda expresamente prohibida su reproducción, distribución o comunicación pública sin autorización previa y por escrito.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          3. Exclusión de Responsabilidad
        </h2>
        <p>
          El titular del sitio no se hace responsable de los posibles daños o perjuicios derivados de interferencias, omisiones, interrupciones, virus informáticos, averías telefónicas o desconexiones en el funcionamiento operativo de este sistema electrónico motivadas por causas ajenas.
        </p>

        <h2 style={{ fontSize: '18px', fontWeight: 600, marginTop: '16px', color: 'var(--color-primary, #0f172a)' }}>
          4. Legislación Aplicable y Jurisdicción
        </h2>
        <p>
          Las relaciones establecidas entre el titular del sitio web y el usuario se regirán por la legislación española vigente. Para la resolución de cualquier controversia o litigio, las partes se someterán a los Juzgados y Tribunales competentes conforme a la normativa de consumidores y usuarios.
        </p>
      </section>
    </main>
  )
}
