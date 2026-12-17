'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Curso = require('../js/curso.js');

const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const citados = [...leer('index.html').matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]);

test('los cursos incluidos son válidos', () => {
  const window = {};
  for (const f of fs.readdirSync(path.join(raiz, 'cursos'))) new Function('window', leer('cursos/' + f))(window);
  assert.ok(window.CURSOS_INCLUIDOS.length);
  for (const c of window.CURSOS_INCLUIDOS) assert.deepEqual(Curso.validar(c).errores, []);
});

test('todo lo que usa la página existe y se guarda para usarlo sin conexión', () => {
  const sw = leer('sw.js');
  for (const f of citados) {
    assert.ok(fs.existsSync(path.join(raiz, f)), 'no existe ' + f);
    assert.ok(sw.includes("'" + f + "'"), 'falta en sw.js: ' + f);
  }
});

test('la página no depende de ningún sitio externo', () => {
  for (const f of citados) assert.doesNotMatch(f, /^(https?:)?\/\//);
  assert.doesNotMatch(leer('css/estilos.css'), /url\(|@import/);
});
