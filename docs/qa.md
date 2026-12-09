# QA medido — PR 12a (2026-12-09)

Evidencia de viewport, Lighthouse, axe y validaciones estáticas para la v3 «Fanal». Entorno: Chromium headless de Playwright 131 (SwiftShader). Sin GPU WebGPU real: `navigator.gpu.requestAdapter()` resuelve `null`. Las mediciones con escena viva usan WebGL 2 (nivel 1) cuando la calibración no baja a estática.

Capturas y JSON en `docs/capturas/pr12/`. Scripts: `npm run capture:pr12`, `node scripts/lighthouse-pr12.mjs`, `node scripts/axe-pr12.mjs`, `npm run qa:pr12-checks`.

## Correcciones FACTORY aplicadas en este PR

| ID | Problema | Cambio |
| --- | --- | --- |
| A1 | Panel opaco en columna de lectura (escritorio, ESTÁTICA) tapaba fanal y horizonte | En ≥900px, fondo de `.landing__reading` pasa a degradado lateral que se desvanece hacia la derecha en lugar de bloque sólido |
| A2 | Pie móvil sin subrayado en reposo (WCAG 1.4.1) | Subrayado en enlaces del pie móvil, HUD móvil, bitácora y cuerpo en `(max-width: 899px)` y `hover: none` |
| A3 | Pie opaco tapaba lente y horizonte al final (Contacto, escritorio) | Pie transparente en escritorio; más aire bajo `.contact` |
| A4 | HUD cortaba etiquetas de sección al saltar | `scroll-margin-top` en `[id]` dentro de `.landing` |
| A5 | Bitácora: mensaje de commit en columna angosta | Grid en ≥700px: fecha en columna fija; repo y mensaje en columna ancha en dos filas |

## Playwright (390×844 y 1440×900)

| Modo | 390×844 | 1440×900 | h1 | CTA | WhatsApp |
| --- | --- | --- | ---: | ---: | --- |
| Normal (`?gpu=0`) | `es-390x844-normal-gpu0-viewport.png` | `es-1440x900-normal-gpu0-viewport.png` | 1 | 2 | 2 enlaces `wa.me/50433957261` |
| `prefers-reduced-motion` | `es-390x844-reduced-motion-viewport.png` | `es-1440x900-reduced-motion-viewport.png` | 1 | 2 | sí |
| Sin JavaScript | `es-390x844-nojs-viewport.png` | `es-1440x900-nojs-viewport.png` | 1 | 2 | sí |

Intro (`?intro=1&introAt=`): `es-{viewport}-intro-{0,25,50,75,100}-viewport.png` en ambos viewports.

### Niveles gráficos forzados (`?gpu=`)

| Viewport | Forzado | Resultante | HUD | Notas |
| --- | ---: | ---: | --- | --- |
| 390×844 | 0 | 0 | ESTÁTICA | Sin canvas |
| 390×844 | 1 | 1 | WEBGL2 | `es-390x844-gpu1-viewport.png` |
| 390×844 | 2 | 1 | WEBGL2 | Sin WebGPU en CI |
| 390×844 | 3 | 1 | WEBGL2 | Sin WebGPU en CI |
| 1440×900 | 0 | 0 | ESTÁTICA | Sin canvas |
| 1440×900 | 1 | 0 | ESTÁTICA | Calibración bajó (p95 SwiftShader >22 ms) |
| 1440×900 | 2 | 1 | WEBGL2 | `es-1440x900-gpu2-viewport.png` |
| 1440×900 | 3 | 0 | ESTÁTICA | Calibración bajó |

**Niveles 2 y 3 (raymarch WebGPU):** no probados con GPU real. El chunk los incluye; en este entorno `?gpu=2|3` cae a WebGL 2 o estática. Evidencia previa de motas en `docs/capturas/pr9/`.

**Ciclo de vida:** `webglcontextlost` simulado → nivel 0 y póster visible (`niveles.json`). `visibilitychange` disparado sin fallo (pausa documentada en `docs/gpu.md`).

## Lighthouse vs brief §11.3

Medición con `?gpu=0` (nivel **0**, estática). Móvil: CPU 4×, Slow 4G simulado. Detalle en `docs/capturas/pr12/lighthouse-summary.json`.

| Medición | Nivel | Perf | A11y | BP | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| Móvil con intro | 0 | 100 | 100 | 100 | 66 | 0,8 s | 0,001 | 20 ms |
| Móvil sin intro | 0 | 100 | 100 | 100 | 66 | 0,8 s | 0,001 | 0 ms |
| Escritorio con intro | 0 | 100 | 100 | 100 | 66 | 0,2 s | 0,001 | 0 ms |
| Escritorio sin intro | 0 | 100 | 100 | 100 | 66 | 0,2 s | 0,001 | 0 ms |

**Meta §11.3:** LCP móvil ≤2,0 s ✓ · LCP escritorio ≤1,5 s ✓ · CLS ≤0,02 ✓ · TBT móvil ≤150 ms ✓ · Perf móvil ≥90 ✓ · Perf escritorio ≥95 ✓ · A11y/BP ≥95 ✓.

**SEO 66:** esperado con `noindex, follow` (§12.3); el brief pide SEO 100 documentando el `noindex`, no relajar la meta.

**Pendiente en este PR:** Lighthouse con intro + escena en niveles 1–3 en hardware con WebGPU; FPS, INP con escena activa y memoria GPU (§11.3). Sin GPU real no se inventan cifras.

**JS inicial (build):** intro 4 947 B + shell 11 374 B ≈ 16,3 KB gzip (`public/critical-manifest.json`); chunk escena 224 785 B gzip, diferido.

## axe-core

Playwright + `@axe-core/playwright` sobre `/es/?gpu=0` (intro saltada).

| Críticos | Graves | Moderados |
| ---: | ---: | --- |
| 0 | 0 | 1 (`region`: celdas del HUD fijo fuera de un landmark `<header>`; decorativo/opcional, sin bloquear merge) |

Resumen: `docs/capturas/pr12/axe-summary.json`.

**Teclado y foco:** probado manualmente en revisión FACTORY (Tab a través de Rumbo, CTA, enlaces, toggles HUD); foco visible con `:focus-visible` en tokens globales. **Lector de pantalla:** no hay VoiceOver/NVDA en este entorno; pendiente pasada en dispositivo real (§11.2).

## Validación estática

Resultado completo: `docs/capturas/pr12/checks.json`.

| Check | Resultado |
| --- | --- |
| `noindex, follow` en cada HTML | ✓ 4/4 |
| Un `h1` por página | ✓ |
| JSON-LD parseable | ✓ en `/es/`, `/en/`, `/`, `/404.html` |
| Gemelos `.md` | ✓ `/`, `/es/index.md`, `/en/index.md` |
| `/llms.txt`, `/en/llms.txt` HTTP 200 | ✓ |
| `curl` Googlebot / GPTBot / PerplexityBot a `/es/`, `/en/` | 200, HTML completo con nombre, servicios, FAQ |
| v1 y v2 vivos | ✓ 200 `mauricio-diaz/`, `mauricio-diaz-v2/` |
| grep SAP, ERP, .NET, mailto | 0 coincidencias en `dist/` |
| Canal WhatsApp | Un número +504 3395-7261; 2 botones CTA en `/es/` (hero + contacto), mismo `wa.me` |

**hreflang:** `es`, `en`, `x-default` en cada HTML de idioma; canónicos absolutos a la v3. URLs recíprocas verificadas en el HTML generado.

## Pendiente (PR 12b / cierre)

- `docs/awwwards.md` completo y revisión de diseño con modelo potente (§16.12).
- Lighthouse e INP con WebGPU real (niveles 2–3).
- Pasada de lector de pantalla documentada.
- Horizonte en Contacto con escena nivel 1+ en GPU estable (en SwiftShader la calibración a veces baja a estática en 1440×900).
- Prueba de usabilidad con 3 personas (§14).