/* Curso incluido. El formato se explica en docs/formato-curso.md */
(window.CURSOS_INCLUIDOS = window.CURSOS_INCLUIDOS || []).push({
  formato: 1,
  id: 'seguridad-digital',
  titulo: 'Seguridad digital para todos los días',
  descripcion: 'Contraseñas, mensajes engañosos y copias de seguridad, explicados sin palabras técnicas.',
  autor: 'Marlon Fabián Moncaleano Núñez',
  licencia: 'CC BY 4.0',
  lecciones: [
    {
      id: 'contrasenas',
      titulo: 'Contraseñas que sí protegen',
      contenido: [
        'Una contraseña corta o repetida es como usar la misma llave para la casa, el trabajo y la moto: si alguien la copia, entra a todo.',
        '',
        '## Qué hace fuerte a una contraseña',
        '',
        '- **Que sea larga.** Cuatro o cinco palabras sin relación entre sí son más difíciles de adivinar que una palabra corta con símbolos.',
        '- **Que sea distinta en cada cuenta.** Así, si roban una, las demás siguen a salvo.',
        '- **Que no hable de usted.** Evite nombres, fechas de nacimiento y números de documento.',
        '',
        '## Cómo recordarlas',
        '',
        'No hace falta memorizarlas todas. Un gestor de contraseñas las guarda por usted, y solo tiene que recordar una. Muchos celulares y navegadores ya traen uno.',
        '',
        '## Un segundo candado',
        '',
        'La **verificación en dos pasos** pide algo más que la contraseña, como un código en su celular. Actívela primero en su correo, porque desde ahí se recuperan las demás cuentas.',
        '',
        '> Nadie de soporte necesita su contraseña ni su código para ayudarle. Si se los piden, no los entregue.'
      ].join('\n'),
      preguntas: [
        {
          pregunta: '¿Cuál de estas ideas produce la contraseña más segura?',
          opciones: ['Su nombre y su año de nacimiento', 'Cinco palabras sin relación entre sí', 'La misma de siempre con un número al final'],
          correcta: 1,
          explicacion: 'Es larga, fácil de recordar y no contiene datos personales.'
        },
        {
          pregunta: '¿En qué cuenta conviene activar primero la verificación en dos pasos?',
          opciones: ['En el correo', 'En un juego', 'En la que menos usa'],
          correcta: 0,
          explicacion: 'Quien entra a su correo puede pedir contraseñas nuevas de casi todas sus otras cuentas.'
        },
        {
          pregunta: 'Alguien llama, dice ser de soporte y le pide el código que acaba de recibir. ¿Qué hace?',
          opciones: ['Se lo da, porque es de soporte', 'Le da solo la mitad', 'No lo entrega y cuelga'],
          correcta: 2,
          explicacion: 'Ese código es la llave de su cuenta. Si tiene dudas, llame usted al número oficial.'
        }
      ]
    },
    {
      id: 'mensajes-enganosos',
      titulo: 'Cómo reconocer un mensaje engañoso',
      contenido: [
        'Muchos robos de cuentas empiezan con un mensaje que parece real. El engaño se llama *phishing* y busca que usted actúe rápido y sin pensar.',
        '',
        '## Señales de alerta',
        '',
        '- **Urgencia.** "Su cuenta se cierra hoy", "último aviso".',
        '- **Un premio o un cobro inesperado.**',
        '- **Una dirección parecida, pero no igual.** Revise el correo completo del remitente, no solo el nombre.',
        '- **Le piden datos** que esa entidad ya debería tener.',
        '',
        '## Qué hacer',
        '',
        '1. No toque el enlace ni abra el archivo.',
        '2. Entre usted a la página, escribiendo la dirección, o llame al número oficial.',
        '3. Reporte el mensaje y bórrelo.',
        '',
        '## Si ya cayó',
        '',
        'Pasa, y actuar pronto ayuda. Cambie la contraseña de esa cuenta y de todas donde use la misma. Si entregó datos bancarios, llame de inmediato a su banco.'
      ].join('\n'),
      preguntas: [
        {
          pregunta: 'Recibe: "Su cuenta será bloqueada en 1 hora, confirme aquí". ¿Qué es lo primero que hace?',
          opciones: ['Toca el enlace para no perder la cuenta', 'Entra por su cuenta a la página oficial y revisa', 'Reenvía el mensaje a sus contactos'],
          correcta: 1,
          explicacion: 'Si el problema es real, también lo verá al entrar por el camino normal.'
        },
        {
          pregunta: 'El nombre del remitente es el de su banco. ¿Eso prueba que es real?',
          opciones: ['Sí, el nombre no se puede cambiar', 'No, hay que revisar la dirección completa y, ante la duda, llamar'],
          correcta: 1,
          explicacion: 'Cualquiera puede escribir el nombre que quiera al enviar un correo.'
        }
      ]
    },
    {
      id: 'copias',
      titulo: 'Copias de seguridad sin enredos',
      contenido: [
        'Los equipos se dañan, se pierden y se roban. Una copia de seguridad convierte una tragedia en una molestia.',
        '',
        '## La regla 3-2-1',
        '',
        '- **3** copias de lo importante, contando el original.',
        '- **2** medios distintos, por ejemplo el computador y un disco externo.',
        '- **1** copia en otro lugar, como la nube o la casa de un familiar.',
        '',
        '## Empiece por lo que no se puede reemplazar',
        '',
        'Los programas se vuelven a instalar. Las fotos, los trabajos y los documentos no.',
        '',
        '## Pruebe la copia',
        '',
        'Abra de vez en cuando un archivo desde la copia. Si no abre, **todavía no tiene una copia**.'
      ].join('\n'),
      preguntas: [
        {
          pregunta: 'Guarda sus fotos en el computador y en un disco externo que deja al lado. ¿Qué falta según la regla 3-2-1?',
          opciones: ['Nada, ya cumple', 'Una copia en otro lugar', 'Un disco más rápido'],
          correcta: 1,
          explicacion: 'Un robo o una inundación podría llevarse las dos copias a la vez.'
        },
        {
          pregunta: '¿Cómo sabe que su copia sirve?',
          opciones: ['Porque el disco es nuevo', 'Porque no salió ningún error', 'Porque abrió archivos desde la copia'],
          correcta: 2,
          explicacion: 'Abrir los archivos es la única prueba de que los podrá recuperar.'
        }
      ]
    }
  ]
});
