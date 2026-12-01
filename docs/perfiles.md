# Perfiles

`sameAs` confirmados para la persona, y el único URL de organización que el brief permite repetir. No se añaden redes, aunque existan en otro sitio, si no están en esta lista.

## sameAs de Mauricio Diaz

| Perfil | URL | Fuente | Uso |
| --- | --- | --- | --- |
| LinkedIn | https://www.linkedin.com/in/mauriciodiazhn/ | Brief v3, sección 2 y sección 12.1 | `Person.sameAs` en el JSON-LD. Enlace del pie con `rel="me"`. Enlace en `llms.txt` |
| GitHub | https://github.com/cotitohn | Brief v3, sección 2. El brief lo marca como cuenta personal | `Person.sameAs`. Enlace del pie con `rel="me"`. Enlace en `llms.txt`. Origen de la bitácora: solo repos públicos de esa cuenta, y la página dice que no son casos de clientes |

Esos dos, y solo esos dos, van en `sameAs`. WhatsApp es el contacto, no un `sameAs`.

## Organización

No es un `sameAs` de la persona.

| Nombre | URL | Fuente | Uso |
| --- | --- | --- | --- |
| CotitoHN Autonomous Digital Studio | https://cotitohn.github.io/ | Brief v3, sección 2. Ya publicado en la v1 y en el portafolio | `Organization` en el JSON-LD, con `url` de esa dirección y `founder` apuntando a la `Person`. Enlace en el pie. Sin logo inventado, sin correo, sin dirección |

## Reglas de uso

- Los IDs de schema de la v3 son propios. No se reutilizan los de la v1 ni los de la v2.
- `Person.name` es «Mauricio Diaz». `jobTitle` es «Ingeniero de producto». `nationality` es Honduras. `url` de la persona, cuando se publique el JSON-LD, es la URL de la v3, no la de la v1.
- `knowsAbout` se limita al stack y a los servicios de `docs/insumos.md`.
- `image` es el monograma de la v3, no el de la v1 ni el de la v2.
- En revisión, `llms.txt` dice en su primera línea útil que esta es una versión 3 en revisión y que la página pública canónica es https://cotitohn.github.io/mauricio-diaz/.
- No se dejan iconos de redes sin URL. Lo que no está en las tablas de arriba no se muestra.
