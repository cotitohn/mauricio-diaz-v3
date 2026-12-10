# mauricio-diaz-v3

Landing personal de Mauricio Diaz, versión 3 («Fanal»).

**URL de publicación:** [https://cotitohn.github.io/mauricio-diaz-v3/](https://cotitohn.github.io/mauricio-diaz-v3/) — español en [`/es/`](https://cotitohn.github.io/mauricio-diaz-v3/es/), inglés en [`/en/`](https://cotitohn.github.io/mauricio-diaz-v3/en/), raíz como selector de idioma.

El sitio se construye con Astro (salida estática) y se publica en la URL anterior al hacer merge en `main`, con GitHub Actions (`withastro/action` + `actions/deploy-pages`). Base de Astro: `/mauricio-diaz-v3/`.

## Canónica y SEO

Desde el **10 dic 2026**, Mau eligió la **v3** como sitio canónico: `/es/` y `/en/` llevan `index, follow`, `rel=canonical` absoluto hacia sí mismas (sin query; `?gpu=` queda como parámetro de revisión de escena), hreflang recíproco (`es`, `en`, `x-default` → `/es/`), sitemap en el build y `public/robots.txt` con la URL del sitemap.

La raíz `/` sigue siendo selector de idioma con `noindex, follow` y canónico hacia `/es/`; no entra en el sitemap.

**v1** ([`mauricio-diaz`](https://cotitohn.github.io/mauricio-diaz/)) y **v2** ([`mauricio-diaz-v2`](https://cotitohn.github.io/mauricio-diaz-v2/)) deben permanecer en `noindex` con canonical hacia esta v3; ese ajuste es encargo en cada repo v1/v2 (este repo no los modifica).

## Repos que no se tocan

- **v1:** `cotitohn/mauricio-diaz` — [https://cotitohn.github.io/mauricio-diaz/](https://cotitohn.github.io/mauricio-diaz/)
- **v2:** `cotitohn/mauricio-diaz-v2` — [https://cotitohn.github.io/mauricio-diaz-v2/](https://cotitohn.github.io/mauricio-diaz-v2/)
- **Portafolio:** `cotitohn/cotitohn.github.io`

Cero commits, PRs o issues en esos repositorios durante este encargo.

## Pull requests del encargo

| # | Tema |
| ---: | --- |
| [#1](https://github.com/cotitohn/mauricio-diaz-v3/pull/1) | Documentos y diseño |
| [#2](https://github.com/cotitohn/mauricio-diaz-v3/pull/2) | Andamiaje, CI, despliegue, `noindex` |
| [#3](https://github.com/cotitohn/mauricio-diaz-v3/pull/3) | Contenido, i18n, SEO/GEO sin JS |
| [#6](https://github.com/cotitohn/mauricio-diaz-v3/pull/6) | Sistema visual estático (PR 4 del plan) |
| [#7](https://github.com/cotitohn/mauricio-diaz-v3/pull/7) | HUD, Rumbo, transiciones |
| [#8](https://github.com/cotitohn/mauricio-diaz-v3/pull/8) | Intro «Encendido del fanal» |
| [#9](https://github.com/cotitohn/mauricio-diaz-v3/pull/9) | Arquitectura de escena y detección de nivel |
| [#10](https://github.com/cotitohn/mauricio-diaz-v3/pull/10) | Shader lente y haz |
| [#11](https://github.com/cotitohn/mauricio-diaz-v3/pull/11) | Motas con compute |
| [#12](https://github.com/cotitohn/mauricio-diaz-v3/pull/12) | Micro-interacciones, cursor, sonido |
| [#13](https://github.com/cotitohn/mauricio-diaz-v3/pull/13) | Bitácora real del build |
| [#14](https://github.com/cotitohn/mauricio-diaz-v3/pull/14) | QA y correcciones (PR 12a) |
| [#15](https://github.com/cotitohn/mauricio-diaz-v3/pull/15) | **PR de cierre 12b** (`cursor/v3-cierre-c26e`): `docs/awwwards.md`, criterios §17, excepción modelos, corrección axe HUD |

## Cómo correr en local

Requisitos: Node **≥ 22.23.4**.

```bash
npm ci
npm run dev
```

Abre la URL que indique Astro (con `base` `/mauricio-diaz-v3/`).

Build de producción (incluye `astro check`, assets, gemelos Markdown, verificación PNG):

```bash
npm run build
npm run preview
```

Scripts de captura y QA (Playwright, Lighthouse, axe): ver `package.json` (`capture:pr12`, `lighthouse:pr12`, `axe:pr12`, `qa:pr12-checks`).

## Forzar nivel gráfico (`?gpu=`) — solo revisión

En fase de revisión puedes forzar el nivel de la escena con el query **`?gpu=0|1|2|3`** (0 = estática, 1 = WebGL 2, 2–3 = WebGPU medio/alto). Ejemplo: `https://cotitohn.github.io/mauricio-diaz-v3/es/?gpu=2`.

El canonical ignora `?gpu=`; no enlazar variantes con `gpu` como URL canónica en sitios externos.

Documentación de niveles y mediciones: `docs/gpu.md`. QA: `docs/qa.md`.

## Documentación

| Archivo | Contenido |
| --- | --- |
| `docs/diseno.md` | Concepto, tokens, anti-clichés |
| `docs/pendientes.md` | Visto bueno Mau, migración SEO |
| `docs/insumos.md` | Hechos confirmados |
| `docs/perfiles.md` | `sameAs`, estudio |
| `docs/gpu.md` | Niveles 0–3, presupuestos |
| `docs/modelos.md` | Modelos usados por PR |
| `docs/awwwards.md` | Borrador Awwwards (sin envío) |
| `docs/qa.md` | Lighthouse, axe, criterios §17 |