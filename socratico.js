/* Tutor socrático, primera etapa: sin IA. Todo lo que dice está escrito y comprobado de antemano en
   socratico/tNN/tema.json (formato en socratico/FORMATO.md); tools/build_data.py lo publica en
   data/socratico.js (índice) y data/socratico/tNN.js (contenido de cada tema, que se carga cuando hace falta).

   Tras un fallo en práctica, si la opción elegida delata una idea equivocada con escalera:
     1. no se enseña la respuesta: se recorren las 2 o 3 preguntas guía de esa idea. Si se falla una,
        primero llega su pista (otra pregunta, más pequeña) y un segundo intento; la respuesta solo se da
        al segundo fallo. Cada paso se cierra siempre con su porqué y su cita, se acierte o no;
     2. se vuelve a plantear la pregunta, con las opciones en otro orden;
     3. si ahora se acierta, se pasa a la corrección de siempre (con la lección de la pregunta);
        si se vuelve a fallar, se enseña la lección de la idea y se añade a la tanda otra pregunta
        de la misma subdestreza.
   No actúa en simulacros ni exámenes (ahí no hay App.alFallar) ni en los tests de paso del camino.
   Extensión de app.js; expone window.Socratico. */
(function () {
  "use strict";
  const A = window.App, P = window.Progreso, S = window.SOCRATICO;
  if (!A || !P || !S || !S.temas) return;
  const { h, ico } = A;
  const MODOS_SIN_TUTOR = new Set(["paso", "legendario"]);      // pruebas del camino: se corrigen sin ayuda
  const MODOS_CON_REFUERZO = new Set(["temario", "fallos", "hoy"]); // tandas a las que se puede añadir una pregunta

  // ---------- Lo que se guarda ----------
  // tutor.ideas[id] = { n: veces que se ha trabajado la idea, ok: veces que tras la escalera se acertó la pregunta, t: última vez }.
  const ID = /^[a-z0-9][a-z0-9-]{1,59}$/;
  P.extender("tutor", {
    normalizar: v => {
      const n = { ideas: {} };
      for (const [id, r] of Object.entries((v && v.ideas) || {})) if (ID.test(id) && r && typeof r === "object") n.ideas[id] = { n: +r.n || 0, ok: +r.ok || 0, t: +r.t || 0 };
      return n;
    },
    combinar: (a, b) => {
      const n = { ideas: {} }, nada = { n: 0, ok: 0, t: 0 };
      for (const id of new Set([...Object.keys(a.ideas), ...Object.keys(b.ideas)])) {
        const x = a.ideas[id] || nada, y = b.ideas[id] || nada;
        n.ideas[id] = { n: Math.max(x.n, y.n), ok: Math.max(x.ok, y.ok), t: Math.max(x.t, y.t) };
      }
      return n;
    },
  });
  function anotar(idea, recuperada) {
    const t = A.datos.tutor || (A.datos.tutor = { ideas: {} });
    const r = t.ideas[idea] || (t.ideas[idea] = { n: 0, ok: 0, t: 0 });
    if (recuperada) r.ok++; else r.n++;
    r.t = Date.now();
    A.guardar();
  }

  // ---------- Contenido de un tema, bajo demanda ----------
  const cargas = {};
  function cargar(n) {
    if (S.contenido && S.contenido[n]) return Promise.resolve(S.contenido[n]);
    if (!S.temas[n]) return Promise.reject(new Error("tema sin tutor"));
    return cargas[n] || (cargas[n] = new Promise((bien, mal) => {
      const s = document.createElement("script");
      s.src = S.temas[n].fichero;
      s.onload = () => (S.contenido && S.contenido[n] ? bien(S.contenido[n]) : mal(new Error("contenido vacío")));
      s.onerror = () => { delete cargas[n]; s.remove(); mal(new Error("no se pudo cargar")); };
      document.head.append(s);
    }));
  }
  // En cuanto se responde una pregunta de un tema con tutor, su contenido se va cargando.
  window.addEventListener("respuesta", e => { const p = e.detail && A.POR_ID.get(e.detail.id); if (p && S.temas[p.materia]) cargar(p.materia).catch(() => {}); });

  // ---------- Piezas ----------
  const NORMAS = (window.BANCO && window.BANCO.normas) || {};
  function fuente(f) {
    if (!f) return null;
    const tipo = f.tipo || "norma";
    const texto = tipo === "norma" ? `${NORMAS[f.norma] || f.norma}, ${/^\d/.test(String(f.articulo)) ? "art. " : ""}${f.articulo}`
      : tipo === "guia" ? `${f.titulo} (${f.organismo}, ${f.fecha})` : f.referencia || "";
    return h("div", { class: "soc-fuente" },
      f.cita ? h("blockquote", {}, `«${f.cita}»`) : null,
      f.url ? h("a", { href: f.url, target: "_blank", rel: "noopener" }, ico("libro"), texto) : h("span", {}, ico("libro"), texto));
  }
  // Teclas mientras el tutor tiene el turno (la app no tiene ninguna activa en ese momento).
  let teclas = null, activo = null;
  document.addEventListener("keydown", e => {
    if (teclas && !(activo && activo())) teclas = null; // el turno se abandonó (se salió de la tanda)
    if (!teclas || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]") || /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
    const f = teclas[e.key.toLowerCase()];
    if (f) { e.preventDefault(); f(); }
  });
  const sonar = (n, x) => { try { A.sonar(n, x); } catch (e) { /* sin sonido */ } };
  // replaceChildren escribe «null» si se le pasa un hueco: se quitan antes.
  const poner = (nodo, ...hijos) => nodo.replaceChildren(...hijos.flat(Infinity).filter(x => x != null && x !== false));

  // Un paso de la escalera. El primer fallo no enseña la respuesta: llama a pista() y deja intentarlo otra vez
  // (si el paso trae pista). fin(ok) se llama al cerrar el paso: al acertar o al segundo fallo.
  // Devuelve { nodo, correcta: frase con la respuesta, teclas }.
  function paso(st, pista, fin) {
    let fallos = 0;
    const otroIntento = () => !!st.pista && ++fallos === 1;
    const sinPunto = t => String(t).replace(/\.$/, "");
    const opcionesDe = (textos, correcta, fijo) => {
      const orden = fijo ? textos.map((t, i) => i) : A.barajar(textos.map((t, i) => i));
      let hecho = false;
      const botones = orden.map((i, pos) => h("button", { class: "opcion", onclick: () => elegir(pos) },
        h("span", { class: "letra" }, pos + 1), h("span", { class: "texto" }, textos[i]), h("span", { class: "estado" })));
      const elegir = pos => {
        if (hecho || !botones[pos] || botones[pos].disabled) return;
        const ok = orden[pos] === correcta;
        if (!ok && otroIntento()) {
          // Se tacha la elegida y las demás siguen vivas.
          const b = botones[pos];
          b.disabled = true; b.classList.add("incorrecta"); b.querySelector(".estado").append(ico("x"));
          return pista();
        }
        hecho = true;
        botones.forEach((b, j) => {
          const tachada = b.disabled;
          b.disabled = true;
          if (orden[j] === correcta) { b.classList.add("correcta"); b.querySelector(".estado").append(ico("check")); }
          else if (j === pos) { b.classList.add("incorrecta"); b.querySelector(".estado").append(ico("x")); }
          else if (!tachada) b.classList.add("apagada");
        });
        fin(ok);
      };
      return { lista: h("ul", { class: "opciones" }, botones.map(b => h("li", {}, b))), teclas: Object.assign({}, ...orden.map((i, pos) => ({ [pos + 1]: () => elegir(pos) }))) };
    };
    if (st.tipo === "vf") {
      const o = opcionesDe(["Verdadero", "Falso"], st.correcta ? 0 : 1, true);
      return { nodo: [h("p", { class: "soc-etiqueta" }, "¿Verdadero o falso?"), h("p", { class: "soc-pregunta" }, st.afirmacion), o.lista], teclas: Object.assign(o.teclas, { v: o.teclas[1], f: o.teclas[2] }),
        correcta: st.correcta ? "Es verdadero." : "Es falso." };
    }
    if (st.tipo === "completar") {
      const o = opcionesDe(st.opciones, st.correcta), [antes, despues] = st.texto.split("{}");
      return { nodo: [h("p", { class: "soc-etiqueta" }, "Completa la frase"), h("p", { class: "soc-pregunta" }, antes, h("span", { class: "soc-hueco" }, " "), despues || ""), o.lista], teclas: o.teclas,
        correcta: st.texto.replace("{}", st.opciones[st.correcta]) };
    }
    if (st.tipo === "ordenar") {
      // Se tocan los elementos en su orden. «Deshacer» quita el último.
      const n = st.elementos.length;
      let orden = A.barajar(st.elementos.map((t, i) => i));
      if (orden.every((i, j) => i === j)) orden = orden.slice(1).concat(orden[0]);
      const puestos = [];
      const caja = h("div", { class: "soc-ordenar" });
      const pintar = hecho => poner(caja,
        h("ol", { class: "soc-puestos" }, puestos.map(i => h("li", {}, st.elementos[i]))),
        hecho ? null : h("div", { class: "soc-fichas" }, orden.filter(i => !puestos.includes(i)).map(i => h("button", { class: "soc-ficha", onclick: () => tocar(i) }, st.elementos[i]))),
        !hecho && puestos.length ? h("button", { class: "boton plano", onclick: () => { puestos.pop(); pintar(); } }, "Deshacer") : null);
      const tocar = i => {
        puestos.push(i);
        if (puestos.length < n) return pintar();
        const ok = puestos.every((x, j) => x === j);
        if (!ok && otroIntento()) { puestos.length = 0; pintar(); return pista(); }
        pintar(true); fin(ok);
      };
      pintar();
      return { nodo: [h("p", { class: "soc-etiqueta" }, "Toca en orden"), h("p", { class: "soc-pregunta" }, st.pregunta), caja], teclas: {}, correcta: `El orden es: ${st.elementos.map(sinPunto).join(" → ")}.` };
    }
    const o = opcionesDe(st.opciones, st.correcta);
    return { nodo: [h("p", { class: "soc-pregunta" }, st.pregunta), o.lista], teclas: o.teclas, correcta: `Es «${sinPunto(st.opciones[st.correcta])}».` };
  }

  // ---------- El turno del tutor tras un fallo ----------
  function turno(ctx, idId, idea) {
    const { p, contenedor, continuar } = ctx, escalera = idea.escalera || [];
    const vivo = () => ctx.sesion === A.sesion && ctx.sesion.pendiente === p.id;
    const salir = () => { teclas = null; continuar(); };
    activo = vivo;
    const pintar = (...nodos) => poner(contenedor, h("section", { class: "soc", "aria-live": "polite" }, nodos));
    const alVer = () => { const s = contenedor.querySelector(".soc"); if (s) s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); };
    anotar(idId, false);

    function verPaso(i) {
      if (!vivo()) return;
      const st = escalera[i], pie = h("div", { class: "soc-pie" });
      const seguir = () => (i + 1 < escalera.length ? verPaso(i + 1) : otraVez());
      const alPie = () => { if (pie.lastElementChild) pie.lastElementChild.scrollIntoView({ behavior: "auto", block: "nearest" }); };
      const x = paso(st, () => {
        // Primer fallo: no se da la respuesta, sino otra pregunta más pequeña que señala dónde mirar.
        sonar("toque");
        poner(pie, h("p", { class: "soc-veredicto pista" }, ico("bombilla"), h("span", {}, h("b", {}, "Todavía no. "), st.pista, h("small", {}, "Piénsalo y prueba otra vez."))));
        alPie();
      }, ok => {
        // El paso se cierra siempre con su porqué y su cita, se acierte o no.
        sonar(ok ? "acierto" : "toque");
        poner(pie,
          h("p", { class: "soc-veredicto " + (ok ? "bien" : "mal") }, ico(ok ? "check" : "x"), h("span", {}, h("b", {}, ok ? "Eso es. " : x.correcta + " "), st.tras || "")),
          fuente(st.fuente));
        teclas = { enter: seguir, arrowright: seguir };
        ctx.boton(i + 1 < escalera.length ? "Seguir" : "Volver a la pregunta", seguir);
        alPie();
      });
      teclas = x.teclas;
      ctx.boton(null);
      pintar(
        h("header", { class: "soc-cabeza" }, h("span", { class: "tesela t-indigo" }, ico("bombilla")),
          h("div", {}, h("p", { class: "etiqueta" }, `Antes de ver la respuesta · paso ${i + 1} de ${escalera.length}`),
            i === 0 ? h("p", { class: "soc-intro" }, "No es esa. Vamos por partes y luego lo intentas otra vez.") : null)),
        x.nodo, pie,
        h("button", { class: "boton plano soc-saltar", onclick: salir }, "Saltar y ver la respuesta"));
      if (i === 0) alVer();
    }

    // La pregunta otra vez, sola en pantalla y con las opciones en otro orden.
    function otraVez() {
      if (!vivo()) return;
      const orden = A.ordenNuevo(p, ctx.orden);
      const elegir = k => {
        if (!vivo()) return;
        teclas = null;
        if (k === p.correcta) { anotar(idId, true); sonar("acierto"); if (window.Animo) Animo.aviso("A la segunda, tuya"); return continuar(); }
        sonar("fallo");
        leccion();
      };
      teclas = Object.assign({}, ...orden.map((k, i) => ({ ["abcd"[i]]: () => elegir(k), [i + 1]: () => elegir(k) })));
      pintar(h("header", { class: "soc-cabeza" }, h("span", { class: "tesela t-indigo" }, ico("repetir")),
        h("div", {}, h("p", { class: "etiqueta" }, "Ahora, la pregunta otra vez"), h("p", { class: "soc-intro" }, "Las opciones han cambiado de sitio."))),
        A.pregunta(p, null, false, elegir, false, orden),
        h("button", { class: "boton plano soc-saltar", onclick: salir }, "Ver la respuesta"));
      ctx.sesion.botonPendiente = null;
      ctx.ocultarPregunta(true);
      window.scrollTo(0, 0);
    }

    // Segundo fallo: la lección de la idea y otra pregunta de lo mismo para el final de la tanda.
    function leccion() {
      const l = idea.leccion || {}, extra = refuerzo(ctx, idea);
      teclas = { enter: salir, arrowright: salir };
      pintar(h("header", { class: "soc-cabeza" }, h("span", { class: "tesela t-naranja" }, ico("bombilla")),
        h("div", {}, h("p", { class: "etiqueta" }, "Lo que te ha despistado"), h("p", { class: "soc-creencia" }, `«${idea.creencia}»`))),
        idea.por_que_tienta ? h("p", { class: "soc-tienta" }, "Es razonable: ", idea.por_que_tienta.charAt(0).toLowerCase() + idea.por_que_tienta.slice(1)) : null,
        h("p", { class: "soc-leccion" }, l.texto || ""),
        l.truco ? h("p", { class: "lec-truco" }, ico("bombilla"), h("span", {}, l.truco)) : null,
        (l.fuentes || []).map(fuente),
        extra ? h("p", { class: "soc-refuerzo" }, ico("repetir"), h("span", {}, `Al final de esta tanda tienes otra pregunta de «${extra}».`)) : null);
      ctx.sesion.sinPregunta = true;
      ctx.boton("Ver la respuesta", salir);
      window.scrollTo(0, 0);
    }
    escalera.length ? verPaso(0) : leccion();
  }

  // Añade al final de la tanda otra pregunta de la misma subdestreza que aún no esté en ella. Devuelve el nombre de la subdestreza.
  function refuerzo(ctx, idea) {
    const s = ctx.sesion, sub = ctx.p.subdestreza || idea.subdestreza;
    if (!s || !sub || !MODOS_CON_REFUERZO.has(ctx.modo) || s.refuerzos >= 3) return null;
    const dentro = new Set(s.lista.map(q => q.id));
    const candidatas = A.PREGUNTAS.filter(q => q.subdestreza === sub && !dentro.has(q.id));
    if (!candidatas.length) return null;
    const peso = q => ({ nueva: 0, repaso: 1, vista: 2, dominada: 3 })[P.estado(A.datos, q.id)];
    const q = A.barajar(candidatas).sort((a, b) => peso(a) - peso(b))[0];
    s.lista.push(q); s.refuerzos = (s.refuerzos || 0) + 1;
    const def = ((S.temas[ctx.p.materia] || {}).subdestrezas || []).find(x => x.id === sub);
    return def ? def.nombre : "lo mismo";
  }

  A.alFallar(ctx => {
    const { p, elegida, modo, contenedor, continuar } = ctx;
    const idId = p.ideas && p.ideas[elegida];
    if (!idId || !S.temas[p.materia] || MODOS_SIN_TUTOR.has(modo) || !ctx.ocultarPregunta || !ctx.boton) return false;
    contenedor.replaceChildren(h("p", { class: "nota-pie soc-cargando" }, "Un momento…"));
    cargar(p.materia).then(c => {
      const idea = c.ideas && c.ideas[idId];
      if (!idea) return continuar();
      turno(ctx, idId, idea);
    }).catch(() => continuar());
    return true;
  });

  window.Socratico = { cargar, temas: S.temas };
})();
