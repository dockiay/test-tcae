# test-tcae

Web para preparar la oposición de Técnico en Cuidados Auxiliares de Enfermería (TCAE) del Servicio Cántabro de Salud. No es una web oficial.

Parte de [test-dgt](https://github.com/dockiay/test-dgt), la app de la autoescuela, de la que conserva el motor: web estática (HTML, CSS y JavaScript, sin dependencias ni compilación), que funciona en móvil y ordenador, se puede instalar como app (PWA) y guarda el progreso en el navegador o, con sesión de Google, en Firebase.

## Estado del port

El plan completo está en el documento «Plan de port: de test-dgt a TCAE (primera etapa)».

- **Hecho (fase 0):** fuera el contenido y los módulos de tráfico (escenas, señales, «Explora», esquemas, bancos de preguntas), nombre y textos nuevos, los 30 temas del temario oficial y una clave de guardado propia.
- **Hecho (fase 1, código):** formato de pregunta con cuatro opciones, tipos de fuente (norma, examen, guía, propio) y origen en examen oficial (`preguntas/formato-preguntas.md`), validadores y cuatro opciones en pantalla y teclado.
- **Hecho (banco oficial):** los exámenes oficiales del SCS de 2023, 2024 y 2026 (`preguntas/banco-oficial-*.json`), con las anuladas aplazadas y las desactualizadas en lista aparte. `preguntas/banco-prueba.json` son 8 preguntas de prueba de otros temas.
- **Hecho (rediseño):** estilo de hospital: paleta sanitaria, pasillo en el camino, personaje, icono y sonidos.
- **Aparcado:** `errores.js` y `tools/build_errores.py` (paso «¿Por qué?» y errores típicos) están en el repositorio pero la web no los carga. Su sitio lo ocupará el motor socrático.
- **Hecho (fase 2):** el examen con el formato del SCS: 150 preguntas en 185 minutos, +0,40 por acierto y −0,10 por fallo, preguntas en blanco, nota sobre 60 comparada con las notas de 2026, simulacros cortos de 50 y 25 preguntas y modo «examen oficial».
- **Hecho (lo que más cae):** análisis de los tres exámenes oficiales (peso de cada tema y conceptos que se repiten). No tiene pantalla ni etiquetas: lo que más cae sale antes en cada nivel del temario, tiene un nivel más en el camino, vuelve antes al repaso escondido y a «Estudiar hoy» aunque esté dominado y entra con más probabilidad en los tests de paso.
- **Hecho (fase 4, primera parte):** el tutor socrático sin IA tras un fallo en práctica (`socratico.js`): preguntas guía de la idea equivocada (con pista y segundo intento si se falla una, y el porqué con su cita al cerrar cada paso), la pregunta otra vez con las opciones en otro orden, lección de la idea y una pregunta de refuerzo. El contenido sale de `socratico/` (piloto: tema 1).
- **Hecho (fase 4, segunda parte):** en los temas con tutor se pregunta la seguridad antes de corregir (Segura, Dudo, Ni idea), el abogado del diablo pone una objeción tras un acierto seguro, y el mapa de comprensión (`mapa.js`, `#/mapa`) lleva cada subdestreza del nivel 0 al 5: hasta el 3 con tipo test y el 4 y el 5 con preguntas de recuerdo sin opciones. Incluye el diagnóstico del tema y la calibración (cuánto se acierta con cada seguridad).
- **Hecho (fase 3):** el camino se construye de los datos: en un tema con ficha del tutor, cada subdestreza es una unidad (con su nivel de comprensión a la vista) y el resto de sus preguntas va en una última unidad; un tema sin ficha sigue siendo una unidad. El test de paso se ajusta al tamaño de la unidad. «Preparado» pide dominar el 85 % y «Estudiar hoy» da prioridad, a igual flojera, a los temas que más caen en los exámenes oficiales.
- **Siguiente:** más temas del tutor (contenido) y los momentos de diálogo que faltan: repaso guiado de los fallos de un simulacro y repaso sin avisar en «Estudiar hoy».

## Modos

- **Simulacro de examen** y **simulacro semanal**: contra reloj, con la puntuación del examen (+0,40 por acierto, −0,10 por fallo, en blanco no puntúa) y la nota sobre 60. El completo tiene 150 preguntas en 185 minutos; los cortos, 50 y 25, con la nota llevada a la misma escala. La parte general no pasa del 20 %.
- **Exámenes oficiales**: los del SCS que haya en el banco, con las preguntas en el orden del cuadernillo y las opciones sin barajar. Las reservas solo puntúan si sustituyen a una pregunta anulada.
- **Examen por temario**: práctica por cada uno de los 30 temas del Anexo I de la Orden SAL/55/2023, con explicación tras cada respuesta.
- **Camino del temario y logros**: cada tema es una etapa y, si tiene ficha del tutor, cada subdestreza una unidad. Un tema se supera al dominar el 60 % de sus preguntas y se corona con el 80 %. Es una guía: cualquier tema se puede practicar siempre.
- **Estudiar hoy**: una sesión que se prepara sola con lo que toca repasar, los temas flojos y preguntas nuevas.
- **Racha con protector**, **Mis fallos** (repaso espaciado) y **Preguntas dudosas**.
- **Guardado en la nube** y **compañero de estudio** (ver [FIREBASE.md](FIREBASE.md)). Sin sesión o sin conexión, todo sigue funcionando en local.

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html`, `app.js`, `estilos.css`, `sw.js`, `manifest.webmanifest`, `icono.svg` | La web. `app.js` tiene la lista de temas (`MATERIAS`) |
| `inicio.js`, `estudiar.js`, `oficiales.js`, `camino.js`, `celebracion.js`, `perfil.js`, `companero.js`, `fichas.js`, `animo.js` | Extensiones: portada, «Estudiar hoy» y simulacro semanal, exámenes oficiales, camino y logros, celebraciones, perfil, compañero y sonidos |
| `progreso.js`, `nube.js` | Modelo del progreso (con las constantes del examen y la fórmula de la nota, `Progreso.EXAMEN`) y sincronización con Firebase |
| `ejercicios/`, `camino-ejercicios.js`, `data/ejercicios.js` | Ejercicios que no son tipo test (clasificar, caza el error, ¿y si…?, completar, ordenar, emparejar, «Piénsala antes»). Los motores se editan en `prototipos/` y se copian con `node tools/build_ejercicios.js`. Ahora no hay ejercicios cargados |
| `data/preguntas.js` | Banco publicado. Se genera con `tools/build_data.py`; no se edita a mano |
| `socratico.js`, `socratico.css`, `data/socratico.js`, `data/socratico/` | Tutor socrático sin IA y su contenido publicado (índice y un fichero por tema, que se carga cuando hace falta). También lo genera `tools/build_data.py` |
| `preguntas/conceptos-oficiales.json`, `tools/frecuencia.py` | Qué cae más: cada pregunta oficial está clasificada a mano en un subtema y un concepto; el script calcula el peso de cada tema y los conceptos que se repiten entre exámenes y `tools/build_data.py` lo publica en `window.BANCO.frecuencia`. La web lo usa por dentro (`App.vecesCaida`, `App.priorizar`, `App.factorOlvido`) para dar más presencia a lo que más cae, sin enseñarlo. `python3 -I tools/frecuencia.py --md DIR` escribe el informe por temas |
| `socratico/` | Contenido del tutor por tema: ficha, preguntas, lecciones y etiquetas para preguntas de otros bancos. Formato en `socratico/FORMATO.md`; se valida con `tools/build_socratico.py` |
| `preguntas/` | Bancos de preguntas (`banco-*.json`) y su formato |
| `tools/` | Generadores y validadores |
| `admin/` | Panel de administración, solo lectura |
| `pruebas/reglas/` | Pruebas de `firestore.rules` con el emulador |
| `pruebas/banco/`, `pruebas/examen/` | Pruebas del validador de preguntas (`python3 pruebas/banco/prueba_validador.py`) y de la nota del examen (`node pruebas/examen/prueba_examen.js`) |
| `firebase.json`, `firestore.rules`, `.github/workflows/firebase.yml` | Alojamiento, reglas y publicación automática en Firebase |

En los datos, el número de tema (1 a 30) viaja en el campo `materia`, heredado de test-dgt.

## Añadir preguntas

1. Deja el banco nuevo como `preguntas/banco-<nombre>.json` (formato en `preguntas/formato-preguntas.md`).
2. Ejecuta `python3 tools/build_data.py`.
3. Sube los cambios. Cambia `VERSION` en `sw.js` para que los móviles con la app instalada recojan las preguntas nuevas.

El script solo publica preguntas con `estado: "verificada"`, cuatro opciones, respuesta válida, tema de 1 a 30 y fuente completa según su tipo. Si alguna pregunta no cumple, la lista y termina con error. `python3 pruebas/banco/prueba_validador.py` prueba el validador y `python3 tools/cobertura.py` cuenta las preguntas por tema.

Al añadir preguntas de un examen oficial, clasifícalas también en `preguntas/conceptos-oficiales.json` (un concepto por pregunta). `python3 -I tools/frecuencia.py` avisa de las que falten y `python3 pruebas/banco/prueba_frecuencia.py` lo comprueba.

## Publicar

En Firebase Hosting, automáticamente con cada cambio en `main` cuando el repositorio tiene la variable `FIREBASE_PROJECT_ID` y sus secretos (configuración en [FIREBASE.md](FIREBASE.md)). Mientras falte la variable, la publicación se salta.

## Fuentes

Temario: Anexo I de la Orden SAL/55/2023 (BOC de 30 de diciembre de 2023). La legislación se cita a partir de los textos consolidados de la Agencia Estatal Boletín Oficial del Estado.
