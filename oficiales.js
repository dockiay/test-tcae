/* Exámenes oficiales del Servicio Cántabro de Salud, tal como fueron: las preguntas en el orden del
   cuadernillo, las opciones con su letra original, el reloj del examen y la nota con su fórmula.
   Extensión de app.js: salen de las preguntas del banco que llevan el campo «oficial»
   (formato en preguntas/formato-preguntas.md). Expone window.Oficiales. */
(function () {
  "use strict";
  const A = window.App, P = window.Progreso;
  if (!A || !P) return;
  const { h, fila, grupo, cabecera, pantalla, plural, fmtNota } = A;

  // Un examen: las preguntas del cuadernillo que hay en el banco, en su orden, y detrás las de reserva.
  // Las anuladas no están (el banco no las publica). Por cada pregunta del cuadernillo que falta puntúa
  // una reserva, por su orden, que es lo que hace el tribunal; las demás reservas se responden pero no
  // entran en la nota. Las desactualizadas (lo que preguntaban ya no vale hoy) salen en su sitio, para
  // que el examen sea el que fue, pero no puntúan ni hacen entrar una reserva.
  function examen(clave) {
    const def = A.EXAMENES[clave];
    if (!def) return null;
    const suyas = [...A.PREGUNTAS, ...(A.DESACTUALIZADAS || [])].filter(p => p.oficial && p.oficial.examen === clave);
    if (!suyas.some(p => !p.desactualizada)) return null;
    const porNumero = (a, b) => a.oficial.numero - b.oficial.numero;
    const cuerpo = suyas.filter(p => !p.oficial.reserva).sort(porNumero), reservas = suyas.filter(p => p.oficial.reserva).sort(porNumero);
    const faltan = Math.max(0, def.preguntas - cuerpo.length), entran = new Set(reservas.slice(0, faltan));
    const lista = [...cuerpo, ...reservas], viejas = lista.filter(p => p.desactualizada);
    const noPuntuan = new Set(lista.filter(p => p.desactualizada || (p.oficial.reserva && !entran.has(p))).map(p => p.id));
    return { clave, def, lista, cuerpo, reservas, faltan, viejas, puntuan: lista.length - noPuntuan.size, noPuntuan,
      // El tiempo real si se conoce; si no, al ritmo del examen (185 minutos para 150 preguntas).
      segundos: def.minutos ? def.minutos * 60 : P.segundosExamen(def.preguntas) };
  }
  const examenes = () => Object.keys(A.EXAMENES).map(examen).filter(Boolean).sort((a, b) => a.clave < b.clave ? 1 : -1);
  const intentos = clave => A.datos.historial.filter(r => r.tipo === "oficial" && r.examen === clave);
  const opciones = x => ({ lista: x.lista, tipo: "oficial", titulo: x.def.nombre, examen: x.clave, fijo: true, noPuntuan: x.noPuntuan, limite: x.segundos,
    ctx: { examen: x.clave }, alTerminar: () => h("a", { class: "boton ancho gris", href: `#/oficial/${x.clave}`, style: "margin-top:16px", onclick: () => setTimeout(A.repintar) }, "Volver al examen oficial") });
  const empezar = x => A.empezarExamen(opciones(x));

  function portada(x) {
    const hechos = intentos(x.clave), minutos = Math.round(x.segundos / 60);
    pantalla({ titulo: "Examen oficial", atras: { texto: "Oficiales", href: "#/oficial" },
      barra: [h("button", { class: "boton", onclick: () => empezar(x) }, hechos.length ? "Hacerlo otra vez" : "Empezar el examen")], teclas: { enter: () => empezar(x) } },
      h("h1", { class: "titulo-grande" }, x.def.nombre),
      h("p", { class: "subtitulo" }, `Convocado por la Orden ${x.def.orden}. Las preguntas y las respuestas son las del cuadernillo y la plantilla definitiva.`),
      h("div", { style: "height:16px" }),
      grupo("", fila({ titulo: "Preguntas", valor: x.reservas.length ? `${x.cuerpo.length} y ${x.reservas.length} de reserva` : String(x.cuerpo.length) }),
        fila({ titulo: "Tiempo", valor: `${minutos} minutos` }),
        fila({ titulo: "Para aprobar", valor: `${A.EXAMEN.notaMin} de ${A.EXAMEN.notaMax}` }),
        x.faltan ? fila({ titulo: x.faltan === 1 ? "Pregunta anulada" : "Preguntas anuladas", valor: String(x.faltan) }) : null,
        x.viejas.length ? fila({ titulo: x.viejas.length === 1 ? "Pregunta desactualizada" : "Preguntas desactualizadas", valor: String(x.viejas.length) }) : null),
      h("p", { class: "nota-pie" }, "Las preguntas salen en el orden del cuadernillo y las opciones con su letra original. Las de reserva van al final",
        !x.faltan ? " y no entran en la nota: solo se usan si el tribunal anula alguna pregunta."
          : x.faltan === 1 ? " y solo puntúa la primera, que sustituye a la anulada." : ` y solo puntúan las ${Math.min(x.faltan, x.reservas.length)} primeras, que sustituyen a las anuladas.`),
      x.viejas.length ? h("p", { class: "nota-pie" }, x.viejas.length === 1 ? "Hay 1 pregunta que hoy no se preguntaría así, porque la norma o el temario han cambiado. Sale en su sitio, pero no puntúa ni entra en tu repaso."
        : `Hay ${x.viejas.length} preguntas que hoy no se preguntarían así, porque la norma o el temario han cambiado. Salen en su sitio, pero no puntúan ni entran en tu repaso.`) : null,
      h("p", { class: "nota-pie" }, `Cada acierto suma ${fmtNota(A.EXAMEN.acierto)} y cada fallo resta ${fmtNota(A.EXAMEN.fallo)}; en blanco ni suma ni resta.`,
        x.puntuan !== A.EXAMEN.preguntas ? ` Como puntúan ${x.puntuan} preguntas, la nota se lleva a la escala de ${A.EXAMEN.notaMax} puntos del examen de ${A.EXAMEN.preguntas}.` : "",
        x.def.minutos ? "" : ` El tiempo está calculado al ritmo del examen actual (${A.EXAMEN.minutos} minutos para ${A.EXAMEN.preguntas} preguntas).`),
      hechos.length ? [cabecera("Tus intentos"), grupo("", hechos.slice().reverse().map(r => h("div", { class: "fila" },
        h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, A.fechaES(r.fecha)), h("span", { class: "fila-detalle" }, `${A.cuentasExamen(r)} · ${A.mmss(r.segundos)} min`)),
        h("span", { class: "fila-valor " + (r.apto ? "apto" : "noapto") }, fmtNota(r.nota)))))] : null);
  }
  function lista() {
    const xs = examenes();
    pantalla({ titulo: "Exámenes oficiales", atras: { texto: "Inicio", href: "#/" } },
      h("h1", { class: "titulo-grande" }, "Exámenes oficiales"),
      h("p", { class: "subtitulo" }, "Los exámenes de TCAE del Servicio Cántabro de Salud, para hacerlos como el día de la prueba."),
      h("div", { style: "height:8px" }),
      xs.length ? grupo("con-icono", xs.map(x => {
        const hechos = intentos(x.clave), mejor = hechos.reduce((m, r) => Math.max(m, r.nota), -1);
        return fila({ icono: "examen", color: mejor >= A.EXAMEN.notaMin ? "verde" : "azul", titulo: x.def.nombre,
          detalle: `${plural(x.lista.length, "pregunta", "preguntas")} · ${Math.round(x.segundos / 60)} minutos` + (hechos.length ? ` · ${plural(hechos.length, "intento", "intentos")}` : ""),
          valor: mejor >= 0 ? fmtNota(mejor) : null, href: `#/oficial/${x.clave}` });
      })) : h("div", { class: "aviso" }, A.ico("aviso"), h("span", {}, "Todavía no hay exámenes oficiales en el banco de preguntas.")),
      xs.length ? h("p", { class: "nota-pie" }, "A la derecha, tu mejor nota en cada uno. Estas mismas preguntas salen también en la práctica por temas y en los simulacros.") : null);
  }

  A.ruta("oficial", partes => { const x = partes[0] ? examen(partes[0]) : null; return x ? portada(x) : lista(); });
  // Test a medias: al retomarlo vuelve a ser el examen oficial, con su orden fijo y sus reservas.
  if (A.reanudable) A.reanudable("examen:oficial", ctx => { const x = ctx ? examen(ctx.examen) : null; return x ? opciones(x) : {}; });
  if (examenes().length) {
    A.lateralExtra({ id: "oficial", href: "#/oficial", icono: "examen", color: "azul", texto: "Exámenes oficiales" });
    A.inicioExtra(() => fila({ icono: "examen", color: "verde", titulo: "Exámenes oficiales", detalle: "Los del SCS, tal como fueron", href: "#/oficial" }), "practicar");
  }

  window.Oficiales = { examen, examenes, intentos, empezar };
})();
