# Website Template & Base Framework

Plantilla base limpia, escalable y optimizada para la creación de sitios web modernos desarrollada con Next.js (App Router), TypeScript y Vercel.

---

## 🚀 Trigger Keyword para Nuevos Proyectos

La palabra clave para iniciar un nuevo proyecto en un nuevo chat es **`NUEVO-PROYECTO`**. Al recibir este comando, la IA iniciará de inmediato el cuestionario de onboarding completo.

---

## 📜 Reglas de Oro & Mandamientos Clave

1. **Extracción de Sitio Web Existente:** Preguntar al inicio si el cliente cuenta con un sitio web actual. Si es así, usar [`website-downloader`](https://github.com/PKHarsimran/website-downloader.git) para clonar y extraer toda su estructura, páginas, HTML, CSS, catálogo, imágenes y textos como base de partida.
2. **Extracción de Ficha y Fotos de Google Maps:** Preguntar por el enlace de la ficha del negocio en Google Maps. Si se provee, usar [`google-maps-scraper`](https://github.com/omkarcloud/google-maps-scraper) para extraer datos verificados (teléfono, dirección, horarios, reseñas) y descargar todas las fotos en alta resolución a `public/assets/gmaps/`.
3. **Feed e Integración de Instagram:** Extraer posts y reels de la cuenta oficial para embeber un widget nativo auto-actualizable.
4. **Normativa Legal & Cookies (España [ES] vs UE [GDPR] vs No-UE):**
   - **España (Normativa ES):** Exige Aviso Legal (`/legal/aviso-legal` - LSSI-CE Ley 34/2002 con acordeón de titularidad), Política de Privacidad (`/legal/politica-privacidad` - RGPD/LOPDGDD con derechos ARCO-POL), Política de Cookies (`/legal/politica-cookies` - AEPD), banner `<CookieConsent />` con "Aceptar" y "Rechazar" en igualdad de condiciones, enlaces en footer y `robots: 'noindex, nofollow'`.
   - **UE General:** Política de Cookies + `<CookieConsent />` con Consent Mode v2.
   - **No-UE (ej. Argentina):** Omitir banner y páginas de UE por completo.
5. **Arquitectura Web sin #hash-links:** Homepage introductoria y páginas independientes con rutas dedicadas (`/servicios`, `/catalogo`, `/alquileres`, etc.) para todo el contenido secundario.
6. **Paleta Derivada del Logo & Manual de Marca (`/marca`):** Derivar colores exclusivamente del logo original oficial (prohibido inventar logos) y crear la página privada del manual de marca con exportación a PDF.
7. **Sistema Dual Light/Dark Mode:** Light Mode por defecto con switch interactivo "Day to Night", fondos alternados y contraste sin problemas de "blanco sobre blanco".
8. **Hero Banner Slow-Motion & Sitio Dinámico:** Video temático en slow-motion optimizado en loop continuo, animaciones de entrada por scroll, contadores progresivos y SVGs con micro-animaciones continuas (evitar emojis estáticos del OS).
9. **Cart Drawer & Checkout Híbrido:** Panel deslizable lateral para el carrito con derivación estructurada a WhatsApp y pasarela de pago.
10. **Google Reviews Nativo & Gratuito:** Widget React 100% nativo y sin marcas de agua de servicios de terceros.
11. **Regla de Oro de Imágenes (Next.js):** Cero Base64 pesadas en código fuente y cero tags `<img>` estándar; uso de `<Image>` de `next/image` con formatos modernos AVIF y WebP (`next.config.ts`), ubicación binaria en `public/`, `sizes` responsivo obligatorio y prevención estricta de CLS.
12. **Google Analytics & Vercel Analytics:** Vercel Analytics por defecto + Google Analytics condicional si se provee Measurement ID (`G-XXXXXXXXXX`).
13. **Botón de Traducción:** Solo integrar tras finalizar y revisar el copy cuando sea solicitado expresamente. De lo contrario, omitir.
14. **Identidad Visual:** Solicitar assets oficiales o dar la opción de diseñarlos si no se proveen.

---

## Quick Start

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Iniciar servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abrir [http://localhost:3000](http://localhost:3000)

3. **Compilar para producción:**
   ```bash
   npm run build
   npm start
   ```

---

## Estructura del Proyecto

```
├── app/                    # Páginas y layouts (Next.js App Router)
│   ├── layout.tsx         # Root layout con Google Analytics / Vercel Analytics
│   ├── page.tsx           # Homepage
│   ├── icon.svg           # Favicon moderno neutro
│   ├── robots.ts          # SEO robots.txt
│   ├── sitemap.ts         # SEO sitemap
│   └── api/               # API routes para formularios y chat
├── components/            # Componentes reutilizables
│   ├── NavClient.tsx      # Header/navbar con drawer móvil
│   ├── FooterClient.tsx   # Footer
│   ├── LiveChat.tsx       # Live chat interactivo
│   └── ...
├── lib/                   # Utilidades y configuración
│   ├── i18n.ts           # Detección y caché de locales
│   ├── firebase.ts       # Configuración de Firebase
│   └── translations/     # Archivos de idioma
├── public/                # Recursos binarios e imágenes estáticas optimizadas
├── app/globals.css       # Tokens de diseño y estilos globales
├── Rules.md              # Mandamientos y reglas de ingeniería completas
└── CLAUDE.md             # Protocolo inicial y overrides por proyecto
```

---

## Variables de Entorno

Crear archivo `.env.local`:
```env
NEXT_PUBLIC_SITE_NAME="Nombre del Proyecto"
NEXT_PUBLIC_SITE_URL="https://tudominio.com"
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX" # Opcional si se dispone de Measurement ID
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
OUTLOOK_EMAIL=tu-email@outlook.com
OUTLOOK_PASSWORD=tu-app-password
ADMIN_NOTIFICATION_EMAIL=admin@tudominio.com
```

---

**Nota:** Antes de iniciar cualquier proyecto nuevo, consultar siempre `CLAUDE.md` y `Rules.md`.
