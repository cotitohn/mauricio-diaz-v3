# Awwwards

Borrador interno. **Nada enviado, nada pagado, nadie contactado.** Si algún día se inscribe, lo decide y lo hace Mauricio Diaz con su cuenta. Este documento no promete mención, premio ni puntuación.

## Salvedad (decisión de Mau)

La v3 vive en un subdirectorio de GitHub Pages, [https://cotitohn.github.io/mauricio-diaz-v3/](https://cotitohn.github.io/mauricio-diaz-v3/), y cada HTML lleva `noindex, follow` hasta que Mau elija una sola página canónica entre v1, v2 y v3. Un sitio en subdirectorio con `noindex` no es lo ideal para una inscripción; un **dominio propio** y quitar el `noindex` serían pasos previos razonables. Esa decisión es de Mau (`docs/pendientes.md`).

## Pesos y premios (fuentes públicas)

Revisado en [about-evaluation](https://www.awwwards.com/about-evaluation/) y [developer-award](https://www.awwwards.com/developer-award/) el 9 de diciembre de 2026. Si la página oficial cambia, **confirmar de nuevo antes de enviar**.

| Dato | Valor | Nota |
| --- | --- | --- |
| Diseño | 40 % | En página oficial al 9 dic. 2026 |
| Usabilidad | 30 % | Idem |
| Creatividad | 20 % | Idem |
| Contenido | 10 % | Idem |
| Mención honorífica | ≥ 6,5 del jurado | Por confirmar contra la página oficial en el momento del envío |
| Developer Award | Sitio del Día + nota técnica > 7 | Por confirmar contra la página oficial; jurado técnico aparte |
| Seis ejes del jurado de desarrollo | Legibilidad SEO, movimiento, a11y, velocidad, responsive, marcado | Resumen del brief §14; **no aparecen enumerados** en el texto recuperado de developer-award el 9 dic. 2026 — confirmar en la guía de desarrolladores antes del envío |

## Textos de inscripción (borrador — Mau ajusta tono y redacción)

### Descripción corta (español)

<!-- [Mau: revisar tono] -->
**Fanal** es la web personal de Mauricio Diaz, ingeniero de producto en Honduras: consultoría, software a medida y servicios con agentes de IA. La página es un aparato ficticio de faro: una lente procedural gira con el scroll y señala cada sección. WebGPU con degradación a WebGL 2 y a imagen estática.

### Descripción corta (inglés)

<!-- [Mau: revisar tono; inglés pendiente de revisor humano] -->
**Fanal** is Mauricio Diaz’s personal site — product engineer in Honduras offering consulting, custom software, and AI agent services. The page is a fictional lighthouse optic: a procedural lens rotates with scroll to highlight each section. WebGPU with graceful fallbacks to WebGL 2 and a static image.

### Descripción larga (español)

<!-- [Mau: revisar tono] -->
Mauricio Diaz es ingeniero de producto y fundador de CotitoHN. La versión 3 («Fanal») presenta sus tres servicios confirmados — consultoría, desarrollo a medida y agentes de IA con revisión humana — sin inventar casos, cifras ni clientes bajo NDA. La interacción firma es el giro del haz sobre una lente de Fresnel dibujada en tiempo real (Three.js 0.187, `three/webgpu`, TSL). El HUD muestra solo datos reales (hora de Honduras, build, rumbo de sección, nivel gráfico). Hay intro ceremonial saltable, navegación «Rumbo», ES/EN, y un único CTA a WhatsApp +504 3395-7261. Publicada en revisión con `noindex, follow`.

### Descripción larga (inglés)

<!-- [Mau: revisar tono; inglés pendiente de revisor humano] -->
Mauricio Diaz is a product engineer and founder of CotitoHN. Version 3 (“Fanal”) presents his three confirmed services — consulting, custom development, and AI agents with human review — without inventing case studies, metrics, or NDA-bound clients. The signature interaction is a reading beam over a real-time Fresnel lens (Three.js 0.187, `three/webgpu`, TSL). The HUD shows only real data (Honduras time, build, section bearing, graphics tier). Features a skippable intro, “Bearing” navigation, ES/EN, and a single WhatsApp CTA +504 3395-7261. Live in review with `noindex, follow`.

### Créditos (honestos — Mau redacta la versión final)

<!-- [Mau: ajustar a su gusto] -->
- **Diseño y dirección de arte:** Mauricio Diaz, con apoyo de agentes de IA y FACTORY (Estudio de producción digital).
- **Desarrollo:** Mauricio Diaz, con apoyo de agentes de IA y FACTORY.
- **Contenido factual:** según `docs/insumos.md`; copy provisional pendiente de visto bueno de Mau (`docs/pendientes.md`).

### Tecnologías usadas

- [Astro](https://astro.build/) 7 (salida estática, TypeScript)
- [Three.js](https://threejs.org/) **0.187.0** — `three/webgpu`, TSL (WGSL/GLSL), compute de motas donde hay WebGPU
- **Web Audio API** (sonido opcional sintetizado, sin archivos)
- CSS: scroll-driven animations, View Transitions, nivel 0 con haz CSS
- Playwright + sharp en build (imágenes OG, nivel 0, capturas QA)
- **GitHub Pages** — base `/mauricio-diaz-v3/`
- Sin CDN de terceros, sin analítica, fuentes OFL autohospedadas

## Lista de capturas en el repo

Rutas relativas a la raíz del repositorio. Viewport salvo que el nombre diga `fullpage` o `final`.

### PR 4 — sistema visual estático

- `docs/capturas/pr4/es-1440x900-viewport.png`, `es-1440x900.png`, `es-1440x900-reduced-motion-viewport.png`, `es-1440x900-reduced-motion.png`
- `docs/capturas/pr4/es-390x844-viewport.png`, `es-390x844.png`, `es-390x844-reduced-motion-viewport.png`, `es-390x844-reduced-motion.png`
- `docs/capturas/pr4/en-1440x900-viewport.png`, `en-1440x900.png`, `en-1440x900-reduced-motion-viewport.png`, `en-1440x900-reduced-motion.png`
- `docs/capturas/pr4/en-390x844-viewport.png`, `en-390x844.png`, `en-390x844-reduced-motion-viewport.png`, `en-390x844-reduced-motion.png`

### PR 5 — HUD y Rumbo

- `docs/capturas/pr5/es-1440x900-viewport.png`, `es-1440x900-fullpage.png`, `es-1440x900-reduced-motion-viewport.png`
- `docs/capturas/pr5/es-390x844-viewport.png`, `es-390x844-reduced-motion-viewport.png`
- `docs/capturas/pr5/en-1440x900-viewport.png`, `en-1440x900-reduced-motion-viewport.png`
- `docs/capturas/pr5/en-390x844-viewport.png`, `en-390x844-reduced-motion-viewport.png`

### PR 6 — intro

- `docs/capturas/pr6/es-1440x900-intro-{0,25,50,75,100}-viewport.png`, `es-1440x900-after-intro-viewport.png`, `es-1440x900-intro-0-viewport.png`
- `docs/capturas/pr6/es-390x844-intro-{0,25,50,75,100}-viewport.png`, `es-390x844-after-intro-viewport.png`

### PR 7–8 — arquitectura y shader (niveles)

- `docs/capturas/pr7/` — gpu0–2, nojs, `niveles.json`
- `docs/capturas/pr8/` — gpu0–2, confidencialidad, horizonte, `niveles.json`

### PR 9 — motas

- `docs/capturas/pr9/` — gpu0–1 viewport y final, `niveles.json`

### PR 10 — micro-interacciones

- `docs/capturas/pr10/es-1440x900-cta-hover-viewport.png`, `es-1440x900-link-focus-viewport.png`, `es-390x844-page-end-hud-viewport.png`

### PR 11 — bitácora / responsive extra

- `docs/capturas/pr11/es-1280x800-viewport.png`, `es-1440x900-viewport.png`, `es-390x844-viewport.png`

### PR 12 — QA (matriz completa)

- Intro: `docs/capturas/pr12/es-{390x844,1440x900}-intro-{0,25,50,75,100}-viewport.png`
- Modos: `normal-gpu0`, `reduced-motion`, `nojs` en ambos viewports
- Niveles: `gpu0`–`gpu3` en ambos viewports
- Estados: `es-1440x900-gpu1-confidencialidad-viewport.png`, `es-1440x900-gpu1-contacto-final-viewport.png`
- Métricas: `lighthouse-*.json`, `lighthouse-summary.json`, `niveles.json`, `checks.json`, `axe-summary.json` (PR 12a); post-corrección landmark HUD en PR 12b

### Otros

- `public/` — OG `og-es.png`, `og-en.png`; posters nivel 0 AVIF/WebP
- **404:** no hay captura dedicada en `docs/capturas/` — pendiente si Mau envía
- **Foco de teclado:** `docs/capturas/pr10/es-1440x900-link-focus-viewport.png`

### Clip de pantalla

**No grabado.** Falta video corto de la intro y del giro del haz (§14).

## Lista de verificación previa al envío (solo lectura)

Marcar solo cuando Mau decida enviar. Estados honestos al cierre del PR 12b.

### Diseño (40 %)

| Ítem | Estado | Evidencia / nota |
| --- | --- | --- |
| Sistema tipográfico y color (tokens) | Cumple | `docs/diseno.md`, `src/styles/tokens.css` |
| Ritmo y escala en quiebres 390, 844, 900, 1280, 1440 | Cumple | `docs/capturas/pr4`, pr5, pr11, pr12 |
| Un concepto en HUD, intro, escena, 404, pie | Parcial | 404 sin captura en repo |
| Intro 0–100 % | Cumple | `docs/capturas/pr6`, `pr12` |
| Sector reservado y horizonte | Cumple | `pr8`, `pr12` confidencialidad/contacto |
| Niveles gráficos 0–3 | Parcial | CI sin WebGPU real; nivel 2–3 no medidos en hardware WebGPU |
| Detalle píxel (foco, tabulares, estados) | Cumple | `pr10` foco/CTA; tokens HUD |

### Usabilidad (30 %)

| Ítem | Estado | Evidencia / nota |
| --- | --- | --- |
| Orientación en pocos segundos | Cumple | jerarquía hero + Rumbo; revisión FACTORY |
| Intro saltable, solo primera visita | Cumple | `docs/qa.md`, capturas intro |
| Teclado y un CTA WhatsApp | Cumple | `docs/qa.md`, `checks.json` |
| Móvil propio, movimiento reducido | Cumple | capturas reduced-motion, `prefers-reduced-motion` |
| Rendimiento móvil laboratorio | Cumple | Lighthouse móvil nivel 0 en `pr12` |
| **Prueba con 3 personas ajenas** | **Pendiente** | §14 — no realizada |

### Creatividad (20 %)

| Ítem | Estado | Evidencia / nota |
| --- | --- | --- |
| Giro del fanal como interacción firma | Cumple | `docs/diseno.md`, escena + capturas |
| Sector reservado (NDA honesto) | Cumple | shader + copy confidencialidad |
| Sin decoración sin propósito | Cumple | checklist anti-slop en `docs/diseno.md` |

### Contenido (10 %)

| Ítem | Estado | Evidencia / nota |
| --- | --- | --- |
| Copy factual sin inventar | Cumple | `docs/insumos.md`, grep en `dist/` |
| ES/EN micro-etiquetas | Parcial | inglés pendiente revisor humano |
| Visto bueno Mau bio/FAQ | Pendiente | `docs/pendientes.md` |

### Premio de desarrollador

| Ítem | Estado | Evidencia / nota |
| --- | --- | --- |
| HTML semántico y marcado | Cumple | `checks.json`, JSON-LD |
| SEO/GEO estático | Cumple | gemelos, `llms.txt`, curl bots |
| Animaciones con propiedades baratas + `@supports` | Cumple | `docs/diseno.md`, CSS |
| Accesibilidad probada | Parcial | axe sin violaciones críticas/graves (12b); **lector de pantalla pendiente** |
| Rendimiento medido | Parcial | Lighthouse nivel 0; **WebGPU real e INP con escena pendientes** |
| Responsive real | Cumple | capturas 390–1440 |
| WebGPU con degradación | Parcial | WebGL 2 y estática probados; **raymarch WebGPU alto (2–3) sin GPU real** |

### Antes de pulsar «Enviar» (Mau)

- [ ] Decisión explícita de enviar con cuenta propia
- [ ] Dominio propio o aceptación del subdirectorio GitHub Pages
- [ ] Canónica elegida: quitar `noindex` y plan para v1/v2
- [ ] Textos de arriba revisados por Mau (y revisor EN)
- [ ] Prueba usabilidad 3 personas
- [ ] Pasada VoiceOver o NVDA documentada
- [ ] Clip intro + giro del haz
- [ ] Medición niveles 2–3 en escritorio con WebGPU real
- [ ] Pesos y reglas Developer Award confirmados en sitio oficial el día del envío
- [ ] Captura 404 y cualquier estado que falte