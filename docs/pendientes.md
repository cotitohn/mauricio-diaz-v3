# Pendientes

Modo conservador: nada de esta lista se resuelve inventando. Ningún ítem bloquea publicar la v3 en revisión, con `noindex, follow`. Sí bloquean el visto bueno final del copy los que dicen «bloquea copy».

La fuente de cada hecho ya confirmado es `docs/insumos.md`. Los borradores de abajo reordenan esos hechos para que Mau los apruebe o los corrija. No son copy publicado.

## 1. Línea de posicionamiento, bio corta y «Qué resuelvo»

Estado: **bloquea copy**.

Se parte de la sección 2 del brief. No hay una frase más agresiva que los hechos. Mau aprueba o corrige.

### Borrador de la línea del hero

Software a medida, consultoría y agentes de IA para clientes de cualquier país.

### Borrador de la frase grande

Mauricio Diaz diseña y construye el software. La responsabilidad del resultado es suya.

### Borrador de bio corta

Mauricio Diaz es ingeniero de producto y fundador de CotitoHN Autonomous Digital Studio, en Honduras. Ofrece consultoría, desarrollo de software a medida y servicios con agentes de IA. Busca proyectos y consultoría. El contacto publicado es WhatsApp +504 3395-7261.

### Borrador de «Qué resuelvo»

Tres bloques, de medida distinta, sin cifras.

1. **Software a medida.** Problema: hace falta un software propio. Resultado: Mauricio Diaz lo diseña y lo construye. En móvil, Flutter y Dart. En web, React y el ecosistema TypeScript. Los datos, en PostgreSQL. La infraestructura, Docker.
2. **Consultoría.** Problema: hay que decidir qué tiene sentido construir. Resultado: la consultoría de Mauricio Diaz ordena esa decisión.
3. **Servicios con agentes de IA.** Problema: una parte del trabajo se quiere apoyar en agentes de IA. Resultado: Mauricio Diaz ofrece ese servicio. La revisión humana y la responsabilidad del resultado son suyas.

### Borrador de «Cómo trabajo»

Mauricio Diaz diseña y construye. Ofrece servicios con agentes de IA. La responsabilidad del resultado es suya, con revisión humana.

## 2. Preguntas frecuentes

Estado: **bloquea copy**.

La base son las seis preguntas publicadas en la v1 el 1 de diciembre de 2026, en https://cotitohn.github.io/mauricio-diaz/es/. Se adaptan en el PR de contenido: mismas respuestas de hecho, redacción distinta de la v1 y de la v2, de dos o tres frases, con el nombre «Mauricio Diaz», y con la fecha del build. El JSON-LD `FAQPage` usa el mismo texto que se vea en la página. Hasta el visto bueno, siguen en provisional.

1. ¿A qué se dedica Mauricio Diaz?
2. ¿Con qué herramientas construye?
3. ¿En qué países trabaja Mauricio Diaz?
4. ¿Dónde se ven los proyectos anteriores?
5. ¿Cómo se le escribe y qué está buscando?
6. ¿Qué formación tiene Mauricio Diaz?

Las respuestas publicadas hoy están en esa URL. No se copian como texto final de la v3.

## 3. Revisor del inglés

Estado: **bloquea copy**.

FACTORY entrega una traducción fiel en el PR de contenido, marcada como pendiente de revisor humano. Las etiquetas del aparato y su estado están en `docs/diseno.md`. El mensaje de WhatsApp en inglés ya está confirmado y no se reescribe: «Hello Mauricio Diaz, I want to talk about a project or consulting.»

## 4. Retrato

Estado: **no bloquea la revisión visual**.

No hay retrato. Tampoco hay archivo de logo ni fotos: por eso la paleta no se extrajo de una imagen del cliente, y se usaron los OKLCH que fija el brief. Mientras no llegue el retrato, el monograma MD se genera en el build, con el estilo descrito en `docs/diseno.md`. No se usa el monograma de la v1 ni el de la v2. Un retrato futuro no recolorea esta versión: eso sería otro encargo.

## 5. Tecnologías y cargos no confirmados

Estado: **no bloquea la revisión visual**.

En copy, `knowsAbout`, `llms.txt`, FAQ y escena solo entra el stack de `docs/insumos.md`: Flutter, Dart, React, el ecosistema TypeScript, PostgreSQL y Docker. Cualquier otra herramienta o cargo que no esté en esa lista no se nombra en el repositorio. La lista negativa está en el brief, sección 3, punto 5, y no se reproduce aquí.

## 6. Ambición que no se dice

Estado: **no bloquea la revisión visual**.

No va en el copy. En la escena, al final, se encienden unas pocas luces lejanas, sin texto y sin etiqueta. Mau decide si algún día se dice en palabras.

## 7. Rastreadores de entrenamiento

Estado: **no bloquea la revisión visual**.

Se mantiene el bloqueo de la v1 hasta una decisión formal de Mau. En la fase de revisión manda además el `noindex`.

## 8. Analítica

Estado: **no bloquea la revisión visual**.

No se instala nada hasta que Mau elija una herramienta. No se deja un hueco de script.

## 9. Lo que no se pide y no se simula

Estado: **no bloquea la revisión visual**.

Sin dominio propio todavía. Sin correo, sin agenda, sin newsletter, sin chat, sin testimonios, sin métricas, sin horario, sin SLA y sin ciudad. Otras redes o productos que no estén en `docs/perfiles.md` no se piden y no dejan botones vacíos.

## 10. Sonido

Estado: **no bloquea la revisión visual**.

Mau decide si el interruptor se queda en el sitio final. Por defecto existe y está apagado. El comportamiento está en `docs/diseno.md`.

## 11. Awwwards

Estado: **no bloquea la revisión visual**.

Si Mau quiere enviar la v3, lo decide y lo hace él, con su cuenta. Un dominio propio ayudaría a esa decisión. El esqueleto, sin nada enviado, está en `docs/awwwards.md`.

## 12. El nombre «Fanal»

Estado: **no bloquea la revisión visual**.

Es el nombre de la dirección de arte en los documentos. Si aparece en la página, es solo como etiqueta de diseño, nunca como marca ni como servicio.

## Migración SEO cuando Mau elija

Estado: **no bloquea la revisión**. Bloquea salir de `noindex`.

Hoy las tres versiones hablan de la misma persona, con el mismo WhatsApp, el mismo stack y los mismos servicios, en el mismo host. Esta v3 se queda en la fase 1 del brief, sección 12.3:

- Cada HTML lleva `<meta name="robots" content="noindex, follow">`.
- El `rel="canonical"` de cada página de la v3 apunta a su propia URL, para que quede lista. El `noindex` impide que compita.
- No se envía sitemap ni IndexNow. El sitemap puede existir como archivo. El workflow de IndexNow queda desactivado o en seco, y eso se dice en el README cuando exista el workflow.
- El pie y `llms.txt` apuntan a https://cotitohn.github.io/mauricio-diaz/ como página pública canónica de hoy.
- Open Graph usa URLs de la v3 para que un enlace de revisión se vea bien. Eso no indexa.
- `robots.txt` del portafolio (`https://cotitohn.github.io/robots.txt`) no se edita. En un project site, Google lee ese archivo, no el de la subruta.

Fase 2, fuera de este encargo, solo con un OK explícito de Mau: él elige una de las tres. La elegida pierde el `noindex` y la nota del pie, y activa sitemap e IndexNow. Las otras dos se quedan en `noindex` o se despublican. El cambio de la v1 (canónico, `noindex` o redirección) es un encargo aparte. Si más adelante hay dominio propio, la canónica se redefine en otro encargo.

No se publica la v3 en `index, follow`. No se apunta el canónico de la v3 hacia la v1 pidiendo indexación a la vez. No se «arreglan» la v1 ni la v2 para que apunten a la v3.

## Huecos de este PR, a propósito

- `docs/qa.md` existe desde PR #14 (12a); el cierre 12b añade la tabla §17 y `docs/awwwards.md` completo. La pasada de lector de pantalla sigue pendiente.
- Las fuentes todavía no están en el repo. La decisión, la licencia y el peso medido están en `docs/diseno.md`. El PR del sistema visual las genera y vuelve a medirlas.
- El contraste está calculado sobre color plano. Hay que volver a medirlo sobre el píxel peor del haz cuando la escena exista.
- No hay mediciones de LCP, INP, CLS ni FPS. El protocolo está en `docs/gpu.md`.
