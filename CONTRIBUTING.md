# Cómo contribuir

No hace falta saber programar: un curso revisado o un error bien explicado ayudan mucho.

## Proponer un curso

1. Créelo en la aplicación y pulse **Descargar curso**.
2. Abra un *issue* y adjunte el archivo.
3. Use solo contenido propio o con una licencia que permita compartirlo, e indique las fuentes.

## Reportar un error

Abra un *issue* y cuente qué hizo, qué esperaba y qué pasó. Incluya su navegador y su equipo.

## Cambiar el código

1. Para un cambio grande, abra antes un *issue*.
2. Haga un *fork*, cree una rama y ejecute `npm test` antes de enviar.
3. Explique en el *pull request* qué cambia y por qué.

Reglas del proyecto:

- **Debe abrir con doble clic en `index.html`**, sin servidor. Por eso no se usan módulos de JavaScript ni `fetch`.
- **Sin dependencias ni recursos externos**: ni fuentes, ni bibliotecas, ni estadísticas.
- **El texto de los cursos no es de confianza.** Use `h()` o `Markdown.aHtml()`; nunca ponga texto de un curso en `innerHTML`.
- Si agrega un archivo a la página, agréguelo también a `sw.js`. Si cambia cualquiera de ellos, aumente `VERSION` en `sw.js`.

## Ideas para empezar

- Probar la aplicación en Firefox, Safari y celulares antiguos, y contar qué falla.
- Juntar en una sola tabla las notas de varios equipos.
- Imágenes pequeñas dentro del archivo del curso.
- Cursos nuevos: lectura, geometría, ciencias.
