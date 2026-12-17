/* Curso incluido. El formato se explica en docs/formato-curso.md */
(window.CURSOS_INCLUIDOS = window.CURSOS_INCLUIDOS || []).push({
  formato: 1,
  id: 'fracciones',
  titulo: 'Fracciones sin miedo',
  descripcion: 'Qué es una fracción, cómo compararlas y cómo sumarlas, con ejemplos de todos los días.',
  autor: 'Marlon Fabián Moncaleano Núñez',
  licencia: 'CC BY 4.0',
  lecciones: [
    {
      id: 'que-es',
      titulo: 'Partes de un todo',
      contenido: [
        'Parta una arepa en 4 pedazos iguales y cómase 3. Se comió **3/4** de la arepa.',
        '',
        '## Los dos números',
        '',
        '- **El de abajo, el denominador,** dice en cuántas partes iguales se dividió el todo.',
        '- **El de arriba, el numerador,** dice cuántas de esas partes se toman.',
        '',
        'Las partes tienen que ser iguales. Si un pedazo es más grande que los otros, ya no son cuartos.',
        '',
        '## Cuando la fracción es un entero',
        '',
        'Si toma todas las partes, tiene el todo: 4/4 es 1 arepa completa. Si toma más partes de las que tiene un todo, pasa de uno: 5/4 es 1 arepa y 1/4 más.'
      ].join('\n'),
      preguntas: [
        {
          pregunta: 'Una naranja tiene 8 cascos iguales y usted come 3. ¿Qué fracción comió?',
          opciones: ['8/3', '3/8', '3/5'],
          correcta: 1,
          explicacion: 'Son 3 partes de un total de 8.'
        },
        {
          pregunta: '¿Cuál de estas fracciones es igual a 1?',
          opciones: ['1/6', '6/1', '6/6'],
          correcta: 2,
          explicacion: 'Se toman las 6 partes de 6, es decir, el todo.'
        },
        {
          pregunta: '¿Cuál de estas fracciones es mayor que 1?',
          opciones: ['7/5', '5/7', '5/5'],
          correcta: 0,
          explicacion: 'El todo son 5 quintos, y aquí hay 7.'
        }
      ]
    },
    {
      id: 'equivalentes',
      titulo: 'Fracciones que valen lo mismo',
      contenido: [
        'Media panela y 2/4 de panela pesan igual. Cambia el número de pedazos, no la cantidad. Se llaman **fracciones equivalentes**.',
        '',
        '## Cómo encontrarlas',
        '',
        'Multiplique o divida **el numerador y el denominador por el mismo número**:',
        '',
        '- 1/2 es igual a 2/4, porque se multiplican ambos por 2.',
        '- 6/9 es igual a 2/3, porque se dividen ambos entre 3.',
        '',
        '## Cómo comparar dos fracciones',
        '',
        'Con el mismo denominador es fácil: 3/5 es mayor que 2/5.',
        '',
        'Si los denominadores son distintos, busque equivalentes que tengan el mismo. Para comparar 2/3 y 3/4:',
        '',
        '1. 2/3 es igual a 8/12.',
        '2. 3/4 es igual a 9/12.',
        '3. Como 9 es más que 8, 3/4 es mayor.'
      ].join('\n'),
      preguntas: [
        {
          pregunta: '¿Qué fracción vale lo mismo que 3/5?',
          opciones: ['6/10', '5/3', '4/6'],
          correcta: 0,
          explicacion: 'Se multiplican por 2 el numerador y el denominador.'
        },
        {
          pregunta: '¿Cuál es mayor, 1/2 o 2/5?',
          opciones: ['1/2', '2/5', 'Son iguales'],
          correcta: 0,
          explicacion: '1/2 es 5/10 y 2/5 es 4/10.'
        }
      ]
    },
    {
      id: 'sumar',
      titulo: 'Sumar y restar',
      contenido: [
        'Solo se pueden sumar pedazos del mismo tamaño.',
        '',
        '## Con el mismo denominador',
        '',
        'Sume los numeradores y deje igual el denominador: 2/7 + 3/7 = 5/7. Los pedazos siguen siendo séptimos; solo tiene más.',
        '',
        '## Con distinto denominador',
        '',
        'Para una receta necesita 1/2 taza de leche y luego 1/3 más. ¿Cuánta leche es?',
        '',
        '1. Busque un denominador que sirva para los dos: 6.',
        '2. Convierta: 1/2 es 3/6, y 1/3 es 2/6.',
        '3. Sume: 3/6 + 2/6 = **5/6** de taza.',
        '',
        'Para restar se hace lo mismo: 3/6 - 2/6 = 1/6.',
        '',
        '> Error común: sumar también los denominadores. 1/2 + 1/2 no es 2/4, porque dos mitades forman un entero.'
      ].join('\n'),
      preguntas: [
        {
          pregunta: '¿Cuánto es 1/8 + 4/8?',
          opciones: ['5/16', '5/8', '4/8'],
          correcta: 1,
          explicacion: 'Se suman los numeradores y los octavos siguen siendo octavos.'
        },
        {
          pregunta: '¿Cuánto es 1/4 + 1/2?',
          opciones: ['2/6', '1/6', '3/4'],
          correcta: 2,
          explicacion: '1/2 es 2/4, y 1/4 + 2/4 = 3/4.'
        },
        {
          pregunta: 'Tenía 3/4 de litro de jugo y sirvió 1/2 litro. ¿Cuánto queda?',
          opciones: ['1/4 de litro', '2/2 de litro', '1/2 litro'],
          correcta: 0,
          explicacion: '3/4 - 2/4 = 1/4.'
        }
      ]
    }
  ]
});
