/* «Lo que más cae»: qué pregunta el SCS en sus exámenes oficiales.
   Enseña el peso de cada tema (cuántas preguntas tocarían en un examen de 150) y, dentro de cada tema, los
   conceptos que se repiten de un examen a otro, con un atajo para practicar justo esas preguntas.
   Los datos son window.BANCO.frecuencia (tools/frecuencia.py, a partir de preguntas/conceptos-oficiales.json).
   La prioridad en la práctica normal está en App.priorizar (app.js); esto es la pantalla para verlo y elegir. */
(function () {
  "use strict";
  const A = window.App, P = window.Progreso;
  if (!A || !P || !A.FRECUENCIA || !A.FRECUENCIA.conceptos.length) return;
  const { h, fila, grupo, cabecera, cifras, pantalla, plural, fmtDecimal } = A;
  const F = A.FRECUENCIA, TOTAL = F.examenes.length;
  const anio = e => e.split("-").pop();
  const anios = c => { const a = c.examenes.map(anio); return a.length > 1 ? `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}` : a[0]; };
  const lista = a => (a.length > 1 ? `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}` : String(a[0]));

  // Preguntas de un concepto que se pueden practicar (las anuladas y las desactualizadas no están publicadas).
  const preguntasDe = c => c.preguntas.map(id => A.POR_ID.get(id)).filter(Boolean);
  const repetido = c => c.examenes.length > 1;
  const deTema = n => F.conceptos.filter(c => c.tema === n);
  // De más a menos repetido y, a igualdad, con más preguntas.
  const porPrioridad = cs => cs.slice().sort((a, b) => b.examenes.length - a.examenes.length || b.preguntas.length - a.preguntas.length);
  const dominadas = qs => qs.filter(p => P.estado(A.datos, p.id) === "dominada").length;
  const TEMAS = Object.keys(F.temas).map(Number).sort((a, b) => F.temas[a].puesto - F.temas[b].puesto);

  function practicar(qs, titulo, vuelta, cuantas) {
    if (qs.length) A.practicar(A.priorizar(qs).slice(0, cuantas || undefined), "temario", titulo, vuelta);
  }
  const veces = c => (c.examenes.length === TOTAL ? `Los ${TOTAL} exámenes` : `${c.examenes.length} de ${TOTAL} exámenes`);

  function portada() {
    A.pararReloj();
    const rep = F.conceptos.filter(repetido), todas = rep.flatMap(preguntasDe);
    const ultimo = F.examenes[TOTAL - 1], r = (F.repeticion || {})[ultimo];
    const siempre = rep.filter(c => c.examenes.length === TOTAL).length;
    const maximo = Math.max(...TEMAS.map(n => F.temas[n].esperadas));
    pantalla({ titulo: "Lo que más cae", atras: { texto: "Inicio", href: "#/" },
      barra: todas.length ? [h("button", { class: "boton", onclick: () => practicar(todas, "Lo que se repite", "#/frecuencia", 20) }, "Practicar lo que se repite")] : null },
      h("h1", { class: "titulo-grande" }, "Lo que más cae"),
      h("p", { class: "subtitulo" }, `Lo que ha preguntado el SCS en sus exámenes de ${lista(F.examenes.map(anio))}: ${F.preguntas} preguntas, tema a tema.`),
      cifras(
        [r ? `${Math.round(100 * r.concepto_visto / r.preguntas)} %` : "", r ? `de ${anio(ultimo)} ya había caído` : ""],
        [String(rep.length), "conceptos repetidos"],
        [String(siempre), `en los ${TOTAL} exámenes`]),
      h("p", { class: "nota-pie" }, "En la práctica diaria estas preguntas ya salen antes y más a menudo. Aquí puedes ver cuáles son e ir a por ellas."),
      cabecera("Temas, de más a menos peso"),
      grupo("con-icono", TEMAS.map(n => {
        const t = F.temas[n], m = A.materia(n), cs = deTema(n).filter(repetido);
        return h("a", { class: "fila frec-tema", href: `#/frecuencia/${n}` },
          h("span", { class: "tesela t-" + (n <= A.TEMAS_GENERALES ? "gris" : "indigo") }, n),
          h("span", { class: "fila-cuerpo" },
            h("span", { class: "fila-titulo" }, m ? m[1] : `Tema ${n}`),
            h("span", { class: "fila-detalle" }, `Unas ${fmtDecimal(t.esperadas)} de 150 · ${plural(cs.length, "concepto repetido", "conceptos repetidos")}`),
            h("span", { class: "frec-barra", "aria-hidden": "true" }, h("i", { style: `width:${Math.max(3, Math.round(100 * t.esperadas / maximo))}%` }))),
          A.ico("chevron", "chevron"));
      })),
      h("p", { class: "nota-pie" }, `Cuántas preguntas tocarían de cada tema en un examen de 150, según la media de los ${TOTAL} exámenes (cuentan también las de reserva y las anuladas). Son pocos exámenes: sirve para ordenar el estudio, no para dejar temas sin ver.`));
  }

  function tema(n) {
    const t = F.temas[n], m = A.materia(n);
    if (!t || !m) return portada();
    A.pararReloj();
    const cs = porPrioridad(deTema(n)), rep = cs.filter(repetido), qsRep = rep.flatMap(preguntasDe);
    const filaConcepto = c => {
      const qs = preguntasDe(c), d = dominadas(qs);
      return fila({ icono: repetido(c) ? "llama" : "lista", color: c.examenes.length === TOTAL ? "rojo" : repetido(c) ? "naranja" : "gris", titulo: c.nombre,
        detalle: `${veces(c)} (${anios(c)}) · ${plural(qs.length, "pregunta", "preguntas")}${qs.length ? ` · ${d} ${d === 1 ? "dominada" : "dominadas"}` : ""}`,
        accion: () => practicar(qs, c.nombre, `#/frecuencia/${n}`), deshabilitada: !qs.length, chevron: !!qs.length });
    };
    const porSubtema = [...new Set(cs.map(c => c.subtema))];
    pantalla({ titulo: `Tema ${n}`, atras: { texto: "Lo que más cae", href: "#/frecuencia" },
      barra: qsRep.length ? [h("button", { class: "boton", onclick: () => practicar(qsRep, `Tema ${n}: lo que se repite`, `#/frecuencia/${n}`, 20) }, "Practicar lo que se repite")] : null },
      h("p", { class: "etiqueta", style: "margin:6px 0 0" }, `Puesto ${t.puesto} de ${TEMAS.length} por peso`),
      h("h1", { class: "titulo-medio" }, m[1]),
      h("p", { class: "subtitulo" }, `${lista(t.caidas)} preguntas en los exámenes de ${lista(F.examenes.map(anio))}. En uno de 150 tocarían unas ${fmtDecimal(t.esperadas)}.`),
      rep.length ? [cabecera("Lo que se repite"), grupo("con-icono", rep.map(filaConcepto))] : h("p", { class: "nota-pie" }, "En este tema todavía no se ha repetido ningún concepto de un examen a otro."),
      porSubtema.map(s => { const resto = cs.filter(c => c.subtema === s && !repetido(c)); return resto.length ? [cabecera(`Ha caído una vez · ${s}`), grupo("con-icono", resto.map(filaConcepto))] : null; }),
      h("p", { class: "nota-pie" }, h("a", { href: `#/temario/${n}` }, "Ir al tema completo")));
  }

  A.ruta("frecuencia", partes => (partes[0] ? tema(+partes[0]) : portada()));
  A.lateralExtra({ id: "frecuencia", href: "#/frecuencia", icono: "llama", color: "naranja", texto: "Lo que más cae" });
  A.inicioExtra(() => fila({ icono: "llama", color: "naranja", titulo: "Lo que más cae", detalle: "Temas y conceptos que repite el examen", href: "#/frecuencia" }), "practicar");

  window.Frecuencia = { preguntasDe, deTema };
})();
