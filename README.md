# mauricio-diaz-v3

Landing personal de Mauricio Diaz, versión 3 («Fanal»).

URL de publicación: https://cotitohn.github.io/mauricio-diaz-v3/

El sitio se construye con Astro (salida estática) y se publica en la URL anterior al hacer merge en `main`, con GitHub Actions (`withastro/action` + `actions/deploy-pages`).

Estado: en revisión. Cada HTML se publica con `noindex, follow` hasta que Mauricio Diaz elija una sola página canónica entre la v1, la v2 y la v3. Mientras dure esa fase no se envía sitemap ni IndexNow. El pie y `llms.txt`, cuando existan, señalan como página pública canónica de hoy a https://cotitohn.github.io/mauricio-diaz/

La v1 (`cotitohn/mauricio-diaz`, https://cotitohn.github.io/mauricio-diaz/) y la v2 (`cotitohn/mauricio-diaz-v2`, https://cotitohn.github.io/mauricio-diaz-v2/) no se tocan. Tampoco el portafolio `cotitohn/cotitohn.github.io`. Cero commits, cero pull requests y cero issues en esos tres repositorios durante este encargo.

Andamiaje actual: selector de idioma en la raíz, homes mínimas en `/es/` y `/en/`, tokens en `src/styles/tokens.css`, fuentes OFL en `public/fonts/`. El contenido completo llega en el PR 3.

| Documento | Qué guarda |
| --- | --- |
| `docs/diseno.md` | Concepto, tokens, tipo, interacción firma, anti-clichés |
| `docs/pendientes.md` | Lo que Mau tiene que confirmar, y la migración SEO |
| `docs/insumos.md` | Hechos confirmados, con su fuente |
| `docs/perfiles.md` | `sameAs` y el URL del estudio |
| `docs/gpu.md` | Niveles 0 a 3, detección, presupuestos, cómo se mide |
| `docs/modelos.md` | Qué modelo se usó, y por qué |
| `docs/awwwards.md` | Borrador. Nada enviado |

## Plan de trabajo

Doce pull requests, en este orden. Uno por cambio.

1. **Documentos y decisiones.** Concepto, tokens, prueba de intercambio, anti-clichés. Este paso.
2. **Andamiaje, CI, despliegue y `noindex`.** Astro, Actions, `404`, URL, aviso de `noindex`, y el recordatorio de que la v1 y la v2 no se tocan. Modelo económico.
3. **Contenido, i18n, SEO y GEO sin JS.** La página completa, legible sin JS y sin la escena. JSON-LD, `llms.txt`, gemelos Markdown. Modelo económico.
4. **Sistema visual estático.** Tipografía, color, layout, nivel 0 y responsive. Revisión de diseño con modelo potente; implementación con el económico.
5. **HUD, navegación «Rumbo» y transiciones de vista.** Datos reales del build. Modelo económico.
6. **Intro «Encendido del fanal».** Manifiesto de recursos, progreso real, saltar, accesibilidad. Modelo económico, con revisión potente de la coreografía si hace falta.
7. **Arquitectura de la escena y detección de nivel.** Carga diferida, niveles, ciclo de vida, mediciones en `docs/gpu.md`. Modelo potente.
8. **Shader de la lente y el haz.** Lente, dispersión, haz, horizonte, sector reservado. Modelo potente.
9. **Motas con compute y afinado por nivel.** Presupuestos y mediciones. Modelo potente para el compute; el resto, económico.
10. **Microinteracciones, cursor de escritorio y sonido opcional.** Modelo económico.
11. **Bitácora real del build.** Lectura de GitHub, con caché. Modelo económico.
12. **QA y pulido.** Playwright a 390×844 y 1440×900, en normal, con movimiento reducido y sin JS. Lighthouse, axe, `curl` de rastreadores, matriz de navegadores y de niveles, prueba de usabilidad, `docs/awwwards.md`. Revisión potente; correcciones con el modelo económico.

Cada PR que toque la escena o el rendimiento trae capturas y mediciones por nivel.
