# Escena: niveles 0 a 3

Plan de niveles. La arquitectura corre desde el PR 7 (2026-12-09). El shader de la lente y el haz es el PR 8 (2026-12-09). Las motas con compute siguen siendo el PR 9. La dirección de arte está en `docs/diseno.md`.

## Biblioteca

Decisión del PR 7: **se queda `three@0.187.0` (MIT), fijado exacto**, con `three/webgpu` y `three/tsl`. No hace falta pasar a WebGPU crudo.

El 9 de diciembre de 2026, `npm view three version` seguía en `0.187.0` (publicada el 30 de octubre de 2026). El `package.json` de esa versión expone `./webgpu` y `./tsl`. Es la estable vigente, no una versión elegida de memoria.

La API de TSL se contrastó con el código y el JSDoc de ese paquete instalado, y con la documentación pública que describe esta versión:

- Manual [WebGPURenderer](https://threejs.org/manual/pages/webgpurenderer.html): importar `three/webgpu`, `await renderer.init()` si el bucle es propio, `forceWebGL: true` para el backend WebGL 2.
- [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html): `forceWebGL`, `alpha`.
- [NodeMaterial](https://threejs.org/docs/pages/NodeMaterial.html): `colorNode` y `opacityNode`. Aquí el placeholder usa `fragmentNode` con un `vec4`, que en el fuente de 0.187.0 (`NodeMaterial.js`) sustituye la salida del fragmento y pasa por `setupOutput`.

Nodos TSL del shader de la lente, contrastados con `three/tsl` de la 0.187.0 (`build/three.tsl.js` y el JSDoc de `src/nodes`): `Fn`, `If`, `Loop`, `uniform`, `float`, `vec2`, `vec3`, `vec4`, `screenUV`, `screenSize`, `mix`, `smoothstep`, `step`, `clamp`, `min`, `max`, `abs`, `length`, `normalize`, `dot`, `sin`, `cos`, `atan` (dos argumentos), `fract`, `floor`, `pow`, `exp`, `refract`, `rand`, `texture`, `textureSize`, `oneMinus`, `saturate`. No se usa `BloomNode` ni `hash` (esa firma pide un `uint`; el grano usa `rand(vec2)`). El dibujo es un `QuadMesh` con `MeshBasicNodeMaterial.fragmentNode`. El ángulo del haz lo mueve el resorte de `src/scene/spring.ts`; el shader solo lo lee.

Uniformes del contrato, los mismos que usará el shader final:

| Uniforme | Tipo | Qué es |
| --- | --- | --- |
| `scrollProgress` | float 0–1 | Scroll del documento. Mueve y reduce la lente |
| `pointer` | vec2 −1–1 | Puntero fino respecto al centro. En el placeholder inclina el haz |
| `beamAngle` | float, radianes | Ángulo ya suavizado, en el sentido del reloj desde arriba |
| `mobile` | float 0/1 | Viewport estrecho. Elige la pose de la lente |
| `reserved` | float 0–1 | 1 cuando la sección activa es Confidencialidad. Atenúa un sector del haz y cierra el obturador de la lente. Vive solo en el chunk de escena |
| `capaActiva` | float | Anillo 1-based encendido por el puntero fino (2, 4, 6 u 8). −1 si ninguno. Solo en el chunk de escena |
| `fogTime` | float | Deriva lenta de la niebla del raymarch. Solo en el chunk de escena |

El chunk de escena del PR 8, medido sobre `dist/_astro/scene.otkEH9au.js`:

| Medida | Bytes | KB |
| --- | ---: | ---: |
| Chunk de escena, minificado | 824 367 | 805,0 |
| Chunk de escena, gzip −9 | 221 739 | 216,5 |
| El mismo archivo, gzip por defecto del manifiesto | 222 583 | 217,4 |
| Tope | 358 400 | 350 |
| JS inicial, intro + shell, gzip −9 | 6 008 | 5,9 |
| JS inicial del PR 7, misma suma | 6 028 | 5,9 |

216,5 KB gzip está por debajo de 350 KB. El chunk sigue siendo uno (`manualChunks` → `scene`) y no entra en el HTML inicial. El JS inicial no crece: intro 2 154 B y shell 3 854 B, gzip −9, y ninguno de esos dos archivos se editó en este PR. Sin JS el HTML no contiene `<canvas>`.

Cero texturas de archivo en el shader. El póster de nivel 0 sigue siendo imagen de página, no un mapa de la GPU. El grano es `rand()` y solo multiplica la luz (haz y núcleo). Cero modelos 3D. No hay Gaussian splatting. La dispersión usa índices 1,44 / 1,52 / 1,60 y se queda con el canal R del primer refract, el G del segundo y el B del tercero. Es el único color saturado.

## Qué no entra en la escena

Un feed de agentes, telemetría simulada, FPS en producción, bloom a resolución completa, aberración cromática de toda la pantalla, pantalla curva, grano global, marco de televisor, scanlines. El grano, si se usa, vive dentro de la luz.

## Niveles

Cada nivel se prueba y se captura. La coreografía del haz (rumbo, suavizado, poses) es la misma. Cambian el costo y el dibujo.

| Nivel | Nombre | Qué dibuja | Para quién |
| --- | --- | --- | --- |
| 3 | WebGPU alto | Raymarching de 24 pasos y un resplandor a media resolución (9 tomas). Las motas de compute (24 000) siguen siendo el PR 9 | Escritorio con GPU discreta o integrada moderna |
| 2 | WebGPU medio | Raymarching de 12 pasos y el mismo resplandor a mitad de resolución. DPR 1,25. Las motas (8 000) son el PR 9 | Móviles modernos de gama media y alta |
| 1 | WebGL 2, el mismo renderer | Sin compute y sin raymarch. Haz de gradiente con `rand()` barato. Sin resplandor. Los mismos uniformes de pose | Cuando hay WebGL 2 y no hay WebGPU usable |
| 0 | Estático | Imagen del fanal generada en el build, y un haz de CSS | Sin JS, movimiento reducido, ahorro de datos, interruptor «Movimiento [OFF]», o GPU que no sostiene un nivel superior |

Las cantidades de motas y de pasos son las del brief, sección 5.1 y 5.4. Son objetivos, no una medición de que ya corran a ese costo.

### Nivel 0, en detalle

- Imágenes AVIF y WebP, a 1440 y a 800 px de ancho. La de móvil, 70 KB o menos.
- **PR 8 (2026-12-09):** el póster sigue saliendo del SVG de `scripts/lib/fanal-svg.mjs`. Este entorno sí dibuja la escena con WebGL 2 (las capturas de abajo), pero `generate-assets.mjs` corre antes del bundle y el CI (`npm ci && npm run build`) no instala Chromium. Regenerar el póster desde la escena obligaría a meter un navegador en el build. Se deja el SVG. En este build: `level0-1440` WebP 10,5 KB y AVIF 5,4 KB; `level0-800` WebP 13,8 KB y AVIF 7,5 KB. La de móvil queda bajo 70 KB.
- A partir del PR 12, la generación objetivo sigue siendo CI desde la propia escena (Playwright, con WebGPU o WebGL 2 del CI). Si el CI no tiene GPU, se versiona una captura aprobada a mano y se dice en esta sección cuál es y por qué.
- El haz de CSS es un `conic-gradient` con máscara. Gira con `transform: rotate`. Donde haya soporte, `animation-timeline: scroll()`. Sin soporte, la pose es la de la sección, fija.
- Este fotograma es también el que ven los rastreadores y la vista previa de Open Graph. La imagen OG es 1200×630, por idioma, y muestra el fanal, no el papel de la v1 ni la superficie de la v2.

### Ciclo de vida, en todos los niveles con canvas

- Un solo `<canvas>` fijo, `aria-hidden="true"`, `pointer-events: none`, después del contenido en el DOM, con `z-index: 0` (la misma capa que `.scene`, por debajo del texto en `z-index: 1`). Sin JS, el canvas no existe y la página no depende de él.
- La lente no cruza el h1. En 1440×900 el centro está al 91 % del ancho y al 36 % del alto, con radio 0,112 de la altura (unos 101 px): el trazo de la «o» termina unos 125 px antes del círculo. En 390×844 el centro está al 70 % del ancho y al 9 % del alto, radio 0,058, en la banda entre el HUD y el nombre (39 px de aire). El canvas sigue en `z-index: 0` y `pointer-events: none`. No se baja la opacidad: el contraste del nombre se midió contra el fondo real y queda en torno a 16:1, porque el haz a plena intensidad no es el fondo de las letras.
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
| 2026-12-09 | PR 8. Chromium 131 headless, SwiftShader, 1440×900, `gzip -9` | — | — | — | — | — | — | 221 739 B | `scene.otkEH9au.js`, 824 367 B. JS inicial 6 008 B gzip −9 (intro 2 154 + shell 3 854). No crece |
| 2026-12-09 | El mismo, 1440×900 | 0 | 0 | sin entrada LCP | — | — | — | el chunk no se pide | HUD ESTÁTICA. Sin canvas. Póster SVG |
| 2026-12-09 | El mismo, 1440×900 | 1 | 1 | sin entrada LCP | — | — | p95 21,2 ms | se pidió | HUD WEBGL2. 2 draw calls. March 0. Contraste del h1 16,0:1. La «o» queda a 125 px del disco |
| 2026-12-09 | El mismo, 1440×900 | 2 | 1 | sin entrada LCP | — | — | p95 19,9 ms | se pidió | Sin adaptador. El renderer se vuelve a montar con `forceWebGL` y calibra el shader de nivel 1. HUD WEBGL2 |
| 2026-12-09 | El mismo, 390×844 | 0 | 0 | sin entrada LCP | — | — | — | el chunk no se pide | HUD ESTÁTICA |
| 2026-12-09 | El mismo, 390×844 | 1 | 1 | sin entrada LCP | — | — | p95 21,4 ms | se pidió | HUD WEBGL2. Una pasada previa cruzó 22 ms y bajó a estática; la captura guardada se quedó en nivel 1 |
| 2026-12-09 | El mismo, 390×844 | 2 | 1 | sin entrada LCP | — | — | p95 21,8 ms | se pidió | Sin adaptador. HUD WEBGL2, misma pose que `?gpu=1` |
| 2026-12-09 | El mismo, 1440×900, sección Confidencialidad | 1 | 1 | — | — | — | p95 20,0 ms | se pidió | `reserved` 1. Rumbo 216°. Sector oscuro en la lente y el haz de ese sector atenuado |
| 2026-12-09 | El mismo, 390×844, sección Confidencialidad | 1 | 1 | — | — | — | p95 21,5 ms | se pidió | `reserved` 1. La columna de lectura es opaca y tapa el disco; el texto de la sección se lee entero |
| 2026-12-09 | El mismo, 1440×900, final (Contacto) | 1 | 1 | — | — | — | p95 20,4 ms | se pidió | Scroll 0,946. Nueve luces encendidas en el margen derecho, sobre la línea de mar. Rumbo 324° |
| 2026-12-09 | El mismo, 390×844, final (Contacto) | 1 | 1 | — | — | — | p95 21,1 ms | se pidió | Scroll 0,897. En móvil la línea de mar solo se dibuja dentro del disco, para no cruzar el texto |
| 2026-12-09 | El mismo, JS desactivado, ambos viewports | — | 0 | — | — | — | — | — | h1 y declaración enteros, `noindex, follow`, sin canvas, un solo número de WhatsApp |
| — | — | — | — | — | — | — | — | — | Sin escena. PR 1, solo documentos |

Los niveles 2 y 3 no se ejecutaron. En este Chromium headless `navigator.gpu.requestAdapter()` resuelve `null` aunque el proceso arranque con `--enable-unsafe-webgpu` y `--enable-features=Vulkan`. `?gpu=2` cae a WebGL 2. Si el primer renderer se creó sin `forceWebGL`, la calibración de escritorio se iba a unos 24 ms y bajaba a estática; el PR 8 lo desmonta y vuelve a montar el renderer de WebGL 2 antes de calibrar. No hay una fila de WebGPU real, así que el raymarch (12 y 24 pasos) y la pasada de resplandor a media resolución están en el chunk y no se cronometraron.

En SwiftShader el p95 del nivel 1 se mueve entre unos 20 y 22 ms. El corte de calibración es 22 ms, así que una carga puede bajar a estática sin que el shader haya cambiado. Las capturas guardadas de `?gpu=1` y `?gpu=2` son las que se quedaron en WEBGL2.

Capturas de viewport en `docs/capturas/pr8/`: `es-1440x900` y `es-390x844` con `?gpu=0`, `?gpu=1` y `?gpu=2`, más Confidencialidad y el final de la página en los dos viewports. `niveles.json` guarda el nivel que quedó. El script de captura fuerza `preserveDrawingBuffer` solo en el navegador de prueba. La página publicada no lo pide. Draw calls medidos en nivel 1: 2 (el quad y la pasada de salida del renderer). El presupuesto es menos de 50. En los niveles 2 y 3 el cuadro sería la fuente emisiva a mitad de resolución, el desenfoque de 9 tomas y la belleza.

## Semilla del horizonte

Nueve luces. Semilla 1847, fija en `src/scene/layout.ts`. No hay etiquetas ni números. Se encienden una a una entre `scrollProgress` 0,58 y 0,94.

| x | lift | gain | se enciende |
| --- | ---: | ---: | ---: |
| 0,780 | 0,2832 | 0,870 | 0,58 |
| 0,796 | 0,4874 | 1,005 | 0,625 |
| 0,812 | 0,3177 | 0,949 | 0,67 |
| 0,834 | 0,9361 | 1,064 | 0,715 |
| 0,849 | 0,4398 | 0,946 | 0,76 |
| 0,865 | 0,4252 | 0,937 | 0,805 |
| 0,885 | 0,3341 | 0,912 | 0,85 |
| 0,910 | 0,8488 | 0,814 | 0,895 |
| 0,928 | 0,7197 | 1,280 | 0,94 |

En escritorio la línea de mar está en y = 0,78 y solo en el margen derecho (x > 0,74), con una banda de reflejo corta. En móvil la línea y las luces se dibujan solo dentro del disco: una línea a todo el ancho cruzaba el nombre.

## Qué falta

**PR 8, hecho.** Lente de Fresnel en TSL (nueve anillos, perfil y normal por radio, entorno procedural, dispersión por canal, Fresnel de borde, grano solo en la luz), haz de gradiente en nivel 1 y raymarch de 12/24 pasos en niveles 2 y 3, horizonte con la semilla de arriba, obturador cuando la sección es Confidencialidad, y una sola pasada de resplandor a media resolución en los niveles 2 y 3. Los uniformes de pose no cambiaron de nombre.

**PR 9, motas.** Compute de 24 000 y 8 000, y en WebGL 2 las 1 500 con movimiento analítico. El resplandor ya está escrito para los niveles 2 y 3; no se ha medido en una GPU real. Entonces se rellenan FPS, memoria de GPU y la tabla de este documento con un escritorio que tenga WebGPU. Este entorno headless no basta para dar esas cifras por cerradas.
