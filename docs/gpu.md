# Escena: niveles 0 a 3

Plan. La escena no está construida. No hay mediciones. Los números de este documento son presupuestos del brief (secciones 5 y 11) y el protocolo con el que se van a medir. La dirección de arte de la lente, el haz y el horizonte está en `docs/diseno.md`.

## Biblioteca

Cuando llegue el PR de la escena, la biblioteca por defecto es `three@0.187.0` (MIT). El 1 de diciembre de 2026, el `package.json` de esa versión en el registro expone `./webgpu` y `./tsl`. Se usa `THREE.WebGPURenderer` con TSL, un solo grafo de nodos que compila a WGSL y a GLSL, con caída a WebGL 2.

Los nombres de nodos del brief son orientativos. En el PR del shader se contrastan con la documentación de la 0.187.0, no con la memoria de otra versión. El API de TSL cambia entre versiones.

El código de la escena es un solo chunk, importado de forma dinámica después del LCP y de la intro, con `requestIdleCallback` y, si no existe, `setTimeout`. Solo se pide si el nivel lo permite. En ahorro de datos, no se pide.

Tope de ese chunk: 350 KB gzip, en escritorio y en móvil. Si la medición lo supera, se sustituye Three.js por WebGPU crudo en WGSL y por un respaldo WebGL 2 propio. Esa sustitución se escribe aquí, con el peso medido, antes de seguir. Es una decisión de arquitectura de las que el brief reserva al modelo potente.

Cero texturas de archivo. El ruido es procedural. Cero modelos 3D. No hay Gaussian splatting.

## Qué no entra en la escena

Un feed de agentes, telemetría simulada, FPS en producción, bloom a resolución completa, aberración cromática de toda la pantalla, pantalla curva, grano global, marco de televisor, scanlines. El grano, si se usa, vive dentro de la luz.

## Niveles

Cada nivel se prueba y se captura. La coreografía del haz (rumbo, suavizado, poses) es la misma. Cambian el costo y el dibujo.

| Nivel | Nombre | Qué dibuja | Para quién |
| --- | --- | --- | --- |
| 3 | WebGPU alto | Compute de motas (24 000), raymarching de 24 pasos, resplandor a media resolución | Escritorio con GPU discreta o integrada moderna |
| 2 | WebGPU medio | Compute reducido (8 000 motas), 12 pasos, DPR 1,25 | Móviles modernos de gama media y alta |
| 1 | WebGL 2, el mismo renderer | Sin compute. Haz de gradiente con ruido barato. 1 500 motas con movimiento analítico en el vertex shader. Sin resplandor. Los mismos uniformes | Cuando hay WebGL 2 y no hay WebGPU usable |
| 0 | Estático | Imagen del fanal generada en el build, y un haz de CSS | Sin JS, movimiento reducido, ahorro de datos, interruptor «Movimiento [OFF]», o GPU que no sostiene un nivel superior |

Las cantidades de motas y de pasos son las del brief, sección 5.1 y 5.4. Son objetivos, no una medición de que ya corran a ese costo.

### Nivel 0, en detalle

- Imágenes AVIF y WebP, a 1440 y a 800 px de ancho. La de móvil, 70 KB o menos.
- **PR 4 (2026-12-09):** Mientras no existe la escena WebGPU, `scripts/generate-assets.mjs` rasteriza un SVG procedural determinista (`scripts/lib/fanal-svg.mjs`) con sharp a `public/scene/level0-1440.{avif,webp}` (1440×900) y `level0-800.{avif,webp}` (800×1734). Los pesos se registran en `public/scene/manifest.json` en cada build. Esto se **reemplazará por una captura de la escena real** en el PR 12 (o antes, si la escena está lista).
- A partir del PR 12, la generación objetivo sigue siendo CI desde la propia escena (Playwright, con WebGPU o WebGL 2 del CI). Si el CI no tiene GPU, se versiona una captura aprobada a mano y se dice en esta sección cuál es y por qué.
- El haz de CSS es un `conic-gradient` con máscara. Gira con `transform: rotate`. Donde haya soporte, `animation-timeline: scroll()`. Sin soporte, la pose es la de la sección, fija.
- Este fotograma es también el que ven los rastreadores y la vista previa de Open Graph. La imagen OG es 1200×630, por idioma, y muestra el fanal, no el papel de la v1 ni la superficie de la v2.

### Ciclo de vida, en todos los niveles con canvas

- Un solo `<canvas>` fijo, `aria-hidden="true"`, `pointer-events: none`, después del contenido en el DOM. Sin JS, el canvas no existe y la página no depende de él.
- `visibilitychange`: pestaña oculta, pausa total, 0 FPS.
- Tras 60 s sin interacción, el render baja a 30 FPS. La deriva lenta del haz basta.
- `ResizeObserver`, con DPR máximo de 2 en escritorio y de 1,25 en móvil. La escala de resolución interna baja de 1,0 a 0,6 según el tiempo de cuadro.
- `device.lost` y `webglcontextlost`: se cae al nivel inferior sin un parpadeo visible y sin un mensaje de error.

## Detección

No bloquea el hilo principal. Solo corre después del LCP, y solo si la intro ya pasó o no iba a mostrarse.

1. Nivel 0 inmediato si no hay JS, si `prefers-reduced-motion: reduce`, si `saveData` o `prefers-reduced-data`, o si el visitante puso «Movimiento [OFF]».
2. `navigator.gpu` y `requestAdapter()`. Si hay adaptador y no es de respaldo por software (`isFallbackAdapter` en falso), se prueba el nivel 2 o el 3. Si no, se intenta WebGL 2. Si tampoco, nivel 0.
3. Señales de potencia: `hardwareConcurrency`, `deviceMemory` donde exista, tipo de puntero y tamaño de pantalla. No se usa el user agent.
4. Calibración de 20 a 30 cuadros reales antes de mostrar la escena. Si el p95 del tiempo de cuadro supera los 22 ms, se baja un nivel. Durante el uso, si el p95 supera los 33 ms durante 2 s, se baja otro nivel. Nunca se sube de nivel en la misma sesión.
5. El HUD muestra el nivel que quedó: «ÓPTICA: WEBGPU», «WEBGL2» o «ESTÁTICA». Si la celda no puede saberlo, no inventa un nivel.

El nivel 3 pide señal de escritorio (puntero fino y pantalla de escritorio) además del adaptador. Un móvil con WebGPU entra por el nivel 2, y la calibración puede bajarlo.

## Presupuestos de la escena

| Presupuesto | Cifra |
| --- | --- |
| Peso del chunk, gzip | ≤ 350 KB |
| Texturas de archivo | 0 |
| Memoria de GPU estimada, móvil | < 150 MB |
| Memoria de GPU estimada, escritorio | < 400 MB |
| Render targets a resolución completa | Solo el principal. El resplandor va a mitad de ancho y mitad de alto |
| Llamadas de dibujo | < 50 por cuadro |
| Escritorio, nivel 3 | ≥ 55 FPS, p95 de cuadro ≤ 18 ms |
| Móvil de gama media, nivel 2 | ≥ 30 FPS, ningún cuadro por encima de 100 ms durante el scroll |
| Hilo principal tras la intro | Ninguna tarea larga de más de 50 ms |
| INP con la escena activa | ≤ 150 ms |

## Presupuestos de la página

Se miden siempre en emulación móvil, con CPU 4× más lenta y red Slow 4G, más Lighthouse móvil. Se miden con intro (primera visita) y sin intro, y con la escena en cada nivel. Un Chromium sin GPU puede caer a nivel 0 o 1: junto a cada número se anota el nivel con el que se midió. Al menos una medición es con WebGPU real de escritorio. No se comparan las cifras contra la v1.

| Métrica | Móvil | Escritorio |
| --- | --- | --- |
| LCP, percentil 75 de laboratorio | ≤ 2,0 s | ≤ 1,5 s |
| INP | ≤ 150 ms | ≤ 120 ms |
| CLS | ≤ 0,02 | ≤ 0,02 |
| TBT en Lighthouse móvil | ≤ 150 ms | no aplica |
| Lighthouse rendimiento | ≥ 90, meta 95 o más | ≥ 95 |
| Lighthouse accesibilidad y buenas prácticas | ≥ 95 | ≥ 95 |
| Lighthouse SEO | 100. El `noindex` se documenta | 100 |
| JS inicial del shell | ≤ 45 KB gzip | ≤ 45 KB gzip |
| Primera carga, antes de la escena | ≤ 600 KB | ≤ 700 KB |
| Con la escena cargada | ≤ 1,3 MB | ≤ 1,8 MB |
| Fuentes | ≤ 120 KB | ≤ 120 KB |
| Tareas largas tras la intro | 0 | 0 |

Si una cifra no se cumple, se simplifica la escena. No se relaja la cifra.

## Cómo se mide, y cómo se fuerza un nivel

En el build de revisión:

- `?gpu=0`, `?gpu=1`, `?gpu=2`, `?gpu=3` fuerzan el nivel y se saltan la subida automática. La calibración todavía puede bajar si el cuadro no da, y ese descenso se anota.
- `?debug` muestra FPS. No existe en el build de producción final: ambos parámetros se quitan al salir de revisión.
- `?intro=1` repite la intro, para capturarla en 0, 25, 50, 75 y 100.

Cada PR que toque la escena o el rendimiento trae la tabla de abajo rellenada para los niveles que haya tocado. Este PR la deja vacía a propósito.

| Fecha | Entorno | Nivel forzado | Nivel resultante | LCP | INP | CLS | FPS o p95 | Peso del chunk | Notas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — | — | — | Sin escena. PR 1, solo documentos |

Capturas que acompañan esas filas, cuando existan: 390 × 844 y 1440 × 900, en normal, con movimiento reducido y sin JS; más un fotograma de cada nivel.

## Semilla del horizonte

Entre 6 y 12 luces fijas. La semilla se elige en el PR de la escena, se escribe en esta sección y no cambia entre cargas. Hasta ese PR, no hay un número.
