/* Pantallas del estudiante: lista de cursos, curso y lección. */
(function (raiz) {
  'use strict';

  /** Crea un elemento. Los textos entran como texto, nunca como HTML. */
  function h(etiqueta, atributos) {
    var el = document.createElement(etiqueta);
    Object.keys(atributos || {}).forEach(function (k) {
      var v = atributos[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    Array.prototype.slice.call(arguments, 2).forEach(function agregar(hijo) {
      if (Array.isArray(hijo)) hijo.forEach(agregar);
      else if (hijo !== null && hijo !== undefined && hijo !== false) el.append(hijo);
    });
    return el;
  }

  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  function descargar(curso) {
    descargarTexto(curso.id + '.json', JSON.stringify(curso, null, 2) + '\n', 'application/json');
  }

  function descargarTexto(nombre, contenido, tipo) {
    var url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    var a = h('a', { href: url, download: nombre });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function inicio(app) {
    var errores = h('div', { class: 'errores', role: 'alert', hidden: true });
    var archivo = h('input', {
      type: 'file', id: 'archivo', accept: '.json,application/json', class: 'oculto-visual',
      onchange: function () {
        var f = archivo.files[0];
        if (!f) return;
        f.text().then(function (contenido) {
          archivo.value = '';
          var r = Curso.leerJson(contenido);
          if (r.curso) { app.agregarCurso(r.curso); return; }
          errores.hidden = false;
          errores.replaceChildren(
            h('p', {}, 'No se pudo abrir "' + f.name + '". Corrija esto e inténtelo de nuevo:'),
            h('ul', {}, r.errores.slice(0, 8).map(function (e) { return h('li', {}, e); })));
        });
      }
    });

    return h('div', {},
      h('section', { class: 'portada' },
        h('h1', {}, 'Cursos que no necesitan conexión'),
        h('p', {}, 'Estudie, responda los cuestionarios y guarde su avance en este equipo. También puede crear un curso y compartirlo en un solo archivo, por USB o por chat.')),
      h('ul', { class: 'cursos' }, app.cursos().map(function (c) {
        var a = Curso.avance(c, app.almacen.notas(c.id));
        return h('li', {},
          h('h2', {}, h('a', { href: '#/curso/' + c.id }, c.titulo)),
          c.descripcion && h('p', {}, c.descripcion),
          h('p', { class: 'dato' }, a.completo ? 'Curso terminado'
            : a.hechas ? 'Lleva ' + a.hechas + ' de ' + plural(a.total, 'lección', 'lecciones')
              : plural(a.total, 'lección', 'lecciones')),
          a.hechas > 0 && h('progress', { max: a.total, value: a.hechas, 'aria-label': 'Avance en ' + c.titulo }));
      })),
      h('section', { class: 'abrir' },
        h('h2', {}, '¿Le compartieron un curso?'),
        h('p', {}, 'Ábralo aquí. Queda guardado en este equipo y no se envía a ningún lado.'),
        archivo, h('label', { for: 'archivo', class: 'boton' }, 'Abrir archivo de curso'), errores));
  }

  function curso(app, c) {
    var notas = app.almacen.notas(c.id);
    var a = Curso.avance(c, notas);
    var propio = app.esPropio(c.id);
    return h('div', {},
      h('h1', {}, c.titulo),
      c.descripcion && h('p', { class: 'entrada' }, c.descripcion),
      h('p', { class: 'dato' }, [c.autor && 'Por ' + c.autor + '. ', c.licencia && 'Licencia ' + c.licencia + '. ',
        a.completo ? 'Terminó este curso.' : 'Lleva ' + a.hechas + ' de ' + plural(a.total, 'lección', 'lecciones') + '.']),
      h('ol', { class: 'hoja lecciones' }, c.lecciones.map(function (l, i) {
        var nota = notas[l.id];
        var bien = typeof nota === 'number' && nota >= Curso.MINIMO_APROBAR;
        return h('li', { class: bien ? 'hecha' : '' },
          h('a', { href: '#/curso/' + c.id + '/' + (i + 1) }, l.titulo),
          h('span', { class: 'nota' }, typeof nota !== 'number' ? 'Pendiente'
            : !l.preguntas.length ? 'Leída' : bien ? 'Aprobada, ' + nota + ' %' : 'Por repasar, ' + nota + ' %'));
      })),
      h('div', { class: 'acciones' },
        h('button', { class: 'boton claro', onclick: function () { descargar(c); } }, 'Descargar curso'),
        h('a', { class: 'boton claro', href: '#/curso/' + c.id + '/imprimir' }, 'Imprimir en papel'),
        h('a', { class: 'boton claro', href: '#/curso/' + c.id + '/grupo' }, 'Ver avance del grupo'),
        h('a', { class: 'boton claro', href: '#/editor/' + c.id }, propio ? 'Editar curso' : 'Crear una copia editable'),
        Object.keys(notas).length > 0 && h('button', {
          class: 'boton claro', onclick: function () { app.borrarAvance(c); }
        }, 'Borrar mi avance'),
        propio && h('button', { class: 'boton claro peligro', onclick: function () { app.quitarCurso(c); } }, 'Quitar curso')));
  }

  function leccion(app, c, indice) {
    var l = c.lecciones[indice];
    var contenido = h('div', { class: 'texto' });
    contenido.innerHTML = Markdown.aHtml(l.contenido); // aHtml escapa todo el texto del curso
    var resultado = h('div', { class: 'resultado', tabindex: '-1', hidden: true });
    var siguiente = c.lecciones[indice + 1];

    function enlaceSiguiente() {
      return siguiente
        ? h('a', { class: 'boton', href: '#/curso/' + c.id + '/' + (indice + 2) }, 'Siguiente: ' + siguiente.titulo)
        : h('a', { class: 'boton', href: '#/curso/' + c.id }, 'Ver mi avance');
    }

    var grupos = l.preguntas.map(function (p, i) {
      return h('fieldset', {},
        h('legend', {}, (i + 1) + '. ' + p.pregunta),
        p.opciones.map(function (o, j) {
          return h('label', { class: 'opcion' }, h('input', { type: 'radio', name: 'p' + i, value: String(j) }), h('span', {}, o));
        }),
        h('p', { class: 'correccion', hidden: true }));
    });

    function revisar(e) {
      e.preventDefault();
      var respuestas = grupos.map(function (g) {
        var r = g.querySelector('input:checked');
        return r ? Number(r.value) : null;
      });
      var falta = respuestas.indexOf(null);
      if (falta >= 0) {
        app.avisar('Falta responder la pregunta ' + (falta + 1) + '.');
        grupos[falta].querySelector('input').focus();
        return;
      }
      var r = Curso.calificar(l, respuestas);
      app.guardarNota(c.id, l.id, r.porcentaje);
      grupos.forEach(function (g, i) {
        var bien = r.detalle[i];
        var p = l.preguntas[i];
        g.className = bien ? 'bien' : 'mal';
        g.querySelectorAll('input').forEach(function (x) { x.disabled = true; });
        var nota = g.querySelector('.correccion');
        nota.hidden = false;
        nota.textContent = (bien ? 'Correcto. ' : 'La respuesta es: ' + p.opciones[p.correcta] + '. ') + p.explicacion;
      });
      formulario.querySelector('button').hidden = true;
      resultado.hidden = false;
      resultado.replaceChildren(
        h('p', { class: 'puntaje' }, r.aciertos + ' de ' + r.total),
        h('p', {}, r.aprobada ? 'Aprobó esta lección.' : 'Para aprobar necesita ' + Curso.MINIMO_APROBAR + ' %. Repase la lección e inténtelo otra vez.'),
        h('div', { class: 'acciones' },
          r.aprobada && enlaceSiguiente(),
          h('button', { type: 'button', class: 'boton' + (r.aprobada ? ' claro' : ''), onclick: app.repintar }, 'Responder de nuevo')));
      resultado.focus();
    }

    var formulario = l.preguntas.length
      ? h('form', { class: 'cuestionario', onsubmit: revisar, novalidate: true },
        h('h2', {}, 'Compruebe lo que aprendió'), grupos,
        h('button', { class: 'boton' }, 'Revisar respuestas'), resultado)
      : h('div', { class: 'acciones' }, h('button', {
        class: 'boton',
        onclick: function () {
          app.guardarNota(c.id, l.id, 100);
          app.ir('#/curso/' + c.id + (siguiente ? '/' + (indice + 2) : ''));
        }
      }, siguiente ? 'Marcar como leída y seguir' : 'Marcar como leída'));

    return h('article', { class: 'hoja leccion' },
      h('p', { class: 'ruta' }, h('a', { href: '#/curso/' + c.id }, c.titulo)),
      h('h1', { 'data-numero': String(indice + 1) }, l.titulo),
      contenido, formulario);
  }

  function noEncontrado() {
    return h('div', {}, h('h1', {}, 'No encontramos esa página'),
      h('p', {}, 'Es posible que el curso no esté guardado en este equipo. Ábralo desde la lista de cursos.'),
      h('a', { class: 'boton', href: '#/' }, 'Ver los cursos'));
  }

  raiz.Vistas = { h: h, inicio: inicio, curso: curso, leccion: leccion, noEncontrado: noEncontrado, descargar: descargar, descargarTexto: descargarTexto };
})(this);
