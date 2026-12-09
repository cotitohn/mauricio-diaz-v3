# Escena: niveles 0 a 3

Plan de niveles. La arquitectura corre desde el PR 7 (2026-12-09). El shader de la lente y el haz es el PR 8 (2026-12-09). Las motas con compute y el afinado por nivel son el PR 9 (2026-12-09). La dirección de arte está en `docs/diseno.md`.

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
| `moteTime` | float | Tiempo de las motas, en segundos, acotado por el delta del cuadro. Solo en el chunk de escena |
| `moteDt` | float | Delta del cuadro, acotado a 50 ms. Solo en el chunk de escena |

Nodos TSL del compute, contrastados con `three/tsl` de la 0.187.0 (`src/nodes/gpgpu/ComputeNode.js`, `src/nodes/utils/StorageArrayElementNode.js`, `src/nodes/accessors/StorageBufferNode.js`, `src/nodes/accessors/Arrays.js`): `instancedArray(count, 'vec3')` devuelve un `StorageInstancedBufferAttribute`; `positions.element(instanceIndex).assign(...)` escribe el buffer; `Fn(() => { ... })().compute(count)` devuelve un `ComputeNode` y `renderer.compute(node)` lo despacha después de `await renderer.init()`. `positions.toAttribute()` alimenta el `positionNode` del sprite. `instanceIndex` es el índice de la invocación y el de la instancia. `rand(vec2)` corre en WGSL y en GLSL. No se usa `hash` (pide `uint`) ni `mx_noise_float`.

El chunk de escena del PR 9, medido sobre `dist/_astro/scene.iZoFhqQW.js`:

| Medida | Bytes | KB |
| --- | ---: | ---: |
| Chunk de escena, minificado | 830 766 | 811,3 |
| Chunk de escena, gzip −9 | 223 096 | 217,9 |
| El mismo archivo, gzip por defecto del manifiesto | 224 785 | 219,5 |
| Tope | 358 400 | 350 |
| JS inicial, intro + shell, bytes crudos | 15 541 | 15,2 |
| JS inicial, intro + shell, gzip −9 | 6 145 | 6,0 |
| JS inicial del PR 8, misma suma gzip −9 | 6 008 | 5,9 |

217,9 KB gzip está por debajo de 350 KB. El chunk sigue siendo uno (`manualChunks` → `scene`) y no entra en el HTML inicial. Intro y shell no se editaron: siguen en 4 947 B y 10 594 B, los mismos crudos que el PR 8. Su gzip −9 suma 6 145 B (2 214 + 3 931), 137 B por encima de 6 008 B, porque el CSS del shell creció 183 B con la franja del pie en móvil y el hash de esa URL cambió dentro de los bundles. El código de la escena no entra en ese JS. Sin JS el HTML no contiene `<canvas>`.

Cero texturas de archivo en el shader. El póster de nivel 0 sigue siendo imagen de página, no un mapa de la GPU. El grano es `rand()` y solo multiplica la luz (haz y núcleo). Cero modelos 3D. No hay Gaussian splatting. La dispersión usa índices 1,44 / 1,52 / 1,60 y se queda con el canal R del primer refract, el G del segundo y el B del tercero. Es el único color saturado.

## Qué no entra en la escena

Un feed de agentes, telemetría simulada, FPS en producción, bloom a resolución completa, aberración cromática de toda la pantalla, pantalla curva, grano global, marco de televisor, scanlines. El grano, si se usa, vive dentro de la luz.

## Niveles

Cada nivel se prueba y se captura. La coreografía del haz (rumbo, suavizado, poses) es la misma. Cambian el costo y el dibujo.

| Nivel | Nombre | Qué dibuja | Para quién |
| --- | --- | --- | --- |
| 3 | WebGPU alto | Raymarching de 24 pasos, resplandor a media resolución (9 tomas) y 24 000 motas en compute | Escritorio con GPU discreta o integrada moderna |
| 2 | WebGPU medio | Raymarching de 12 pasos, el mismo resplandor a mitad de resolución, DPR 1,25 y 8 000 motas en compute | Móviles modernos de gama media y alta |
| 1 | WebGL 2, el mismo renderer | Sin compute y sin raymarch. Haz de gradiente con `rand()` barato. Sin resplandor. 1 500 motas con movimiento analítico en el vertex | Cuando hay WebGL 2 y no hay WebGPU usable |
| 0 | Estático | Imagen del fanal generada en el build, y un haz de CSS. Sin motas | Sin JS, movimiento reducido, ahorro de datos, interruptor «Movimiento [OFF]», o GPU que no sostiene un nivel superior |

Las cantidades son las del brief, secciones 5.1 y 5.4. El nivel 1 se cronometró en este entorno. Los niveles 2 y 3 están en el chunk y no se ejecutaron: este Chromium no da adaptador WebGPU.

### Nivel 0, en detalle

- Imágenes AVIF y WebP, a 1440 y a 800 px de ancho. La de móvil, 70 KB o menos.
- **PR 8 (2026-12-09):** el póster sigue saliendo del SVG de `scripts/lib/fanal-svg.mjs`. Este entorno sí dibuja la escena con WebGL 2 (las capturas de abajo), pero `generate-assets.mjs` corre antes del bundle y el CI (`npm ci && npm run build`) no instala Chromium. Regenerar el póster desde la escena obligaría a meter un navegador en el build. Se deja el SVG. En este build: `level0-1440` WebP 10,5 KB y AVIF 5,4 KB; `level0-800` WebP 13,8 KB y AVIF 7,5 KB. La de móvil queda bajo 70 KB.
- A partir del PR 12, la generación objetivo sigue siendo CI desde la propia escena (Playwright, con WebGPU o WebGL 2 del CI). Si el CI no tiene GPU, se versiona una captura aprobada a mano y se dice en esta sección cuál es y por qué.
- El haz de CSS es un `conic-gradient` con máscara. Gira con `transform: rotate`. Donde haya soporte, `animation-timeline: scroll()`. Sin soporte, la pose es la de la sección, fija.
- Este fotograma es también el que ven los rastreadores y la vista previa de Open Graph. La imagen OG es 1200×630, por idioma, y muestra el fanal, no el papel de la v1 ni la superficie de la v2.

### Ciclo de vida, en todos los niveles con canvas

- Un solo `<canvas>` fijo, `aria-hidden="true"`, `pointer-events: none`, después del contenido en el DOM, con `z-index: 0` (la misma capa que `.scene`, por debajo del texto en `z-index: 1`). Sin JS, el canvas no existe y la página no depende de él.
- La lente no cruza el h1 ni la declaración. En el hero de 1440×900 el centro está al 73 % del ancho y al 64 % del alto, con radio 0,22 de la altura (198 px): el disco va de x 853 a 1249 y de y 378 a 774. El haz del hero apunta hacia arriba y su alcance (`radio × 1,45`) termina en y ≈ 289; el nombre acaba en y 230. La prueba de cajas de glifo no marca solape, y no hay píxeles cálidos del haz por encima del disco. El borde derecho de la declaración queda en x 822; el disco empieza en x 853. En 390×844 el centro del hero está al 70 % del ancho y al 9,2 % del alto, radio 0,055, en la banda entre el HUD y el nombre. Al final de la página móvil el centro baja al 42 % del ancho y al 87 % del alto, radio 0,038, dentro de una franja del pie que deja ver el horizonte. El canvas sigue en `z-index: 0` y `pointer-events: none`. El contraste del nombre y de la declaración, medido sobre la unión de las cajas de glifo, queda en 16,0:1 en el hero con la escena (nivel 1) y en 15,7:1 / 16,3:1 con el póster (nivel 0).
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
| 2026-12-09 | PR 9. `gzip -9` y manifiesto | — | — | — | — | — | — | 223 096 B | `scene.iZoFhqQW.js`, 830 766 B. Manifiesto 224 785 B. JS inicial crudo 4 947 + 10 594, igual que el PR 8. Gzip −9 del JS inicial 6 145 B |
| 2026-12-09 | Playwright Chromium 131 headless, SwiftShader, 1440×900, hero | 0 | 0 | sin entrada LCP | — | — | — | el chunk no se pide | HUD ESTÁTICA. Sin canvas. Contraste del h1 15,7:1, de la declaración 16,3:1 |
| 2026-12-09 | El mismo, 1440×900, hero | 1 | 1 | sin entrada LCP | — | — | p95 20,2 ms | se pidió | HUD WEBGL2. 4 draw calls. 1 500 motas. March 0. `info.memory` 10 401 606 B. Estimación 10 368 000 B (DPR 1 de este host). Contraste 16,0:1. Sin solape de glifos |
| 2026-12-09 | El mismo, 1440×900, final (`scrollHeight`) | 1 | 1 | — | — | — | p95 20,9 ms | se pidió | 4 draw calls. 1 500 motas. `info.memory` 3 766 086 B. Estimación 10 368 000 B. La lente de fin (centro 1267, 306, radio 65) queda bajo el pie opaco: 0 px por encima de luma 30 en esa caja. En la banda del horizonte hay 286 px, máximo 244 en (1087, 739) |
| 2026-12-09 | El mismo, 390×844, hero | 0 | 0 | sin entrada LCP | — | — | — | el chunk no se pide | HUD ESTÁTICA. Sin canvas. Contraste del h1 15,2:1, de la declaración 16,2:1 |
| 2026-12-09 | El mismo, 390×844, hero | 1 | 1 | sin entrada LCP | — | — | p95 20,5 ms | se pidió | HUD WEBGL2. 4 draw calls. 1 500 motas. Estimación 2 633 280 B (DPR 1). `info.memory` 980 838 B. Contraste 16,0:1. Sin solape |
| 2026-12-09 | El mismo, 390×844, final (`scrollHeight`) | 1 | 1 | — | — | — | p95 19,3 ms | se pidió | 4 draw calls. 1 500 motas. Lente en (164, 734), radio 32, dentro de la franja del pie. El horizonte y sus luces se leen en esa franja. El texto del pie queda en la parte opaca |
| 2026-12-09 | El mismo, JS desactivado, ambos viewports | — | 0 | — | — | — | — | — | h1 «Mauricio Diaz», declaración entera, `noindex, follow`, sin canvas, dos enlaces `wa.me` del mismo número |
| — | — | — | — | — | — | — | — | — | Sin escena. PR 1, solo documentos |

Los niveles 2 y 3 no se ejecutaron. La sonda de este Chromium 131 headless da `navigator.gpu` presente y `requestAdapter()` en `null`, también con `--enable-unsafe-webgpu`, `--enable-features=Vulkan` y `--use-angle=vulkan`. No hay captura `?gpu=2`. El raymarch de 12 y 24 pasos, el resplandor a media resolución y el compute de 8 000 y 24 000 motas están en el chunk y no se cronometraron: no hay p95, FPS, draw calls ni `info.memory` de WebGPU. El backend WebGL de three 0.187 implementa `renderer.compute` con transform feedback; el brief deja el nivel 1 sin compute, y el nivel 1 no reserva el buffer.

En SwiftShader el p95 del nivel 1, ya con las 1 500 motas, queda entre 19,3 y 20,9 ms. El corte de calibración es 22 ms. Draw calls medidos: 4, por debajo de 50. En los niveles 2 y 3 el cuadro sumaría la fuente emisiva a mitad de resolución, el desenfoque de 9 tomas, la belleza y el sprite de motas; eso no se contó aquí.

Tareas largas en el mismo host, después de que arranca la escena (el observador descarta las anteriores a `sceneStarted`, guarda hasta 8 duraciones por encima de 50 ms): en 1440×900, `67, 4067, 168, 179, 193, 168, 145, 138` ms en el hero y una serie parecida en el final; en 390×844, `68, 1191, 65, 55, 61, 65, 61, 65` y `66, 1210, 64, 61, 61, 59, 62, 61`. Son la compilación del shader en SwiftShader, una vez, durante el montaje y la calibración, antes de mostrar el canvas. El p95 de los cuadros ya estables se queda cerca de 20 ms. El presupuesto de «ninguna tarea larga de más de 50 ms tras la intro» no se cumple en este host. No se midió en una GPU real.

Memoria de GPU. La estimación es un piso: color `ancho × alto × 4 × 2`, más dos targets del resplandor a mitad de resolución si el nivel es ≥ 2, más `motas × 12` bytes si hay compute. En este headless el DPR es 1, y la cifra medida es 10 368 000 B en 1440×900 y 2 633 280 B en 390×844 (nivel 1, sin buffer). Con el tope de DPR del código, escritorio 1440×900 nivel 3 a DPR 2: 41 472 000 B de color + 10 368 000 B de resplandor + 288 000 B de las 24 000 motas = 52 128 000 B. Móvil 390×844 nivel 2 a DPR 1,25 (488×1055): 4 118 720 + 1 030 656 + 96 000 = 5 245 376 B. Los dos quedan bajo 400 MB y bajo 150 MB. `renderer.info.memory.total` en nivel 1 leyó 10 401 606 B en el hero de escritorio y bajó a 3 766 086 B en el fotograma del final; la estimación no bajó. Para el presupuesto se usa la estimación.

Capturas de viewport en `docs/capturas/pr9/`: `es-1440x900` y `es-390x844` con `?gpu=0` y `?gpu=1`, hero y final de página. No hay `?gpu=2`. `niveles.json` guarda el nivel que quedó. El script fuerza `preserveDrawingBuffer` solo en el navegador de prueba. La página publicada no lo pide.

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

En escritorio la línea de mar está en y = 0,78 y solo en el margen derecho (x > 0,74), con una banda de reflejo corta. En móvil, con el scroll por debajo de 0,78, la línea sigue dentro del disco para no cruzar el nombre. Entre 0,78 y 0,92 la línea pasa a y = 0,86 y se abre de x ≈ 0,08 a 0,66, lejos del botón Rumbo. Las x guardadas (0,78–0,928) se remapean a 0,18–0,66. El pie, solo bajo 900 px, deja transparentes sus últimos 10,5 rem y añade ese mismo alto de padding, también sin JS, para que la franja no empuje el texto al montar el canvas. El texto del pie se queda en la parte opaca.

## Qué falta

**PR 8, hecho.** Lente de Fresnel en TSL (nueve anillos, perfil y normal por radio, entorno procedural, dispersión por canal, Fresnel de borde, grano solo en la luz), haz de gradiente en nivel 1 y raymarch de 12/24 pasos en niveles 2 y 3, horizonte con la semilla de arriba, obturador cuando la sección es Confidencialidad, y una sola pasada de resplandor a media resolución en los niveles 2 y 3. Los uniformes de pose no cambiaron de nombre.

**PR 9, hecho.** Motas y la pose de la lente. El shader de color, los anillos, la dispersión y el raymarch no se reescribieron: el cono del haz se leyó en `coneIntensity` y las motas lo usan tal cual. La detección de nivel no se tocó.

## Motas

Un `Sprite` con `count` (three 0.187 no dibuja `Points` de más de 1 px en WebGPU). Cámara ortográfica (−1, 1, 1, −1). El `positionNode` es el centro del sprite en espacio de modelo; las esquinas salen de `positionGeometry`. Se dibuja después del quad de belleza, con `autoClear` en falso, para no borrar la lente. Mezcla aditiva y alfa premultiplicado: el fragmento devuelve `vec4(WARM, intensidad)` y `setupOutput` premultiplica.

| Nivel | Cantidad | Movimiento | Buffer |
| --- | ---: | --- | --- |
| 3 | 24 000 | Compute, cada cuadro | `instancedArray`, 24 000 × 12 B = 288 000 B |
| 2 | 8 000 | Compute, cada cuadro | 8 000 × 12 B = 96 000 B |
| 1 | 1 500 | Analítico en el vertex, sin `renderer.compute` | ninguno |
| 0 | 0 | — | — |

24 000 y 8 000 son múltiplos del workgroup por defecto (64). El compute de arranque siembra un disco con `rand(instanceIndex)`. El de cada cuadro suma el rotacional 2D de un ruido de valor (celosía de `rand`, interpolación smoothstep, épsilon 0,18): `xy += curl(xy × 2,4 + tiempo) × moteDt × 0,45`, y lo deja dentro del radio 0,92. El nivel 1 usa la forma cerrada `ángulo = semilla × τ + moteTime × giro` y `radio = √semilla × 0,88` más un cabeceo, también dentro de 0,92. Las partículas viven en un disco unidad y se escalan con el alcance actual, así llenan el haz cuando la lente se reduce.

El brillo del fragmento es `moteIntensity`: el mismo cono que el haz (smoothstep de 0,015 a 0,2 rad, caída desde `radio × 0,12` hasta el alcance) por un disco suave en el `uv` del sprite. Por debajo de 0,04 se descarta. Fuera del haz no se ven.

**Sigue sin poder medirse aquí.** FPS, p95, draw calls y memoria de los niveles 2 y 3 en un escritorio con WebGPU. El resplandor y el compute de 8 000 y 24 000 motas están escritos y no cronometrados.
