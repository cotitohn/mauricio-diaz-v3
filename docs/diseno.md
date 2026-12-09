# Diseño — Mauricio Diaz v3, «Fanal»

Decisiones de dirección de arte y de sistema. Fecha: 1 de diciembre de 2026.
Fuente: brief de producción v3 (secciones 0 a 19). Este PR no contiene código de la página, ni Astro, ni dependencias, ni archivos de fuentes.

Lo que no está confirmado por Mau no se completa aquí: vive en `docs/pendientes.md`. Cada hecho usado sale de `docs/insumos.md`.

## Decisiones cerradas en este PR

1. El concepto es «Fanal». No se cambia a las alternativas B o C sin aviso a Goji antes de escribir código de la escena.
2. Tres adjetivos: preciso, vigilante, sereno.
3. Una interacción firma: el giro del fanal. El resto de la interfaz la sirve.
4. Paleta tonal de noche de mar y luz blanca cálida, con los OKLCH del brief. No hay color de acento pintado en botones ni en enlaces.
5. Tipografía: Anybody (display, ancho variable), Familjen Grotesk (texto, un solo peso), Martian Mono (HUD y etiquetas). Las tres son OFL 1.1 y se autoalojan. No son las de la v1 ni las de la v2.
6. La escena es procedural (cero modelos 3D, cero texturas grandes), con cascada WebGPU, WebGL 2 y estática. El plan de niveles está en `docs/gpu.md`.
7. La v3 se publica con `noindex, follow` hasta que Mau elija la canónica. La v1 y la v2 no se tocan.

## Cliente

| Campo | Valor |
| --- | --- |
| Cliente | Mauricio Diaz |
| Rubro | Ingeniería de producto. Consultoría, software a medida y servicios con agentes de IA. |
| Lugar visible | Honduras. Sin ciudad. |
| Público | Quien busca un proyecto o consultoría, en cualquier país, incluidos los de habla inglesa y Europa. |
| Objetivo | Que escriba por WhatsApp: `https://wa.me/50433957261`. Un solo CTA. |
| Material de marca | No hay retrato, ni archivo de logo, ni fotos. El hero lo sostienen el nombre, la lente y la luz. El hueco está en `docs/pendientes.md`. |

El nombre público se escribe siempre «Mauricio Diaz», sin completar y sin añadir tilde.

## Tres adjetivos

**Preciso, vigilante, sereno.**

- Preciso: el HUD usa cifras tabulares y solo datos reales; la retícula fina es una escala de rumbo, no una cuadrícula decorativa.
- Vigilante: el haz apunta a la sección que se está leyendo. Hay un farero que responde. El texto no dice que algo «vigila» ni que trabaja solo.
- Sereno: el haz gira con amortiguamiento crítico, sin rebote; la noche es tonal; el único color saturado ocurre dentro del vidrio.

## Concepto: el puesto del farero

La página es un aparato completo: la óptica de un faro. Una lente de Fresnel gira en la noche y su haz recorre la página hasta el bloque que se lee. El visitante opera la lámpara. El haz es el cursor de lectura.

Sale de la oferta confirmada, no de una moda de portafolios:

- Un faro funciona solo y hay un farero que responde por la luz. Es la misma estructura que los servicios con agentes de IA y la revisión humana. La metáfora se queda en la dirección de arte. En ningún texto se escribe que los agentes trabajan ahora, que hay guardia de 24 horas o que se vigila un sistema.
- Un faro existe para que otro llegue. Es la postura de un ingeniero de producto que responde por el resultado del cliente.
- Una lente de Fresnel se arma de anillos. Las cuatro capas confirmadas (móvil, web, datos, infraestructura) se leen como anillos de una sola óptica.
- Los faros tienen sectores oscuros. El trabajo bajo acuerdo de confidencialidad es un sector reservado de la lente, donde el haz se atenúa. No hay casos anonimizados inventados.
- Honduras y el Caribe entran como noche de mar y luz blanca cálida. Sin bandera, sin símbolo, sin una ciudad.
- Al final, en el horizonte, se encienden unas pocas luces lejanas. No tienen texto. Es el único gesto de «hay más», y no se explica.

«Fanal» es el nombre de la dirección de arte en estos documentos. Si alguna vez aparece en la página, es una etiqueta de diseño, nunca una marca ni un servicio.

### Alternativas que quedan descartadas

- **B, «El movimiento».** Reloj esqueleto. Es el recurso de lujo más repetido en portafolios técnicos, no conecta con Honduras ni con «alguien responde por la luz», y el mecanismo pesa más en móvil.
- **C, «El telar».** Una simulación de tela es la opción más pesada para móvil, y apoyarla en una tradición textil pediría datos culturales que Mau no confirmó.
- **D.** Carrusel de objetos, marco de televisor, terminal, bento. Quedan fuera por las secciones 1 y 4.9 del brief.

## Cómo se distingue en el primer pantallazo

Medido el 1 de diciembre de 2026 sobre las páginas vivas, solo lectura.

| | v1 «Plano vivo» | v2 «Pase de revisión» | v3 «Fanal» |
| --- | --- | --- | --- |
| URL | https://cotitohn.github.io/mauricio-diaz/ | https://cotitohn.github.io/mauricio-diaz-v2/ | https://cotitohn.github.io/mauricio-diaz-v3/ |
| Superficie | Papel claro `--paper: oklch(95.5% .014 95)`, `theme-color` `#f3f0e6` | Oscuro cálido `--paper: oklch(17% .012 55)`, `theme-color` del mismo tono | Noche de mar `--abismo: oklch(0.15 0.025 250)` |
| Acento pintado | Terracota `--accent: oklch(46% .145 28)` | Ámbar `--accent: oklch(78% .14 75)` | Ninguno. La saturación solo ocurre dentro de la lente |
| Tipos | Bricolage Grotesque, Newsreader, IBM Plex Mono | Fraunces, Recursive, Fragment Mono | Anybody, Familjen Grotesk, Martian Mono |
| Gesto | Pulso por un trazado de plano | Resaltado de revisión y comentarios al margen | Un haz que gira y apunta a la sección |
| Estructura | Nodos de un sistema | Documento anotado | Una guardia: rumbos alrededor de la óptica |
| Técnica visual | HTML y SVG, cero JS de página | HTML y CSS, cero JS por defecto | Escena WebGPU con respaldo WebGL 2, estático y CSS |

Un visitante que abra las tres URLs ve tres aparatos distintos antes de leer un párrafo.

## Referencias y anti-referencias

### Tres referencias

De cada una se toma un criterio. No se toma su apariencia, su copy ni sus assets.

1. **Arc**, https://www.arcmarumo.com/
   Oficio, estudiado en las ocho capturas que acompañan el brief (`loader-0` a `profile-scrolled`).
   Se toma: una carga que es una ceremonia breve y no un spinner; un solo universo, llevado hasta el HUD; tipo pequeño en mayúsculas mono con interletrado ancho, contra una frase grande; un solo objeto a pantalla completa con texto por delante y por detrás; teclado como placer; alineación y estados al píxel.
   La carga de Arc, en esas capturas, es un campo oscuro con «LOADING» a la izquierda, un contador a la derecha y una línea punteada que se llena con marcas que parpadean. Luego aparece el marco redondeado de un televisor, con viñeta, reflejo de vidrio y scanlines. La home es un carrusel de pósters. El perfil es una serif condensada de alto contraste con cursivas, y columnas mono alrededor de una cinta.

2. **Lando Norris**, https://landonorris.com/
   Comprobada el 1 de diciembre de 2026: es el sitio de un piloto (temporada, cascos, campañas, mensaje personal). No se toma esa estructura ni esa identidad.
   Se toma el criterio de producción que la Guía anti-slop atribuye a esa pieza, Sitio del Año 2025 de Awwwards: atmósfera con WebGL curado, el contenido en HTML sigue siendo la página, y el conjunto tiene que correr en un dispositivo real. El brief ya convierte ese criterio en la cascada de `docs/gpu.md` y en los presupuestos de la sección 11.

3. **Unseen Studio**, https://unseen.co/
   Comprobada el mismo día: estudio de marca, digital y motion, con estudio en Bristol y en Londres. No se toma su identidad, su tipografía ni su paleta.
   Se toma la restricción que la Guía anti-slop señala en ese trabajo: poca cosa en pantalla, y cada pieza con un motivo. En Fanal el motivo es la lente. Lo que no sirve a la lente no entra.

### Dos anti-referencias

1. **La piel VHS de Arc** (la misma URL, otra decisión). Prohibido el marco de televisor, las scanlines, el ruido de película global, la viñeta de CRT, los pósters, el carrusel de objetos, el timecode, el interruptor B&W, la etiqueta «SOURCE», la pareja de serif condensada con cursivas, y la disposición del perfil con una cinta al centro. Si un visitante dice «esto es Arc con otros colores», el diseño falla.
2. **El kit de landing generada en 2026.** Degradado índigo a violeta, hero centrado con píldora y dos botones, tres tarjetas iguales con ícono, glassmorphism decorativo, emojis como interfaz, defaults de shadcn, casi negro con un solo acento ácido, ámbar o bermellón. Fanal no usa ese kit. El primer pantallazo es el nombre y la lente, con un solo botón rectangular hacia WhatsApp.

La v1 y la v2 no son anti-referencias de mal gusto: son las otras dos propuestas de Mau, y por eso tienen su propia prueba de intercambio, más abajo. No se rehacen y no se copian.

## Prueba de intercambio

### Contra Arc

El objeto central es un disco de anillos de Fresnel, no un póster ni un televisor. El progreso de la intro enciende anillos y marcas de una regla náutica que se quedan encendidas; no parpadean como código de barras. La palabra es «ENCENDIENDO», no «LOADING». El HUD dice rumbo, hora de Honduras y el nivel real de la óptica. No hay timecode, ni «SOURCE», ni un interruptor de blanco y negro. La frase grande es una grotesca de ancho variable, no una serif condensada en cursiva. El color saturado, cuando aparece, es la dispersión dentro del vidrio, no un rojo de carátula ni un ámbar de cinta.

Resultado de concepto: pasa. La prueba visual queda para el PR de cierre, con capturas al lado de las de Arc.

### Contra la v1

La v1 es papel claro, nodos y un pulso que recorre un trazado, con terracota y tres familias que esta v3 no usa. Fanal es noche azul-negra, una lente y un haz. No hay cotas de plano, ni sello, ni monograma crema. El monograma de la v3, cuando se genere, es MD en Anybody sobre un solo anillo, en hueso sobre abismo.

Resultado de concepto: pasa.

### Contra la v2

La v2 es un documento de revisión: Fraunces, margen de comentarios, resaltado ámbar sobre un oscuro de matiz 55. Fanal no tiene columna de notas, no tiene ámbar pintado y su matiz es 250. La frase grande no es una serif editorial.

Resultado de concepto: pasa.

### Contra otro nombre

Se sustituye «Mauricio Diaz» por el de una agencia de branding o por el de un fotógrafo. La lente deja de encajar: el farero que responde por una luz que funciona sola es la estructura de un ingeniero de producto con agentes de IA y revisión humana; los cuatro anillos son las cuatro capas confirmadas; el sector oscuro es el trabajo que no se puede publicar. Una agencia de branding o un fotógrafo no cargan esa estructura. El hero tampoco sobrevive si solo se cambia un logo, porque no hay logo: el primer pantallazo es el nombre, el oficio y la óptica.

Resultado de concepto: pasa. Cuando exista la página, se repite la prueba con el hero ya maquetado. Si entonces el hero sirviera para otro cliente, se rehace.

## La escena, «La óptica»

Dirección de arte. El plan de niveles, la detección y la medición están en `docs/gpu.md`. Un solo canvas, un solo propósito: que el haz sea el puntero de lectura. Lo que no sirva a eso no entra.

Todo es procedural. Cero modelos 3D. Cero texturas de archivo. El ruido, si lo hay, se calcula y vive solo dentro de la luz.

### Qué se ve

1. **Lente de Fresnel.** Un disco en el plano de la pantalla, con anillos concéntricos. El mismo objeto de nueve anillos que enciende la intro, para que la ceremonia y la página sean una sola lámpara. El perfil de cada anillo (su pendiente) define la refracción. El entorno que se refracta es procedural: gradiente de cielo y de mar, y las luces lejanas del horizonte. Un índice de refracción apenas distinto por canal produce la dispersión en el borde del vidrio. Esa dispersión es la única fuente de color saturado de toda la página. Hay brillo de borde en el vidrio. No hay aberración cromática de pantalla completa, ni pantalla curva, ni grano global.
2. **Haz.** Un cono de luz blanca cálida, el token `--luz`, con una niebla fina. El ángulo es un uniforme que sigue el rumbo de la sección y, en escritorio, una inclinación leve del puntero.
3. **Motas.** Solo se ven dentro del haz. Fuera del cono no existen. Las cantidades por nivel están en `docs/gpu.md`.
4. **Horizonte.** Una línea de mar baja, con una banda de reflejo simple, y entre 6 y 12 luces fijas. La semilla es fija, se elige en el PR de la escena y se anota en `docs/gpu.md`. No cambia en cada carga. Las luces se encienden una a una al llegar al final. Sin etiquetas y sin números.
5. **Sector reservado.** Cuando la sección activa es Confidencialidad, un arco de la lente se cierra y ese sector del haz se atenúa. Es la forma visual de decir que hay trabajo que no se publica.

El post-proceso es como máximo una pasada de resplandor a media resolución. Sin bloom a resolución completa.

### Dónde está la lente

- En el hero de escritorio la lente es grande y ocupa el hueco a la derecha de «Diaz» y de la declaración (el disco cabe entre el 60 % y el 85 % del ancho). El centro no puede volver al 62 % del ancho: ahí el disco cruza la «o». El PR 8 lo arrinconó al 91 % con radio 0,112. El PR 9 lo agranda (centro cerca del 73 % del ancho y del 64 % del alto, radio 0,22 de la altura) y lo baja lo justo para que el haz, que en el hero apunta hacia arriba, se apague antes de las letras. El núcleo brillante no tapa los trazos del `h1` ni de la declaración. En 390 px el disco queda en la banda entre el HUD y el nombre, y al final de la página baja a una franja libre donde se ve el horizonte.
- Al bajar, la lente se reduce y se aparta hacia el lado para dejar la columna.
- En móvil ocupa el tercio superior del hero y después se reduce. El haz recorre la lente, no toda la pantalla.
- El canvas es fijo, va entre dos capas de texto, `aria-hidden="true"`, sin eventos de puntero, y después del contenido en el DOM. La frase de apertura y el nombre pueden pasar por detrás de la lente, con un parallax de CSS. El cuerpo de lectura va por delante, sobre noche sólida.

### Coreografía del haz

- La sección activa la marca un `IntersectionObserver`. El rumbo objetivo es el de esa sección.
- El ángulo se suaviza con un resorte crítico, sin rebote, con tope de velocidad para que no se sienta nervioso.
- El cruce entre secciones dura de 700 a 1 200 ms según la distancia angular. Nunca gira más de una vuelta.
- Con `prefers-reduced-motion`, sin JS, con ahorro de datos o con «Movimiento [OFF]», el haz no viaja. Hay una pose fija por sección.
- Al enfocar o pasar el puntero por una capa del stack, se enciende el anillo que le corresponde. Los cuatro anillos de contenido son cuatro de los nueve. El PR 8 los confirma: anillo 2 móvil, 4 web, 6 datos, 8 infraestructura. El centro y el borde siguen siendo estructura de la lente. Si la lectura falla, se cambian los índices, no se añade otra geometría.

### Las cuatro capas, en orden de entrega

| Anillo | Capa | Hecho confirmado |
| --- | --- | --- |
| 2 | Móvil | Flutter y Dart |
| 4 | Web | React y el ecosistema TypeScript |
| 6 | Datos | PostgreSQL |
| 8 | Infraestructura | Docker |

Sin barras de porcentaje, sin muro de logos, sin tecnologías que no estén en `docs/insumos.md`.

## Intro: «Encendido del fanal»

Ceremonia breve, y un recurso real de carga. No es un spinner.

Aparece solo en la primera visita. No aparece sin JS, con movimiento reducido, con ahorro de datos, ni para rastreadores. Se puede repetir desde el pie («Ver la intro otra vez») y con `?intro=1`. El HTML completo ya está debajo. Un temporizador de 6 s la retira si algo falla. Mientras está activa, el contenido lleva `inert`.

Qué se ve, sobre `--abismo`:

- Nueve anillos en SVG, apagados. Se encienden de dentro hacia afuera, un anillo por cada once por ciento, aproximadamente.
- Abajo a la izquierda, en Martian Mono, mayúsculas, interletrado ancho: «ENCENDIENDO». En inglés, «LIGHTING UP».
- Abajo a la derecha, un contador de 000 a 100.
- Entre ambos, una escala de regla náutica: una marca larga cada diez. Las marcas se encienden con un pequeño retraso y se quedan encendidas. No parpadean.
- Al cien por ciento, un solo barrido de luz cruza en unos 500 ms, la lente queda encendida y un `clip-path` circular crece desde el centro durante unos 700 ms. El hero ya está compuesto debajo.

Duración típica: 1,4 a 2,8 s. Mínimo visible: 1,4 s en escritorio y 1,0 s en móvil. Máximo: 4,5 s, y después entra la página aunque falte la escena. La escena aparece luego, con un fundido.

El progreso es el peso real de un manifiesto de recursos críticos generado en el build: fuentes del hero, CSS, JS del shell, imagen de nivel 0 y, solo si el nivel es 2 o 3 y la conexión no es lenta, el chunk de la escena. El contador no retrocede y no salta más de 12 puntos por cuadro.

«Saltar intro» («Skip intro») es visible desde los 400 ms y es el primero en el orden de foco. También Esc, Enter, Espacio, y un toque después de los 600 ms. Una región `role="status"` anuncia solo 25, 50, 75 y 100. Ninguna secuencia flashea más de tres veces por segundo. El barrido es un solo evento.

En las visitas siguientes no hay intro. El hero entra en 700 ms como máximo, con opacidad y `transform`. El eje de ancho del nombre solo se anima si el cuadro de layout ya es el ancho final, de modo que no haya salto. Si eso no se puede garantizar, el nombre usa solo `transform` y opacidad.

El LCP se mide con la intro y sin ella. Si la intro se pasa del presupuesto, se acorta la intro.

## Mapa de secciones

El haz señala la sección activa. Los rumbos son etiquetas de interfaz, en grados, repartidas por igual entre las secciones que el build sí renderiza. Empiezan en 000 en el hero. No son datos de una brújula real. Si la bitácora no se renderiza, no se reserva un grado vacío: se reparte de nuevo el círculo. El formato es tres dígitos y el signo de grado, con cifras tabulares: «RUMBO 000°».

El orden:

1. **Cabecera.** HUD. No es una sección de lectura y no consume un rumbo.
2. **Hero.** «Mauricio Diaz». «Ingeniero de producto». Una línea factual: software a medida, consultoría y agentes de IA, para clientes de cualquier país. Un CTA: «Escribir por WhatsApp». Debajo, «Busca proyectos y consultoría.» La escena ocupa la pantalla. No hay segundo botón.
3. **Declaración.** Una frase grande, factual, que puede pasar por detrás de la lente. El borrador está en `docs/pendientes.md`. No se publica hasta el visto bueno.
4. **Qué resuelvo.** Los tres servicios confirmados, como problema y resultado, sin cifras. Tres bloques de medida distinta: el de software a medida es el largo y nombra las cuatro capas; consultoría y agentes de IA son más cortos y no comparten caja, ícono ni alto. No es un triplete de tarjetas.
5. **Cómo trabajo.** Un texto corto: Mau diseña y construye, ofrece servicios con agentes de IA, y la responsabilidad del resultado es suya, con revisión humana. Sin diagrama de equipo y sin feed.
6. **Stack por capa.** Los cuatro anillos, en el orden de la tabla de arriba.
7. **Formación.** BTP en Informática y el certificado de un año. Conocimientos sólidos de backend, bases de datos y frontend. Sin nombres de escuela.
8. **Confidencialidad, «Sector reservado».** No hay casos, ni clientes, ni testimonios, ni métricas. El trabajo de encargo está en repositorios privados bajo acuerdos de confidencialidad. El haz atenúa un sector.
9. **Bitácora.** Solo si el build lee entradas reales de repos públicos de `github.com/cotitohn`. El brief nombra, como mínimo existente hoy, `cotitohn/demos-locales` y `cotitohn/cotitohn.github.io`. Fecha larga en el idioma de la página, nombre del repo, mensaje del último commit público y enlace. La página dice que no son casos de clientes. Si la API no responde, se usa el último caché guardado en el repo. Si no hay caché, no hay sección. Sin entradas, no hay sección.
10. **Preguntas frecuentes.** Las seis de la v1, como base provisional, adaptadas. Mismo texto que el JSON-LD. Lista y estado en `docs/pendientes.md`.
11. **Datos rápidos.** Los hechos de `docs/insumos.md`, con fecha de actualización visible.
12. **Contacto.** WhatsApp +504 3395-7261, el enlace `wa.me` con el mensaje prellenado, y la aclaración de que no hay correo, formulario ni horario publicados. Aquí el horizonte ya tiene las luces encendidas.
13. **Pie.** LinkedIn y GitHub con `rel="me"`. Enlace al portafolio del estudio, `https://cotitohn.github.io/`. Selector de idioma. Fecha de actualización. Créditos de las fuentes y sus licencias. Nota de que el monograma se genera en el build y de que no hay retrato. «Ver la intro otra vez». Durante la revisión: «Versión 3 en revisión. La página pública canónica hoy es https://cotitohn.github.io/mauricio-diaz/.»

No hay blog, ni newsletter, ni chat, ni una aplicación embebida. Lo que no esté en `docs/insumos.md` y en `docs/perfiles.md` no se muestra, y no deja un botón vacío.

### Composición del hero

El nombre es la imagen. Va alineado a la columna de lectura, no al centro de la ventana. Debajo, el oficio y la línea factual, en Familjen Grotesk, a una medida corta. El CTA es una placa rectangular de `--luz` con texto `--abismo`, alineada a la izquierda, con radio de 2 px. No es una píldora. No hay botón secundario, ni etiqueta de «nuevo», ni fila de logos.

En móvil el orden es: lente en el tercio superior, después el nombre, la línea y la placa. La placa cabe en el ancho y el objetivo táctil mide al menos 44 × 44 px.

## HUD

Marco de texto. Cuatro esquinas en escritorio. Sin bisel, sin cristal, sin scanlines. Martian Mono, mayúsculas, interletrado de 0,12 em, `font-variant-numeric: tabular-nums`. Todo valor es un dato real o un estado de control. Código: `src/components/Hud.astro`, `src/styles/hud.css`, `src/scripts/shell.ts`.

| Posición | Qué dice | Origen real |
| --- | --- | --- |
| Arriba izquierda | «MD» y «Ingeniero de producto», enlace al inicio | `copy.jobTitle` y nombre en `docs/insumos.md`; enlace a `/es/` o `/en/` (`Hud.astro`) |
| Arriba centro | «RUMBO 000°» y el nombre de la sección activa | Grados en `src/lib/bearings.ts`; activo vía `IntersectionObserver` en `src/scripts/shell.ts` |
| Arriba derecha | «ES / EN» y «Movimiento [ON/OFF]» | Enlaces `/es/` y `/en/`; `localStorage` `fanal-motion` + clase `html.motion-off`. Sin bandera |
| Abajo izquierda | «HN 15:37:12 UTC-6» | `shell.ts` + `America/Tegucigalpa`, 1 s, pestaña visible. Sin JS: `BUILD` + `facts.buildTimeHn` (`prebuild.mjs`) |
| Abajo centro | «BUILD 2026-12-01» y commit corto enlazado | `facts.generatedAt` y `facts.commitShort` en `prebuild.mjs`. Sin commit, solo fecha |
| Abajo derecha | «ÓPTICA: ESTÁTICA» y «Sonido [OFF/ON]» | `copy.header.opticStatic` (nivel 0); sonido en `localStorage` `fanal-sound`, sin audio cargado en PR 5 |

No hay FPS en producción. Solo con `?debug`, y solo en el build de revisión. No hay latencia, ni agentes activos, ni contador de visitas, ni telemetría inventada.

En móvil el HUD se reduce a dos líneas: la hora de Honduras y el rumbo. El resto de las celdas pasa al pie.

«Guardia» es el nombre accesible de la navegación de rumbos, no una sección nueva y no una marca. En inglés, «Watch».

### Etiquetas del aparato

Confirmadas por el brief, o tomadas de la v1 en inglés donde ya están publicadas. El inglés de toda la página sigue pendiente de revisor humano.

| Español | Inglés | Estado |
| --- | --- | --- |
| Rumbo | Bearing | Dado por el brief |
| Sector reservado | Reserved sector | Dado por el brief |
| Guardia | Watch | Dado por el brief |
| Encendiendo | Lighting up | Dado por el brief |
| Saltar intro | Skip intro | Dado por el brief |
| Escribir por WhatsApp | Message on WhatsApp | El inglés es el de la v1 publicada el 1 dic 2026 en `/en/` |
| Movimiento [ON/OFF] | Motion [ON/OFF] | Propuesta, pendiente de revisor |
| Sonido [OFF/ON] | Sound [OFF/ON] | Propuesta, pendiente de revisor |
| Óptica | Optic | Propuesta, pendiente de revisor |
| Estática | Still | Propuesta, pendiente de revisor |
| Ver la intro otra vez | Watch the intro again | Propuesta, pendiente de revisor |

El mensaje que abre WhatsApp no se reescribe. En español: «Hola Mauricio Diaz, quiero hablar de un proyecto o de consultoría.» En inglés: «Hello Mauricio Diaz, I want to talk about a project or consulting.»

## Sistema visual

No hay logo ni fotos de los que extraer una paleta. Los OKLCH los fija el brief, sección 9.2, como noche de mar y luz de lámpara. Se adoptan tal cual. Si más adelante llega un retrato, recolorear la v3 es otro encargo.

### Color

```css
:root {
  color-scheme: dark;
  --abismo: oklch(0.15 0.025 250);       /* fondo */
  --superficie: oklch(0.19 0.028 250);   /* plano elevado, poco */
  --hueso: oklch(0.93 0.012 95);         /* texto */
  --secundario: oklch(0.74 0.02 240);    /* texto secundario */
  --hud: oklch(0.68 0.025 240);          /* marco */
  --luz: oklch(0.97 0.035 88);           /* haz, CTA, foco */
  --theme-color: oklch(0.15 0.025 250);
}
```

No existe `--accent`. Los rojos, verdes y azules de la dispersión no tienen variable de CSS, para que no puedan pintarse en un botón. Viven en el shader.

Contraste calculado el 1 de diciembre de 2026 con la conversión OKLab de CSS Color 4 (blanco sobre negro da 21:1 en la misma función). Es un cálculo sobre color plano, no un píxel renderizado. El PR de QA lo vuelve a medir sobre capturas.

| Par | Relación | AA texto normal (4,5:1) |
| --- | --- | --- |
| Hueso sobre abismo | 16,01:1 | Pasa |
| Hueso sobre superficie | 15,03:1 | Pasa |
| Secundario sobre abismo | 8,56:1 | Pasa |
| HUD sobre abismo | 6,86:1 | Pasa |
| Abismo sobre luz (el CTA) | 18,04:1 | Pasa |
| Hueso sobre luz, sin escuadra | 1,13:1 | Falla |

El haz a plena intensidad no puede ser el fondo de un párrafo ni del HUD. La columna de lectura y las celdas del HUD van sobre abismo sólido. Una gasa translúcida no sirve de atajo: con el abismo al 85 % de opacidad sobre la luz, el hueso apenas llega a 4,50:1 y el secundario se queda en 2,41:1. Si en una captura el haz cruza un texto, se mueve la lente o se tapa esa zona con abismo sólido. No se aclara el token y no se baja el criterio.

El foco es un anillo de 2 px en `--luz`, con 2 px de desplazamiento. Nunca es solo un cambio de color.

`theme-color` es el abismo. No hay modo claro en esta versión: la v1 ya es la lectura clara. Si Mau lo pide, es otro encargo.

### Tipografía

Tres roles. Ninguna es Inter, Roboto, Arial, una fuente del sistema, ni una familia de Fontshare (Fontshare no permite redistribuir en un repo público). Ninguna es de la v1 (Bricolage Grotesque, Newsreader, IBM Plex Mono) ni de la v2 (Fraunces, Recursive, Fragment Mono). No hay serif condensada de alto contraste: Instrument Serif y Gloock se evaluaron y se descartan, porque acercarían la frase grande a la voz de Arc y añadirían una cuarta familia.

| Rol | Familia | Por qué | Ejes que se embarcan | Licencia |
| --- | --- | --- | --- | --- |
| Display | Anybody, Tyler Finck, The Anybody Project Authors | El eje de ancho es el encendido: el nombre pasa de un ancho contenido a un ancho abierto cuando la lámpara arranca. Sigue siendo una grotesca, no una serif de contrapunzón fino | `wdth` 90–130, `wght` 560–760. Solo romana | SIL OFL 1.1. Copyright 2020. https://github.com/Etcetera-Type-Co/Anybody |
| Texto | Familjen Grotesk, Familjen STHLM AB | Grotesca algo cuadrada, serena, legible en párrafo. Un solo peso: la jerarquía se hace con tamaño y con color, y así cabe en el presupuesto | Estática, `wght` 500. Solo romana | SIL OFL 1.1. Copyright 2021. https://github.com/Familjen-Sthlm/Familjen-Grotesk |
| Mono | Martian Mono, Roman Shamin y Evil Martians | Mono mecánica, ancha, distinta de IBM Plex Mono y de Fragment Mono. Solo HUD, etiquetas y fechas de la bitácora | Estática, `wdth` 100, `wght` 450 | SIL OFL 1.1. Copyright 2020. https://github.com/evilmartians/mono |

El subconjunto es Unicode U+0020–007E y U+00A0–00FF (incluye ñ, tildes, ¿ y ¡). `font-display: swap`. Se precarga solo Anybody. Los archivos entran en el PR del sistema visual, generados desde los TTF de `google/fonts` (rama `main` leída el 1 dic 2026; los commits que METADATA.pb citaba ese día: Anybody `fe7b55cf9d1563348ad95ac8e05f43b81a420c31`, Familjen Grotesk `de7dfe09f6014e43bfad3724ac4a07b95972763c`, Martian Mono `17865aac562a1a800888de6604f7251f135cf3b5`). Junto a cada archivo va su `OFL.txt`. El pie acredita las tres familias.

Peso medido ese día con fontTools 4.69.1, woff2, sobre esos TTF, con el subconjunto de arriba:

| Archivo previsto | Bytes | KB |
| --- | ---: | ---: |
| Anybody, ejes limitados | 70 680 | 69,0 |
| Familjen Grotesk, estática 500 | 20 488 | 20,0 |
| Martian Mono, estática | 17 464 | 17,1 |
| Suma | 108 632 | 106,1 |

El tope es 120 KB. Hay margen, y el PR visual vuelve a medir los archivos que se suban. Si la suma se pasa, Anybody se embarca estática en el ancho encendido (`wdth` 120, `wght` 650: 20 208 bytes en la misma medición) y el eje no se anima. La interacción firma sigue siendo el haz, que no depende de la fuente.

Escala. El nombre usa el mínimo que pide el brief.

```css
:root {
  --tipo-nombre: clamp(3.25rem, 13vw, 12rem);   /* Anybody, interlineado 0.86 */
  --tipo-frase: clamp(1.75rem, 4.2vw, 3.5rem);  /* declaración, interlineado 1.05 */
  --tipo-titulo: clamp(1.35rem, 2vw, 1.85rem);
  --tipo-cuerpo: clamp(1.0625rem, 0.2vw + 1rem, 1.25rem); /* 17 a 20 px */
  --tipo-hud: 0.6875rem;
  --medida: 66ch;          /* dentro de 60 a 72 */
  --interlineado: 1.55;    /* dentro de 1,5 a 1,6 */
  --tracking-hud: 0.12em;  /* dentro de 0,08 a 0,14 */
}
```

El cuadro de layout del nombre es el ancho final (`wdth` 125). La animación del eje no puede cambiar los saltos de línea. El tracking del nombre es −0,03 em.

### Espacio, radio y ritmo

La unidad es la marca de la regla, no la escala por defecto de un kit de componentes.

```css
:root {
  --marca: 4px;
  --paso-1: 8px;
  --paso-2: 12px;
  --paso-3: 20px;
  --paso-4: 32px;
  --paso-5: 52px;
  --paso-6: 84px;
  --paso-7: 136px;
  --margen: clamp(1.25rem, 4vw, 3.5rem);
  --radio-lente: 50%;   /* solo la óptica y el clip de la intro */
  --radio-placa: 2px;   /* CTA y saltar. No es una píldora */
}
```

No hay radio de tarjeta, ni borde de 1 px en todo el documento, ni sombra de color. La única retícula fina es la escala de rumbo.

### Movimiento

```css
:root {
  --d-140: 140ms;
  --d-220: 220ms;
  --d-380: 380ms;
  --d-700: 700ms;
  --d-1200: 1200ms;
  --e-salida: cubic-bezier(.2, .8, .2, 1);
  --e-lampara: cubic-bezier(.65, 0, .35, 1);
}
```

Se animan `transform`, `opacity`, `clip-path` y un `filter` puntual. No se animan `width`, `height`, `top` ni `left`. Los controles terminan en 220 ms o menos, desde `scale(0.95)` y opacidad 0, con el origen en el disparador. Las acciones de teclado frecuentes no se animan.

Los revelados de texto, si se hacen, usan `clip-path: inset()` y `animation-timeline: view()` dentro de `@supports`. Sin soporte, el texto está visible desde el inicio. El contenido no espera a una animación.

El rebote (0,1 a 0,2) solo cabe en un gesto que se puede interrumpir, como el destello que sigue al puntero. El haz no rebota.

Un solo director para la intro y el hero. CSS y WAAPI primero. GSAP no entra por defecto; la condición está en la lista de bibliotecas. Sin Lenis: el scroll es el del navegador.

`prefers-reduced-motion: reduce` y «Movimiento [OFF]» hacen lo mismo: sin intro, sin viaje del haz, sin parallax, sin bucles, contenido visible, escena en nivel 0.

### Sonido

Apagado por defecto. No se carga audio hasta que el visitante enciende «Sonido». Entonces se crea un `AudioContext` y se sintetiza todo: un zumbido grave muy bajo y un clic suave al cambiar de rumbo. Cero archivos. Volumen bajo, con fundido. Se silencia al ocultar la pestaña. Nunca suena solo, ni en la intro. El sonido no aporta un dato que no esté ya en pantalla. Presupuesto: 4 KB gzip o menos, cargado solo al activar. Si Mau decide quitar el interruptor, se quita el interruptor y el código. Hasta esa decisión, existe y nace apagado.

## Navegación y microinteracciones

### Rumbo

En escritorio, una escala vertical fija, una marca por sección, la activa en `--luz`. Cada marca es un enlace con ancla. Flecha izquierda y flecha derecha, o `J` y `K`, van a la sección anterior o siguiente, con el desplazamiento suave del navegador, e instantáneo si el movimiento está reducido. `Enter` activa el elemento enfocado. `Esc` cierra un panel. Hay una ayuda breve de teclas, visible y en color HUD, solo en escritorio. La rueda y el scroll no se secuestran.

En móvil, un botón «Rumbo» abajo a la derecha abre una hoja con la lista. Objetivos de al menos 44 × 44 px. Sin gestos ocultos.

El orden de foco es el orden visual. Hay «Saltar al contenido». Cada sección es un `section` con `aria-labelledby`.

### Entre idiomas

`@view-transition { navigation: auto; }` entre `/es/` y `/en/`. La lente se reenfoca: desenfoque de 0 a 6 px y escala de 1,02 a 1, en unos 380 ms. Sin soporte, el cambio es instantáneo. No hay SPA ni router de cliente. Dentro de la página, el movimiento es el del scroll y el del haz. No hay una transición a pantalla completa que tape la lectura.

La raíz es el selector de idioma. No hay redirección por idioma del navegador.

### Puntero

Solo con `@media (hover: hover) and (pointer: fine)`. El cursor del sistema se queda. Se suma un destello radial, `mix-blend-mode: soft-light`, opacidad baja, que sigue al puntero con resorte. Se apaga con movimiento reducido. El CTA se desplaza como máximo 6 px dentro de un radio de 24 px. El subrayado de un enlace se dibuja como una marca de regla, en 220 ms o menos. El foco de teclado reproduce esos estados. En táctil no hay destello, ni imán, ni cursor distinto. Todo se puede hacer con teclado.

Al enfocar una capa del stack se enciende su anillo, igual que con el puntero.

## Móvil, accesibilidad y rendimiento

Los números de esta sección son los del brief, sección 11, y son más estrictos que el suelo de la Guía anti-slop (LCP 2,5 s, INP 200 ms, CLS 0,1). Manda el brief. Si una cifra no se cumple, se simplifica la escena. No se relaja la cifra.

### Móvil

Columna única. Lente en el tercio superior del hero. HUD de dos líneas. Hoja «Rumbo». Sin destello, sin sonido de entrada. DPR de la escena como máximo 1,25. Se prueba en 360 × 800, 390 × 844, 412 × 915 y una tableta, además de 1440 × 900 y 1920 × 1080.

### Accesibilidad

WCAG 2.2 AA. El texto, los enlaces y los datos están en el HTML. El canvas y la intro son decorativos y quedan fuera de las tecnologías de asistencia. Un solo `h1`. `header`, `nav`, `main`, `section`, `footer`. `html lang` en `es` o `en`, con `hreflang`. Foco visible. Sin trampa de foco. Sin parpadeo por encima de tres destellos por segundo. El movimiento no esencial se puede apagar.

La prueba con axe, Lighthouse, teclado y un lector de pantalla (VoiceOver o NVDA) se documenta en `docs/qa.md` en el PR de cierre. Lo que no se pueda probar en un dispositivo real se declara en ese PR. Este PR no afirma haberlo hecho.

### Presupuesto de la página

Medición, cuando exista la página: emulación móvil, CPU 4×, Slow 4G, Lighthouse móvil, con intro y sin intro, y con cada nivel forzado. El protocolo y la tabla vacía de resultados están en `docs/gpu.md`.

| Métrica | Móvil | Escritorio |
| --- | --- | --- |
| LCP, percentil 75 de laboratorio | ≤ 2,0 s | ≤ 1,5 s |
| INP | ≤ 150 ms | ≤ 120 ms |
| CLS | ≤ 0,02 | ≤ 0,02 |
| TBT en Lighthouse móvil | ≤ 150 ms | no aplica |
| Lighthouse rendimiento | ≥ 90, meta 95 o más | ≥ 95 |
| Lighthouse accesibilidad y buenas prácticas | ≥ 95 | ≥ 95 |
| Lighthouse SEO | 100, y el `noindex` se documenta | 100 |
| JS inicial del shell | ≤ 45 KB gzip | ≤ 45 KB gzip |
| Primera carga, antes de la escena | ≤ 600 KB | ≤ 700 KB |
| Con la escena cargada | ≤ 1,3 MB | ≤ 1,8 MB |
| Fuentes | ≤ 120 KB | ≤ 120 KB |
| FPS de la escena | ≥ 30 en nivel 2 | ≥ 55 en nivel 3 |
| Memoria de GPU estimada | < 150 MB | < 400 MB |
| Tareas largas tras la intro | 0 | 0 |

INP con la escena activa: ≤ 150 ms, que es el mismo tope móvil de la tabla. El brief, en la sección 5.6, pide además que la escena no deje tareas largas de más de 50 ms tras la intro.

## La interacción firma

**El giro del fanal.**

Con el scroll, el haz gira hacia el rumbo de la sección activa. Con el puntero fino, la lente se inclina unos grados y el haz se desvía un poco, como si alguien tocara la lámpara. Eso es todo el gesto memorable. La intro, el HUD, el destello y el sonido, si está encendido, están a su servicio y no compiten con él.

Sin movimiento, el haz está ya apuntando. La sección se entiende igual.

## Anti-clichés de segunda generación

Evidencia de decisión en este PR. La evidencia visual (capturas) se completa en el PR de cierre. Hasta entonces, ninguna fila se da por cerrada en pantalla.

| Cliché | Cómo lo evita esta dirección |
| --- | --- |
| Casi negro con un único acento ácido, bermellón o ámbar | La interfaz es tonal: abismo, hueso, grises fríos de matiz 240 a 250. No hay token de acento. El color saturado solo sale de la dispersión dentro de la lente |
| Fondo crema, serif y botón terracota | Es la familia de la v1. Aquí la superficie es noche de mar y el botón es una placa de luz cálida, sin serif |
| Periódico de filetes de 1 px y radio cero, sin relación con la marca | La única escala fina es la regla de rumbo, que sale de la óptica. El CTA tiene 2 px de radio. No hay filetes en cada bloque |
| Degradados azul-púrpura, tarjetas anidadas, neón, bento, terminal falsa, glassmorphism, blobs, píldoras, emojis como íconos, ruido global | No están en el sistema. El grano, si el shader lo usa, vive dentro de la luz |
| Scroll secuestrado | El scroll es el nativo. Lenis no se usa |
| Prueba de cambiar el nombre | Hecha a nivel de concepto, en la sección de intercambio. Se repite sobre el hero maquetado |
| Los diez señales de la Guía anti-slop | Checklist de abajo, por completar con evidencia en el PR final |

## Checklist anti-slop

Por completar en el PR de cierre, con capturas. Aquí solo está la decisión que deberá sostener cada fila. Ninguna se marca como hecha.

| # | Señal | Decisión de este PR | Evidencia visual |
| --- | --- | --- | --- |
| 1 | Degradado índigo-violeta, glow, orbes, blobs | Paleta tonal del brief. Sin glow detrás de bloques | Pendiente |
| 2 | Inter, Roboto, Arial o fuente del sistema como principal | Anybody, Familjen Grotesk, Martian Mono, autoalojadas | Pendiente |
| 3 | Hero centrado con píldora y dos botones | Nombre a la columna, un solo CTA, placa rectangular | Pendiente |
| 4 | Tres tarjetas iguales con ícono | Tres bloques de medida distinta, sin íconos | Pendiente |
| 5 | Glassmorphism decorativo y oscuro de plantilla | Noche de mar por la lámpara. Sin vidrio de interfaz. El único vidrio es la lente | Pendiente |
| 6 | Emojis o íconos de línea como interfaz | Sin emojis. Sin set de íconos. Las marcas son la regla | Pendiente |
| 7 | Defaults de shadcn o de Tailwind | Tokens propios de color, tipo, espacio y radio. Sin kit de componentes | Pendiente |
| 8 | Etiquetas en mayúsculas sobre cada título, 01/02/03 sin secuencia, el mismo fade en todo | Las mayúsculas mono son el HUD. Los rumbos son la navegación real, no una numeración de adorno. El movimiento tiene dos curvas y cinco duraciones | Pendiente |
| 9 | Copy genérico, cifras o testimonios inventados | Cada frase apunta a `docs/insumos.md`. Los borradores están en pendientes | Pendiente |
| 10 | Prueba de intercambio fallida | Pasa en concepto contra Arc, v1, v2 y otro nombre. Falta el hero maquetado | Pendiente |

## Bibliotecas propuestas

Ninguna está instalada. No hay `package.json` en este PR. Versiones leídas en npm el 1 de diciembre de 2026. Se fijan exactas cuando se instalen, y si el ecosistema de Astro pidiera otra versión de TypeScript, se anota en ese PR.

| Pieza | Versión | Licencia | Cuándo | Papel |
| --- | --- | --- | --- | --- |
| astro | 7.4.14 | MIT | PR 2 | Salida estática. Node `>=22.23.4`, según `engines` de esa versión |
| typescript | 7.0.2 | Apache-2.0 | PR 2 | El brief pide TypeScript |
| three | 0.187.0 | MIT | PR de la escena | `exports` `./webgpu` y `./tsl` confirmados en el `package.json` de esa versión, el 1 dic 2026. Un solo chunk diferido. Si pasa de 350 KB gzip, se sustituye por WebGPU crudo y un respaldo WebGL 2 propio, con la medición en `docs/gpu.md` |
| playwright | 1.65.2 | Apache-2.0 | PR de QA, y el script que genere el nivel 0 | Capturas y, si el CI tiene GPU, el póster |
| gsap | 3.15.1 | Licencia estándar sin cargo, https://gsap.com/standard-license | No entra por defecto | Solo si CSS y WAAPI no alcanzan la intro, con el peso medido y escrito aquí. ScrollTrigger y SplitText no son el plan |

No entran: React, Vue, Svelte, React Three Fiber, Lenis, un CDN de fuentes, analítica, y cualquier dependencia sin mantenimiento o con licencia incompatible. El shell (intro, HUD, navegación, detección) es JavaScript pequeño, sin framework de interfaz.

## Nivel de ambición

La Guía anti-slop pone el nivel B como defecto (CSS, View Transitions, GSAP). El brief v3, aprobado por Mau, autoriza la escena WebGPU y esa autorización manda sobre ese punto. El nivel de esta v3 es una escena procedural con los respaldos de `docs/gpu.md`. Los presupuestos de rendimiento y de accesibilidad siguen siendo bloqueantes, en las cifras de arriba, que son más estrictas que las de la guía.

## Monograma

Mientras no haya retrato: las letras M y D en Anybody, en el ancho encendido, sobre un solo anillo, hueso sobre abismo. Se genera en el build. Sin ámbar, sin cotas de plano, sin semilla decorativa que lo haga parecer el de la v1 o el de la v2. No es el logo de CotitoHN. El estudio se nombra con el texto ya publicado: «CotitoHN Autonomous Digital Studio».
