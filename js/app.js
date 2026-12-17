/* Une todo: direcciones (#/...), acciones y avisos. */
(function () {
  'use strict';
  var h = Vistas.h;
  var principal = document.getElementById('contenido');
  var aviso = document.getElementById('aviso');
  var relojAviso;
  var conservarAviso = false; // hashchange llega después de mostrar el aviso de una acción

  var deposito = null;
  try { deposito = window.localStorage; } catch (e) { /* bloqueado: se usa la memoria */ }
  var almacen = Almacen.crear(deposito);

  var incluidos = (window.CURSOS_INCLUIDOS || []).map(function (c) {
    var r = Curso.validar(c);
    if (!r.curso) console.error('Curso incluido con errores:', r.errores);
    return r.curso;
  }).filter(Boolean);

  function propios() {
    return almacen.cursos().map(function (c) { return Curso.validar(c).curso; }).filter(Boolean);
  }

  var app = {
    almacen: almacen,
    cursos: function () { return incluidos.concat(propios()); },
    esPropio: function (id) { return propios().some(function (c) { return c.id === id; }); },
    ir: function (destino) {
      if (location.hash === destino) { pintar(); return; }
      conservarAviso = true;
      location.hash = destino;
    },
    repintar: function () { pintar(); },

    avisar: function (mensaje, accion, alPulsar) {
      clearTimeout(relojAviso);
      aviso.replaceChildren(h('span', {}, mensaje));
      if (accion) aviso.append(h('button', { type: 'button', onclick: function () { aviso.hidden = true; alPulsar(); } }, accion));
      aviso.hidden = false;
      relojAviso = setTimeout(function () { aviso.hidden = true; }, accion ? 8000 : 5000);
    },

    /** Guarda un curso. Si no se edita uno existente, nunca reemplaza otro con el mismo nombre. */
    agregarCurso: function (curso, idEditado) {
      var usados = app.cursos().map(function (c) { return c.id; });
      curso.id = idEditado || Curso.idUnico(curso.id, usados);
      var ok = almacen.guardarCurso(curso);
      app.ir('#/curso/' + curso.id);
      app.avisar(ok ? 'Curso guardado en este equipo.' : 'No hay espacio para guardar. Descargue el curso antes de cerrar.');
    },

    quitarCurso: function (curso) {
      var copia = almacen.copia();
      almacen.quitarCurso(curso.id);
      almacen.borrarNotas(curso.id);
      app.ir('#/');
      app.avisar('Curso quitado.', 'Deshacer', function () {
        almacen.restaurar(copia);
        pintar();
      });
    },

    borrarAvance: function (curso) {
      var copia = almacen.copia();
      almacen.borrarNotas(curso.id, almacen.estudiante().id);
      pintar();
      app.avisar('Avance borrado.', 'Deshacer', function () {
        almacen.restaurar(copia);
        pintar();
      });
    },

    guardarNota: function (idCurso, idLeccion, porcentaje) {
      if (!almacen.guardarNota(idCurso, idLeccion, porcentaje)) {
        app.avisar('Este navegador no permite guardar. Su avance se perderá al cerrar.');
      }
    }
  };

  function elegirVista() {
    var partes = location.hash.replace(/^#\/?/, '').split('/');
    if (!partes[0]) return Vistas.inicio(app);
    var curso = partes[1] && app.cursos().filter(function (c) { return c.id === partes[1]; })[0];
    if (partes[0] === 'editor' && (!partes[1] || curso)) return Editor.vista(app, curso || null);
    if (partes[0] === 'estudiantes') return Docente.estudiantes(app);
    if (partes[0] === 'curso' && curso) {
      if (partes[2] === 'grupo') return Docente.grupo(app, curso);
      if (partes[2] === 'imprimir') return Docente.papel(app, curso);
      if (!partes[2]) return Vistas.curso(app, curso);
      if (/^[1-9]\d*$/.test(partes[2]) && curso.lecciones[partes[2] - 1]) return Vistas.leccion(app, curso, partes[2] - 1);
    }
    return Vistas.noEncontrado();
  }

  function pintar() {
    principal.replaceChildren(elegirVista());
    document.getElementById('quien').textContent = almacen.estudiante().nombre;
    var titulo = principal.querySelector('h1');
    document.title = (location.hash.length > 2 && titulo ? titulo.textContent + ' | ' : '') + 'Aula sin Internet';
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', function () {
    if (!conservarAviso) aviso.hidden = true;
    conservarAviso = false;
    pintar();
    principal.focus({ preventScroll: true });
  });
  // El enlace "Saltar al contenido" no debe cambiar la dirección.
  document.querySelector('.saltar').addEventListener('click', function (e) { e.preventDefault(); principal.focus(); });

  pintar();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('Sin modo sin conexión:', e); });
  }
})();
