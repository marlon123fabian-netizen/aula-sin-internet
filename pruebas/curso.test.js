'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Curso = require('../js/curso.js');

function ejemplo() {
  return {
    formato: 1, titulo: 'Ríos de Colombia', lecciones: [
      { titulo: 'El Magdalena', contenido: 'Texto', preguntas: [
        { pregunta: '¿Uno?', opciones: ['a', 'b'], correcta: 0 },
        { pregunta: '¿Dos?', opciones: ['a', 'b', 'c'], correcta: 2 }] },
      { titulo: 'El Magdalena', contenido: 'Otro texto' }
    ]
  };
}

test('acepta un curso correcto y le da identificadores únicos', () => {
  const { curso, errores } = Curso.validar(ejemplo());
  assert.deepEqual(errores, []);
  assert.equal(curso.id, 'rios-de-colombia');
  assert.deepEqual(curso.lecciones.map(l => l.id), ['el-magdalena', 'el-magdalena-2']);
  assert.deepEqual(curso.lecciones[1].preguntas, []);
});

test('validar de nuevo un curso ya validado no lo cambia', () => {
  const uno = Curso.validar(ejemplo()).curso;
  assert.deepEqual(Curso.validar(JSON.parse(JSON.stringify(uno))).curso, uno);
});

test('explica qué falta', () => {
  const malo = ejemplo();
  malo.titulo = ' ';
  malo.lecciones[0].preguntas[0].correcta = 5;
  malo.lecciones[0].preguntas[1].opciones = ['a', ''];
  const { curso, errores } = Curso.validar(malo);
  assert.equal(curso, null);
  assert.ok(errores.includes('Falta el título del curso.'));
  assert.ok(errores.includes('Lección 1, pregunta 1: indique cuál es la opción correcta.'));
  assert.ok(errores.includes('Lección 1, pregunta 2: hay una opción vacía.'));
});

test('rechaza datos que no son un curso sin fallar', () => {
  for (const x of [null, [], 'hola', 3, {}, { formato: 1, titulo: 'x', lecciones: [null] }, { formato: 1, titulo: 'x', lecciones: [{ preguntas: 'no' }] }]) {
    const r = Curso.validar(x);
    assert.equal(r.curso, null);
    assert.ok(r.errores.length > 0);
  }
  assert.equal(Curso.leerJson('{mal').curso, null);
  assert.ok(Curso.leerJson('\uFEFF' + JSON.stringify(ejemplo())).curso);
});

test('califica y aprueba desde 60 %', () => {
  const l = Curso.validar(ejemplo()).curso.lecciones[0];
  assert.deepEqual(Curso.calificar(l, [0, 2]), { aciertos: 2, total: 2, porcentaje: 100, aprobada: true, detalle: [true, true] });
  assert.equal(Curso.calificar(l, [0, 1]).aprobada, false);
  assert.equal(Curso.calificar(l, []).aciertos, 0);
});

test('calcula el avance', () => {
  const c = Curso.validar(ejemplo()).curso;
  assert.deepEqual(Curso.avance(c, {}), { hechas: 0, total: 2, completo: false });
  assert.equal(Curso.avance(c, { 'el-magdalena': 59 }).hechas, 0);
  assert.equal(Curso.avance(c, { 'el-magdalena': 60, 'el-magdalena-2': 100 }).completo, true);
});

test('exporta las notas sin permitir fórmulas', () => {
  const c = Curso.validar(ejemplo()).curso;
  const csv = Curso.notasCsv(c, [{ nombre: '=SUMA(A1)', notas: { 'el-magdalena': 80 } }, { nombre: 'Ana "la ñata"', notas: {} }]);
  assert.deepEqual(csv.split('\r\n'), [
    '\uFEFF"Estudiante";"El Magdalena";"El Magdalena";"Lecciones aprobadas"',
    `"'=SUMA(A1)";"80";"";"1"`,
    '"Ana ""la ñata""";"";"";"0"', '']);
});
