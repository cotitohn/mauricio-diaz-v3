# Escena: niveles 0 a 3

Plan de niveles, y la arquitectura que ya corre (PR 7, 2026-12-09). El shader final de la lente y el haz es el PR 8. Las motas con compute son el PR 9. La dirección de arte está en `docs/diseno.md`.

## Biblioteca

Decisión del PR 7: **se queda `three@0.187.0` (MIT), fijado exacto**, con `three/webgpu` y `three/tsl`. No hace falta pasar a WebGPU crudo.

El 9 de diciembre de 2026, `npm view three version` seguía en `0.187.0` (publicada el 30 de octubre de 2026). El `package.json` de esa versión expone `./webgpu` y `./tsl`. Es la estable vigente, no una versión elegida de memoria.

La API de TSL se contrastó con el código y el JSDoc de ese paquete instalado, y con la documentación pública que describe esta versión:

- Manual [WebGPURenderer](https://threejs.org/manual/pages/webgpurenderer.html): importar `three/webgpu`, `await renderer.init()` si el bucle es propio, `forceWebGL: true` para el backend WebGL 2.
- [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html): `forceWebGL`, `alpha`.
- [NodeMaterial](https://threejs.org/docs/pages/NodeMaterial.html): `colorNode` y `opacityNode`. Aquí el placeholder usa `fragmentNode` con un `vec4`, que en el fuente de 0.187.0 (`NodeMaterial.js`) sustituye la salida del fragmento y pasa por `setupOutput`.

Nodos TSL usados en el placeholder, presentes en `three/tsl` de la 0.187.0: `uniform`, `screenUV`, `screenSize`, `float`, `vec2`, `vec3`, `vec4`, `length`, `abs`, `atan` (dos argumentos), `fract`, `sin`, `cos`, `min`, `smoothstep`, `mix`, `step`. El dibujo es un `QuadMesh` con `MeshBasicNodeMaterial`. El ángulo del haz lo mueve un resorte en JavaScript; el shader solo lo lee.

Uniformes del contrato, los mismos que usará el shader final:

| Uniforme | Tipo | Qué es |
| --- | --- | --- |
| `scrollProgress` | float 0–1 | Scroll del documento. Mueve y reduce la lente |
| `pointer` | vec2 −1–1 | Puntero fino respecto al centro. En el placeholder inclina el haz |
| `beamAngle` | float, radianes | Ángulo ya suavizado, en el sentido del reloj desde arriba |
| `mobile` | float 0/1 | Viewport estrecho. Lo usa el placeholder para la pose; el PR 8 puede quedárselo o leer el tamaño |

El chunk de escena, medido en el build de este PR (`gzip -9` del archivo emitido `dist/_astro/scene.*.js`):

| Medida | Bytes | KB |
| --- | ---: | ---: |
| Chunk de escena, minificado | 817 470 | 798,3 |
| Chunk de escena, gzip | 219 940 | 214,8 |
| Tope | 358 400 | 350 |

214,8 KB gzip está por debajo de 350 KB. Por eso no se sustituye Three.js. El chunk es uno solo (`manualChunks` → `scene`) y no entra en el HTML inicial: el shell lo pide con `import()` dinámico. En el mismo build, el JS inicial (intro + shell, gzip) pasó de 3 681 B a 6 028 B, **+2 347 B**, por debajo de los 3 KB de margen de este PR. Sin JS el HTML no contiene `<canvas>`.

Cero texturas de archivo. El ruido del placeholder no existe todavía: el grano, si llega, vive dentro de la luz en el PR 8. Cero modelos 3D. No hay Gaussian splatting.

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

- Un solo `<canvas>` fijo, `aria-hidden="true"`, `pointer-events: none`, después del contenido en el DOM, con `z-index: 0` (la misma capa que `.scene`, por debajo del texto en `z-index: 1`). Sin JS, el canvas no existe y la página no depende de él.
- El disco del placeholder no cruza el h1. En escritorio queda en la columna derecha (centro ≈ 78% del ancho). En viewports de 640 px o menos —el uniforme `mobile` ya cubre todo lo que es más estrecho que 900 px— el disco se coloca en la banda vacía entre el HUD y el h1, hacia la derecha y con radio corto, fuera del nombre y de la declaración. No se baja la opacidad del canvas: el fondo del h1 sigue siendo el abismo y el contraste del nombre no cambia.
- `visibilitychange`: pestaña oculta, pausa total, 0 FPS.
- Tras 60 s sin interacción, el render baja a 30 FPS. La deriva lenta del haz basta.
- `ResizeObserver`, con DPR máximo de 2 en escritorio y de 1,25 en móvil. La escala de resolución interna baja de 1,0 a 0,6 según el tiempo de cuadro.
- `device.lost` y `webglcontextlost`: se cae al nivel inferior sin un parpadeo visible y sin un mensaje de error.

## Detección

Implementada en `src/scripts/optic.ts`. No bloquea el hilo principal. Corre después del LCP (`PerformanceObserver`, con tope de 8 s), después de la intro (evento `fanal-intro-done`, o de inmediato si la intro no iba a mostrarse) y en `requestIdleCallback` (respaldo `setTimeout` de 200 ms).

1. Nivel 0 inmediato si no hay JS, si `prefers-reduced-motion: reduce`, si `saveData` o `prefers-reduced-data`, o si el visitante puso «Movimiento [OFF]». Esos descartes ganan a `?gpu=`.
2. `navigator.gpu` y `requestAdapter()`. Si hay adaptador, no es `isFallbackAdapter` y `maxTextureDimension2D` es al menos 2048, se prueba el nivel 2 o el 3. Si no, se intenta WebGL 2. Si tampoco, nivel 0.
3. Señales de potencia, sin user agent: `hardwareConcurrency`, `deviceMemory` donde exista, puntero fino y viewport de al menos 900 px, y límites del adaptador (`maxTextureDimension2D`, `maxStorageBufferBindingSize`, `maxComputeWorkgroupStorageSize`). El nivel 3 pide escritorio (puntero fino y viewport ancho), al menos 4 núcleos, `deviceMemory` ausente o ≥ 4, y límites de adaptador altos (textura ≥ 4096, storage ≥ 128 MB, workgroup ≥ 16 KB). Un móvil con WebGPU entra por el nivel 2.
4. Calibración antes de mostrar el canvas: 8 cuadros de calentamiento (la compilación del shader no cuenta) y luego 24 cuadros. Si el p95 supera los 22 ms, se baja un nivel y se vuelve a calibrar. Durante el uso, si el p95 de los últimos 30 cuadros supera los 33 ms durante 2 s, se baja otro nivel. Nunca se sube en la sesión. Apagar el movimiento también baja a 0 y no vuelve a subir aunque se encienda otra vez: el haz CSS del nivel 0 sí puede moverse.
5. El HUD muestra el nivel que quedó: «ÓPTICA: WEBGPU» (niveles 2 y 3), «WEBGL2» o «ESTÁTICA». En inglés, «OPTICS: WEBGPU», «WEBGL2» o «STATIC». El número fino queda en `data-optic-level` para QA. Si la celda no puede saberlo, el HTML sigue en ESTÁTICA / STATIC.

`?gpu=0|1|2|3` fija el techo y se salta la subida. Si el hardware no puede sostener el nivel forzado, se baja antes de calibrar y el HUD dice el nivel real. La calibración todavía puede bajar más. `?debug` muestra el nivel numérico y el milisegundo del último cuadro. Los dos parámetros son de la revisión.

La escala interna solo baja, de 1,0 a 0,6, cuando el p95 pasa de 18 ms. No sube en la sesión. El tope de DPR es 2 en escritorio (nivel 3 y 1) y 1,25 en móvil y en el nivel 2. Tras 60 s sin puntero, tecla, rueda ni scroll, el bucle pasa a 30 FPS. Con la pestaña oculta, `setAnimationLoop(null)` y 0 FPS.

`device.lost` y `webglcontextlost` sustituyen el `onDeviceLost` de Three, que por defecto escribe un error en consola. Aquí no hay mensaje en la página: se corta al póster en el mismo turno y se monta el nivel inferior, o se queda el nivel 0.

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

Cada PR que toque la escena o el rendimiento trae la tabla de abajo rellenada para los niveles que haya tocado. INP, CLS y Lighthouse de esta página siguen sin medirse aquí: este PR no cambia el texto ni el peso de la primera pintura más allá del shell.

| Fecha | Entorno | Nivel forzado | Nivel resultante | LCP | INP | CLS | FPS o p95 | Peso del chunk | Notas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-09 | Build de este PR, `gzip -9` | — | — | — | — | — | — | 219 940 B gzip | Chunk `scene.DcXjnanB.js`, 817 470 B minificado. JS inicial (intro+shell) 6 028 B gzip, +2 347 B sobre 3 681 B |
| 2026-12-09 | Playwright Chromium 131 headless, SwiftShader, 1440×900 | 0 | 0 | sin entrada LCP | — | — | — | el chunk no se pide | HUD ESTÁTICA. Sin canvas |
| 2026-12-09 | El mismo, 1440×900 | 1 | 1 | sin entrada LCP | — | — | p95 21,6 ms | se pidió | HUD WEBGL2. El disco queda en la columna derecha, fuera del h1 |
| 2026-12-09 | El mismo, 1440×900 | 2 | 1 | sin entrada LCP | — | — | p95 21,9 ms | 219 940 B gzip | Sin adaptador WebGPU. HUD WEBGL2. Misma pose que `?gpu=1` |
| 2026-12-09 | El mismo, 390×844 | 0 | 0 | sin entrada LCP | — | — | — | el chunk no se pide | HUD ESTÁTICA. Sin canvas |
| 2026-12-09 | El mismo, 390×844 | 1 | 1 | sin entrada LCP | — | — | p95 20,2 ms | se pidió | HUD WEBGL2. El disco queda encima del h1, en la banda vacía |
| 2026-12-09 | El mismo, 390×844 | 2 | 1 | sin entrada LCP | — | — | p95 21,3 ms | se pidió | Sin adaptador WebGPU. HUD WEBGL2. Misma pose |
| 2026-12-09 | El mismo, JS desactivado, ambos viewports | — | 0 | — | — | — | — | — | Igual que el póster: h1, WhatsApp +504 3395-7261, HUD ESTÁTICA, sin canvas |
| — | — | — | — | — | — | — | — | — | Sin escena. PR 1, solo documentos |

Los niveles 2 y 3 no se ejecutaron. En este Chromium headless `navigator.gpu.requestAdapter()` resuelve `null` aunque el proceso arranque con `--enable-unsafe-webgpu` y `--enable-features=Vulkan`. `?gpu=2` y `?gpu=3` caen a WebGL 2 si el contexto existe, y la calibración puede bajarlos a 0. No hay una fila de WebGPU real.

Capturas de viewport en `docs/capturas/pr7/`: `es-1440x900` y `es-390x844` con `?gpu=0`, `?gpu=1` y `?gpu=2`, más las dos sin JS. El archivo `niveles.json` guarda el nivel que quedó, no el que se pidió. En 1440×900, `?gpu=1` y `?gpu=2` quedaron en WEBGL2 (p95 21,6 ms y 21,9 ms) y el disco está en la columna derecha. En 390×844 los dos quedan en WEBGL2 y el disco está en la banda sobre el nombre. El script de captura fuerza `preserveDrawingBuffer` solo en el navegador de prueba, para que el pantallazo no llegue al buffer ya vaciado; la página publicada no lo pide. Una pasada previa en 1440×900 cruzó 22 ms y bajó a ESTÁTICA; las capturas guardadas son las que se quedaron en el nivel 1.

## Semilla del horizonte

Entre 6 y 12 luces fijas. La semilla se elige en el PR 8, con el horizonte de verdad. Este PR no dibuja horizonte. Hasta ese PR, no hay un número.

## Qué falta

**PR 8, shader de la lente y el haz.** Sustituir el disco de anillos del placeholder por la lente de Fresnel (perfil por distancia, normal, entorno procedural, dispersión por canal), el haz con raymarching (24 / 12 pasos), el horizonte con la semilla fija y el sector reservado cuando la sección activa es Confidencialidad. Los uniformes de arriba no cambian de nombre. El póster de nivel 0 sigue saliendo del SVG de `scripts/lib/fanal-svg.mjs` hasta que una captura de esta escena lo reemplace.

**PR 9, motas.** Compute de 24 000 y 8 000, y en WebGL 2 las 1 500 con movimiento analítico. El resplandor a media resolución entra con el nivel 3, no en este placeholder. Entonces se rellenan FPS, memoria de GPU y la tabla de este documento con un escritorio que tenga WebGPU real. El entorno headless de este PR no basta para dar esas cifras por cerradas.
