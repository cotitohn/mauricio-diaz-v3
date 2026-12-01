# Awwwards

Borrador. Nada enviado, nada pagado, nadie contactado. Si alguna vez se envía, lo decide y lo hace Mauricio Diaz con su cuenta. Este documento no promete una mención, un premio ni una puntuación.

## Salvedad

La v3 vive en un subdirectorio de GitHub Pages, https://cotitohn.github.io/mauricio-diaz-v3/, y cada HTML lleva `noindex, follow` mientras Mau no elija la canónica. Un sitio en subdirectorio, con `noindex`, no es lo ideal para una inscripción. Un dominio propio y la elección de una sola página canónica serían previos. Esa decisión es de Mau, y está en `docs/pendientes.md`.

## Qué se confirmó en la página oficial

Leído el 1 de diciembre de 2026 en https://www.awwwards.com/about-evaluation/ y en https://www.awwwards.com/developer-award/.

| Dato | Qué dice la página |
| --- | --- |
| Diseño | 40 % |
| Usabilidad | 30 % |
| Creatividad | 20 % |
| Contenido | 10 % |
| Mención honorífica | Sitios con 6,5 o más del jurado. La misma página dice que la puntuación del jurado solo se ve si el sitio gana Sitio del Día |
| Developer Award | Los Sitio del Día pasan a un jurado de desarrollo. Si la nota supera 7, reciben el premio |
| Envío | Lo revisa el equipo de Awwwards antes de mandarlo al jurado. Puede tardar, y el voto dura 5 días |

La página del Developer Award, en el texto recuperado ese día, no enumera los seis ejes técnicos. El brief los resume así: legibilidad para buscadores, movimiento, accesibilidad, velocidad, comportamiento responsive y marcado. Se confirman contra la guía de desarrolladores antes de dar este documento por cerrado, en el PR de QA. Hasta entonces quedan como resumen del brief, no como cita verificada.

## Por criterio

Huecos. Se rellenan con evidencia cuando la página exista. No antes.

### Diseño (40 %)

Sistema tipográfico y de color: decidido en `docs/diseno.md`. Falta la maqueta en cada punto de quiebre.

| Estado o punto de quiebre | Captura |
| --- | --- |
| Hero, 1440 × 900 | Pendiente |
| Hero, 390 × 844 | Pendiente |
| Intro al 0, 25, 50, 75 y 100 % | Pendiente |
| Sector reservado | Pendiente |
| Cada nivel gráfico, 0 a 3 | Pendiente |
| 404 | Pendiente |
| Foco de teclado | Pendiente |

### Usabilidad (30 %)

Orientarse en unos segundos, intro saltable y solo la primera vez, teclado, un solo CTA, móvil propio, movimiento reducido. Falta la página.

Prueba rápida con 3 personas ajenas: no hecha. Cuando se haga, se anota lo observado, no una nota inventada.

| Persona | Qué se le pidió | Qué ocurrió |
| --- | --- | --- |
| — | — | — |

### Creatividad (20 %)

La idea es el giro del fanal, con el sector reservado como la forma honesta de decir que hay trabajo que no se publica. Falta ejecutarlo. Ninguna decoración sin ese propósito.

### Contenido (10 %)

Copy real, tomado de `docs/insumos.md`. Sin lorem, sin cifras, sin clientes inventados. Los borradores están en `docs/pendientes.md` y no están aprobados. Microetiquetas en español y en inglés: la tabla está en `docs/diseno.md`; el inglés sigue pendiente de revisor.

### Premio de desarrollador

HTML semántico, SEO estático, GEO, animación con propiedades baratas y `@supports`, accesibilidad probada, rendimiento medido, responsive real, WebGPU con caída a WebGL 2 y a imagen estática. La evidencia va en el PR de cierre. Hoy no hay evidencia.

## Textos de inscripción

No se redactan todavía. Cuando la página exista, salen de los hechos de `docs/insumos.md`, en español y en inglés, y Mau los corrige. Un borrador anterior a la página inventaría el tono.

| Pieza | Estado |
| --- | --- |
| Descripción corta, español | Por redactar |
| Descripción corta, inglés | Por redactar, y pendiente de revisor |
| Descripción larga, español | Por redactar |
| Descripción larga, inglés | Por redactar, y pendiente de revisor |
| Créditos | El brief pide una línea honesta: diseño y desarrollo de Mauricio Diaz, con apoyo de agentes de IA y de FACTORY, redactada por Mau a su gusto. No se publica una versión de FACTORY como si fuera la suya |
| Tecnologías | Se listan cuando estén instaladas. La propuesta está en `docs/diseno.md`. No se adelanta un stack que el repo todavía no tiene |
| Clip de la intro y del giro del haz | No grabado |

## Lista previa al envío

Nada de esto está hecho. No se envía desde este repositorio.

- [ ] Mau decidió enviar, con su cuenta
- [ ] Hay dominio propio, o Mau acepta inscribir el subdirectorio a sabiendas
- [ ] La v3 es la canónica elegida y ya no lleva `noindex`, con un plan para la v1 y la v2
- [ ] `docs/diseno.md` tiene el checklist anti-slop cerrado con capturas
- [ ] `docs/qa.md` tiene Lighthouse, axe, teclado y lector de pantalla
- [ ] `docs/gpu.md` tiene mediciones por nivel
- [ ] Los textos de arriba están escritos y revisados
- [ ] El clip está grabado
- [ ] Los seis ejes del jurado de desarrollo se confirmaron en la guía oficial
