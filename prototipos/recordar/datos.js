/* Prototipo «Ejercicios para recordar»: cinco tipos distintos del tipo test y de los de prototipos/ejercicios.
   Cada ejercicio lleva su fuente con cita literal (la comprueba comprobar.py; no se enseña) y la explicación
   corta que sale al terminar: porqué + truco + enlace a la referencia.

   Tipos:
   - clasificar: `cubos` (2 o 3) y `cartas` {texto | senal, cubo}. Con 2 cubos se puede deslizar la carta.
                 Las cartas falladas vuelven al final de la pila.
   - error:      frase en `trozos`; `malo` es el índice del trozo falso; `arreglos` y `bueno` para corregirlo.
   - ysi:        `caso` (ficha con datos), `opciones` fijas y `pasos`; cada paso cambia un dato de la ficha.
   - piensa:     pregunta del banco (`banco` = id) con las opciones tapadas hasta decir cuánta seguridad se tiene.
                 Si la pregunta del banco tiene `imagen`, se copia igual y se pinta encima. comprobar() devuelve `seguridad`.
   - completar:  `texto` con {huecos} y `senuelos`; se rellenan tocando fichas. */
// Los ejercicios de tráfico se quitaron al portar a TCAE. Los nuevos van en ficheros datos-*.js con
// window.EJERCICIOS_RECORDAR.push(...), en el formato descrito arriba.
window.EJERCICIOS_RECORDAR = [];
