// Pruebas de la nota del examen, el historial y las preguntas en blanco (progreso.js).
// Uso: node pruebas/examen/prueba_examen.js
"use strict";
const assert = require("assert");
const path = require("path");
global.window = {};
global.localStorage = { getItem: () => null, setItem: () => {} };
require(path.join(__dirname, "..", "..", "progreso.js"));
const P = window.Progreso;
let n = 0;
const caso = (nombre, fn) => { fn(); n++; console.log("ok  " + nombre); };

caso("nota: +0,40 por acierto y −0,10 por fallo sobre 150 preguntas", () => {
  assert.strictEqual(P.nota(150, 0, 150), 60);
  assert.strictEqual(P.nota(125, 13, 150), 48.7);
  assert.strictEqual(P.nota(75, 0, 150), 30);
  assert.strictEqual(P.nota(100, 50, 150), 35);
});
caso("nota: en blanco ni suma ni resta y nunca baja de 0", () => {
  assert.strictEqual(P.nota(0, 0, 150), 0);
  assert.strictEqual(P.nota(0, 150, 150), 0);
  assert.strictEqual(P.nota(10, 0, 150), 4);
});
caso("nota: un examen corto se lleva a la escala de 60", () => {
  assert.strictEqual(P.nota(25, 0, 25), 60);
  assert.strictEqual(P.nota(15, 5, 25), 33);
  assert.strictEqual(P.nota(100, 0, 100), 60);
  assert.strictEqual(P.nota(0, 0, 0), 0);
});
caso("tiempo: 185 minutos para 150 preguntas y proporcional para el resto", () => {
  assert.strictEqual(P.segundosExamen(150), 185 * 60);
  assert.strictEqual(P.segundosExamen(50), 3700);
  assert.strictEqual(P.segundosExamen(25), 1850);
});
caso("historial: la nota y el aprobado salen de aciertos, fallos y blancos", () => {
  const d = P.normalizar({ historial: [
    { fecha: "2026-12-01T10:00:00.000Z", total: 150, fallos: 20, blancos: 10, nota: 99, apto: false, tipo: "oficial", examen: "scs-2026" },
    { fecha: "2026-12-02T10:00:00.000Z", total: 50, fallos: 30, blancos: 0, tipo: "semanal" },
    { fecha: "2026-12-03T10:00:00.000Z", total: 25, fallos: 40, blancos: 40, tipo: "otro", examen: "<x>" },
  ] });
  const [a, b, c] = d.historial;
  assert.deepStrictEqual([a.nota, a.apto, a.tipo, a.examen, a.blancos], [46, true, "oficial", "scs-2026", 10]);
  assert.deepStrictEqual([b.nota, b.apto, b.tipo, b.blancos], [15, false, "semanal", 0]);
  assert.deepStrictEqual([c.fallos, c.blancos, c.nota, c.tipo, c.examen], [25, 0, 0, undefined, undefined]);
});
caso("en blanco: entra en el repaso sin contar como respuesta", () => {
  const d = P.vacio(), ahora = Date.UTC(2026, 11, 2, 12);
  P.registrarBlanco(d, "p1", ahora);
  assert.deepStrictEqual([d.preguntas.p1.ok, d.preguntas.p1.ko, d.preguntas.p1.c, d.preguntas.p1.h], [0, 0, 1, "0"]);
  assert.strictEqual(P.estado(d, "p1"), "repaso");
  assert.deepStrictEqual(P.paraHoy(d, ["p1"], ahora), ["p1"]);
  assert.deepStrictEqual(P.delDia(d, ahora), { r: 0, a: 0 });
  // Una dominada que se deja en blanco vuelve al repaso.
  P.registrar(d, "p2", true, ahora); P.registrar(d, "p2", true, ahora);
  assert.strictEqual(P.estado(d, "p2"), "dominada");
  P.registrarBlanco(d, "p2", ahora + 1);
  assert.strictEqual(P.estado(d, "p2"), "repaso");
  assert.strictEqual(d.preguntas.p2.ko, 0);
});
caso("preparada: tres simulacros seguidos de 50 o más preguntas por encima de la nota de plaza", () => {
  const d = P.vacio(), ex = (dia, total, fallos, blancos) => P.registrarExamen(d, { fecha: `2026-12-${dia}T10:00:00.000Z`, total, fallos, blancos, tipo: "final" });
  const criterio = () => P.preparacion(d, ["p1"], { 1: ["p1"] }).criterios.find(c => c.id === "examenes");
  ex("01", 150, 10, 5);            // 53,00
  ex("02", 25, 25, 0);             // corto: ni suma ni corta la serie
  ex("03", 50, 2, 1);              // 55,80
  assert.strictEqual(criterio().cumple, false);
  ex("04", 150, 13, 12);           // 48,70 justo
  assert.strictEqual(criterio().cumple, true);
  ex("05", 150, 14, 12);           // 48,20: se rompe la serie
  assert.strictEqual(criterio().cumple, false);
  assert.strictEqual(criterio().avance, 0);
});
console.log(`${n} casos, todos bien.`);
