/* Convierte un subconjunto de Markdown en HTML seguro.
   Los cursos se pueden importar de otras personas, así que TODO el texto se
   escapa antes de aplicar formato: un curso nunca puede inyectar HTML o código. */
(function (raiz) {
  'use strict';

  function escapar(texto) {
    return String(texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function enLinea(texto) {
    // El código se aparta primero para que su contenido no reciba formato.
    var codigos = [];
    var t = String(texto).replace(/\u0000/g, '').replace(/`([^`]+)`/g, function (_, c) {
      codigos.push('<code>' + escapar(c) + '</code>');
      return '\u0000' + (codigos.length - 1) + '\u0000';
    });
    t = escapar(t);
    // Solo se aceptan enlaces http, https y mailto.
    t = t.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g, function (_, etiqueta, url) {
      return '<a href="' + url.replace(/\*/g, '%2A') + '" target="_blank" rel="noopener noreferrer">' + etiqueta + '</a>';
    });
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return t.replace(/\u0000(\d+)\u0000/g, function (_, n) { return codigos[Number(n)]; });
  }

  var ESPECIAL = /^(#{2,3}\s|```|>\s?|[-*]\s|\d+[.)]\s)/;

  function aHtml(markdown) {
    var lineas = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
    var salida = [];
    var i = 0;

    function lista(etiqueta, patron) {
      var items = [];
      while (i < lineas.length && patron.test(lineas[i])) {
        items.push('<li>' + enLinea(lineas[i].replace(patron, '')) + '</li>');
        i++;
      }
      salida.push('<' + etiqueta + '>' + items.join('') + '</' + etiqueta + '>');
    }

    while (i < lineas.length) {
      var linea = lineas[i];
      var titulo = /^(#{2,3})\s+(.*)$/.exec(linea);
      if (!linea.trim()) { i++; continue; }
      if (/^```/.test(linea)) {
        var codigo = [];
        i++;
        while (i < lineas.length && !/^```/.test(lineas[i])) codigo.push(lineas[i++]);
        i++;
        salida.push('<pre><code>' + escapar(codigo.join('\n')) + '</code></pre>');
      } else if (titulo) {
        var nivel = titulo[1].length;
        salida.push('<h' + nivel + '>' + enLinea(titulo[2]) + '</h' + nivel + '>');
        i++;
      } else if (/^[-*]\s+/.test(linea)) {
        lista('ul', /^[-*]\s+/);
      } else if (/^\d+[.)]\s+/.test(linea)) {
        lista('ol', /^\d+[.)]\s+/);
      } else if (/^>\s?/.test(linea)) {
        var cita = [];
        while (i < lineas.length && /^>\s?/.test(lineas[i])) cita.push(lineas[i++].replace(/^>\s?/, ''));
        salida.push('<blockquote>' + enLinea(cita.join(' ')) + '</blockquote>');
      } else {
        // La primera línea siempre se consume, aunque parezca especial, para avanzar.
        var parrafo = [lineas[i++]];
        while (i < lineas.length && lineas[i].trim() && !ESPECIAL.test(lineas[i])) parrafo.push(lineas[i++]);
        salida.push('<p>' + enLinea(parrafo.join(' ')) + '</p>');
      }
    }
    return salida.join('\n');
  }

  var api = { aHtml: aHtml, escapar: escapar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Markdown = api;
})(this);
