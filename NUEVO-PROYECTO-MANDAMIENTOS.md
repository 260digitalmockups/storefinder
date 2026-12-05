# 📜 MANDAMIENTOS Y DIRECTIVAS DE ARQUITECTURA / DISEÑO WEB (ESTÁNDAR UNIVERSAL)
> **Manual Maestro y Reglas de Desarrollo de Nuevos Proyectos — 260digital**  
> *Marco de trabajo 100% agnóstico y reutilizable para cualquier cliente/proyecto web de alta gama.*

---

## 1. 🏛️ Arquitectura de Páginas, Navegación y CTAs

1. **Homepage como Vitrina Introductoria y Standouts:**
   - La **Homepage** es una página de bienvenida e impacto visual con *highlights*, estadísticas, servicios destacados, preview del catálogo y prueba social.
   - **Prohibido anclar secciones secundarias a la Homepage mediante `#hash-links`**: Páginas clave (ej: *Tienda / Catálogo*, *Alquileres*, *Servicios*, *Empresa / Nosotros*, *Contacto*) deben ser **páginas y rutas independientes** (`/catalogo`, `/alquileres`, `/servicios`, etc.) con su contenido completo y específico.
2. **Conexión Total de CTAs:**
   - Todos los botones, cards interactivas y enlaces de la Homepage deben dirigir directamente a sus páginas secundarias dedicadas.
3. **Jerarquía Visual de Encabezados (Label vs. Título):**
   - Siempre debe anteponerse un formato **Label / Tag** por encima del **Título Principal**.
   - El Label debe contar con un detalle gráfico distintivo (caja redondeada, píldora con micro-borde, punto indicador brillante o tipografía uppercase espaciada).
4. **Navbar Centrada y Estructurada:**
   - La barra de navegación que contiene al logo y los enlaces principales debe estar **perfectamente centrada y balanceada** en el viewport.
5. **Footer Verticalmente Optimizado:**
   - Diseñado para aprovechar eficientemente el espacio vertical, organizando enlaces por columnas claras, certificaciones, métodos de pago, horarios y contacto directo sin dejar espacios muertos.

---

## 2. 🎨 Identidad Visual, Paleta Derivada del Logo y Manual de Marca Privado (`/marca`)

1. **Paleta Derivada Exclusivamente del Logo Oficial:**
   - Toda la paleta de colores (color primario, secundario, acentos, glow y contrastes) **debe nacer y extraerse del logotipo original de la marca**, garantizando coherencia absoluta de identidad.
2. **Página Privada de Manual de Marca (`/marca`):**
   - **Obligatorio en todo proyecto:** Crear una página de manual de marca interactiva en `/marca`.
   - **Debe incluir:**
     - Muestrario de paleta de colores (HEX, RGB, HSL, tokens de CSS).
     - Tipografías (Headings, Body, pesos y jerarquías).
     - Variantes oficiales del logotipo sobre fondos claros y oscuros.
     - Componentes del Design System (botones, badges, cards, inputs).
     - **Exportación a PDF** nativa para entregar al cliente.
     - **Actualización reactiva en tiempo real** al modificar variables del sitio.

---

## 3. 🌗 Sistema Dual Light / Dark Mode & Contraste Riguroso

1. **Light Mode por Defecto:**
   - El sitio inicia en modo claro (*Light Mode*) de forma predeterminada, con transición fluida al alternar.
2. **Botón Toggle Animado "Day to Night":**
   - El switch de cambio de tema debe ser un componente con **micro-animación suave y avanzada** (sol/luna giratorio, desplazamiento orgánico, estrellas/nubes animadas).
3. **Contraste Seccional Alternado (Overlapping Interchanging Colors):**
   - Evitar páginas planas monótonas: alternar colores de fondo entre secciones contiguas (fondo base claro $\rightarrow$ fondo secundario/marca $\rightarrow$ fondo claro).
   - Aplicar efectos sutiles de fondo: radial glows, gradientes suaves o mallas dinámicas.
4. **Navbar con Contraste en Modo Claro:**
   - La Navbar en Light Mode debe tener un tono grisáceo/slate sutilmente oscurecido (no blanco puro sobre blanco) para que el logo (incluso si tiene partes blancas) y los enlaces resalten con nitidez.
5. **Top Bar Institucional:**
   - La barra superior debe destacar con el color institucional vivo derivado de la marca, textos en blanco nítido y badges translúcidos.
6. **Cero Problemas de "Blanco sobre Blanco":**
   - Auditar todos los dropdowns, inputs, modales, botones y badges para garantizar que el texto y fondo contrasten de forma impecable en ambos temas.

---

## 4. 🖼️ Tratamiento Riguroso de Logos y Assets Originales

1. **PROHIBIDO INVENTAR O GENERAR LOGOS FALSOS:**
   - Utilizar **exclusivamente el logotipo original de la empresa**. Jamás inventar logos ficticios con SVGs genéricos.
2. **Logos Sin Cajas de Fondo Forzadas:**
   - El logotipo debe integrarse limpiamente con transparencia, sin cajas oscuras antiestéticas.
3. **Optimización Nativa de Imágenes y Videos:**
   - **Obligatorio:** Utilizar el optimizador nativo de Next.js (`next/image` con formatos WebP/AVIF y lazy loading, y compresión de video) para máxima velocidad de carga.
4. **Cero Fotos Cruzadas:**
   - Nunca catalogar fotos de repuestos o accesorios como fotos de las instalaciones o sedes de la empresa.
5. **Cero Fotos Stock Falsas de Personas:**
   - En reseñas y testimonios, usar las fotos reales de perfil o avatares vectoriales con las iniciales en colores corporativos.

---

## 5. 🎬 Hero Banner de Video Slow-Motion & Dinamismo ("Sitio Vivo")

1. **Landing Video Banner Ultra-Realista en Slow-Motion:**
   - El Hero Banner de la Homepage debe incorporar un **video en slow-motion continuo (looping)** temático y de ultra alta calidad (extraído de Unsplash, Pexels o generado con Veo).
   - Debe estar en Full HD y comprimido/optimizado a bajo peso para carga instantánea.
   - **Prohibido:** Videos genéricos o descontextualizados que no guarden relación con el rubro.
2. **Animaciones de Entrada y Salida por Sección:**
   - Todas las secciones de todas las páginas deben contar con transiciones de entrada (fade up, stagger, parallax sutil) al hacer scroll.
3. **Palabras Clave Interactivas (Keyword Highlights):**
   - Las palabras clave deben tener animación de color, subrayado progresivo expansivo o efecto *glow* al pasar el cursor (*mouseover*).
4. **Títulos con Animación Independiente:**
   - Encabezados con animación de entrada independiente y micro-interacciones hover.
5. **Contadores Numéricos Progresivos:**
   - Todas las estadísticas numéricas deben animarse con efecto ascendente (`0` $\rightarrow$ valor final) mediante `IntersectionObserver`.
6. **Priorizar Iconos SVG Animados (Evitar Emojis):**
   - **Evitar el uso de emojis estáticos del sistema operativo** en la interfaz principal.
   - Utilizar **símbolos e iconos SVG interactivos con micro-animaciones continuas en loop** (rotación sutil, pulsación, balanceo, trazo animado).

---

## 6. 🛒 Carrito de Compras & Flujo de Checkout

1. **Checkout Flotante (Cart Drawer):**
   - El botón "Carrito" en la barra de navegación debe abrir un panel deslizable lateral (*Drawer*) o modal flotante sin recargar la página.
2. **Opciones de Compra Híbridas:**
   - Soporte para cotización formal automática con envío estructurado del pedido a WhatsApp y/o pasarela de pago.

---

## 7. ⭐ Widget Nativo y Gratuito de Google Reviews & Maps

1. **Widget 100% Nativo y Gratuito:**
   - No utilizar widgets de suscripción mensual con marcas de agua (Elfsight, EmbedSocial, etc.).
   - Implementar componente React nativo (inspirado en `react-google-reviews`):
     - **Badge de Reputación:** Puntuación destacada (`X.X ★★★★★`), conteo total de opiniones y logo oficial de Google.
     - **Cards de Reseñas:** Autor real, avatar/inicial, estrellas, fecha relativa y texto expandible.
     - **Acceso Directo:** Enlace a la ficha oficial de Google Maps para dejar nuevas reseñas.

---

## 8. 🕷️ Automatización de Scraping Integral (Web, Maps e Instagram)

1. **Scraping Completo del Sitio Web:**
   - Descargar **absolutamente todos los assets e imágenes** a carpetas organizadas (`public/assets/...`).
   - Extraer catálogo completo: nombres exactos, especificaciones técnicas, códigos y precios.
2. **Scraping Real de Google Maps:**
   - Extraer automáticamente reseñas reales completas, calificación oficial, fotos del establecimiento y datos de contacto/horarios.
3. **Scraping e Integración Real de Instagram:**
   - Descargar y cachear los posts/reels de la cuenta oficial.
   - Embeber un widget nativo auto-actualizable que muestre el feed en tiempo real con enlaces a los posts.

---

## 📋 Checklist de Validación para Nuevos Proyectos

- [ ] ¿La Homepage es introductoria y cada sección secundaria tiene su ruta `/nombre` dedicada?
- [ ] ¿Existe la página interactiva del manual de marca en `/marca` con exportación a PDF?
- [ ] ¿La paleta de colores del sitio se derivó directamente del logotipo original?
- [ ] ¿El logotipo es 100% original, sin inventar versiones y con fondo transparente integrado?
- [ ] ¿El Hero Banner tiene un video temático en slow-motion optimizado y en loop continuo?
- [ ] ¿Todas las imágenes y videos utilizan la optimización nativa de Next.js?
- [ ] ¿Se evitaron emojis estáticos y se priorizaron SVGs vectoriales con animación continua?
- [ ] ¿El switch Day/Night cuenta con animación interactiva fluida?
- [ ] ¿La Navbar está centrada y tiene contraste perfecto en Light y Dark Mode?
- [ ] ¿El sitio cuenta con animaciones de entrada, contadores y hover en palabras clave/títulos?
- [ ] ¿El carrito abre un checkout flotante/drawer con derivación a WhatsApp?
- [ ] ¿El widget de Google Reviews es nativo, gratuito y sin servicios de terceros de pago?
- [ ] ¿El feed de Instagram se actualiza dinámicamente con assets reales?
- [ ] ¿`npm run build` compila con 0 errores de TypeScript y 0 warnings de lint?
