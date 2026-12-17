'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { crear } = require('../js/almacen.js');

function deposito() {
  const d = {};
  return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = v; }, d };
}

test('guarda y recupera cursos sin duplicarlos', () => {
  const d = deposito();
  crear(d).guardarCurso({ id: 'a', v: 1 });
  crear(d).guardarCurso({ id: 'a', v: 2 });
  assert.deepEqual(crear(d).cursos(), [{ id: 'a', v: 2 }]);
  crear(d).quitarCurso('a');
  assert.deepEqual(crear(d).cursos(), []);
});

test('conserva la mejor nota', () => {
  const a = crear(deposito());
  a.guardarNota('c', 'l', 80);
  a.guardarNota('c', 'l', 40);
  assert.deepEqual(a.notas('c'), { l: 80 });
});

test('cada estudiante tiene sus notas y el número no se recicla', () => {
  const a = crear(deposito());
  a.guardarNota('c', 'l', 90);
  const ana = a.agregarEstudiante('Ana');
  a.elegirEstudiante(ana.id);
  assert.deepEqual(a.notas('c'), {});
  a.guardarNota('c', 'l', 50);
  assert.deepEqual([a.notas('c', 'e1'), a.notas('c', ana.id)], [{ l: 90 }, { l: 50 }]);
  a.quitarEstudiante(ana.id);
  assert.equal(a.estudiante().id, 'e1');
  const luis = a.agregarEstudiante('Luis');
  assert.notEqual(luis.id, ana.id);
  assert.deepEqual(a.notas('c', luis.id), {});
  a.quitarEstudiante(luis.id);
  assert.equal(a.quitarEstudiante('e1'), false);
});

test('borra notas de uno o de todos y permite deshacer', () => {
  const a = crear(deposito());
  a.guardarNota('c', 'l', 90);
  a.elegirEstudiante(a.agregarEstudiante('Ana').id);
  a.guardarNota('c', 'l', 70);
  const copia = a.copia();
  a.borrarNotas('c', 'e1');
  assert.deepEqual([a.notas('c', 'e1'), a.notas('c')], [{}, { l: 70 }]);
  a.borrarNotas('c');
  assert.deepEqual(a.notas('c'), {});
  a.restaurar(copia);
  assert.deepEqual([a.notas('c', 'e1'), a.notas('c')], [{ l: 90 }, { l: 70 }]);
});

test('sigue funcionando si el navegador bloquea el almacenamiento', () => {
  const a = crear({ getItem() { throw new Error(); }, setItem() { throw new Error(); } });
  assert.equal(a.guardarNota('c', 'l', 70), false);
  assert.deepEqual(a.notas('c'), { l: 70 });
  assert.deepEqual(crear(null).cursos(), []);
});

test('ignora datos dañados', () => {
  const d = deposito();
  d.d['aula:cursos'] = '{mal';
  d.d['aula:notas'] = '[]';
  d.d['aula:estudiantes'] = '[null, {"id": 3}]';
  assert.equal(crear(d).estudiantes().length, 1);
  assert.deepEqual(crear(d).cursos(), []);
  assert.deepEqual(crear(d).notas('c'), {});
});
