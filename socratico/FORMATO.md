# Contenido del tutor socrático: formato

Primera etapa del tutor, sin IA: todo lo que dice el tutor está escrito y comprobado de antemano. Este formato sale del piloto del tema 1 (tarea 5.1 del plan de port) y es contra lo que se programa la fase 4 (`tutor.js`, `socratico.js`).

Cada tema vive en `socratico/tNN/` con tres ficheros:

| Fichero | Qué lleva |
|---|---|
| `tema.json` | Ficha del tema: subdestrezas, ideas equivocadas con su escalera y su lección, preguntas de recuerdo sin opciones, objeciones del abogado del diablo y diagnóstico |
| `preguntas.json` | Preguntas tipo test en el formato de los bancos (versión 2, ver `preguntas/formato-preguntas.md`), con `subdestreza` e `ideas` |
| `lecciones.json` | Lección de cada pregunta: `porque`, `descartes` (las tres falsas) y `truco`, como `preguntas/lecciones/` |

Las preguntas propias se quedan aquí: `tools/build_data.py` lee también `socratico/t*/preguntas.json` y `socratico/t*/lecciones.json` (las lecciones con `huella: null` se sellan con `tools/lecciones.py --sellar` al integrarlas).

Las preguntas oficiales del SCS no se editan en `banco-oficial-*.json`. Se etiquetan en un cuarto fichero, `socratico/tNN/etiquetas.json`, que `build_data.py` aplica encima del banco:

```json
{ "version": 1, "etiquetas": { "scs-2026-003": { "subdestreza": "t1-derechos", "ideas": { "a": "t1-derecho-por-nombre", "c": "t1-confunde-seccion-1-y-2" } } } }
```

En las oficiales, `ideas` puede cubrir solo algunas opciones falsas: si la elegida no tiene idea, el motor pasa directo a la lección.

Validación: `python3 -I tools/build_socratico.py`. Termina con error si algo no cumple las reglas de abajo.

## Identificadores

Todos llevan el prefijo del tema (`t1-`, `t11-`…) y solo minúsculas, cifras y guiones, de 2 a 60 caracteres. Son estables: el progreso de cada persona se guarda por id de subdestreza, así que no se renombran una vez publicados.

## tema.json

```json
{
  "version": 1, "tema": 1, "titulo": "…", "temario": "texto literal del Anexo I",
  "normas": { "CE": { "nombre": "…", "ref": "BOE-A-1978-31229", "url": "…", "version_consultada": "2024-02-17" } },
  "comprobado_el": "2026-12-02",
  "subdestrezas": [ { "id": "t1-derechos", "nombre": "…", "objetivo": "qué sabe hacer quien la domina", "articulos": ["CE 14 a 52"] } ],
  "diagnostico": ["t1-p001", "…"],
  "ideas": [ {
    "id": "t1-derecho-por-nombre", "subdestreza": "t1-derechos",
    "creencia": "La idea equivocada, como la pensaría quien la tiene.",
    "por_que_tienta": "Por qué es una equivocación razonable.",
    "escalera": [ paso, paso, paso ],
    "leccion": { "texto": "…", "truco": "…", "fuentes": [ fuente, … ] }
  } ],
  "recuerdo": [ { "id": "t1-r05", "subdestreza": "…", "pregunta": "…", "respuesta": "…", "fuente": fuente } ],
  "objeciones": [ { "id": "t1-o01", "subdestreza": "…", "tras_pregunta": "t1-p007", "planteamiento": "…", "paso": paso, "cierre": "…" } ]
}
```

- **Subdestrezas**: de 4 a 10 por tema. Son las unidades del camino y las filas del mapa de comprensión (niveles 0 a 5).
- **Ideas equivocadas**: cada opción falsa de cada pregunta apunta a una (`ideas` de la pregunta). Una idea puede servir a varias preguntas y a varias opciones.
- **Escalera**: 2 o 3 pasos cerrados, cada uno más estrecho que el anterior. No dan la respuesta de la pregunta: la acercan, y el último casi obliga a decirla.
- **Lección de la idea**: se enseña si, tras la escalera, se vuelve a fallar la pregunta. Lleva una o dos fuentes (el motor las enseña todas con su cita).
- **Recuerdo**: preguntas sin opciones para los niveles 4 y 5. La persona responde antes de ver la respuesta y se autoevalúa.
- **Objeciones**: el abogado del diablo. Salen tras acertar una pregunta marcada como «Segura».
- **Diagnóstico**: de 3 a 7 preguntas que cubren el tema, para el curso de un tema.

## Pasos

Todos llevan tres campos además de los de su tipo:

- `pista`: otra pregunta, más pequeña, que se enseña si se falla el paso a la primera. No da la respuesta: señala dónde mirar. Después se deja intentarlo otra vez.
- `tras`: el porqué, en una o dos frases. Se enseña siempre al cerrar el paso (se acierte o no), para que cada paso enseñe algo y no solo compruebe.
- `fuente`: de dónde sale la respuesta.

| Tipo | Campos | Respuesta correcta |
|---|---|---|
| `elegir` | `pregunta`, `opciones` (2 a 4) | `correcta`: índice de la opción, desde 0 |
| `vf` | `afirmacion` | `correcta`: `true` o `false` |
| `completar` | `texto` con un único hueco `{}`, `opciones` (2 a 4) | `correcta`: índice |
| `ordenar` | `pregunta`, `elementos` (3 a 6) | `elementos` ya en el orden correcto; la app los baraja |

Las opciones de los pasos se barajan, así que ningún texto las nombra por posición.

## Fuentes

Los mismos tipos que las preguntas (`norma`, `guia`, `propio`). En `norma`, la `cita` es texto literal de la norma, y `build_socratico.py` comprueba que aparece tal cual si encuentra el texto en `FUENTES_TXT/<NORMA>.txt`. Las 60 citas del tema 1 se comprobaron así el 2026-12-02 contra el texto consolidado del BOE (API de datos abiertos).

## Cómo lo usa el motor tras un fallo

1. La persona elige opción y dice su seguridad (Segura, Dudo, Ni idea).
2. Si falla, el motor busca la idea de la opción elegida y recorre su escalera. Si falla un paso, enseña su `pista` y deja un segundo intento; si vuelve a fallar, enseña la respuesta. En los dos casos cierra con `tras` y la cita.
3. Vuelve a la pregunta, con las opciones barajadas.
4. Si la acierta, enseña la lección de la pregunta. Si falla, enseña la lección de la idea y el descarte de esa opción, y añade a la sesión otra pregunta de la misma subdestreza.

El motor nunca actúa en simulacros ni en exámenes. La vista previa de `socratico/vista/` implementa este flujo de forma aislada, sin guardar nada.

## Tono

Socrático y pedagógico (decisión de Sergio, 2026-12-02):

- Pregunta en vez de afirmar. Cada paso es una pregunta que la persona responde, no un texto que lee.
- Ante un fallo, primero una pista que es otra pregunta; la respuesta solo llega tras el segundo fallo.
- Siempre explica el porqué al cerrar un paso, también cuando se acierta.
- Reconoce que el error es razonable (`por_que_tienta`) antes de dar la lección.
- Tú, frases cortas, sin elogios de relleno («¡Genial!», «¡Muy bien!»). Cuando da la respuesta, la da con su cita.
