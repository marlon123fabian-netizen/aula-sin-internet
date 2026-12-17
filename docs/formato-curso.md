# Formato de un curso

Un curso es un archivo JSON en UTF-8. El editor lo genera, pero también se puede escribir a mano.

```json
{
  "formato": 1,
  "id": "rios-de-colombia",
  "titulo": "Ríos de Colombia",
  "descripcion": "Los ríos principales y por qué importan.",
  "autor": "Nombre del autor",
  "licencia": "CC BY 4.0",
  "lecciones": [
    {
      "id": "magdalena",
      "titulo": "El Magdalena",
      "contenido": "## Dónde nace\n\nNace en el **Macizo Colombiano**.",
      "preguntas": [
        {
          "pregunta": "¿Dónde nace el río Magdalena?",
          "opciones": ["En el Macizo Colombiano", "En la Sierra Nevada de Santa Marta"],
          "correcta": 0,
          "explicacion": "Nace en el Huila, en el Macizo Colombiano."
        }
      ]
    }
  ]
}
```

| Campo | Obligatorio | Detalle |
|---|---|---|
| `formato` | Sí | Siempre `1` |
| `titulo` | Sí | Del curso y de cada lección |
| `contenido` | Sí | Texto con el formato de abajo |
| `id` | No | Se crea a partir del título. No lo cambie después: el avance del estudiante depende de él |
| `preguntas` | No | Sin preguntas, la lección se marca como leída |
| `opciones` | Sí, en cada pregunta | De 2 a 6 |
| `correcta` | Sí, en cada pregunta | Posición de la opción correcta, contando desde `0` |

Una lección se aprueba con 60 % y se conserva la mejor nota.

## Formato del contenido

`## Subtítulo`, `### Subtítulo menor`, `**negrita**`, `*cursiva*`, `` `código` ``, listas con `- ` o `1. `, citas con `> `, bloques de código con tres comillas invertidas y enlaces `[texto](https://…)`. El HTML no se interpreta: se muestra como texto.
