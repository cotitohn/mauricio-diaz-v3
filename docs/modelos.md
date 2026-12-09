# Modelos

Excepción de costo de la sección 15 del brief. Mau la autorizó el 1 de diciembre de 2026, según el brief, y vale solo para esta v3.

Cubre tres tareas, y ninguna más:

1. El diseño del concepto y de los tokens (`docs/diseno.md`).
2. El shader y la arquitectura de la escena.
3. La QA final: diseño, rendimiento, accesibilidad y el brief de Awwwards.

Si un modelo de Fable está disponible en el entorno, se usa en esas tres tareas. Si no lo está, se usa el modelo más potente disponible y se anota aquí cuál fue y por qué.

Todo lo demás (andamiaje de Astro, CI, copy a partir de hechos, SEO, `llms.txt`, imágenes, correcciones de CSS o de enlaces, documentación menor) va con el modelo económico. No se relanza un modelo potente para corregir un texto o un estilo.

Siguen los encargos chicos y un PR por cambio. Antes de cada lanzamiento potente, un aviso de una línea a Goji, con el modelo y el para qué. Al hacer merge, se deja de vigilar el agente terminado.

La excepción no se hereda. Termina con el PR de cierre aprobado o con una cancelación de Mau. No autoriza una v4, ni un cambio posterior de la v1, de la v2 o de la v3 ya elegida.

**Estado (PR 12b, 2026-12-09):** la excepción de modelos del brief §15 se declara **cerrada** con el merge del PR de cierre. Los trabajos potentes ya ejecutados (diseño, shader/arquitectura, QA medida en 12a) quedan registrados abajo; el cierre 12b es documentación y una corrección menor de accesibilidad con modelo económico.

## Registro

| Fecha | Tarea | Modelo | Motivo | PR |
| --- | --- | --- | --- | --- |
| 2026-12-01 | PR 1, documentos y diseño | Grok 4.7 | Excepción §15 punto 1 (concepto y tokens). Fable no disponible en el entorno: Cursor exige comprar créditos para modelos no Grok, y comprar no está autorizado | https://github.com/cotitohn/mauricio-diaz-v3/pull/1 |
| 2026-12-01 | PR 2, andamiaje, CI, despliegue y noindex | Composer 2.5 | Modelo económico (§15 y §16.2) | https://github.com/cotitohn/mauricio-diaz-v3/pull/2 |
| 2026-12-01 | PR 3, contenido, i18n, SEO y GEO sin JS | Composer 2.5 | Modelo económico (§15 y §16.3) | https://github.com/cotitohn/mauricio-diaz-v3/pull/3 |
| 2026-12-09 | PR 4, sistema visual estático (tipo, color, layout, nivel 0, OG PNG, capturas) | Composer 2.5 | Modelo económico (§16.4). La revisión de diseño con modelo potente queda para la QA final (PR 12) | https://github.com/cotitohn/mauricio-diaz-v3/pull/6 |
| 2026-12-09 | PR 5, HUD, navegación Rumbo y transiciones de vista | Composer 2.5 | Modelo económico (§16.5) | https://github.com/cotitohn/mauricio-diaz-v3/pull/7 |
| 2026-12-09 | PR 6, intro «Encendido del fanal» | Composer 2.5 | Modelo económico (§16.6) | https://github.com/cotitohn/mauricio-diaz-v3/pull/8 |
| 2026-12-09 | PR 7, arquitectura de escena y detección de nivel | Grok 4.7 (reasoning high) | Excepción §15 punto 2 (arquitectura de la escena). Potente. Fable no está en el entorno de este encargo | https://github.com/cotitohn/mauricio-diaz-v3/pull/9 |
| 2026-12-09 | PR 8, shader de lente y haz | Grok 4.7 (reasoning high) | Excepción §15. Potente. Fable no está en el entorno de este encargo | https://github.com/cotitohn/mauricio-diaz-v3/pull/10 |
| 2026-12-09 | PR 12a, QA medido y correcciones conocidas | Composer 2.5 | Modelo económico (§16.12, primera mitad del cierre) | (este PR, rama `v3/qa`) |
| 2026-12-09 | PR 11, bitácora real del build | Composer 2.5 | Modelo económico (§16) | https://github.com/cotitohn/mauricio-diaz-v3/pull/13 |
| 2026-12-09 | PR 10, micro-interacciones, cursor y sonido opcional | Composer 2.5 | Modelo económico (§16.10) | https://github.com/cotitohn/mauricio-diaz-v3/pull/12 |
| 2026-12-09 | PR 9, motas con compute | Grok 4.7 (reasoning high) | Excepción §15. Potente. Fable no está en el entorno de este encargo | https://github.com/cotitohn/mauricio-diaz-v3/pull/11 |
| 2026-12-09 | PR 12b, cierre v3 (awwwards, §17, README, axe HUD) | Composer 2.5 | Modelo económico (§15: solo documentación y corrección a11y menor) | https://github.com/cotitohn/mauricio-diaz-v3/pull/15 |
