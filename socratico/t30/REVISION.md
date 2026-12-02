# Tema 30 (gestante y recién nacido sano): nota de revisión

Generador: `/mnt/project-files/tcae/autor/autor_t30.py`. Salida: `socratico/t30/`. 10 subdestrezas, 51 ideas, 117 pasos, 36 propias, 14 recuerdos, 3 objeciones, 28 de 29 oficiales etiquetadas.

## 1. Frecuencia y prioridad

29 oficiales: 13 de 2023 (con 1 reserva y 1 anulada), 8 de 2024 (con 1 reserva) y 8 de 2026. El recién nacido son 18 de las 29.

| Subdestreza | 2023 | 2024 | 2026 | Total | Prioridad | Ideas / propias |
|---|---|---|---|---|---|---|
| t30-rn-aspecto (vérnix, meconio, fontanelas, cordón) | 2 | 2 | 1 | 5 | Alta (vérnix 2 de 3, meconio-fontanelas 2 de 3) | 7 / 5 |
| t30-rn-somatometria (antropometría, peso, percentiles) | 1 | 2 | 1 | 4 | Máxima (3 de 3) | 5 / 3 |
| t30-rn-constantes (frecuencia cardíaca) | 1 anulada | 1 | 1 | 3 | Máxima (3 de 3) | 3 / 3 |
| t30-rn-nacimiento (neonatal, transición, Apgar, incubadora) | 2 (1 reserva) | 1 (reserva) | 1 | 4 | Alta | 7 / 4 |
| t30-rn-cuidados (ojos, baño, cordón) | 0 | 0 | 2 | 2 | Alta (2 de 3 contando scs-2024-063, del tema 17) | 5 / 4 |
| t30-lactancia (prolactina, calostro) | 0 | 1 | 1 | 2 | Alta (3 de 3 junto con el puerperio) | 6 / 4 |
| t30-parto-puerperio | 1 | 0 | 0 | 1 | Alta (mismo concepto 3 de 3) | 4 / 3 |
| t30-reproduccion (caracteres sexuales, anatomía y patología genital) | 6 | 0 | 0 | 6 | Media: todo de 2023, no se ha repetido | 6 / 4 |
| t30-embarazo (a término, O'Sullivan, educación de la gestante) | 0 | 1 | 1 | 2 | Media | 5 / 4 |
| t30-planificacion | 0 | 0 | 0 | 0 | Baja: solo por temario | 3 / 3 |

Cada concepto de 2 o 3 exámenes tiene su idea y su recuerdo (r06, r07, r09 a r14).

## 2. Datos que conviene comprobar con el libro

Todo es fuente `propio`, que hay que comprobar con *Técnicas básicas de enfermería* (Pérez de la Plaza y Fernández Espinosa, McGraw-Hill). La única `guia` es la página de la OMS sobre lactancia (who.int/health-topics/breastfeeding), para la lactancia exclusiva hasta los 6 meses.

- **Frecuencia cardíaca del RN**: la propia dice «por encima de 100 y hasta unos 160», para no contradecir ninguna plantilla. Hay que confirmar el rango del libro.
- **Pérdida fisiológica de peso de hasta un 10 %**: algunos manuales dicen del 5 al 10 %.
- **Expulsión del meconio en 24-48 h** y **ictericia fisiológica desde el 2.º-3.º día** (patológica si aparece en las primeras 24 h).
- **Cura del cordón**: la ficha enseña cura seca, con el pañal doblado por debajo. El agua oxigenada o un antiséptico fuerte no son la cura de rutina, y si el centro usa uno se sigue su protocolo. Hay manuales antiguos que dicen alcohol de 70º.
- **O'Sullivan**: 50 g de glucosa, glucemia a la hora, semanas 24-28.
- **Temperatura normal del RN, 36,5-37,5 °C**, en la idea de la incubadora.
- **Fontanelas**: la anterior es la mayor y la que más tarda en cerrarse. No se dan edades de cierre porque cambian según el libro.
- Planificación familiar (preservativo y ITS, lactancia y amenorrea en menos de 6 meses, píldora de urgencia): hay que comprobar en qué apartado lo trata el libro.

## 3. Oficiales dudosas

- **scs-2023-143** (frecuencia cardíaca, anulada): no se etiqueta, porque `build_data.py` salta las anuladas y la etiqueta quedaría huérfana.
- **scs-2024-036 y scs-2026-144**: tienen el mismo enunciado y respuestas distintas, «100/160» en 2024 y «120/160» en 2026. Cada una es la única opción dentro del rango en su pregunta, así que las dos plantillas se sostienen. La lección, el recuerdo r09 y la objeción o01 explican la discrepancia.
- **scs-2026-147** (baño con cordón, «según la IHAN»): la plantilla da baño de esponja sin sumergir el muñón. Hay recomendaciones más recientes, de la AEP y de algunos hospitales IHAN, que admiten el baño por inmersión antes de que caiga el cordón si luego se seca bien. Puede quedar discutible o desfasada. No la he cambiado, y la ficha lleva a la respuesta de la plantilla.
- **scs-2023-141 y scs-2024-034**: escriben «vérmix caseosa» y «vérmix gaseosa». Es una errata de «vérnix caseosa», la respuesta es la misma y la lección lo aclara.
- **scs-2023-148** (hipertrofia prostática) y **scs-2023-149** (infecciones genitales): son patología genital, que encaja poco en «introducción a la fecundación». No veo otro tema mejor y las dejo en el 30, en t30-reproduccion. Su peso real en el tema es bajo.
- **scs-2023-146** (caracteres sexuales primarios del hombre, respuesta: testículos): algunos libros llaman primarios a todos los órganos genitales. La ficha sigue la plantilla (primario = gónada).
- **scs-2023-145**: la opción sobre la espermatogénesis está mal redactada. No afecta a la respuesta.
- **scs-2026-146** (limpieza de ojos): el análisis de frecuencia la agrupa en el concepto del tema 17. En el banco es materia 30 y aquí la etiqueto en t30-rn-cuidados.
