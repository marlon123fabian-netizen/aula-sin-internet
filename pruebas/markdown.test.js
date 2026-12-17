'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { aHtml } = require('../js/markdown.js');

test('da formato a títulos, listas, citas y párrafos', () => {
  assert.equal(aHtml('## Hola\n\nUno\ndos\n\n- a\n- b\n\n1. x\n2. y\n\n> cita'),
    '<h2>Hola</h2>\n<p>Uno dos</p>\n<ul><li>a</li><li>b</li></ul>\n<ol><li>x</li><li>y</li></ol>\n<blockquote>cita</blockquote>');
});

test('da formato en línea y respeta el código', () => {
  assert.equal(aHtml('**a** *b* `**c**`'), '<p><strong>a</strong> <em>b</em> <code>**c**</code></p>');
  assert.equal(aHtml('```\n<b>\n```'), '<pre><code>&lt;b&gt;</code></pre>');
});

test('nunca deja pasar HTML del curso', () => {
  for (const ataque of ['<script>alert(1)</script>', '## <img src=x onerror=alert(1)>', '- <svg onload=alert(1)>', '`<iframe>`', '> <a href="x">y</a>']) {
    assert.doesNotMatch(aHtml(ataque), /<(script|img|svg|iframe|a)\b/);
  }
});

test('solo enlaza direcciones seguras y sin romper el atributo', () => {
  assert.match(aHtml('[web](https://ejemplo.org/a?b=1&c=2)'), /href="https:\/\/ejemplo\.org\/a\?b=1&amp;c=2"/);
  assert.doesNotMatch(aHtml('[x](javascript:alert(1))'), /<a /);
  assert.doesNotMatch(aHtml('[x](data:text/html,hola)'), /<a /);
  assert.doesNotMatch(aHtml('[x](https://a.co/"onmouseover="alert(1))'), /"onmouseover="/);
});

test('termina con entradas raras', () => {
  for (const t of ['', null, '##', '```', '- ', '1.', '>', '-', '\u00000\u0000']) assert.equal(typeof aHtml(t), 'string');
});
