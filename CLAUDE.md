# Project-Specific Instructions

This file contains project-specific guidelines and rules. **These override Rules.md**.

---

## 🚀 TRIGGER KEYWORD PARA NUEVOS PROYECTOS

Cuando el usuario envíe la palabra clave **`NUEVO-PROYECTO`** (o inicie un chat solicitando crear/rediseñar un nuevo sitio), debes responder de inmediato activando el cuestionario de onboarding completo listado a continuación:

---

## ⚡ MANDATORY NEW PROJECT ONBOARDING PROTOCOL

Before writing code or designing a new project, you **MUST ALWAYS** ask the user the following clarifying questions:

1. **Existing Website URL (Extracción & Scraping Base):**
   - *Question to user:* "¿El cliente cuenta con un sitio web actual? Si es así, ¿cuál es la URL para extraer y descargar todo su contenido, imágenes, catálogo y estructura de base?"
   - **If provided:** Clone/run [`PKHarsimran/website-downloader`](https://github.com/PKHarsimran/website-downloader.git) to download all existing pages, images, HTML, CSS, catalog specifications and copy as a direct reference and content foundation for the new design.

2. **Google Maps Business Listing (Extracción de Datos & Fotos Reales):**
   - *Question to user:* "¿El negocio tiene ficha de Google Maps / Google Business Profile? Si es así, ¿cuál es el enlace directo a la ficha?"
   - **If provided:** Use [`omkarcloud/google-maps-scraper`](https://github.com/omkarcloud/google-maps-scraper) to download all business data (verified name, category, address, phone, schedule, real customer reviews, rating) and download all listing photos/images into the project assets (`public/assets/gmaps/`) for genuine imagery and social proof.

3. **Instagram Official Profile (Feed Real & Social Proof):**
   - *Question to user:* "¿El negocio cuenta con cuenta oficial de Instagram? Si es así, ¿cuál es el @usuario o URL de Instagram?"
   - **If provided:** Descargar y cachear los posts/reels para embeber un widget nativo auto-actualizable que muestre el feed en tiempo real con enlaces a los posts.

4. **Target Region & Legal Compliance (España vs EU vs Non-EU):**
   - *Question to user:* "¿A qué región o país está dirigido el sitio web? (1: España [Normativa ES], 2: Unión Europea general [Normativa UE / GDPR], 3: Argentina / LATAM / USA [Sin banner de cookies])"
   - **Case A: España (Normativa ES - Estricta AEPD + LSSI-CE + RGPD/LOPDGDD):**
     - **Aviso Legal obligatorio:** `/legal/aviso-legal` (Cumplimiento Art. 10 LSSI-CE Ley 34/2002 con acordeón desplegable para datos del titular: Nombre/Razón Social, NIF/CIF, Domicilio Social, Contacto, Condiciones de uso, Propiedad Intelectual, Fuero jurisdiccional).
     - **Política de Privacidad obligatoria:** `/legal/politica-privacidad` (Cumplimiento RGPD UE 2016/679 + LOPDGDD Ley Orgánica 3/2018 con Responsable del tratamiento, finalidades, plazos de conservación legal de 3 años, derechos ARCO-POL).
     - **Política de Cookies obligatoria:** `/legal/politica-cookies` (Cumplimiento Art. 22.2 LSSI-CE y Guía de Cookies AEPD explicando cookies técnicas vs analíticas).
     - **Banner `<CookieConsent />` obligatorio:** Con botones "Aceptar" y "Rechazar" al mismo nivel visual y jerárquico. Bloqueo estricto por defecto de cookies analíticas y trackers hasta clic afirmativo ("seguir navegando" o scroll NO es consentimiento). Almacenamiento en `localStorage.getItem('cookie-consent-choice')`.
     - **SEO de páginas legales:** Todas las rutas `/legal/*` deben tener metatag `robots: 'noindex, nofollow'`.
     - **Footer:** Incluir enlaces visibles a las 3 páginas legales (`Aviso Legal`, `Política de Privacidad`, `Política de Cookies`).
   - **Case B: Unión Europea General (Normativa UE):**
     - Integrar `/legal/politica-cookies` + `<CookieConsent />` con Google Consent Mode v2 (`denied` por defecto).
   - **Case C: Argentina / LATAM / USA (No-UE):**
     - Omitir el banner de cookies y páginas legales de UE por completo.

5. **Google Analytics (GA4):**
   - *Question to user:* "¿Cuentas con un Measurement ID de Google Analytics (`G-XXXXXXXXXX`) para este proyecto?"
   - **If provided:** Integrate it into `app/layout.tsx` / `.env.local` respecting the consent state.
   - **If not provided:** Use Vercel Analytics only (already included by default).

6. **Translation / Language Switcher:**
   - *Rule:* Only implement translation buttons / locale selector if explicitly requested for that project once all copy is finalized and reviewed. If not requested, **OMIT**.

7. **Brand Assets & Identity (Logos, Favicon, Typography, Palette, Images):**
   - *Question to user:* "¿Me proveerás los recursos de identidad (logo oficial original, favicon, paleta de colores, tipografía, imágenes) o prefieres que los tome de los scrapeos / diseñe por mi cuenta?"
   - *Regla:* **Prohibido inventar logos ficticios.** Extraer la paleta de colores directamente del logo original oficial.
   - *Regla:* Crear siempre la página privada del manual de marca en `/marca` con exportación a PDF.

8. **Project Build Name:**
   - Ensure the project name in `package.json`, page titles, footer, and metadata reflects the real project name (never use template or previous brand names).

---

## Project Overview

- **Project / Build Name:** [e.g. Acme Corp]
- **Target Audience / Region:** [EU / Argentina / USA / Global]
- **Domain:** [yourdomain.com]
- **EU Cookie Compliance Required:** [Yes / No]
- **Google Analytics ID:** [G-XXXXXXXXXX or None]
- **Multi-language / Translate Button Required:** [Yes / No]

---

## Brand Information

- **Brand Name:** [Your Brand]
- **Domain:** [yourdomain.com]
- **Primary Color:** [Hex code]
- **Secondary Color:** [Hex code]
- **Font Display:** [Font family]
- **Font Body:** [Font family]

---

## Project-Specific Rules

Add any project-specific guidelines here that differ from Rules.md:

- Rule 1
- Rule 2
- Rule 3

---

## Content Guidelines

[Add any brand voice, tone, or writing guidelines specific to this project]

---

## Key Pages & Routes

- `/` — Homepage (Vitrina introductoria y standouts, sin #hash-links para secciones clave)
- `/servicios` / `/catalogo` / `/alquileres` — Páginas secundarias independientes con contenido completo
- `/about` / `/empresa` — Página institucional
- `/contact` — Contacto y derivación directa
- `/marca` — **Página privada del Manual de Marca interactivo** (Tokens, colores, tipografía, logo sobre claro/oscuro, componentes y exportación a PDF)
- `/legal/aviso-legal` — (Obligatorio en España)
- `/legal/politica-privacidad` — (Obligatorio en España)
- `/legal/politica-cookies` — (Obligatorio en España y UE)
- [Add others as needed]

---

## Integrations & Credentials

- Vercel Analytics: Enabled by default
- Google Analytics: [Configured / Omitted]
- Firebase: [Configured / Omitted]
- Email (Outlook / SMTP): [Configured / Omitted]

---

## Testing & Quality Checklist

Before marking any task done:
- [ ] ¿La Homepage es introductoria y cada sección secundaria tiene su ruta `/nombre` dedicada (cero `#hash-links` para páginas clave)?
- [ ] ¿Existe la página interactiva del manual de marca en `/marca` con exportación a PDF?
- [ ] ¿La paleta de colores del sitio se derivó directamente del logotipo original oficial?
- [ ] ¿El logotipo es 100% original, sin inventar versiones ficticias y con fondo transparente integrado?
- [ ] ¿El Hero Banner tiene un video temático en slow-motion continuo y optimizado en loop?
- [ ] ¿Todas las imágenes y videos utilizan la optimización nativa de Next.js (`next/image`, `sizes`, AVIF/WebP, sin Base64 pesado)?
- [ ] ¿Se evitaron emojis estáticos y se priorizaron SVGs vectoriales con animación continua?
- [ ] ¿El switch Day/Night cuenta con animación interactiva fluida (Light Mode por defecto)?
- [ ] ¿La Navbar está centrada y tiene contraste perfecto en Light y Dark Mode?
- [ ] ¿El sitio cuenta con animaciones de entrada, contadores numéricos y micro-interacciones hover?
- [ ] ¿El carrito abre un checkout flotante/drawer con derivación a WhatsApp?
- [ ] ¿El widget de Google Reviews es nativo, gratuito y sin servicios de terceros de pago?
- [ ] ¿El feed de Instagram se actualiza dinámicamente con assets reales?
- [ ] `npm run build` completes with no errors
- [ ] All routes show `○ (Static)` in build log
- [ ] No console errors or warnings
- [ ] Tested on mobile (375px), tablet (768px), desktop (1024px+)
- [ ] All links work correctly
- [ ] Forms submit successfully
- [ ] Analytics events firing (respecting GDPR consent if EU)

---

**Always read Rules.md first** — this file only overrides specific items.
