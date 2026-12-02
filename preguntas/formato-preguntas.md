# Formato de los bancos de preguntas

Un fichero JSON por banco, en `preguntas/banco-<nombre>.json`. Las preguntas propias de cada tema del tutor socrático van en `socratico/tNN/preguntas.json`, con el mismo formato. `python3 tools/build_data.py` los valida todos y genera `data/preguntas.js`, que es lo que lee la web. Si alguna pregunta no cumple, el script la lista y termina con error.

```json
{
  "version": 2,
  "normativa_consultada": {
    "LAP": { "ref": "BOE-A-2002-22188", "ultima_actualizacion": "2023-03-01" }
  },
  "preguntas": [
    {
      "id": "scs-2026-037",
      "materia": 11,
      "tema": "consentimiento_informado",
      "enunciado": "Texto de la pregunta, tal como salió en el examen.",
      "opciones": { "a": "…", "b": "…", "c": "…", "d": "…" },
      "correcta": "c",
      "explicacion": "",
      "fuente": { "tipo": "examen" },
      "oficial": { "examen": "scs-2026", "numero": 37, "reserva": false },
      "subdestreza": null,
      "ideas": null,
      "imagen": null,
      "estado": "verificada",
      "verificado_el": "2026-12-02",
      "notas_revision": ""
    }
  ]
}
```

## Campos de la pregunta

| Campo | Obligatorio | Qué es |
|---|---|---|
| `id` | Sí | Único en todos los bancos. Para las oficiales, `scs-<año>-<número con tres cifras>` y `scs-<año>-r<número con dos cifras>` para las de reserva |
| `materia` | Sí | Número de tema del temario, de 1 a 30 (Anexo I de la Orden SAL/55/2023). El nombre viene heredado de test-dgt |
| `tema` | No | Etiqueta libre del subtema dentro del tema, en minúsculas y con guiones bajos. Solo se usa para agrupar |
| `enunciado` | Sí | Texto de la pregunta. En las oficiales, literal |
| `opciones` | Sí | Siempre cuatro: `a`, `b`, `c` y `d`, sin la letra dentro del texto |
| `correcta` | Sí | Una sola letra |
| `explicacion` | No | Explicación corta que se enseña tras responder. Puede ir vacía en las oficiales hasta que tengan lección |
| `fuente` | Sí | De dónde sale que la respuesta es esa. Ver «Tipos de fuente» |
| `oficial` | Solo en las de examen | `{ "examen", "numero", "reserva" }`. Ver «Exámenes oficiales» |
| `subdestreza` | No | Identificador de la subdestreza de la ficha del tema, por ejemplo `t11-consentimiento`. Minúsculas, cifras y guiones |
| `ideas` | No | Qué idea equivocada delata cada opción falsa: `{ "a": "t11-confunde-informar-con-consentir", "b": "…" }`. Solo letras de opciones falsas. Las usa el motor socrático |
| `imagen` | No | `null` o `{ "src": "img/…", "alt": "…", "credito": "…" }`. Con `{ "pendiente": "…" }` la pregunta se aplaza |
| `estado` | Sí | `verificada` (se publica), `pendiente_revision` o `descartada` (dan error si están en un banco), `anulada` (se aplaza sin error) y `desactualizada` (oficial que ya no vale por un cambio de norma, temario o criterio; ver «Vigencia») |
| `vigencia` | Solo en las desactualizadas | `{ "estado", "motivo", "revisado_el", "norma" }`. `motivo` es obligatorio en las desactualizadas. En las vigentes es opcional y deja constancia de la comprobación (`vigente` o `vigente_con_nota`) |
| `verificado_el`, `notas_revision` | No | Fecha de la comprobación y notas para quien revise |

Si el tema tiene ficha del tutor (`socratico/tNN/tema.json`), `subdestreza` e `ideas` tienen que existir en ella. Para ponérselas a una pregunta de otro banco (las oficiales) sin tocar ese banco, se usa `socratico/tNN/etiquetas.json`: `{ "version": 1, "etiquetas": { "scs-2026-003": { "subdestreza": "…", "ideas": { "a": "…" } } } }`.

El orden de las opciones se baraja en la práctica, salvo cuando alguna se refiere a otra («todas las anteriores», «a y c son correctas»). Por eso las explicaciones y lecciones no deben nombrar las opciones por su letra.

## Tipos de fuente

`fuente.tipo` dice qué clase de prueba respalda la respuesta. Si falta, se entiende `norma`.

| Tipo | Para qué | Campos obligatorios |
|---|---|---|
| `norma` | Legislación (temas 1 a 8 y 11, sobre todo) | `norma` (una clave de `NORMAS` en `tools/build_data.py`), `articulo`, `url` (boe.es o boc.cantabria.es) y `cita`, el texto literal que justifica la respuesta. Opcional `version_consultada` |
| `examen` | Pregunta de un examen oficial cuya respuesta la da la plantilla definitiva | Ninguno más: la referencia sale del campo `oficial`. Opcional `url` de la plantilla |
| `guia` | Guías y documentos de organismos públicos (Ministerio de Sanidad, INSST, AEMPS…) | `titulo`, `organismo`, `fecha` (año o fecha de la edición) y `url` de una web oficial admitida. Opcionales `pagina` y `cita` |
| `propio` | Contenido propio comprobado con un manual que no se puede reproducir | `referencia`: libro y página con que se verificó. No lleva `url` ni se copia texto del manual |

Una pregunta oficial puede llevar una fuente mejor que `examen` cuando se conozca (por ejemplo, el artículo de la ley). El campo `oficial` se mantiene igual.

## Exámenes oficiales

`oficial.examen` es una de estas claves (lista `EXAMENES` en `tools/build_data.py`):

| Clave | Examen | Preguntas | Reservas | Minutos |
|---|---|---|---|---|
| `scs-2023` | SCS, Orden SAN/43/2021 | 150 | 10 | sin comprobar |
| `scs-2024` | SCS, Orden SAN/77/2022 (estabilización) | 100 | 10 | sin comprobar |
| `scs-2026` | SCS, Orden SAL/55/2023 | 150 | 10 | 185 |

- `numero` es el número de la pregunta en el cuadernillo. Las de reserva llevan `"reserva": true` y su propio número, de 1 a 10.
- Las preguntas que el tribunal anuló van en el banco con `"estado": "anulada"` y `"correcta": null`. No se publican, pero quedan guardadas para reconstruir el examen tal como fue.
- Las preguntas oficiales que han quedado desfasadas por un cambio de norma, de temario o de criterio técnico llevan `"estado": "desactualizada"` y `vigencia.motivo`. Se validan como una verificada y conservan la respuesta de la plantilla, pero `build_data.py` las escribe aparte, en `window.BANCO.desactualizadas`: no salen en práctica y el examen oficial las enseña en su sitio sin puntuar ni hacer entrar una reserva. Nunca se cambia la respuesta de una oficial; si interesa una versión al día, se añade una pregunta nueva sin `oficial` (id `scs-AAAA-NNN-act`) con fuente de tipo `norma` o `guia`.
- Un banco por examen: `banco-oficial-2023.json`, `banco-oficial-2024.json` y `banco-oficial-2026.json`.
- La web monta con ellas el modo «examen oficial» (`oficiales.js`): las preguntas por su `numero`, las reservas al final y las opciones sin barajar. Por cada pregunta del cuadernillo que falta (anulada), puntúa una reserva, por orden. Si el examen no tiene `minutos`, el tiempo se calcula al ritmo del actual (185 minutos para 150 preguntas).

## Lecciones

Las lecciones al fallar van aparte, en `preguntas/lecciones/lote-NN.json`, atadas a la pregunta por una huella (ver `tools/lecciones.py`):

```json
{ "lecciones": [ {
  "id": "scs-2026-037", "huella": "…",
  "porque": "La lógica de la respuesta correcta.",
  "descartes": { "a": "Por qué no vale.", "b": "Por qué no vale.", "d": "Por qué no vale." },
  "truco": "Regla para recordarlo, o null."
} ] }
```

`descartes` lleva exactamente las tres opciones falsas.
