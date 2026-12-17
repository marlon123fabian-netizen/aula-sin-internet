/* Reglas de los cursos: validar, crear identificadores, calificar y calcular avance.
   No usa el navegador, por eso se puede probar con Node. */
(function (raiz) {
  'use strict';

  var FORMATO = 1;
  var MINIMO_APROBAR = 60;

  function texto(valor) { return typeof valor === 'string' ? valor.trim() : ''; }

  function esObjeto(valor) { return !!valor && typeof valor === 'object' && !Array.isArray(valor); }

  function crearId(titulo) {
    return texto(titulo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'curso';
  }

  function idUnico(base, usados) {
    var id = base;
    for (var n = 2; usados.indexOf(id) >= 0; n++) id = base + '-' + n;
    return id;
  }

  /** Devuelve { curso, errores }. Si hay errores, curso es null. */
  function validar(datos) {
    var errores = [];
    if (!esObjeto(datos)) return { curso: null, errores: ['El archivo no contiene un curso.'] };
    if (datos.formato !== FORMATO) {
      errores.push('El curso debe indicar "formato": ' + FORMATO + '.');
    }
    var titulo = texto(datos.titulo);
    if (!titulo) errores.push('Falta el título del curso.');
    if (!Array.isArray(datos.lecciones) || !datos.lecciones.length) {
      errores.push('El curso necesita al menos una lección.');
    }

    var ids = [];
    var lecciones = (Array.isArray(datos.lecciones) ? datos.lecciones : []).map(function (dato, i) {
      var l = esObjeto(dato) ? dato : {};
      var donde = 'Lección ' + (i + 1);
      var tituloLeccion = texto(l.titulo);
      if (!tituloLeccion) errores.push(donde + ': falta el título.');
      if (!texto(l.contenido)) errores.push(donde + ': falta el contenido.');
      var id = idUnico(crearId(texto(l.id) || tituloLeccion), ids);
      ids.push(id);

      if (l.preguntas !== undefined && !Array.isArray(l.preguntas)) {
        errores.push(donde + ': las preguntas deben ser una lista.');
      }
      var preguntas = (Array.isArray(l.preguntas) ? l.preguntas : []).map(function (datoPregunta, j) {
        var p = esObjeto(datoPregunta) ? datoPregunta : {};
        var dondeP = donde + ', pregunta ' + (j + 1);
        if (!texto(p.pregunta)) errores.push(dondeP + ': falta el enunciado.');
        var opciones = Array.isArray(p.opciones) ? p.opciones.map(texto) : [];
        if (opciones.length < 2 || opciones.length > 6) errores.push(dondeP + ': debe tener entre 2 y 6 opciones.');
        if (opciones.some(function (o) { return !o; })) errores.push(dondeP + ': hay una opción vacía.');
        if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta >= opciones.length) {
          errores.push(dondeP + ': indique cuál es la opción correcta.');
        }
        return { pregunta: texto(p.pregunta), opciones: opciones, correcta: p.correcta, explicacion: texto(p.explicacion) };
      });
      return { id: id, titulo: tituloLeccion, contenido: typeof l.contenido === 'string' ? l.contenido : '', preguntas: preguntas };
    });

    if (errores.length) return { curso: null, errores: errores };
    return {
      errores: [],
      curso: {
        formato: FORMATO,
        id: crearId(texto(datos.id) || titulo),
        titulo: titulo,
        descripcion: texto(datos.descripcion),
        autor: texto(datos.autor),
        licencia: texto(datos.licencia),
        lecciones: lecciones
      }
    };
  }

  function leerJson(contenido) {
    try {
      return validar(JSON.parse(String(contenido).replace(/^\uFEFF/, '')));
    } catch (e) {
      return { curso: null, errores: ['El archivo no es un JSON válido. Descárguelo de nuevo desde el editor.'] };
    }
  }

  /** respuestas: lista con el número de la opción elegida en cada pregunta. */
  function calificar(leccion, respuestas) {
    var detalle = leccion.preguntas.map(function (p, i) { return respuestas[i] === p.correcta; });
    var aciertos = detalle.filter(Boolean).length;
    var total = detalle.length;
    var porcentaje = total ? Math.round(aciertos * 100 / total) : 100;
    return { aciertos: aciertos, total: total, porcentaje: porcentaje, aprobada: porcentaje >= MINIMO_APROBAR, detalle: detalle };
  }

  /** notas: { idLeccion: mejorPorcentaje } */
  function avance(curso, notas) {
    var n = notas || {};
    var hechas = curso.lecciones.filter(function (l) {
      return typeof n[l.id] === 'number' && n[l.id] >= MINIMO_APROBAR;
    }).length;
    return { hechas: hechas, total: curso.lecciones.length, completo: hechas === curso.lecciones.length };
  }

  function letra(i) { return String.fromCharCode(97 + i); }

  /** filas: [{ nombre, notas }]. Usa punto y coma, que es lo que espera Excel en español. */
  function notasCsv(curso, filas) {
    function celda(valor) {
      var t = String(valor);
      // Un nombre como "=1+1" no debe ejecutarse como fórmula al abrir el archivo.
      if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
      return '"' + t.replace(/"/g, '""') + '"';
    }
    var tabla = [['Estudiante'].concat(curso.lecciones.map(function (l) { return l.titulo; }), ['Lecciones aprobadas'])];
    filas.forEach(function (f) {
      tabla.push([f.nombre].concat(curso.lecciones.map(function (l) {
        return typeof f.notas[l.id] === 'number' ? f.notas[l.id] : '';
      }), [avance(curso, f.notas).hechas]));
    });
    return '\uFEFF' + tabla.map(function (fila) { return fila.map(celda).join(';'); }).join('\r\n') + '\r\n';
  }

  var api = {
    FORMATO: FORMATO, MINIMO_APROBAR: MINIMO_APROBAR, crearId: crearId, idUnico: idUnico,
    validar: validar, leerJson: leerJson, calificar: calificar, avance: avance,
    letra: letra, notasCsv: notasCsv
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Curso = api;
})(this);
