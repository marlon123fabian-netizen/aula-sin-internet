/* Guarda cursos, estudiantes, notas y el borrador del editor en este navegador (localStorage).
   Si el navegador lo bloquea, la aplicación sigue funcionando hasta cerrar la pestaña. */
(function (raiz) {
  'use strict';

  var PRIMERO = { id: 'e1', nombre: 'Estudiante 1' };

  function crear(deposito) {
    var memoria = {};

    function leer(clave, porDefecto) {
      if (Object.prototype.hasOwnProperty.call(memoria, clave)) return memoria[clave];
      try {
        var crudo = deposito.getItem('aula:' + clave);
        return crudo === null ? porDefecto : JSON.parse(crudo);
      } catch (e) { return porDefecto; }
    }

    function escribir(clave, valor) {
      try {
        deposito.setItem('aula:' + clave, JSON.stringify(valor));
        delete memoria[clave];
        return true;
      } catch (e) {
        memoria[clave] = valor;
        return false;
      }
    }

    function esMapa(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
    function mapa(v) { return esMapa(v) ? v : {}; }

    var a = {
      cursos: function () { var v = leer('cursos', []); return Array.isArray(v) ? v : []; },
      guardarCurso: function (curso) {
        return escribir('cursos', a.cursos().filter(function (c) { return c.id !== curso.id; }).concat([curso]));
      },
      quitarCurso: function (id) {
        return escribir('cursos', a.cursos().filter(function (c) { return c.id !== id; }));
      },

      // Estudiantes: siempre hay al menos uno.
      estudiantes: function () {
        var v = leer('estudiantes', []);
        v = (Array.isArray(v) ? v : []).filter(function (e) { return esMapa(e) && typeof e.id === 'string' && typeof e.nombre === 'string'; });
        return v.length ? v : [{ id: PRIMERO.id, nombre: PRIMERO.nombre }];
      },
      estudiante: function () {
        var lista = a.estudiantes();
        var id = leer('estudiante', null);
        return lista.filter(function (e) { return e.id === id; })[0] || lista[0];
      },
      elegirEstudiante: function (id) { return escribir('estudiante', id); },
      agregarEstudiante: function (nombre) {
        var lista = a.estudiantes();
        // El número nunca se repite, para no heredar las notas de alguien que se quitó.
        var numero = Math.max(Number(leer('ultimoEstudiante', 1)) || 1, lista.length) + 1;
        escribir('ultimoEstudiante', numero);
        var nuevo = { id: 'e' + numero, nombre: nombre };
        escribir('estudiantes', lista.concat([nuevo]));
        return nuevo;
      },
      renombrarEstudiante: function (id, nombre) {
        return escribir('estudiantes', a.estudiantes().map(function (e) { return e.id === id ? { id: id, nombre: nombre } : e; }));
      },
      quitarEstudiante: function (id) {
        var lista = a.estudiantes();
        if (lista.length < 2) return false;
        var todas = a.todasLasNotas();
        delete todas[id];
        escribir('notas', todas);
        return escribir('estudiantes', lista.filter(function (e) { return e.id !== id; }));
      },

      // Notas: { estudiante: { curso: { leccion: porcentaje } } }
      todasLasNotas: function () { return mapa(leer('notas', {})); },
      notas: function (idCurso, idEstudiante) {
        return mapa(mapa(a.todasLasNotas()[idEstudiante || a.estudiante().id])[idCurso]);
      },
      guardarNota: function (idCurso, idLeccion, porcentaje) {
        var quien = a.estudiante().id;
        var todas = a.todasLasNotas();
        var suyas = todas[quien] = mapa(todas[quien]);
        var notas = suyas[idCurso] = mapa(suyas[idCurso]);
        // Se conserva la mejor nota.
        notas[idLeccion] = Math.max(porcentaje, typeof notas[idLeccion] === 'number' ? notas[idLeccion] : 0);
        return escribir('notas', todas);
      },
      /** Borra las notas de un curso: las de un estudiante o, si no se indica, las de todos. */
      borrarNotas: function (idCurso, idEstudiante) {
        var todas = a.todasLasNotas();
        Object.keys(todas).forEach(function (quien) {
          if (esMapa(todas[quien]) && (!idEstudiante || quien === idEstudiante)) delete todas[quien][idCurso];
        });
        return escribir('notas', todas);
      },

      /** Fotografía de todo, para poder deshacer. */
      copia: function () {
        return JSON.stringify({ cursos: a.cursos(), estudiantes: a.estudiantes(), estudiante: a.estudiante().id, notas: a.todasLasNotas() });
      },
      restaurar: function (copia) {
        var c = JSON.parse(copia);
        Object.keys(c).forEach(function (k) { escribir(k, c[k]); });
      },

      borrador: function () { var b = leer('borrador', null); return esMapa(b) ? b : null; },
      guardarBorrador: function (b) { return escribir('borrador', b); }
    };
    return a;
  }

  var api = { crear: crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Almacen = api;
})(this);
