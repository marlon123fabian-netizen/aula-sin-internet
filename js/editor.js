/* Editor de cursos para docentes. El borrador se guarda solo en cada cambio. */
(function (raiz) {
  'use strict';
  var h = Vistas.h;

  function leccionNueva() { return { titulo: '', contenido: '', preguntas: [] }; }
  function preguntaNueva() { return { pregunta: '', opciones: ['', ''], correcta: 0, explicacion: '' }; }
  function cursoNuevo() {
    return { formato: Curso.FORMATO, titulo: '', descripcion: '', autor: '', licencia: 'CC BY 4.0', lecciones: [leccionNueva()] };
  }

  var contador = 0;

  function vista(app, inicial) {
    var borrador = app.almacen.borrador();
    var b;
    if (inicial) {
      b = JSON.parse(JSON.stringify(inicial));
      // Los cursos incluidos no se modifican: se trabaja sobre una copia.
      if (!app.esPropio(inicial.id)) { delete b.id; b.titulo = 'Copia de ' + b.titulo; }
    } else {
      b = borrador && Array.isArray(borrador.lecciones) ? borrador : cursoNuevo();
    }
    var raizVista = h('div', { class: 'editor' });
    var errores = h('div', { class: 'errores', role: 'alert', tabindex: '-1', hidden: true });

    function guardar() { errores.hidden = true; if (!inicial) app.almacen.guardarBorrador(b); }

    function campo(etiqueta, objeto, clave, opciones) {
      var o = opciones || {};
      var id = 'campo' + (++contador);
      var control = h(o.filas ? 'textarea' : 'input', {
        id: id, value: objeto[clave] || '', rows: o.filas, type: o.filas ? null : 'text', placeholder: o.ejemplo,
        'aria-describedby': o.ayuda ? id + 'a' : null,
        oninput: function () { objeto[clave] = control.value; guardar(); }
      });
      return h('div', { class: 'campo' }, h('label', { for: id }, etiqueta), control,
        o.ayuda && h('p', { class: 'ayuda', id: id + 'a' }, o.ayuda));
    }

    function quitar(lista, i, mensaje) {
      var pieza = lista.splice(i, 1)[0];
      guardar(); pintar();
      app.avisar(mensaje, 'Deshacer', function () { lista.splice(i, 0, pieza); guardar(); pintar(); });
    }

    function mover(lista, i, paso) {
      var pieza = lista.splice(i, 1)[0];
      lista.splice(i + paso, 0, pieza);
      guardar(); pintar();
    }

    function bloquePregunta(l, p, i) {
      var grupo = 'correcta' + (++contador);
      return h('fieldset', { class: 'pregunta' },
        h('legend', {}, 'Pregunta ' + (i + 1)),
        campo('Enunciado', p, 'pregunta'),
        h('p', { class: 'ayuda' }, 'Marque el círculo de la opción correcta.'),
        p.opciones.map(function (o, j) {
          var entrada = h('input', {
            type: 'text', value: o, 'aria-label': 'Opción ' + (j + 1),
            oninput: function () { p.opciones[j] = entrada.value; guardar(); }
          });
          return h('div', { class: 'fila-opcion' },
            h('input', {
              type: 'radio', name: grupo, checked: p.correcta === j, 'aria-label': 'La opción ' + (j + 1) + ' es la correcta',
              onchange: function () { p.correcta = j; guardar(); }
            }), entrada,
            p.opciones.length > 2 && h('button', {
              type: 'button', class: 'enlace', 'aria-label': 'Quitar la opción ' + (j + 1),
              onclick: function () {
                p.opciones.splice(j, 1);
                if (p.correcta === j) p.correcta = 0;
                else if (p.correcta > j) p.correcta--;
                guardar(); pintar();
              }
            }, 'Quitar'));
        }),
        p.opciones.length < 6 && h('button', {
          type: 'button', class: 'enlace', onclick: function () { p.opciones.push(''); guardar(); pintar(); }
        }, 'Agregar opción'),
        campo('Explicación', p, 'explicacion', { ayuda: 'Se muestra al revisar la respuesta. Es opcional.' }),
        h('button', { type: 'button', class: 'enlace peligro', onclick: function () { quitar(l.preguntas, i, 'Pregunta quitada.'); } }, 'Quitar pregunta'));
    }

    function bloqueLeccion(l, i) {
      return h('section', { class: 'hoja' },
        h('h2', { 'data-numero': String(i + 1) }, 'Lección ' + (i + 1)),
        campo('Título de la lección', l, 'titulo'),
        campo('Contenido', l, 'contenido', {
          filas: 9, ayuda: 'Use ## para un subtítulo, **negrita**, *cursiva*, y - al inicio de la línea para hacer una lista.'
        }),
        l.preguntas.map(function (p, j) { return bloquePregunta(l, p, j); }),
        h('div', { class: 'acciones' },
          h('button', { type: 'button', class: 'boton claro', onclick: function () { l.preguntas.push(preguntaNueva()); guardar(); pintar(); } }, 'Agregar pregunta'),
          i > 0 && h('button', { type: 'button', class: 'enlace', onclick: function () { mover(b.lecciones, i, -1); } }, 'Subir lección'),
          i < b.lecciones.length - 1 && h('button', { type: 'button', class: 'enlace', onclick: function () { mover(b.lecciones, i, 1); } }, 'Bajar lección'),
          b.lecciones.length > 1 && h('button', { type: 'button', class: 'enlace peligro', onclick: function () { quitar(b.lecciones, i, 'Lección quitada.'); } }, 'Quitar lección')));
    }

    function validado() {
      var r = Curso.validar(b);
      errores.hidden = !!r.curso;
      if (r.curso) return r.curso;
      errores.replaceChildren(h('p', {}, 'Falta completar esto:'),
        h('ul', {}, r.errores.map(function (e) { return h('li', {}, e); })));
      errores.focus();
      return null;
    }

    function pintar() {
      var y = window.scrollY;
      raizVista.replaceChildren(h('div', {},
        h('h1', {}, inicial && app.esPropio(inicial.id) ? 'Editar curso' : 'Crear un curso'),
        h('p', { class: 'entrada' }, inicial ? 'Los cambios se aplican al guardar el curso.' : 'Lo que escriba se guarda solo en este equipo mientras trabaja.'),
        campo('Título del curso', b, 'titulo', { ejemplo: 'Por ejemplo: Fracciones para quinto grado' }),
        campo('Descripción', b, 'descripcion', { filas: 2 }),
        campo('Autor', b, 'autor'),
        campo('Licencia del contenido', b, 'licencia', { ayuda: 'CC BY 4.0 permite que otras personas usen y adapten el curso si lo citan a usted.' }),
        b.lecciones.map(bloqueLeccion),
        h('button', { type: 'button', class: 'boton claro', onclick: function () { b.lecciones.push(leccionNueva()); guardar(); pintar(); } }, 'Agregar lección'),
        errores,
        h('div', { class: 'acciones final' },
          h('button', {
            type: 'button', class: 'boton', onclick: function () {
              var c = validado();
              if (!c) return;
              if (!inicial) app.almacen.guardarBorrador(null);
              app.agregarCurso(c, inicial && app.esPropio(inicial.id) ? inicial.id : null);
            }
          }, 'Guardar curso'),
          h('button', {
            type: 'button', class: 'boton claro', onclick: function () { var c = validado(); if (c) Vistas.descargar(c); }
          }, 'Descargar curso'))));
      window.scrollTo(0, y);
    }

    pintar();
    return raizVista;
  }

  raiz.Editor = { vista: vista };
})(this);
