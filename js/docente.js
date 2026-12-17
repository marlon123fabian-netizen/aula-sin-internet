/* Pantallas de apoyo: estudiantes del equipo, avance del grupo y versión en papel. */
(function (raiz) {
  'use strict';
  var h = Vistas.h;

  function estudiantes(app) {
    var lista = app.almacen.estudiantes();
    var actual = app.almacen.estudiante();
    var nuevo = h('input', { type: 'text', id: 'nombre-nuevo', maxlength: 40, autocomplete: 'off' });

    return h('div', {},
      h('h1', {}, 'Estudiantes de este equipo'),
      h('p', { class: 'entrada' }, 'Cada estudiante tiene su propio avance. No hay claves: quien use este equipo puede ver los nombres y las notas, así que basta con el nombre o un apodo.'),
      h('ul', { class: 'estudiantes' }, lista.map(function (e) {
        var nombre = h('input', {
          type: 'text', value: e.nombre, maxlength: 40, autocomplete: 'off', 'aria-label': 'Nombre de ' + e.nombre,
          onchange: function () {
            var n = nombre.value.trim();
            if (!n) { nombre.value = e.nombre; return; }
            app.almacen.renombrarEstudiante(e.id, n);
            app.repintar();
            app.avisar('Nombre cambiado.');
          }
        });
        return h('li', {}, nombre,
          e.id === actual.id ? h('strong', {}, 'Está estudiando') : h('button', {
            class: 'boton claro', 'aria-label': 'Estudiar como ' + e.nombre, onclick: function () { app.almacen.elegirEstudiante(e.id); app.ir('#/'); }
          }, 'Estudiar'),
          lista.length > 1 && h('button', {
            class: 'enlace peligro', 'aria-label': 'Quitar a ' + e.nombre,
            onclick: function () {
              var copia = app.almacen.copia();
              app.almacen.quitarEstudiante(e.id);
              app.repintar();
              app.avisar('Se quitó a ' + e.nombre + ' y su avance.', 'Deshacer', function () { app.almacen.restaurar(copia); app.repintar(); });
            }
          }, 'Quitar'));
      })),
      h('form', {
        class: 'campo', novalidate: true, onsubmit: function (ev) {
          ev.preventDefault();
          var n = nuevo.value.trim();
          if (!n) { app.avisar('Escriba el nombre del estudiante.'); nuevo.focus(); return; }
          app.almacen.elegirEstudiante(app.almacen.agregarEstudiante(n).id);
          app.repintar();
          app.avisar('Ahora estudia ' + n + '.');
        }
      }, h('label', { for: 'nombre-nuevo' }, 'Agregar un estudiante'),
      h('div', { class: 'fila' }, nuevo, h('button', { class: 'boton' }, 'Agregar'))));
  }

  function grupo(app, c) {
    var filas = app.almacen.estudiantes().map(function (e) {
      return { nombre: e.nombre, notas: app.almacen.notas(c.id, e.id) };
    });
    return h('div', {},
      h('p', { class: 'ruta' }, h('a', { href: '#/curso/' + c.id }, c.titulo)),
      h('h1', {}, 'Avance del grupo'),
      h('p', { class: 'entrada' }, 'Muestra la mejor nota de cada estudiante que usa este equipo.'),
      h('div', { class: 'tabla', tabindex: '0', role: 'region', 'aria-label': 'Notas por lección' },
        h('table', {},
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Estudiante'),
            c.lecciones.map(function (l, i) { return h('th', { scope: 'col', title: l.titulo }, (i + 1) + '. ' + l.titulo); }),
            h('th', { scope: 'col' }, 'Lecciones aprobadas'))),
          h('tbody', {}, filas.map(function (f) {
            var a = Curso.avance(c, f.notas);
            return h('tr', {}, h('th', { scope: 'row' }, f.nombre),
              c.lecciones.map(function (l) {
                var n = f.notas[l.id];
                if (typeof n !== 'number') return h('td', { class: 'dato' }, 'Pendiente');
                return h('td', { class: n >= Curso.MINIMO_APROBAR ? 'si' : 'no' }, n + ' %');
              }), h('td', {}, a.hechas + ' de ' + a.total));
          })))),
      h('div', { class: 'acciones' },
        h('button', {
          class: 'boton', onclick: function () { Vistas.descargarTexto(c.id + '-notas.csv', Curso.notasCsv(c, filas), 'text/csv;charset=utf-8'); }
        }, 'Descargar para hoja de cálculo'),
        h('a', { class: 'boton claro', href: '#/estudiantes' }, 'Agregar estudiantes')));
  }

  function papel(app, c) {
    var respuestas = h('ol', {}, c.lecciones.filter(function (l) { return l.preguntas.length; }).map(function (l) {
      return h('li', { value: c.lecciones.indexOf(l) + 1 }, h('strong', {}, l.titulo + ': '), l.preguntas.map(function (p, i) {
        return (i + 1) + ' ' + Curso.letra(p.correcta);
      }).join(', '));
    }));
    var clave = h('section', { class: 'hoja clave' }, h('h2', {}, 'Respuestas para el docente'), respuestas);
    var conClave = h('input', { type: 'checkbox', id: 'con-clave', checked: true, onchange: function () { clave.hidden = !conClave.checked; } });

    return h('div', { class: 'papel' },
      h('div', { class: 'no-imprimir' },
        h('p', { class: 'ruta' }, h('a', { href: '#/curso/' + c.id }, c.titulo)),
        h('p', { class: 'entrada' }, 'Así se verá en papel. Cada lección empieza en una hoja nueva.'),
        h('p', {}, conClave, h('label', { for: 'con-clave' }, 'Incluir las respuestas en la última hoja')),
        h('button', { class: 'boton', onclick: function () { window.print(); } }, 'Imprimir')),
      h('h1', {}, c.titulo),
      (c.autor || c.licencia) && h('p', { class: 'dato' }, [c.autor && 'Por ' + c.autor + '. ', c.licencia && 'Licencia ' + c.licencia + '.']),
      c.lecciones.map(function (l, i) {
        var contenido = h('div', { class: 'texto' });
        contenido.innerHTML = Markdown.aHtml(l.contenido); // aHtml escapa todo el texto del curso
        return h('section', { class: 'hoja' },
          h('h2', { 'data-numero': String(i + 1), class: 'titulo-leccion' }, l.titulo),
          h('p', { class: 'solo-imprimir nombre' }, 'Nombre:'),
          contenido,
          l.preguntas.length > 0 && h('div', { class: 'cuestionario' },
            h('h3', {}, 'Marque la respuesta correcta'),
            l.preguntas.map(function (p, j) {
              return h('div', { class: 'pregunta-papel' }, h('p', {}, h('b', {}, (j + 1) + '. ' + p.pregunta)),
                h('ul', {}, p.opciones.map(function (o, k) { return h('li', {}, Curso.letra(k) + ') ' + o); })));
            })));
      }), respuestas.children.length > 0 && clave);
  }

  raiz.Docente = { estudiantes: estudiantes, grupo: grupo, papel: papel };
})(this);
