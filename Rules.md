# Website Generation Rules & Best Practices

This document contains all technical guidelines, mandatory rules ("mandamientos"), and standards for creating new websites. Use this as the foundation for all future website projects.

---

## 🚀 Trigger Keyword para Nuevos Proyectos

La palabra clave para iniciar un nuevo proyecto en un nuevo chat es **`NUEVO-PROYECTO`**. Al recibir este comando, la IA debe formular inmediatamente el cuestionario de onboarding completo.

---

## 📜 Los Mandamientos Obligatorios para Nuevos Proyectos

1. **Extracción y Descarga de Sitio Web Existente (Website Downloader):**
   - Al iniciar un nuevo proyecto, **preguntar siempre**: *"¿El cliente cuenta con un sitio web actual? Si es así, ¿cuál es la URL?"*
   - Si se provee URL: Usar el scraper [`PKHarsimran/website-downloader`](https://github.com/PKHarsimran/website-downloader.git) para descargar todo el contenido, páginas, estructura, HTML, estilos e imágenes existentes del sitio como base de referencia visual, arquitectura de contenidos y textos para el nuevo diseño.

2. **Extracción de Ficha y Fotos de Google Maps (Google Maps Scraper):**
   - Al iniciar un nuevo proyecto, **preguntar siempre**: *"¿El negocio tiene una ficha de Google Maps / Google Business Profile? Si es así, ¿cuál es el enlace?"*
   - Si se provee enlace: Usar [`omkarcloud/google-maps-scraper`](https://github.com/omkarcloud/google-maps-scraper) para extraer toda la información del negocio (nombre comercial, categoría, dirección exacta, teléfono, horarios de atención, reseñas reales y puntuación) y **descargar todas las fotos e imágenes** de la ficha a la carpeta de recursos (`public/assets/gmaps/`) para alimentar el sitio con fotos reales y testimonios verificados.

3. **Normativa Legal y Cookies (España [Normativa ES] vs UE [GDPR] vs No-UE):**
   - Al iniciar un nuevo proyecto, **preguntar siempre** la región o país objetivo:
     * *Opción 1: España (Normativa ES)*
     * *Opción 2: Unión Europea general (Normativa UE)*
     * *Opción 3: No-UE (ej. Argentina, LATAM, USA)*

   - ### 🇪🇸 Subapartado: Normativa ES (España - Estricta LSSI-CE, LOPDGDD y AEPD)
     Si el sitio está destinado a España, se deben implementar obligatoriamente las siguientes 3 páginas legales y el banner con máxima rigurosidad:
     * **Aviso Legal (`/legal/aviso-legal`):** Conforme al Art. 10 de la Ley 34/2002 (LSSI-CE). Debe contener un acordeón colapsable con los datos de información general y titularidad (Titular/Razón Social, NIF/CIF, Domicilio Social, Email/Teléfono de contacto, Registro Mercantil si aplica), condiciones de uso, derechos de propiedad intelectual e industrial, y fuero jurisdiccional competente.
     * **Política de Privacidad (`/legal/politica-privacidad`):** Conforme al RGPD (UE 2016/679) y Ley Orgánica 3/2018 (LOPDGDD). Detallar Responsable del Tratamiento, finalidades del tratamiento, legitimación contractual/consentimiento, plazos legales de conservación (3 años por garantías legales en España / obligaciones fiscales), y ejercicio de derechos ARCO-POL (Acceso, Rectificación, Supresión/Olvido, Limitación, Oposición, Portabilidad).
     * **Política de Cookies (`/legal/politica-cookies`):** Conforme al Art. 22.2 LSSI-CE y directrices de la AEPD. Explicación de cookies técnicas/necesarias vs analíticas/medición y guía de configuración en navegadores.
     * **Banner `<CookieConsent />`:** Botones "Aceptar" y "Rechazar" en igualdad de condiciones y jerarquía visual. Bloqueo estricto por defecto de cookies analíticas y scripts de terceros hasta acción afirmativa ("seguir navegando" o scroll NO es consentimiento). Almacenamiento en `localStorage.getItem('cookie-consent-choice')`.
     * **Directiva SEO:** Todas las páginas legales (`/legal/*`) deben incorporar metatag `robots: 'noindex, nofollow'`.
     * **Footer:** Enlaces obligatorios y visibles a `/legal/aviso-legal`, `/legal/politica-privacidad` y `/legal/politica-cookies`.

   - ### 🇪🇺 Subapartado: Normativa UE General (GDPR / ePrivacy)
     * Integrar `/legal/politica-cookies` + `<CookieConsent />` con Google Analytics Consent Mode v2 (`denied` por defecto hasta clic afirmativo).

   - ### 🌎 Subapartado: No-UE (Argentina, LATAM, USA)
     * **Omitir el banner de cookies y páginas legales de UE por completo** salvo requerimiento expreso del cliente.

4. **Identidad del Build y Nombre del Proyecto:**
   - Todo nuevo sitio debe llevar el nombre real del proyecto / build (en `package.json`, metadatos, footer, títulos, templates de email). Prohibido dejar nombres o marcas de templates anteriores como `260digital`.

5. **Regla de Oro de Imágenes en Next.js (Optimización Estricta):**
   - *"No cargarás imágenes estáticas pesadas ni inyectarás codificaciones Base64 ineficientes en el código fuente. Para cualquier sitio desarrollado con Next.js, delegarás la compresión, el rediseño responsivo y la conversión de formatos al servidor de Next.js mediante su componente nativo de optimización de imágenes."*
   - **Ubicación Física:** Todos los recursos gráficos estáticos de la interfaz (logos, iconos decorativos, fondos, fotos) deben almacenarse localmente en formato binario dentro de la carpeta `public/` (ej. `public/assets/` o `public/contenido/`).
   - **Configuración de Formatos:** Activar siempre la compresión AVIF en `next.config.ts`:
     ```typescript
     images: {
       formats: ['image/avif', 'image/webp'],
     }
     ```
   - **Implementación de Componentes:** Reemplazar sistemáticamente las etiquetas de imagen HTML estándar `<img>` por el componente `<Image>` de `next/image`.
   - **Adaptación Responsiva Móvil y Tablet (`sizes` & `srcset`):** Cuando una imagen se renderiza a diferentes tamaños según la pantalla (ej. 100% en móvil, 50% en tablet, 33% en escritorio), es **obligatorio** definir la propiedad `sizes`:
     ```tsx
     <Image
       src="/contenido/ejemplo.jpg"
       alt="Descripción"
       fill
       sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 33vw"
       style={{ objectFit: 'cover' }}
     />
     ```
   - **Prevención de CLS:** Especificar siempre dimensiones estáticas (`width` y `height`) o utilizar `fill` combinado con `style={{ objectFit: 'cover' }}` en su contenedor `position: relative` para reservar el espacio y asegurar 100% en Core Web Vitals.

6. **Google Analytics (GA4) con Measurement ID:**
   - Al iniciar o trabajar en un nuevo proyecto, **preguntar siempre** si se dispone de un Measurement ID de Google Analytics (`G-XXXXXXXXXX`). Si se provee, integrarlo en el sitio respetando el Consent Mode; si no se provee, usar solo Vercel Analytics.

7. **Botón de Traducción / Sistema de Idiomas:**
   - Una vez finalizado y corregido todo el copy del sitio, se agregará un botón de translate / selector de idioma **ÚNICAMENTE si el usuario lo solicita expresamente**. Si no se solicita, **OMITIR** cualquier sistema de traducción o regionalización.

8. **Vercel Analytics:**
   - Instalar y mantener siempre `@vercel/analytics` en el proyecto (`<Analytics />` en `app/layout.tsx`).

9. **Diseño Web Responsivo Integral:**
   - Diseñar y adaptar todas las páginas para móvil, tablet y escritorio. Reversionar o adaptar las secciones si hace falta para que la experiencia en mobile y tablet sea impecable y dinámica.

10. **Arquitectura de Páginas, Navegación y CTAs:**
    - **Homepage como Vitrina Introductoria y Standouts:** La Homepage es para bienvenida, highlights, estadísticas, servicios destacados, preview del catálogo y prueba social. **Prohibido anclar secciones clave a la Homepage mediante `#hash-links`**: Páginas clave (ej: *Tienda / Catálogo*, *Alquileres*, *Servicios*, *Empresa / Nosotros*, *Contacto*) deben ser **páginas y rutas independientes** (`/catalogo`, `/alquileres`, `/servicios`, etc.) con su contenido completo y específico.
    - **Conexión Total de CTAs:** Todos los botones, cards interactivas y enlaces de la Homepage deben dirigir a sus páginas secundarias dedicadas.
    - **Jerarquía Visual de Encabezados (Label vs. Título):** Anteponer siempre un formato **Label / Tag** (con píldora, micro-borde, punto indicador brillante o tipografía uppercase espaciada) por encima del **Título Principal**.
    - **Navbar Centrada y Estructurada:** La barra de navegación que contiene el logo y los enlaces principales debe estar perfectamente centrada y balanceada.
    - **Footer Verticalmente Optimizado:** Aprovechar eficientemente el espacio vertical, organizando enlaces por columnas claras, certificaciones, métodos de pago, horarios y contacto directo sin dejar espacios muertos.

11. **Identidad Visual, Paleta Derivada del Logo y Manual de Marca Privado (`/marca`):**
    - **Paleta Derivada Exclusivamente del Logo Oficial:** Toda la paleta de colores (color primario, secundario, acentos, glow y contrastes) **debe nacer y extraerse del logotipo original de la marca**, garantizando coherencia absoluta de identidad.
    - **PROHIBIDO INVENTAR O GENERAR LOGOS FALSOS:** Utilizar exclusivamente el logotipo original oficial con transparencia limpia y sin cajas oscuras forzadas.
    - **Página Privada de Manual de Marca (`/marca`):** Obligatorio crear `/marca` con muestrario de colores (HEX, RGB, tokens CSS), tipografías, variantes del logo sobre fondos claros y oscuros, componentes del Design System, actualización reactiva y **exportación nativa a PDF**.

12. **Sistema Dual Light / Dark Mode & Contraste Riguroso:**
    - **Light Mode por Defecto:** Iniciar en modo claro predeterminado con transición fluida.
    - **Toggle Animado "Day to Night":** Switch con micro-animación suave avanzada (sol/luna giratorio, desplazamiento orgánico).
    - **Contraste Seccional Alternado:** Alternar colores de fondo entre secciones contiguas para evitar monotonía visual.
    - **Navbar con Contraste en Modo Claro:** Tono grisáceo/slate sutilmente oscurecido en Light Mode para que el logo y enlaces resalten con total nitidez.
    - **Cero problemas de blanco sobre blanco:** Auditar todos los dropdowns, inputs, modales, botones y badges.

13. **Hero Banner de Video Slow-Motion & Dinamismo ("Sitio Vivo"):**
    - **Hero Banner con Video Looping en Slow-Motion:** Video temático en slow-motion continuo y en loop de ultra alta calidad optimizado a bajo peso.
    - **Animaciones de Entrada por Sección:** Transiciones (fade up, stagger, parallax sutil) al hacer scroll.
    - **Palabras Clave Interactivas & Contadores:** Efectos hover en keywords (`mouseover`) y contadores numéricos progresivos con `IntersectionObserver`.
    - **Priorizar Iconos SVG Animados:** Evitar emojis estáticos del sistema operativo en la UI principal; usar símbolos vectoriales SVG con micro-animaciones continuas en loop.

14. **Carrito de Compras & Flujo de Checkout:**
    - **Cart Drawer:** Checkout flotante o panel lateral deslizable sin recargar la página.
    - **Opciones de Compra Híbridas:** Soporte para cotización formal automática con envío estructurado del pedido a WhatsApp y/o pasarela de pago.

15. **Widget Nativo y Gratuito de Google Reviews & Maps:**
    - Componente React 100% nativo y gratuito (sin servicios de suscripción de terceros con marca de agua como Elfsight) con badge de puntuación oficial, cards de reseñas reales, avatares y enlace directo a la ficha para dejar opiniones.

16. **Scraping Integral (Web, Maps e Instagram):**
    - **Sitio Web:** Descargar todos los assets e imágenes a `public/assets/` y extraer catálogo técnico completo.
    - **Google Maps:** Extraer reseñas reales, fotos del local y datos verificados.
    - **Instagram:** Descargar y cachear feed real auto-actualizable con enlaces a los posts.

17. **Gestión de Recursos e Identidad:**
    - La plantilla base debe ser 100% neutral. Todo lo que da identidad (logos, favicon, imágenes, tipografías, paleta de colores/brand manual) debe ser solicitado o tomado de los recursos provistos o scrapeados. Si faltan recursos, preguntar al usuario si los va a proveer o si prefiere que la IA los cree/diseñe por su cuenta.

---

## Table of Contents

1. [Los Mandamientos Obligatorios](#-los-mandamientos-obligatorios-para-nuevos-proyectos)
2. [Core Architecture & Tech Stack](#core-architecture--tech-stack)
3. [Project Structure](#project-structure)
4. [Development Workflow & Onboarding](#development-workflow)
5. [Reglas de Oro de Optimización de Imágenes](#reglas-de-oro-de-optimización-de-imágenes)
6. [Design System & Branding](#design-system)
7. [SEO & Analytics (Vercel & Google Analytics)](#seo--analytics)
8. [Responsive Design & Mobile Versioning](#responsive-design)
9. [GDPR & Cookies (Consent Mode para UE)](#gdpr--cookies-consent-mode-para-ue)
10. [Global Components](#global-components)
11. [Localization & Translation Switcher](#localization)
12. [Security & Privacy](#security--privacy)
13. [Deployment & Testing](#deployment--testing)

---

## Core Architecture & Tech Stack

### Required Stack
- **Language:** TypeScript (strict mode)
- **Framework:** Next.js 15+ (App Router)
- **Rendering:** Static Site Generation (SSG) / Hybrid
- **Styling:** CSS Moderno / Tailwind CSS con CSS custom properties para design tokens
- **Image Optimization:** Componente nativo `<Image>` de Next.js con AVIF/WebP
- **Analytics:** `@vercel/analytics` (por defecto) + Google Analytics (si hay Measurement ID)
- **Data Storage:** Flat TypeScript files en `/content/*.ts` o CMS headless
- **Deployment:** Vercel (primary) o cualquier host moderno

### Key Dependencies
- `@vercel/analytics` - Web analytics
- `firebase` - Real-time database (para chat y dinámicas si se requieren)
- `nodemailer` - Servicio de emails
- `html2canvas` & `html2pdf.js` - Generación de PDF (si se requiere)
- `framer-motion` / `gsap` - Animaciones avanzadas (según requerimiento)

### SSG Constraints (Do NOT Break)
```
✗ No cookies(), headers(), or searchParams in server components
✗ No fetch(..., { cache: 'no-store' })
✗ No export const dynamic = 'force-dynamic'
✗ Dynamic routes ([slug]) MUST implement generateStaticParams()
✓ All initial data fetched at BUILD TIME, not request time
```

### Development Commands
```bash
npm install              # Install dependencies
npm run dev             # Development server (http://localhost:3000)
npm run build          # Build static site (output: out/)
npm start              # Serve production build locally
```
```

---

## Project Structure

### Folder Organization (Do NOT Create New Top-Level Folders Without Asking)

```
project-root/
├── app/                           # Next.js App Router pages
│   ├── layout.tsx                 # Root layout (global provider wrapper)
│   ├── page.tsx                   # Homepage
│   ├── robots.ts                  # SEO robots.txt
│   ├── sitemap.ts                 # SEO sitemap
│   ├── [dynamic-slug]/            # Dynamic routes
│   │   └── page.tsx
│   └── api/                       # API routes (build-time only, no runtime)
│       ├── send-website-brief/    # Example: form submission
│       └── send-chat-file/        # Example: file upload
│
├── components/                     # Shared React components (one file per component)
│   ├── NavClient.tsx              # Global header/navbar
│   ├── FooterClient.tsx           # Global footer
│   ├── LiveChatWrapper.tsx        # Live chat floating window
│   ├── LocaleProvider.tsx         # Localization context provider
│   └── [PageName]Content.tsx      # Page-specific content
│
├── content/                        # Page-specific data files (TypeScript)
│   ├── en.ts                      # English content
│   ├── es-ES.ts                   # Spanish (Spain) content
│   └── es-AR.ts                   # Spanish (Argentina) content
│
├── lib/                           # Utilities & configuration
│   ├── i18n.ts                    # Localization detection & setup
│   ├── firebase.ts                # Firebase initialization
│   ├── translations/              # Translation objects
│   │   ├── en.ts
│   │   ├── es-ES.ts
│   │   ├── es-AR.ts
│   │   ├── types.ts               # TypeScript types for translations
│   │   └── index.ts               # Export getT() function
│   └── [utility-name].ts          # Other utilities as needed
│
├── public/                         # Static assets
│   ├── og/                        # Open Graph images (1200×630px)
│   │   ├── home.png
│   │   └── [page-slug].png
│   ├── icons/                     # SVG icons
│   ├── fonts/                     # Custom fonts (if not from CDN)
│   └── images/                    # Product images, illustrations, etc.
│
├── app/globals.css                # Design tokens & global styles
├── next.config.ts                 # Next.js configuration (SSG output setting)
├── tsconfig.json                  # TypeScript configuration (paths: "@/*": ["./*"])
├── package.json                   # Dependencies & scripts
├── CLAUDE.md                       # Project-specific instructions (overrides Rules.md)
├── Rules.md                        # This file (foundational guidelines)
└── README.md                       # Project overview & quick-start
```

### Component Guidelines
- **One component per file** — split larger components into smaller ones
- **Shared components** in `/components/` — used across multiple pages
- **Page-specific content** in `/content/*.ts` — data, text, form fields
- **Client components** should be marked with `'use client'` at the top
- **Use descriptive names** — `HeroSection.tsx`, not `Section1.tsx`

### Content Files
- TypeScript objects exporting page-specific data
- Used to separate content from presentation logic
- Example structure:
```typescript
export const pageContent = {
  title: "Page Title",
  description: "Meta description",
  sections: [
    { id: "section-1", title: "Section Title", content: "..." }
  ]
}
```

---

## Development Workflow

### Before Any Action
1. **Read CLAUDE.md first** — project-specific overrides take precedence
2. **Read Rules.md** — foundational guidelines for all projects
3. **Explore existing files** — check for similar patterns before creating new ones

### Workflow Steps
1. **Define before building** — get specification approval before writing code
2. **Look before creating** — check `/components/` and `/lib/` for existing patterns
3. **Implement** — build the feature or page according to spec
4. **Test before responding** — run `npm run build` and verify:
   - Build completes with no errors
   - Every route shows `○ (Static)` in build log
   - HTML contains actual rendered content (view-source check)
   - JSON-LD schema is present where required
   - Voice/tone matches brand guidelines (for content pages)
5. **Never ship if:**
   - Build is failing
   - Console errors exist
   - Voice reads as AI-written
   - Feature hasn't been tested in browser

### Scope
- **Do exactly what is asked** — nothing more, nothing less
- **No premature abstractions** — three similar lines is better than an abstraction
- **No speculative features** — build for today's requirements, not hypothetical future needs
- **No unnecessary error handling** — trust framework guarantees and internal code
---

## Reglas de Oro de Optimización de Imágenes

> **"No cargarás imágenes estáticas pesadas ni inyectarás codificaciones Base64 ineficientes en el código fuente. Para cualquier sitio desarrollado con Next.js, delegarás la compresión, el rediseño responsivo y la conversión de formatos al servidor de Next.js mediante su componente nativo de optimización de imágenes."**

### 1. Ubicación Física
- Todos los recursos gráficos estáticos de la interfaz (logos, iconos decorativos pesados, fondos, fotos de sección) deben almacenarse localmente en formato binario dentro de la carpeta `public/` (ej. `public/assets/` o `public/contenido/`).
- **Prohibido:** Incrustar imágenes pesadas en strings Base64 dentro del código fuente (.tsx, .ts, .css).

### 2. Configuración de Formatos Modernos
En `next.config.ts`, activar siempre los formatos de última generación:
```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  trailingSlash: true,
}

export default nextConfig
```
*Next.js servirá automáticamente AVIF a navegadores compatibles, WebP como fallback moderno, y la imagen original solo si es estrictamente necesario.*

### 3. Implementación con `<Image>`
- Reemplazar sistemáticamente todas las etiquetas tradicionales `<img>` por el componente `<Image>` importado de `next/image`.
- Siempre incluir atributo `alt` descriptivo para accesibilidad y SEO.

### 4. Adaptación Responsiva Móvil y Tablet (`sizes` & `srcset`)
Cuando una imagen ocupa diferente porcentaje del ancho de pantalla según el dispositivo (ej. 100% en celular, 50% en tablet, 33% en desktop), es **obligatorio** configurar la propiedad `sizes` para que el navegador descargue exactamente la resolución necesaria:

```tsx
import Image from 'next/image'

// Ejemplo en cuadrícula responsiva (1 col en móvil, 2 en tablet, 3 en desktop):
<div style={{ position: 'relative', width: '100%', aspectRatio: '16/9' }}>
  <Image
    src="/assets/ejemplo.jpg"
    alt="Descripción de la imagen"
    fill
    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
    style={{ objectFit: 'cover' }}
  />
</div>
```

### 5. Prevención de CLS (Cumulative Layout Shift)
Para garantizar puntuación 100% en Core Web Vitals:
- **Imágenes de tamaño fijo:** Especificar dimensiones numéricas estáticas (`width={800}` y `height={600}`).
- **Imágenes fluidas / hero / fondos:** Utilizar `fill` dentro de un contenedor padre con `position: relative` y `style={{ objectFit: 'cover' }}`.

---

## Design System

### Design Tokens (in `app/globals.css`)

#### Color Palette
Define brand colors with depth variations:
```css
--brand-primary: #3D6BFF;
--brand-primary-bright: #7C99FF;
--brand-primary-deep: #1E3AB0;

--canvas-0: #EFE8D8;  /* Lightest */
--canvas-3: #FAF6EB;  /* Darkest */

--fg-1: #1F1A12;      /* High contrast text */
--fg-4: #B8AE99;      /* Low contrast, supporting text */
```

#### Typography
```css
--font-display: 'Mona Sans', 'DM Sans', ui-sans-serif, system-ui, sans-serif;
--font-body: 'General Sans', 'Inter', ui-sans-serif, system-ui, sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

--fs-display: 5.5rem;   /* Large hero text */
--fs-h1: 3.5rem;
--fs-h2: 2.5rem;
--fs-h3: 1.75rem;
--fs-body: 1rem;
--fs-sm: 0.875rem;
--fs-xs: 0.75rem;

--lh-tight: 0.95;       /* Headings */
--lh-snug: 1.10;
--lh-base: 1.55;        /* Body text */
--lh-loose: 1.7;
```

#### Spacing Scale
```css
--space-1: 4px;   --space-2: 8px;   --space-3: 12px;
--space-4: 16px;  --space-5: 20px;  --space-6: 24px;
--space-8: 32px;  --space-10: 40px; --space-12: 48px;
--space-16: 64px; --space-20: 80px; --space-24: 96px;
--space-32: 128px;
```

#### Border Radius
```css
--radius-xs: 6px;   --radius-sm: 10px;   --radius-md: 16px;
--radius-lg: 24px;  --radius-xl: 32px;   --radius-2xl: 44px;
--radius-pill: 999px;
```

#### Shadows (Neumorphism)
```css
--shadow-1: 0 1px 2px rgba(96,76,40,0.10);
--shadow-2: 0 2px 4px rgba(...), 0 8px 20px -8px rgba(...);
/* ... raised and pressed states ... */
```

#### Gradients
```css
--grad-velvet: radial-gradient(...), linear-gradient(...);
--grad-alcantara: linear-gradient(...);
--grad-glass-edge: var(--grad-rim-cobalt);
```

#### Animations
```css
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--dur-fast: 120ms;
--dur-base: 220ms;
--dur-slow: 480ms;
```

#### Container Widths
```css
--container-narrow: 880px;   /* Narrow content */
--container: 1200px;         /* Standard width */
--container-wide: 1440px;    /* Full width */
```

### Design Principles
- **Premium, modern, elegant** — subtle animations, proper spacing, clear hierarchy
- **One accent color per brand** — pick one and stick to it across all pages
- **No emoji icons** — use custom SVG or icon libraries only
- **No generic gradients** — all gradients should have purpose and meaning
- **Semantic HTML5** — `<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`
- **Responsive first** — design for mobile, tablet, desktop (in that order)
- **Accessibility** — proper ARIA labels, semantic elements, color contrast

### Custom Fonts
- Import from Google Fonts or Fontshare
- Include all weights needed (typically 400, 500, 600, 700)
- Define as CSS variables for easy brand switching
- Example import in globals.css:
```css
@import url('https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap');
```

---

## SEO & Analytics

### SEO Requirements (Site-Wide)

#### 1. Metadata & Canonical URLs
```typescript
// In app/layout.tsx or page.tsx
export const metadata: Metadata = {
  title: { default: 'Site Title', template: '%s — Site Name' },
  description: 'Meta description (160 chars max)',
  metadataBase: new URL('https://yourdomain.com'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Site Name',
    images: [{ url: '/og/page-slug.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
}
```

#### 2. Sitemap (`app/sitemap.ts`)
Auto-generated from all routes:
```typescript
import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://yourdomain.com/', lastModified: new Date() },
    { url: 'https://yourdomain.com/about/', lastModified: new Date() },
    // ... all routes
  ]
}
```

#### 3. Robots.txt (`app/robots.ts`)
```typescript
import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    sitemap: 'https://yourdomain.com/sitemap.xml',
  }
}
```

#### 4. Open Graph Images
- Location: `/public/og/[page-slug].png`
- Size: 1200×630px (social sharing)
- Format: PNG
- Naming: Match route slug (e.g., `/about` → `og/about.png`)

#### 5. Image Optimization
- Always include `width` and `height` attributes (prevents CLS)
- Use Next.js `<Image>` component when possible
- Responsive images with `srcSet` for mobile/tablet/desktop

#### 6. Schema (JSON-LD)
Required for certain page types:

**Homepage:**
```typescript
<script type="application/ld+json">
{JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Company Name",
  "url": "https://yourdomain.com",
  "logo": "https://yourdomain.com/logo.png"
})}
</script>
```

**Blog Posts:**
- FAQPage schema with FAQs
- BreadcrumbList schema
- Person schema (author byline)
- ArticleNews or BlogPosting schema

**Local Business:**
- LocalBusiness schema with address, phone, hours

#### 7. Structural Requirements for Long-Form Pages
- **FAQ section** with FAQPage schema (required for blog posts)
- **Breadcrumbs** with BreadcrumbList schema
- **Table of Contents** with anchor links
- **Author byline** with Person schema
- **Internal links** (3–5 to other site pages)
- **External links** (2–3 to authoritative sources)
- **Content length** within 20% of SERP top-3 for target keyword
- **Multiple heading levels** (h1, h2, h3) with proper hierarchy

### Analytics Integration

#### 1. Vercel Analytics (Built-in)
```typescript
// In app/layout.tsx
import { Analytics } from '@vercel/analytics/next'

export default function RootLayout() {
  return (
    <html>
      <body>
        {/* ... */}
        <Analytics />
      </body>
    </html>
  )
}
```
- Automatically tracks Web Vitals
- No configuration needed
- Dashboard available in Vercel project settings

#### 2. Google Analytics
```typescript
// In app/layout.tsx <head>
<Script src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX" strategy="afterInteractive" />
<Script id="google-analytics" strategy="afterInteractive">
{`
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXX');
`}
</Script>
```
- Get tracking ID from Google Analytics 4 property
- Replace `G-XXXXXXX` with your ID
- Tracks: pageviews, events, user behavior

#### 3. Conversion Tracking
```typescript
// When form is submitted
gtag('event', 'form_submission', {
  'form_name': 'website-brief',
  'value': 1  // Conversion value
})
```

#### 4. A/B Testing with PostHog (Optional)
```bash
npx -y @posthog/wizard@latest
```
Setup feature flags for experiment variants:
```typescript
if (posthog.getFeatureFlag('ab-testing') === 'control') {
  // Show control variant
} else {
  // Show test variant
}
```

### Google Search Console Setup
1. Add site to GSC (https://search.google.com/search-console)
2. Verify domain ownership (via DNS, HTML file, or meta tag)
3. Submit sitemap at `/sitemap.xml`
4. Monitor Search Analytics for:
   - Top queries
   - Click-through rate
   - Average position
   - Impressions
5. Fix crawl errors and indexing issues

### SEO Checklist Before Launch
- [ ] Sitemap generated and submitted to GSC
- [ ] Robots.txt present and allows crawlers
- [ ] All pages have canonical URLs
- [ ] Open Graph images created (1200×630)
- [ ] Meta descriptions written (160 chars max)
- [ ] H1 tags unique per page
- [ ] Internal linking strategy implemented
- [ ] Mobile-friendly (test in Google Mobile-Friendly Test)
- [ ] Core Web Vitals optimized (use Vercel Analytics)
- [ ] No 404s or redirect chains
- [ ] Schema markup added for content type

---

## Responsive Design

### Mobile-First Approach
1. **Design for mobile first** — write styles for smallest viewport
2. **Use Tailwind breakpoints** — `sm`, `md`, `lg`, `xl`, `2xl`
3. **Test on real devices** — emulation is not enough

### Breakpoints (Tailwind)
```
sm: 640px    (tablets, small phones in landscape)
md: 768px    (tablets)
lg: 1024px   (desktops)
xl: 1280px   (large desktops)
2xl: 1536px  (very large desktops)
```

### Mobile Layout Rules
1. **Hamburger menu** for navigation on mobile (`< md`)
   - Toggle with button element
   - Slide-out drawer from side
   - Include all nav links
   - Close when link clicked

2. **Single-column layouts** on mobile
   - Stack sections vertically
   - Full-width container with padding
   - Avoid horizontal scrolling

3. **Touch-friendly targets**
   - Minimum 48×48px for clickable elements
   - Adequate spacing between buttons

4. **Responsive images**
   - Use `<picture>` or `srcSet` for different resolutions
   - Include `loading="lazy"` for below-fold images
   - Always specify `width` and `height`

5. **Font sizes**
   - Base size: 16px (prevents zoom on iOS)
   - Scale down headings on mobile (e.g., h1: 2rem on mobile, 3.5rem on desktop)
   - Line-height increases on mobile for readability

6. **Forms**
   - Full-width inputs on mobile
   - Large tap targets for checkboxes/radios
   - Use native mobile keyboard (type="email", type="tel", etc.)
   - Enable autocomplete attributes

7. **CTA Buttons**
   - Desktop: Multiple CTAs throughout page
   - Mobile: Single sticky CTA at bottom (optional) or within sections
   - Never overlap critical content

### Tablet Optimization
- 2-column layouts possible
- Larger touch targets than desktop, smaller than mobile
- Balance between desktop and mobile experiences

### Desktop Optimization
- Multi-column layouts
- Hover states for interactive elements
- Larger text and spacing

### Testing Checklist
- [ ] Mobile (375px, 425px widths)
- [ ] Tablet (768px width)
- [ ] Desktop (1024px+ width)
- [ ] Landscape orientation on mobile
- [ ] All interactive elements work on touch
- [ ] No horizontal scrolling
- [ ] Text readable without zoom
- [ ] Images responsive and not distorted

---

## Global Components

### 1. NavClient (Header/Navbar)

**Location:** `components/NavClient.tsx`

**Features:**
- Brand logo/name with link to home
- Navigation links (responsive)
- CTA button (call-to-action)
- Hamburger menu for mobile
- Drawer navigation for mobile
- Scroll-spy highlighting (active section)
- Aria labels for accessibility

**Structure:**
```tsx
'use client'
import { useT } from './LocaleProvider'

export default function NavClient() {
  const t = useT()
  
  return (
    <nav className="nav" aria-label="Primary">
      {/* Brand logo */}
      <a href="/" aria-label="Site home">
        <span className="nav__brand-glyph">Logo</span>
      </a>
      
      {/* Desktop links */}
      <div className="nav__links">
        <a href="/#section-id">{t.nav.section}</a>
      </div>
      
      {/* Mobile hamburger button */}
      <button className="nav__ham" aria-label="Open menu" aria-expanded="false">
        <span /><span /><span />
      </button>
      
      {/* Mobile drawer */}
      <div className="nav__drawer">
        <a href="/#section-id">{t.nav.section}</a>
      </div>
    </nav>
  )
}
```

**CSS Classes to Implement:**
- `.nav` — container
- `.nav__brand` — logo/brand name
- `.nav__links` — desktop links (hide on mobile)
- `.nav__cta` — call-to-action button
- `.nav__ham` — hamburger button (show on mobile)
- `.nav__drawer` — mobile navigation drawer

**Mobile Behavior:**
- Hide `.nav__links` on mobile (show on `md:` and up)
- Show `.nav__ham` on mobile
- Hamburger toggles `.nav__drawer`
- Drawer slides out from side
- Drawer closes when link clicked or outside clicked

### 2. FooterClient (Global Footer)

**Location:** `components/FooterClient.tsx`

**Features:**
- Brand logo
- Footer navigation links
- Contact information (email, phone, address)
- Social media links with icons
- Copyright notice with animated indicator
- Marquee/ticker with key messaging
- Brand color consistency

**Structure:**
```tsx
'use client'
import { useT } from './LocaleProvider'

export default function FooterClient() {
  const t = useT()
  
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__row">
        {/* Brand */}
        <a className="footer__brand" href="/">
          <span className="nav__brand-glyph">Logo</span>
        </a>
        
        {/* Links */}
        <div className="footer__links">
          <a href="/">{t.nav.home}</a>
          <a href="/about/">{t.nav.about}</a>
        </div>
        
        {/* Contact */}
        <div className="footer__contact">
          <a href="mailto:hello@domain.com">{t.footer.email}</a>
          <a href="tel:+1234567890">{t.footer.phone}</a>
        </div>
        
        {/* Social links */}
        <div className="footer__icons" aria-label="Follow us">
          <a href="#" aria-label="Instagram">
            <svg>/* Instagram icon */</svg>
          </a>
          <a href="#" aria-label="LinkedIn">
            <svg>/* LinkedIn icon */</svg>
          </a>
        </div>
      </div>
      
      {/* Bottom section */}
      <div className="footer__bottom">
        <p className="footer__copy">
          © 2026 Brand <span className="live">●</span> All rights reserved
        </p>
        <div className="footer__marquee">
          <span>KEY MESSAGE 1</span><span className="sep">✦</span>
          <span>KEY MESSAGE 2</span>
        </div>
      </div>
    </footer>
  )
}
```

**Rules:**
- Include brand logo/name
- Include simplified contact info (email, phone, address vary per project)
- Include social media links with proper aria-labels
- Include copyright year (update annually)
- Brand color in all interactive elements
- Mobile-friendly: stack sections vertically, reduce font size, keep spacing
- Never remove content on mobile—adapt layout instead

### 3. LiveChatWrapper (Floating Chat Window)

**Location:** `components/LiveChatWrapper.tsx`

**Features:**
- Floating button on bottom-right corner
- Chat window opens/closes
- Persistent session storage
- Message history
- File upload capability
- Email sending of transcript
- Inactivity timeout (10 mins)
- Firebase integration for real-time sync

**Data Structure (Firebase):**
```
chats/
  [sessionId]/
    messages/
      [messageId]: {
        name: string
        email: string
        message: string
        sender: 'user' | 'admin'
        timestamp: number
      }
    sessionData: {
      name: string
      email: string
      website: string
    }
```

**Features to Implement:**
- [ ] Open/close chat window
- [ ] Session persistence (localStorage)
- [ ] Real-time message sync (Firebase)
- [ ] Auto-scroll to latest message
- [ ] File upload with preview
- [ ] Send transcript via email (API route)
- [ ] Inactivity timeout alert
- [ ] Admin notification (optional)

### 4. LocaleProvider (Localization Context)

**Location:** `components/LocaleProvider.tsx`

**Purpose:**
- Provide multi-language support
- Auto-detect user language based on timezone/locale
- Cache language preference
- Supply translations via `useT()` hook

**Hook:**
```typescript
import { useT, useLocale } from '@/components/LocaleProvider'

function MyComponent() {
  const t = useT()           // Get translations
  const locale = useLocale() // Get current locale
  
  return <h1>{t.nav.home}</h1>
}
```

**Locale Detection Priority:**
1. URL query param: `?locale=es` (es-ES), `?locale=ar` (es-AR), `?locale=us` (en)
2. LocalStorage cache: `260d_locale`
3. Browser timezone: check Intl.DateTimeFormat().timeZone
4. Default: English

**Supported Locales:**
- `en` — English
- `es-ES` — Spanish (Spain)
- `es-AR` — Spanish (Argentina)

---

## Integrations

### Firebase (Real-Time Database)

**Setup:**
```typescript
// lib/firebase.ts
import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
}

const app = initializeApp(firebaseConfig)
export const database = getDatabase(app)
```

**Environment Variables (.env.local):**
```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_DATABASE_URL=...
```

**Use Cases:**
- Live chat persistence
- Real-time message sync
- User session data
- Activity logs

### Email Integration (Nodemailer + Outlook)

**Setup:**
```typescript
// In API route
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'outlook',
  auth: {
    user: process.env.OUTLOOK_EMAIL,
    pass: process.env.OUTLOOK_PASSWORD,
  },
})
```

**Environment Variables (.env.local):**
```
OUTLOOK_EMAIL=your-email@outlook.com
OUTLOOK_PASSWORD=your-app-password
```

**Note:** Use App Passwords, not account password. Enable 2FA and generate at https://account.microsoft.com/security

**Common Email Use Cases:**

1. **Form Submissions:**
```typescript
await transporter.sendMail({
  from: process.env.OUTLOOK_EMAIL,
  to: recipientEmail,
  subject: 'Form Submission Received',
  html: `<h1>Thank you!</h1><p>We received your submission.</p>`,
})
```

2. **File Attachments:**
```typescript
const attachments = [
  {
    filename: 'document.pdf',
    content: Buffer.from(pdfData),
    contentType: 'application/pdf',
  },
  {
    filename: 'audio.mp3',
    content: await audioFile.arrayBuffer(),
    contentType: 'audio/mp3',
  }
]

await transporter.sendMail({
  from: process.env.OUTLOOK_EMAIL,
  to: recipientEmail,
  subject: 'Your Documents',
  html: '<p>See attachments</p>',
  attachments: attachments,
})
```

3. **Webhook Notifications:**
```typescript
// Send data to external service (e.g., LeadConnector)
await fetch('https://services.leadconnectorhq.com/hooks/[webhook-id]', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
})
```

### PDF Generation (html2pdf)

**Setup:**
```typescript
// Load from CDN in component
useEffect(() => {
  const script = document.createElement('script')
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
  script.onload = () => setHtml2pdfReady(true)
  document.head.appendChild(script)
}, [])

// Generate PDF
const downloadPDF = () => {
  const element = contentRef.current
  const opt = {
    margin: 5,
    filename: 'document.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
  }
  window.html2pdf().set(opt).from(element).save()
}
```

**Alternative: Server-Side with jsPDF**
```typescript
// In API route
import jsPDF from 'jspdf'

const doc = new jsPDF()
doc.setFontSize(16)
doc.text('Document Title', 10, 10)
doc.text('Content here', 10, 20)

const pdfBuffer = doc.output('arraybuffer')
```

---

## Animations & Motion

### Animation Design Patterns

#### 1. Fade-Rise (Entrance Animation)
```css
@keyframes fade-rise {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-rise { animation: fade-rise 0.8s var(--ease-out) both; }
.animate-fade-rise-delay-1 { animation: fade-rise 0.8s var(--ease-out) 0.2s both; }
.animate-fade-rise-delay-2 { animation: fade-rise 0.8s var(--ease-out) 0.4s both; }
```

**Usage:** Subtle entrance for sections, headings, images. Stagger delays for cascade effect.

#### 2. Levitating Elements (Floating Motion)
```css
@keyframes levitate {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-12px); }
}

.levitate { animation: levitate 3s ease-in-out infinite; }
```

**Usage:** Background elements, decorative shapes, hero illustrations. Slow, smooth motion.

#### 3. Mouseover Color Loop
```css
@keyframes color-shift {
  0% { color: var(--brand-primary); }
  25% { color: var(--brand-magenta); }
  50% { color: var(--brand-mint); }
  75% { color: var(--brand-primary); }
  100% { color: var(--brand-primary); }
}

.text-loop:hover { animation: color-shift 1.2s linear; }
```

**Usage:** Hover text effects on headings, links, brand statements.

#### 4. SVG Fill Animation (Glint Effect)
```html
<!-- In app/layout.tsx or component -->
<svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
  <defs>
    <linearGradient id="glintGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="rgba(255,251,240,0)" />
      <stop offset=".5" stopColor="rgba(255,251,240,1)" />
      <stop offset="1" stopColor="rgba(255,251,240,0)" />
    </linearGradient>
  </defs>
</svg>

<style>
@keyframes glint {
  0% { backgroundPosition: -100% 0; }
  100% { backgroundPosition: 200% 0; }
}

.glint-effect {
  background: linear-gradient(90deg, transparent, url(#glintGrad), transparent);
  background-size: 200% 100%;
  animation: glint 2.5s ease-in-out;
}
</style>
```

**Usage:** Fill animations on large numbers, buttons, or hero elements.

#### 5. Button Hover States
```css
.btn {
  transition: all var(--dur-base) var(--ease-out);
  background: var(--canvas-0);
  border: 1px solid var(--line-2);
  box-shadow: var(--shadow-1);
}

.btn:hover {
  background: var(--canvas-1);
  border-color: var(--line-3);
  box-shadow: var(--shadow-2);
  transform: translateY(-2px);
}

.btn:active {
  transform: translateY(0px);
  box-shadow: var(--neu-pressed);
}
```

**Usage:** All interactive buttons. Subtle lift on hover, press on click.

#### 6. Glow Effects
```css
.glow-primary {
  box-shadow: 0 14px 40px -12px rgba(61, 107, 255, 0.45);
}

.glow-on-hover:hover {
  box-shadow: var(--glow-cobalt);
  transition: box-shadow var(--dur-base) var(--ease-out);
}
```

**Usage:** Cards, buttons, promotional elements.

#### 7. Section Scrolling Pagination (Hero Sections)
For sites with full-screen hero sections that scroll through:

```typescript
// Use framer-motion or GSAP for scroll detection
import { motion, useScroll } from 'framer-motion'

function SectionPagination() {
  const { scrollY } = useScroll()
  
  return (
    <motion.div
      style={{
        y: scrollY,
        opacity: useTransform(scrollY, [0, 500], [1, 0])
      }}
    >
      {/* Content */}
    </motion.div>
  )
}
```

Or use GSAP:
```typescript
import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

useEffect(() => {
  gsap.to('.section', {
    y: gsap.getProperty('.section', 'y'),
    scrollTrigger: {
      trigger: '.section',
      start: 'top center',
      end: 'bottom center',
      scrub: 1,
    }
  })
}, [])
```

#### 8. Animated Promotions (Badges/Tags)
```css
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 61, 142, 0.7); }
  50% { box-shadow: 0 0 0 8px rgba(255, 61, 142, 0); }
}

.badge-promotion {
  animation: pulse-glow 2s infinite;
  background: linear-gradient(135deg, var(--brand-magenta), var(--brand-magenta-bright));
  color: white;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-pill);
  font-weight: 600;
  font-size: var(--fs-sm);
}
```

**Usage:** Discount badges, "New" tags, featured promotions.

### Animation Best Practices
- **Use `var(--ease-out)` for entrances** — feels responsive
- **Use `var(--ease-in-out)` for continuous motion** — smooth
- **Use `var(--dur-base)` (220ms) for interactions** — feels snappy
- **Use `var(--dur-slow)` (480ms) for section entrances** — feels premium
- **Always add `will-change: transform` to animated elements** — improves performance
- **Never animate on large lists** — performance killer
- **Test on low-end devices** — mobile performance matters
- **Prefer `transform` and `opacity` over `top/left`** — GPU-accelerated
- **Never use `hover` animations on mobile** — use `@supports (hover: hover)` media query

### Required Animation Libraries
When needed, install:
```bash
npm i framer-motion   # Interactive UI animations
npm i gsap            # Scroll-based & complex animations
npm i lenis           # Smooth scrolling
```

### Animation Resources
- https://21st.dev/community/components — pre-built animation components
- https://motionsites.ai/ — scroll-driven hero templates (use `/motionsites-ai-prompt-library` skill)
- https://www.awesomeskills.dev/ — community animation skills

---

## Forms & User Input

### Form Best Practices

#### 1. Text Inputs
```tsx
<input
  type="text"
  placeholder="Full name"
  required
  disabled={isLoading}
  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
  style={{
    padding: 'var(--space-3) var(--space-4)',
    border: '1px solid var(--line-2)',
    borderRadius: 'var(--radius-md)',
    fontSize: 'var(--fs-body)',
    fontFamily: 'var(--font-body)',
    transition: 'all var(--dur-base) var(--ease-out)',
  }}
/>
```

#### 2. Checkboxes (Arrays)
```tsx
const [selectedOptions, setSelectedOptions] = useState<string[]>([])

{options.map(option => (
  <label key={option} style={{ display: 'flex', gap: 'var(--space-2)' }}>
    <input
      type="checkbox"
      checked={selectedOptions.includes(option)}
      onChange={(e) => {
        setSelectedOptions(prev =>
          e.target.checked
            ? [...prev, option]
            : prev.filter(o => o !== option)
        )
      }}
    />
    <span>{option}</span>
  </label>
))}
```

#### 3. File Uploads
```tsx
const fileInputRef = useRef<HTMLInputElement>(null)

const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0]
  if (file) {
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      alert('File too large')
      return
    }
    setSelectedFile(file)
  }
}

<input
  ref={fileInputRef}
  type="file"
  accept=".pdf,.doc,.docx"
  onChange={handleFileUpload}
  style={{ display: 'none' }}
/>

<button onClick={() => fileInputRef.current?.click()}>
  Upload File
</button>
```

#### 4. Audio Recording
```tsx
const mediaRecorderRef = useRef<MediaRecorder | null>(null)
const audioChunksRef = useRef<Blob[]>([])

const startRecording = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const mediaRecorder = new MediaRecorder(stream)
  
  mediaRecorder.ondataavailable = (event) => {
    audioChunksRef.current.push(event.data)
  }
  
  mediaRecorder.onstop = () => {
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' })
    setAudioBlob(audioBlob)
  }
  
  mediaRecorder.start()
  setIsRecording(true)
}

const stopRecording = () => {
  mediaRecorderRef.current?.stop()
  setIsRecording(false)
}
```

#### 5. Form Submission with Loading States
```tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  setIsLoading(true)
  
  try {
    const response = await fetch('/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    
    if (!response.ok) throw new Error('Submission failed')
    
    setSubmitted(true)
    // Show success message or redirect
  } catch (error) {
    alert('Error: ' + error.message)
  } finally {
    setIsLoading(false)
  }
}

<button disabled={isLoading} type="submit">
  {isLoading ? 'Sending...' : 'Submit'}
</button>
```

### Mobile Form Optimization
- **Use native keyboard types:** `type="email"`, `type="tel"`, `type="number"`
- **Enable autocomplete:** `autoComplete="given-name"`, `autoComplete="email"`, etc.
- **Large touch targets:** Minimum 48×48px
- **Clear labels:** Don't rely on placeholders alone
- **Inline error messages** — appear below field, not in popup
- **Success feedback:** Change button text or show checkmark icon
- **Full-width inputs** on mobile
- **Avoid floating labels** — they confuse mobile users

### Validation
- **Client-side:** Fast feedback, prevents unnecessary submissions
- **Server-side:** Always validate—don't trust client
- **Show errors inline:** Below the field that failed
- **Prevent resubmit:** Disable button while loading

### Accessibility
- **Label every input:** Use `<label htmlFor="field-id">`
- **ARIA attributes:** `aria-label`, `aria-required`, `aria-invalid`
- **Keyboard navigation:** Tab through all fields
- **Focus management:** Focus first error field on submit
- **Success message:** Alert user with `aria-live` region

---

## Localization & Translation Switcher

### ⚠️ REGLA ESTRICTA — Solo bajo solicitud expresa
- Una vez finalizado y corregido todo el copy del sitio web, se agregará un botón o selector de traducción **ÚNICAMENTE si el cliente/usuario lo solicita expresamente**.
- Si el usuario **no** solicita un botón de traducción o soporte multi-idioma para ese proyecto/sitio web, se debe **OMITIR por completo** cualquier sistema de traducción, selector o regionalización.

---

### Implementación del Botón de Traducción (Cuando se Solicite)

#### How It Works: Automatic Language Detection

The system automatically detects and displays content in the user's language based on their browser/system settings, without requiring them to manually select. This uses a **priority-based detection system**:

**Detection Priority (highest to lowest):**
1. **URL query parameter** — `?locale=es` (explicit user override)
2. **LocalStorage cache** — Remembers user's previous language choice
3. **Browser timezone** — Detects region from system timezone (e.g., Madrid → Spanish)
4. **Default** — Falls back to English if no match

#### File Structure
```
lib/translations/
├── index.ts       # getT() function, type exports
├── types.ts       # TypeScript types for T object
├── en.ts          # English (default)
├── es-ES.ts       # Spanish (Spain) — detects from Europe/Madrid timezone
├── es-AR.ts       # Spanish (Argentina) — detects from America/Argentina timezone
└── [other-lang].ts
```

#### Step 1: Define Your Locales (`lib/i18n.ts`)

```typescript
export type Locale = 'en' | 'es-ES' | 'es-AR' | 'pt-BR'

export function detectLocale(): Locale {
  // Priority 1: URL query parameter
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
  const param = params.get('locale')
  if (param === 'es') return 'es-ES'
  if (param === 'ar') return 'es-AR'
  if (param === 'pt') return 'pt-BR'
  if (param === 'us' || param === 'en') return 'en'

  // Priority 2: LocalStorage (user's previous choice)
  if (typeof window !== 'undefined') {
    try {
      const cached = localStorage.getItem('site_locale')
      if (cached === 'en' || cached === 'es-ES' || cached === 'es-AR' || cached === 'pt-BR') {
        return cached
      }
    } catch {}
  }

  // Priority 3: Browser timezone → automatic region detection
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    
    // Spain & Portugal timezones → Spanish (Spain)
    if (tz === 'Europe/Madrid' || tz === 'Atlantic/Canary' || tz === 'Africa/Ceuta') {
      return 'es-ES'
    }
    
    // Argentina timezones → Spanish (Argentina)
    if (tz.startsWith('America/Argentina') || tz === 'America/Buenos_Aires') {
      return 'es-AR'
    }
    
    // Brazil timezones → Portuguese (Brazil)
    if (tz.startsWith('America/Sao_Paulo') || tz.startsWith('America/Fortaleza') || tz.startsWith('America/Cuiaba')) {
      return 'pt-BR'
    }
    
    // Add more timezone mappings as needed
  } catch {}

  // Priority 4: Default to English
  return 'en'
}

export function cacheLocale(locale: Locale): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('site_locale', locale)
    } catch {}
  }
}
```

**Timezone Reference for Common Regions:**
```
ENGLISH (en):
- UTC, Europe/London, America/New_York, America/Los_Angeles, America/Toronto, 
  Australia/Sydney, Australia/Melbourne, Asia/Tokyo, Asia/Singapore

SPANISH (Spain, es-ES):
- Europe/Madrid, Atlantic/Canary, Africa/Ceuta, Africa/Melilla

SPANISH (Argentina, es-AR):
- America/Argentina/*, America/Buenos_Aires

PORTUGUESE (Brazil, pt-BR):
- America/Sao_Paulo, America/Fortaleza, America/Cuiaba, America/Bahia

FRENCH (France, fr-FR):
- Europe/Paris, Europe/Monaco

GERMAN (Germany, de-DE):
- Europe/Berlin, Europe/Vienna, Europe/Zurich

ITALIAN (Italy, it-IT):
- Europe/Rome

DUTCH (Netherlands, nl-NL):
- Europe/Amsterdam

PORTUGUESE (Portugal, pt-PT):
- Europe/Lisbon
```

#### Step 2: Create Translation Files

**`lib/translations/types.ts`** (TypeScript type definitions):
```typescript
import type { Locale } from '@/lib/i18n'
import { translations as en } from './en'

export type T = typeof en

// Ensures all locales match the same structure
type LocaleTranslations = {
  [K in Locale]: T
}
```

**`lib/translations/en.ts`** (English — template for all languages):
```typescript
import type { T } from './types'

const en: T = {
  locale: 'en',
  currency: '$',

  nav: {
    home: 'Home',
    services: 'Services',
    about: 'About',
    contact: 'Contact',
  },

  footer: {
    copy: 'All rights reserved',
    contact: 'Contact',
    email: 'contact@yourdomain.com',
    phone: '+1 (555) 000-0000',
  },

  // ... add all sections used in your site
}

export const translations = en
```

**`lib/translations/es-ES.ts`** (Spanish Spain):
```typescript
import type { T } from './types'

const esES: T = {
  locale: 'es-ES',
  currency: '€',

  nav: {
    home: 'Inicio',
    services: 'Servicios',
    about: 'Acerca de',
    contact: 'Contacto',
  },

  footer: {
    copy: 'Todos los derechos reservados',
    contact: 'Contacto',
    email: 'contacto@sudominio.es',
    phone: '+34 (555) 000-0000',
  },

  // ... match the structure of en.ts
}

export const translations = esES
```

**`lib/translations/index.ts`** (Export all translations):
```typescript
import type { Locale } from '@/lib/i18n'
import type { T } from './types'
import { translations as en } from './en'
import { translations as esES } from './es-ES'
import { translations as esAR } from './es-AR'
import { translations as ptBR } from './pt-BR'

export type { T }

const translations: Record<Locale, T> = {
  en,
  'es-ES': esES,
  'es-AR': esAR,
  'pt-BR': ptBR,
}

export function getT(locale: Locale): T {
  return translations[locale] || translations.en
}
```

#### Step 3: LocaleProvider Wrapper (`components/LocaleProvider.tsx`)

```typescript
'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { detectLocale, cacheLocale, type Locale } from '@/lib/i18n'
import { getT, type T } from '@/lib/translations'

interface LocaleCtx {
  locale: Locale
  t: T
  setLocale: (locale: Locale) => void
}

const Ctx = createContext<LocaleCtx | undefined>(undefined)

export function useT(): T {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useT must be used within LocaleProvider')
  return ctx.t
}

export function useLocale(): Locale {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider')
  return ctx.locale
}

export function useSetLocale(): (locale: Locale) => void {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSetLocale must be used within LocaleProvider')
  return ctx.setLocale
}

export default function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const detected = detectLocale()
    setLocaleState(detected)
    setMounted(true)
    
    // Cache the detected locale unless overridden by URL param
    if (!new URLSearchParams(window.location.search).get('locale')) {
      cacheLocale(detected)
    }
  }, [])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
    cacheLocale(newLocale)
    
    // Update URL param to preserve language across navigation
    const params = new URLSearchParams(window.location.search)
    if (newLocale === 'es-ES') params.set('locale', 'es')
    else if (newLocale === 'es-AR') params.set('locale', 'ar')
    else if (newLocale === 'pt-BR') params.set('locale', 'pt')
    else params.set('locale', 'en')
    
    const newUrl = `${window.location.pathname}?${params.toString()}`
    window.history.replaceState({}, '', newUrl)
  }

  // Don't render until detected to avoid hydration mismatch
  if (!mounted) {
    return <>{children}</>
  }

  return (
    <Ctx.Provider value={{ locale, t: getT(locale), setLocale }}>
      {children}
    </Ctx.Provider>
  )
}
```

#### Step 4: Use in Components

```typescript
'use client'

import { useT, useLocale, useSetLocale } from '@/components/LocaleProvider'

export default function LanguageSwitcher() {
  const t = useT()
  const locale = useLocale()
  const setLocale = useSetLocale()

  return (
    <div>
      <nav>
        <a href="/">{t.nav.home}</a>
        <a href="/about">{t.nav.about}</a>
      </nav>

      {/* Language selector */}
      <select value={locale} onChange={(e) => setLocale(e.target.value as any)}>
        <option value="en">English</option>
        <option value="es-ES">Español (España)</option>
        <option value="es-AR">Español (Argentina)</option>
        <option value="pt-BR">Português (Brasil)</option>
      </select>

      <footer>
        <p>{t.footer.copy}</p>
      </footer>
    </div>
  )
}
```

#### Step 5: Wrap Root Layout

In `app/layout.tsx`:

```typescript
import LocaleProvider from '@/components/LocaleProvider'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LocaleProvider>
          <NavClient />
          <main>{children}</main>
          <FooterClient />
        </LocaleProvider>
      </body>
    </html>
  )
}
```

#### Adding a New Language/Region

**To add Portuguese (Brazil):**

1. **Update locale type** in `lib/i18n.ts`:
```typescript
export type Locale = 'en' | 'es-ES' | 'es-AR' | 'pt-BR'
```

2. **Add timezone detection** to `detectLocale()`:
```typescript
// Brazil timezones → Portuguese (Brazil)
if (tz.startsWith('America/Sao_Paulo') || tz.startsWith('America/Fortaleza')) {
  return 'pt-BR'
}
```

3. **Create translation file** `lib/translations/pt-BR.ts`:
```typescript
import type { T } from './types'

const ptBR: T = {
  locale: 'pt-BR',
  currency: 'R$',
  nav: { /* Portuguese translations */ },
  footer: { /* Portuguese translations */ },
}

export const translations = ptBR
```

4. **Export in `lib/translations/index.ts`**:
```typescript
import { translations as ptBR } from './pt-BR'

const translations: Record<Locale, T> = {
  en,
  'es-ES': esES,
  'es-AR': esAR,
  'pt-BR': ptBR,  // Add this
}
```

5. **Add to language switcher** (if you have one):
```html
<option value="pt-BR">Português (Brasil)</option>
```

### Testing Localization

**Test detection by timezone:**
1. Open DevTools Console
2. Check: `new Intl.DateTimeFormat().resolvedOptions().timeZone`
3. Verify language changes automatically based on timezone

**Test URL override:**
- Visit: `https://yourdomain.com/?locale=es` → Should show Spanish
- Visit: `https://yourdomain.com/?locale=en` → Should show English

**Test localStorage persistence:**
- Switch language in app
- Reload page → Language should persist (cached)
- Clear localStorage → Should redetect from timezone

---

## Brand Manual Generation

### Automated Brand Manual Page

**Location:** `app/[brand-name]-brand-manual/page.tsx`

**Features:**
- Password-protected (with guest access option)
- Comprehensive design documentation
- Downloadable assets (logos, colors, typography)
- Copy-to-clipboard for color values
- PDF export of entire manual
- Mobile-friendly layout
- Organized sections with clear hierarchy

### Page Structure

```typescript
'use client'

import { useRef, useEffect, useState } from 'react'

export default function BrandManualContent() {
  const contentRef = useRef<HTMLDivElement>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === 'correct-password' || password === 'guest-access') {
      setIsAuthenticated(true)
      setPassword('')
    } else {
      alert('Incorrect password')
      setPassword('')
    }
  }

  // ... PDF export logic

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <form onSubmit={handlePasswordSubmit}>
          <input type="password" placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} autoFocus />
          <button type="submit">Unlock Brand Manual</button>
        </form>
      </div>
    )
  }

  return (
    <div className="brand-manual" ref={contentRef}>
      {/* Logo Section */}
      <section className="brand-section">
        <h1>Logo</h1>
        <img src="/logo-primary.svg" alt="Primary Logo" style={{ maxWidth: '400px' }} />
        <img src="/logo-dark.svg" alt="Dark Logo" />
        {/* ... usage guidelines ... */}
      </section>

      {/* Typography Section */}
      <section className="brand-section">
        <h1>Typography</h1>
        <div>
          <h3>Display Font</h3>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '3rem' }}>Mona Sans</p>
          {/* weights, sizes, usage ... */}
        </div>
        <div>
          <h3>Body Font</h3>
          <p style={{ fontFamily: 'var(--font-body)' }}>General Sans</p>
        </div>
      </section>

      {/* Color Palette Section */}
      <section className="brand-section">
        <h1>Color Palette</h1>
        {colors.map(color => (
          <div key={color.name} className="color-swatch">
            <div style={{ backgroundColor: color.hex, width: '200px', height: '200px' }} />
            <p>{color.name}</p>
            <button onClick={() => copyToClipboard(color.hex)}>Copy HEX</button>
            <button onClick={() => copyToClipboard(color.rgb)}>Copy RGB</button>
            <button onClick={() => copyToClipboard(color.cmyk)}>Copy CMYK</button>
            <p>HEX: {color.hex}</p>
            <p>RGB: {color.rgb}</p>
            <p>CMYK: {color.cmyk}</p>
          </div>
        ))}
      </section>

      {/* Icons Section */}
      <section className="brand-section">
        <h1>Icons</h1>
        {/* Grid of icons with download buttons */}
      </section>

      {/* Container/Layout Styles */}
      <section className="brand-section">
        <h1>Container Styles</h1>
        {/* Spacing, padding, max-widths, etc. */}
      </section>

      {/* Animation Styles */}
      <section className="brand-section">
        <h1>Animation Styles</h1>
        {/* Easing functions, durations, keyframe examples */}
      </section>

      {/* Export Button */}
      <button onClick={downloadPDF} style={{ padding: 'var(--space-4)', margin: 'var(--space-6)' }}>
        Download as PDF
      </button>
    </div>
  )
}
```

### Página Privada de Manual de Marca (`/marca`)

En todo proyecto es **obligatorio** construir la página interactiva del manual de marca en `/marca`.

#### Requerimientos Mandatorios:
1. **Paleta Derivada Exclusivamente del Logo Oficial:** Toda la paleta de colores (primario, secundario, acentos, glow, contrastes) debe extraerse y derivar directamente del logo oficial del cliente. Prohibido usar paletas genéricas o desconectadas.
2. **Logo Oficial:** Mostrar variantes sobre fondos claros y oscuros, zonas de reserva y tamaños mínimos (utilizando exclusivamente el logo original transparente).
3. **Muestrario Completo:**
   - Muestrario de paleta con valores HEX, RGB, HSL y nombres de variables CSS (`--brand-primary`, etc.).
   - Tipografías (Display y Body, pesos 400-900, escalas y jerarquías).
   - Componentes interactivos del Design System (botones, badges, inputs, cards, switch day/night).
4. **Exportación Nativa a PDF:** Botón interactivo para generar y descargar el Brand Manual en formato PDF listo para entregar al cliente.
5. **Actualización Reactiva:** Los estilos y muestras se sincronizan en tiempo real con los tokens del sitio.

### Copy-to-Clipboard Feature
```typescript
const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text)
  alert('Copied to clipboard: ' + text)
}
```

### PDF Export
```typescript
const downloadPDF = () => {
  const element = contentRef.current
  const opt = {
    margin: 5,
    filename: 'brand-manual.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
  }
  window.html2pdf().set(opt).from(element).save()
}
```

### URL Structure & Acceso
- `/marca` — Acceso directo privado para el cliente y desarrolladores (no listado en la navegación principal del header).
- Metatag: `robots: 'noindex, nofollow'` para privacidad.

---

## Security & Privacy

### Secrets Management

#### Environment Variables
```
.env.local              # Local development (never commit)
.env.production.local   # Production secrets (never commit)
```

**Never commit:**
- API keys
- Database credentials
- Passwords
- Webhook secrets
- OAuth tokens

Add to `.gitignore`:
```
.env
.env.local
.env.*.local
```

#### Firebase Credentials
- Use public keys (NEXT_PUBLIC_* prefix) for client-side initialization
- Keep database rules restrictive (require auth for sensitive data)
- Use Firebase Security Rules to control access

#### Email Credentials
- Use App Passwords, not account passwords
- Enable 2FA on email account
- Rotate passwords quarterly
- Never log credentials to console

### Data Privacy & Cookie Consent (EU vs Non-EU Rules)

#### Normativa de Cookies UE (GDPR y Directiva ePrivacy)
- **Ámbito de Aplicación:** Se aplica **ÚNICAMENTE** a sitios web dirigidos a la Unión Europea. Para proyectos de Argentina, LATAM o USA sin requerimiento explícito, omitir el banner.
- **Principio Fundamental:** Bajo las leyes de la Unión Europea, el hecho de "seguir navegando", hacer scroll o cerrar pasivamente el banner **NO es válido como consentimiento**.
- **Acción Afirmativa Obligatoria:** Para que sea legal, el usuario debe realizar una acción afirmativa y clara (clic en "Aceptar").
- **Estado Inicial `denied`:** Si el usuario deja el banner abierto, lo ignora o hace clic en "Rechazar", el sitio está legalmente obligado a tratar el estado de cookies de seguimiento como **`denied`** por defecto y no guardar ninguna cookie de seguimiento ni activar tags analíticos invasivos.

#### Implementación Técnica: Google Analytics Consent Mode v2
En `app/layout.tsx`, configurar el estado de consentimiento inicial antes de cargar los scripts de Google Analytics:

```tsx
<head>
  {/* Estado de consentimiento predeterminado para la UE */}
  <script
    id="google-consent-mode"
    dangerouslySetInnerHTML={{
      __html: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('consent', 'default', {
          'analytics_storage': 'denied',
          'ad_storage': 'denied',
          'ad_user_data': 'denied',
          'ad_personalization': 'denied',
          'wait_for_update': 500
        });
      `,
    }}
  />
  {process.env.NEXT_PUBLIC_GA_ID && (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
        `}
      </Script>
    </>
  )}
</head>
```

#### Actualización del Consentimiento en el Banner de Cookies:
Cuando el usuario interactúa con el pop-up de cookies:
- **Aceptar:**
  ```javascript
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('consent', 'update', {
      'analytics_storage': 'granted',
      'ad_storage': 'granted',
      'ad_user_data': 'granted',
      'ad_personalization': 'granted'
    });
  }
  localStorage.setItem('cookie_consent', 'accepted');
  ```
- **Rechazar:**
  ```javascript
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('consent', 'update', {
      'analytics_storage': 'denied',
      'ad_storage': 'denied'
    });
  }
  localStorage.setItem('cookie_consent', 'rejected');
  ```

#### Componentes Requeridos para Proyectos UE:
1. **Página de Política de Cookies:** Ruta `/cookie-policy` o `/politica-de-cookies/` explicando tipos de cookies usadas, finalidad y forma de revocación.
2. **Pop-up No Invasivo:** Banner discreto en la parte inferior con botones claros de "Aceptar", "Rechazar" y enlace a la política.

#### User Data
- Minimize data collection — only ask for what you need
- Clear data retention policy (e.g., delete emails after 30 days)
- Encrypt sensitive data in transit and at rest
- Don't share user data with third parties without consent

### Website Security

#### Content Security Policy (CSP)
```typescript
// next.config.ts
const nextConfig = {
  headers: async () => {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },
}
```

#### Common Vulnerabilities to Avoid
- **XSS:** Always sanitize user input, use React's auto-escaping
- **CSRF:** Use CSRF tokens on forms (Next.js handles this)
- **SQL Injection:** Use parameterized queries (N/A for static sites)
- **SSRF:** Validate URLs before external requests
- **File Upload:** Validate file type and size, scan for malware

#### Input Validation
```typescript
// Client-side validation (fast feedback)
if (!email.includes('@')) {
  setError('Invalid email')
  return
}

// Server-side validation (security)
if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
  return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
}
```

### Admin Pages
- Password-protect sensitive pages (Brand Manual, Chat Control, Analytics)
- Use strong passwords (16+ characters, mix of upper/lower/numbers/symbols)
- Consider hiding from robots.txt: `Disallow: /admin/`, `/[brand-name]-brand-manual/`

### Third-Party Scripts
- Load analytics scripts asynchronously (`strategy="afterInteractive"`)
- Use subresource integrity (SRI) for CDN resources
- Audit third-party scripts for security

---

## Deployment & Testing

### Pre-Launch Checklist

#### Build & Performance
- [ ] `npm run build` completes with no errors
- [ ] All routes show `○ (Static)` in build log
- [ ] No console errors or warnings
- [ ] Lighthouse Core Web Vitals: green (90+)
- [ ] Page load time < 3 seconds on 3G

#### SEO
- [ ] Sitemap generated and submitted
- [ ] Robots.txt present
- [ ] All pages have unique meta descriptions
- [ ] Open Graph images created (1200×630)
- [ ] JSON-LD schema implemented
- [ ] Mobile-friendly (Google Mobile Test: Pass)
- [ ] No 404s or redirect chains
- [ ] Internal linking strategy in place

#### Content
- [ ] All copy proofread (no typos, grammar correct)
- [ ] Voice/tone matches brand guidelines
- [ ] No AI-written tells (unlock, leverage, seamless, etc.)
- [ ] Phone numbers are clickable (tel: links)
- [ ] Email addresses are clickable (mailto: links)
- [ ] All CTAs are clear and compelling

#### Responsive Design
- [ ] Mobile (375px): full functionality, no horizontal scroll
- [ ] Tablet (768px): optimized layout
- [ ] Desktop (1024px+): full experience
- [ ] Hamburger menu works on mobile
- [ ] Touch targets 48×48px minimum
- [ ] Text readable without zoom
- [ ] Images don't distort

#### Forms & Integrations
- [ ] Form validation working (client + server)
- [ ] File uploads tested (size limits, file types)
- [ ] Email sending tested (check spam folder)
- [ ] Webhook integrations tested
- [ ] Analytics firing correctly
- [ ] A/B testing flags (if used) working

#### Accessibility
- [ ] All images have alt text
- [ ] All inputs have labels
- [ ] Keyboard navigation works (Tab through page)
- [ ] Color contrast passes WCAG AA (4.5:1 for normal text)
- [ ] Focus indicators visible
- [ ] Aria labels on interactive elements

#### Security
- [ ] No hardcoded secrets in code
- [ ] Environment variables configured
- [ ] CSP headers set
- [ ] HTTPS enabled on production domain
- [ ] Input validation on all forms
- [ ] No console.log() of sensitive data

### Deployment (Vercel)

1. **Connect GitHub repository**
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import in Vercel**
   - Link GitHub account
   - Select repository
   - Configure build settings (already in next.config.ts)
   - Set environment variables (OUTLOOK_EMAIL, FIREBASE_API_KEY, etc.)
   - Deploy

3. **Custom Domain**
   - Add domain in Vercel project settings
   - Update DNS records with Vercel nameservers
   - Enable HTTPS (automatic)

4. **Monitoring**
   - Enable Analytics in project
   - Monitor Core Web Vitals
   - Set up error alerts
   - Review deployment logs

---

## Useful Resources & Links

### Animation & Motion
- 21st.dev Components: https://21st.dev/community/components
- Motion Sites: https://motionsites.ai/
- GSAP Docs: https://gsap.com/
- Framer Motion Docs: https://www.framer.com/motion/

### Design System
- Vercel Design Tokens: https://vercel.com/design/color
- Tailwind CSS: https://tailwindcss.com/
- CSS-Tricks: https://css-tricks.com/

### Skills & Tools
- Awesome Skills: https://www.awesomeskills.dev/
- Higgsfield (3D Assets): `npx skills add higgsfield-ai/skills`
- Motion Sites Library: `npx add-skill nomaan5541/motionsites.ai-prompt-library`
- 3D Website Builder: `npx add-skill sergeyramas/3d-website-builder-skill`

### SEO
- Google Search Console: https://search.google.com/search-console
- Google Lighthouse: https://developers.google.com/web/tools/lighthouse
- Schema.org: https://schema.org/

### Analytics
- Google Analytics: https://analytics.google.com/
- PostHog: https://posthog.com/
- Vercel Analytics: https://vercel.com/docs/analytics

### Deployment
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs

---

## Notes for Claude Code

When creating new websites using this Rules.md:

1. **Always read CLAUDE.md first** — project-specific overrides take precedence
2. **Use these rules as foundation** — they're designed for all new projects
3. **Extract design tokens from existing sites** — pull color schemes, fonts, spacing from brand examples
4. **Build components to match existing patterns** — NavClient, FooterClient, forms, etc.
5. **Test everything before shipping** — build, lighthouse, voice, responsive, functionality
6. **Keep code scoped** — no over-engineering or premature abstractions
7. **Validate at system boundaries only** — user input and external APIs
8. **When blocked, check these resources** — https://www.awesomeskills.dev/
9. **For advanced animations** — use appropriate skill: motionsites, 3d-builder, higgsfield
10. **For AI/API features** — use latest Claude model (Opus 4.7 is latest)

---

**Last Updated:** June 6, 2026
**Applies To:** All future website projects created from this template
