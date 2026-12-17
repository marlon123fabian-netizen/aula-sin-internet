# Aula sin Internet

Cursos con lecciones y cuestionarios que funcionan **sin conexión, sin cuentas y sin servidor**. Pensada para colegios, bibliotecas y familias donde internet falla, es caro o no llega.

**[Abrir la aplicación](https://marlon123fabian-netizen.github.io/aula-sin-internet/)** (después de la primera visita funciona sin conexión)

![Una lección y la lista de lecciones en un celular](docs/captura.png)

## Qué hace

- **Estudiar:** lecciones cortas con cuestionario, corrección explicada y avance guardado en el equipo.
- **Varios estudiantes por equipo:** cada uno con su avance, y una tabla de notas para el docente que se descarga para hoja de cálculo.
- **Imprimir:** cualquier curso sale en papel, con hoja de respuestas opcional, para quien no tiene equipo.
- **Crear cursos:** un editor sencillo para docentes, sin programar.
- **Compartir:** cada curso es un solo archivo `.json` que se pasa por USB, Bluetooth o chat.
- **Cuidar los datos:** no pide registro ni envía información. Todo se queda en el navegador.

## Cómo usarla

**Sin internet, en un computador:** descargue el proyecto (*Code → Download ZIP*), descomprímalo y abra `index.html` con doble clic. Puede copiar la carpeta a una USB y llevarla a otros equipos.

**En una red local o en la web:** publique la carpeta en cualquier servidor de archivos. Al abrirla por HTTPS (o en `localhost`), el navegador la guarda y después funciona sin conexión.

```bash
python3 -m http.server 8000   # y abra http://localhost:8000
```

## Crear un curso

Entre a **Crear un curso**, escriba las lecciones y preguntas y pulse **Descargar curso**. Quien lo reciba lo abre con **Abrir archivo de curso**. El formato está en [`docs/formato-curso.md`](docs/formato-curso.md).

## Estado del proyecto

Es una primera versión (0.2). Tenga en cuenta que:

- el avance se guarda por navegador: si se borran los datos del navegador, se pierde;
- los estudiantes no tienen clave: quien use el equipo puede ver los nombres y las notas;
- las respuestas correctas están dentro del archivo del curso, así que sirve para practicar, no para exámenes;
- todavía no admite imágenes ni audio;
- se ha probado en Chrome. Falta probar Firefox, Safari y celulares antiguos.

## Desarrollo

HTML, CSS y JavaScript, sin dependencias ni paso de compilación. Las pruebas necesitan Node 20 o superior:

```bash
npm test
```

Las contribuciones son bienvenidas, también de quien no programa: lea [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Autor y licencia

Creado por Marlon Fabián Moncaleano Núñez, con ayuda de Claude. El código tiene licencia [MIT](LICENSE). Los cursos incluidos (*Seguridad digital para todos los días* y *Fracciones sin miedo*) tienen licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
