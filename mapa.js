/* Mapa de comprensión: el nivel 0 a 5 de cada subdestreza de un tema con tutor socrático, el diagnóstico
   del tema, la práctica por subdestreza y las preguntas de recuerdo (sin opciones) con las que se ganan
   los niveles 4 y 5. Los niveles y lo que se guarda están en socratico.js. Extensión de app.js. */
(function () {
  "use strict";
  const A = window.App, T = window.Socratico;
  if (!A || !T) return;
  const { h, ico, fila, grupo, cabecera, cifras, pantalla, hoja, plural } = A;
  const temas = () => Object.keys(T.temas).map(Number).sort((a, b) => a - b);
  const subsDe = n => (T.temas[n].subdestrezas || []);
  const preguntasDe = id => A.PREGUNTAS.filter(p => p.subdestreza === id);
  const medio = n => { const s = subsDe(n); return s.length ? s.reduce((t, x) => t + T.nivel(x.id).total, 0) / s.length : 0; };
  const empezado = n => subsDe(n).some(x => T.nivel(x.id).respuestas);
  const un = v => String(Math.round(v * 10) / 10).replace(".", ",");

  function barra(v) {
    return h("span", { class: "mapa-barra", role: "img", "aria-label": `Nivel ${v.total} de 5` },
      [1, 2, 3, 4, 5].map(i => h("i", { class: i <= v.test ? "t" : i > 3 && i <= 3 + v.recuerdo ? "r" : "" })));
  }
  // Al terminar una tanda lanzada desde el mapa: cómo ha quedado esa subdestreza.
  const alTerminar = (n, sub) => () => {
    const v = T.nivel(sub.id);
    return [cabecera("Tu mapa"), grupo("", h("a", { class: "mapa-sub", href: `#/mapa/${n}`, onclick: () => setTimeout(A.repintar) },
      h("span", { class: "nombre" }, sub.nombre), h("span", { class: "num" }, h("b", {}, v.total), "/5"), h("span", { class: "nivel" }, v.nombre), barra(v)))];
  };
  const practicarSub = (n, sub) => { const qs = preguntasDe(sub.id); if (qs.length) A.practicar(A.priorizar(qs).slice(0, 10), "temario", sub.nombre, `#/mapa/${n}`, { alTerminar: alTerminar(n, sub) }); };
  function diagnostico(n, c) {
    const qs = (c.diagnostico || []).map(id => A.POR_ID.get(id)).filter(Boolean);
    if (qs.length) A.practicar(qs, "temario", `Diagnóstico · Tema ${n}`, `#/mapa/${n}`);
  }

  // Una pregunta sin opciones: se responde de memoria, se mira la respuesta y se dice la verdad.
  function recuerdo(n, sub, c) {
    const rs = (c.recuerdo || []).filter(r => r.subdestreza === sub.id);
    if (!rs.length) return mapa(n);
    const r = rs[T.registro(sub.id).ri % rs.length], atras = { texto: "Mapa", href: `#/mapa/${n}` };
    const cerrar = sabia => {
      const que = T.anotarRecuerdo(sub.id, sabia), v = T.nivel(sub.id);
      mapa(n);
      if (window.Animo) Animo.aviso(que === "sube" ? `${sub.nombre}: nivel ${v.total}` : que === "manana" ? "Bien. El nivel 5 se gana otro día" : que === "tope" ? "Sigue en el nivel 5" : "Toca repasarla con opciones");
    };
    const pintar = vista => pantalla({ titulo: "Sin opciones", atras,
      barra: vista ? [h("button", { class: "boton gris soc-seg", onclick: () => cerrar(false) }, "Me faltaba algo"), h("button", { class: "boton soc-seg", onclick: () => cerrar(true) }, "La sabía entera")]
        : [h("button", { class: "boton", onclick: () => pintar(true) }, "Ver la respuesta")],
      teclas: vista ? { 1: () => cerrar(false), 2: () => cerrar(true) } : { enter: () => pintar(true) } },
      h("p", { class: "etiqueta", style: "margin:6px 0 0" }, `${sub.nombre} · niveles 4 y 5`),
      h("h1", { class: "recuerdo-pregunta" }, r.pregunta),
      vista ? null : h("p", { class: "subtitulo" }, "Respóndela en voz alta o en un papel antes de mirar. Aquí no hay opciones que te la recuerden."),
      vista ? [h("div", { class: "recuerdo-respuesta" }, h("p", {}, r.respuesta), T.fuente(r.fuente)),
        h("p", { class: "nota-pie" }, "Sé estricta: si te faltaba una parte o la has dicho a medias, no cuenta.")] : null);
    pintar(false);
  }

  function hojaSub(n, sub, c) {
    const v = T.nivel(sub.id), qs = preguntasDe(sub.id), rs = (c.recuerdo || []).filter(r => r.subdestreza === sub.id);
    const acciones = [];
    if (v.test >= 3 && rs.length && v.recuerdo < 2) acciones.push({ texto: "Responder sin opciones", accion: () => recuerdo(n, sub, c) });
    if (qs.length) acciones.push({ texto: `Practicar con ${plural(Math.min(10, qs.length), "pregunta", "preguntas")}`, clase: acciones.length ? "gris" : "", accion: () => practicarSub(n, sub) });
    if (v.test >= 3 && rs.length && v.recuerdo >= 2) acciones.push({ texto: "Repasar sin opciones", clase: "gris", accion: () => recuerdo(n, sub, c) });
    hoja({ titulo: sub.nombre, cancelar: "Cerrar", acciones,
      contenido: [h("p", { style: "margin:0 0 10px;font-weight:600" }, sub.objetivo),
        h("p", { class: "nota-pie", style: "margin:0" }, `Nivel ${v.total} de 5: ${v.nombre.toLowerCase()}. `,
          v.test < 3 ? "Para llegar al 3, acierta a la primera tres de las cuatro últimas preguntas de esta parte." : v.recuerdo < 2 ? "Para subir, responde sin opciones." + (v.recuerdo ? " El nivel 5 se gana otro día." : "") : "Si fallas alguna, el nivel baja: vuelve de vez en cuando.")] });
  }

  function mapa(n) {
    if (!T.temas[n]) return lista();
    const tema = T.temas[n], subs = subsDe(n), atras = temas().length > 1 ? { texto: "Mapas", href: "#/mapa" } : { texto: "Inicio", href: "#/" };
    const cuerpo = h("div", {}), accion = h("button", { class: "boton", disabled: true }, "Un momento…");
    pantalla({ titulo: "Mapa de comprensión", atras, barra: [accion] },
      h("p", { class: "etiqueta", style: "margin:6px 0 0" }, `Tema ${n}`),
      h("h1", { class: "titulo-medio" }, tema.titulo),
      h("p", { class: "subtitulo" }, "Lo que de verdad sabes de cada parte del tema, del 0 al 5."),
      cuerpo);
    T.cargar(n).then(c => {
      if (!cuerpo.isConnected) return;
      // La más floja primero; a igual nivel, la que más ha caído en los exámenes oficiales.
      const caida = x => (A.vecesCaida ? A.vecesCaida({ subdestreza: x.id }) : 0);
      const flojas = subs.map(x => ({ x, v: T.nivel(x.id) })).sort((a, b) => a.v.total - b.v.total || caida(b.x) - caida(a.x));
      const altas = flojas.filter(f => f.v.test >= 3).length, cal = T.calibracion();
      const pct = k => cal[k][1] ? `${Math.round(cal[k][0] / cal[k][1] * 100)} %` : "–";
      const hayCal = "sdn".split("").some(k => cal[k][1]), umbral = Math.round(A.EXAMEN.fallo / (A.EXAMEN.acierto + A.EXAMEN.fallo) * 100);
      cuerpo.replaceChildren(...[
        cifras([un(medio(n)), "Nivel medio"], [`${altas}/${subs.length}`, "En nivel 3 o más"], [String(subs.filter(x => T.nivel(x.id).total >= 4).length), "Sin opciones"]),
        cabecera("Subdestrezas"),
        grupo("", subs.map(x => { const v = T.nivel(x.id); return h("button", { class: "mapa-sub", onclick: () => hojaSub(n, x, c) },
          h("span", { class: "nombre" }, x.nombre), h("span", { class: "num" }, h("b", {}, v.total), "/5"), h("span", { class: "nivel" }, v.nombre), barra(v)); })),
        h("p", { class: "mapa-leyenda" }, h("span", {}, h("i", {}), "Con opciones (hasta el 3)"), h("span", {}, h("i", { class: "r" }), "Sin opciones (4 y 5)")),
        h("p", { class: "nota-pie" }, "Los niveles se ganan acertando a la primera y se pierden si vuelves a fallar. Toca una parte para practicarla."),
        hayCal ? [cabecera("Tu seguridad"), grupo("", [["s", "Cuando dices «Segura»"], ["d", "Cuando dices «Dudo»"], ["n", "Cuando dices «Ni idea»"]].filter(([k]) => cal[k][1])
          .map(([k, t]) => fila({ titulo: t, detalle: `Aciertas ${cal[k][0]} de ${cal[k][1]}`, valor: pct(k), chevron: false }))),
          h("p", { class: "nota-pie" }, `En el examen, responder compensa cuando aciertas más del ${umbral} %: cada acierto suma ${A.fmtNota(A.EXAMEN.acierto)} y cada fallo resta ${A.fmtNota(A.EXAMEN.fallo)}.`)] : []].flat(Infinity));
      const floja = flojas[0];
      const hacer = !empezado(n) && (c.diagnostico || []).length ? () => diagnostico(n, c) : () => (floja.v.test >= 3 ? hojaSub(n, floja.x, c) : practicarSub(n, floja.x));
      accion.disabled = false; accion.onclick = hacer;
      accion.textContent = !empezado(n) && (c.diagnostico || []).length ? `Hacer el diagnóstico (${plural(c.diagnostico.length, "pregunta", "preguntas")})` : "Practicar lo más flojo";
    }).catch(() => { if (cuerpo.isConnected) cuerpo.replaceChildren(h("div", { class: "aviso" }, ico("aviso"), h("span", {}, "No se ha podido cargar el contenido del tema. Comprueba la conexión."))); });
  }
  function lista() {
    const ns = temas();
    if (ns.length === 1) return mapa(ns[0]);
    pantalla({ titulo: "Mapa de comprensión", atras: { texto: "Inicio", href: "#/" } },
      h("h1", { class: "titulo-grande" }, "Mapa de comprensión"),
      h("p", { class: "subtitulo" }, "Lo que de verdad sabes de cada tema, parte por parte."),
      h("div", { style: "height:8px" }),
      grupo("con-icono", ns.map(n => fila({ numero: n, color: "azul", titulo: T.temas[n].titulo, detalle: empezado(n) ? `Nivel medio ${un(medio(n))} de 5` : "Sin empezar", href: `#/mapa/${n}` }))));
  }

  A.ruta("mapa", partes => (partes[0] ? mapa(+partes[0]) : lista()));
  if (temas().length) {
    A.lateralExtra({ id: "mapa", href: "#/mapa", icono: "mapa", color: "indigo", texto: "Mapa de comprensión" });
    A.inicioExtra(() => { const ns = temas(), n = ns[0];
      return fila({ icono: "mapa", color: "indigo", titulo: "Mapa de comprensión", detalle: ns.length === 1 ? (empezado(n) ? `Tema ${n} · nivel medio ${un(medio(n))} de 5` : `Tema ${n} · empieza por el diagnóstico`) : plural(ns.length, "tema", "temas"), href: "#/mapa" }); }, "practicar");
  }
})();
