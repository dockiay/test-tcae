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
   Además, en las preguntas de un tema con tutor:
     - antes de corregir se pregunta la seguridad (Segura, Dudo, Ni idea), que alimenta la calibración;
     - cada primera respuesta se apunta en su subdestreza, y de ahí sale el nivel 0 a 5 del mapa (mapa.js):
       con tipo test se llega al 3; el 4 y el 5 se ganan respondiendo sin opciones (preguntas de recuerdo);
     - tras acertar diciendo «Segura» puede salir el abogado del diablo con una objeción que hay que rebatir.
   No actúa en simulacros ni exámenes (ahí no hay ganchos de práctica) ni en los tests de paso del camino.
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
  // tutor.subs[id]  = { h: últimas respuestas a la primera en esa subdestreza, una letra cada una (mayúscula si acertó:
  //                     S segura, D dudo, N ni idea, A sin preguntar; «r» es un recuerdo fallado), rc: recuerdos
  //                     acertados (0 a 2), rd: día del último que contó, ri: recuerdos hechos, t: última vez }.
  // tutor.cal[s|d|n] = [aciertos, respuestas] con cada seguridad.
  const ID = /^[a-z0-9][a-z0-9-]{1,59}$/, HISTORIA = 12;
  const vacio = () => ({ ideas: {}, subs: {}, cal: { s: [0, 0], d: [0, 0], n: [0, 0] } });
  const sub0 = () => ({ h: "", rc: 0, rd: 0, ri: 0, t: 0 });
  P.extender("tutor", {
    normalizar: v => {
      const n = vacio();
      for (const [id, r] of Object.entries((v && v.ideas) || {})) if (ID.test(id) && r && typeof r === "object") n.ideas[id] = { n: +r.n || 0, ok: +r.ok || 0, t: +r.t || 0 };
      for (const [id, r] of Object.entries((v && v.subs) || {})) if (ID.test(id) && r && typeof r === "object") n.subs[id] = { h: String(r.h || "").replace(/[^SDNAsdnar]/g, "").slice(-HISTORIA),
        rc: Math.min(2, Math.max(0, Math.floor(+r.rc || 0))), rd: +r.rd || 0, ri: +r.ri || 0, t: +r.t || 0 };
      for (const k of "sdn") { const c = v && v.cal && v.cal[k]; if (Array.isArray(c)) n.cal[k] = [Math.max(0, +c[0] || 0), Math.max(0, +c[1] || 0)]; }
      return n;
    },
    combinar: (a, b) => {
      const n = vacio(), nada = { n: 0, ok: 0, t: 0 };
      for (const id of new Set([...Object.keys(a.ideas), ...Object.keys(b.ideas)])) {
        const x = a.ideas[id] || nada, y = b.ideas[id] || nada;
        n.ideas[id] = { n: Math.max(x.n, y.n), ok: Math.max(x.ok, y.ok), t: Math.max(x.t, y.t) };
      }
      // De cada subdestreza vale lo más reciente: su historia es una ventana, no se puede sumar.
      for (const id of new Set([...Object.keys(a.subs || {}), ...Object.keys(b.subs || {})])) {
        const x = (a.subs || {})[id], y = (b.subs || {})[id];
        n.subs[id] = Object.assign({}, x && y ? (y.t > x.t ? y : x) : (x || y));
      }
      for (const k of "sdn") { const x = (a.cal || {})[k] || [0, 0], y = (b.cal || {})[k] || [0, 0]; n.cal[k] = [Math.max(x[0], y[0]), Math.max(x[1], y[1])]; }
      return n;
    },
  });
  function tutor() {
    const t = A.datos.tutor || (A.datos.tutor = vacio());
    if (!t.subs) t.subs = {};
    if (!t.cal) t.cal = vacio().cal;
    return t;
  }
  function anotar(idea, recuperada) {
    const t = tutor();
    const r = t.ideas[idea] || (t.ideas[idea] = { n: 0, ok: 0, t: 0 });
    if (recuperada) r.ok++; else r.n++;
    r.t = Date.now();
    A.guardar();
  }

  // ---------- Niveles por subdestreza ----------
  // Se ganan, no se regalan, y con la ventana de últimas respuestas también se pierden:
  //   1 la ha acertado alguna vez · 2 dos aciertos en las seis últimas · 3 tres aciertos en las cuatro últimas, la última
  //   incluida, sin contar los de «Ni idea» · 4 y 5 además uno y dos recuerdos sin opciones (el segundo, otro día).
  const NIVELES = ["Sin empezar", "Te suena", "Lo sigues", "Lo sacas con opciones", "Lo sacas sin opciones", "Lo dominas"];
  const acierto = c => c >= "A" && c <= "Z";
  function nivel(id) {
    const r = tutor().subs[id] || sub0(), h = [...r.h];
    let test = 0;
    if (h.some(acierto)) test = 1;
    if (h.slice(-6).filter(acierto).length >= 2) test = 2;
    if (h.slice(-4).filter(c => acierto(c) && c !== "N").length >= 3 && acierto(h[h.length - 1])) test = 3;
    const recuerdo = test >= 3 ? r.rc : 0;
    return { test, recuerdo, total: test + recuerdo, respuestas: h.length, nombre: !test && h.length ? "Todavía no" : NIVELES[test + recuerdo] };
  }
  const SUBS = {};
  for (const [n, t] of Object.entries(S.temas)) for (const x of t.subdestrezas || []) SUBS[x.id] = Object.assign({ tema: +n }, x);
  const hoy = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  // Una primera respuesta a una pregunta de la subdestreza. conf: "s", "d", "n" o nada (no se preguntó).
  function anotarRespuesta(id, ok, conf, avisar) {
    if (!SUBS[id]) return;
    const t = tutor(), r = t.subs[id] || (t.subs[id] = sub0()), antes = nivel(id).total;
    const c = /^[sdn]$/.test(conf || "") ? conf : "a";
    r.h = (r.h + (ok ? c.toUpperCase() : c)).slice(-HISTORIA); r.t = Date.now();
    if (c !== "a") { t.cal[c][1]++; if (ok) t.cal[c][0]++; }
    A.guardar();
    const ahora = nivel(id).total;
    if (avisar && ahora > antes && window.Animo) setTimeout(() => Animo.aviso(`${SUBS[id].nombre}: nivel ${ahora}`), 900);
  }
  // Una pregunta de recuerdo (sin opciones). Devuelve "sube", "manana" (el segundo recuerdo cuenta otro día),
  // "tope" o "baja".
  function anotarRecuerdo(id, sabia) {
    if (!SUBS[id]) return null;
    const t = tutor(), r = t.subs[id] || (t.subs[id] = sub0()), d = hoy();
    let que = "baja";
    r.ri++; r.t = Date.now();
    if (!sabia) r.h = (r.h + "r").slice(-HISTORIA);
    else if (r.rc >= 2) que = "tope";
    else if (r.rc && r.rd === d) que = "manana";
    else { r.rc++; r.rd = d; que = "sube"; }
    A.guardar();
    return que;
  }
  // Cada respuesta registrada en práctica o en un examen cuenta para su subdestreza.
  window.addEventListener("respuesta", e => {
    const d = e.detail || {}, p = A.POR_ID.get(d.id);
    if (!p || !p.subdestreza || !SUBS[p.subdestreza]) return;
    const s = A.sesion;
    anotarRespuesta(p.subdestreza, !!d.acierto, s && s.conf && s.conf[p.id], d.modo !== "examen");
  });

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

  const alPie = pie => { if (pie.lastElementChild) pie.lastElementChild.scrollIntoView({ behavior: "auto", block: "nearest" }); };
  // Primer fallo de un paso: no se da la respuesta, sino otra pregunta más pequeña que señala dónde mirar.
  function verPista(pie, st) {
    sonar("toque");
    poner(pie, h("p", { class: "soc-veredicto pista" }, ico("bombilla"), h("span", {}, h("b", {}, "Todavía no. "), st.pista, h("small", {}, "Piénsalo y prueba otra vez."))));
    alPie(pie);
  }
  // El paso se cierra siempre con su porqué y su cita, se acierte o no.
  function verCierre(pie, st, ok, correcta, ...mas) {
    sonar(ok ? "acierto" : "toque");
    poner(pie,
      h("p", { class: "soc-veredicto " + (ok ? "bien" : "mal") }, ico(ok ? "check" : "x"), h("span", {}, h("b", {}, ok ? "Eso es. " : correcta + " "), st.tras || "")),
      fuente(st.fuente), mas);
    alPie(pie);
  }

  // ---------- El turno del tutor tras un fallo ----------
  function turno(ctx, idId, idea) {
    const { p, contenedor, continuar } = ctx, escalera = idea.escalera || [];
    const segura = ctx.sesion.conf && ctx.sesion.conf[p.id] === "s";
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
      const x = paso(st, () => verPista(pie, st), ok => {
        verCierre(pie, st, ok, x.correcta);
        teclas = { enter: seguir, arrowright: seguir };
        ctx.boton(i + 1 < escalera.length ? "Seguir" : "Volver a la pregunta", seguir);
      });
      teclas = x.teclas;
      ctx.boton(null);
      pintar(
        h("header", { class: "soc-cabeza" }, h("span", { class: "tesela t-indigo" }, ico("bombilla")),
          h("div", {}, h("p", { class: "etiqueta" }, `Antes de ver la respuesta · paso ${i + 1} de ${escalera.length}`),
            i === 0 ? h("p", { class: "soc-intro" }, segura ? "No es esa, y estabas segura: merece la pena mirarlo despacio. Vamos por partes." : "No es esa. Vamos por partes y luego lo intentas otra vez.") : null)),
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

  // ---------- Seguridad: antes de corregir ----------
  const conTutor = (p, modo) => !!p.subdestreza && !!SUBS[p.subdestreza] && !MODOS_SIN_TUTOR.has(modo);
  const SEGURIDAD = [["s", "Segura"], ["d", "Dudo"], ["n", "Ni idea"]];
  A.alElegir(ctx => {
    const { p, modo, sesion } = ctx;
    if (!conTutor(p, modo)) return null;
    cargar(p.materia).catch(() => {}); // para que la objeción, si toca, esté a mano al corregir
    const dar = c => { (sesion.conf || (sesion.conf = {}))[p.id] = c; ctx.confirmar(); };
    return { barra: [h("p", { class: "soc-seguridad" }, "¿Cuánta seguridad tienes?"),
      SEGURIDAD.map(([c, texto], i) => h("button", { class: "boton soc-seg" + (i ? " gris" : ""), onclick: () => dar(c) }, texto))].flat(),
      teclas: Object.assign({}, ...SEGURIDAD.map(([c], i) => ({ [i + 1]: () => dar(c) }))) };
  });

  // ---------- Tras acertar: una nota según la seguridad o el abogado del diablo ----------
  A.alAcertar(ctx => {
    const { p, modo, sesion, contenedor } = ctx;
    if (!conTutor(p, modo)) return null;
    const conf = sesion.conf && sesion.conf[p.id];
    if (conf === "n" || conf === "d") {
      poner(contenedor, h("p", { class: "soc-nota" }, ico("bombilla"), h("span", {}, conf === "n"
        ? "Has acertado diciendo «Ni idea». Cuenta, pero no te fíes todavía: quédate con el porqué."
        : "Era razonable dudar. Quédate con el porqué para la próxima.")));
      return {};
    }
    const c = S.contenido && S.contenido[p.materia];
    const ob = conf === "s" && c ? (c.objeciones || []).find(x => x.tras_pregunta === p.id && x.paso) : null;
    if (!ob) return null;
    // El abogado del diablo: una objeción razonable a la respuesta correcta, que hay que rebatir.
    const pie = h("div", { class: "soc-pie" });
    const retenida = () => A.sesion === sesion && sesion.extra && sesion.extra.contenedor === contenedor && !sesion.extra.libre;
    const soltar = () => { teclas = null; ctx.liberar(); };
    const x = paso(ob.paso, () => verPista(pie, ob.paso), ok => {
      verCierre(pie, ob.paso, ok, x.correcta, ob.cierre ? h("p", { class: "soc-cierre" }, ob.cierre) : null);
      saltar.remove();
      soltar();
    });
    const saltar = h("button", { class: "boton plano soc-saltar", onclick: soltar }, "Saltar");
    teclas = x.teclas; activo = retenida;
    poner(contenedor, h("section", { class: "soc", "aria-live": "polite" },
      h("header", { class: "soc-cabeza" }, h("span", { class: "tesela t-naranja" }, ico("aviso")),
        h("div", {}, h("p", { class: "etiqueta" }, "Abogado del diablo"), h("p", { class: "soc-creencia" }, ob.planteamiento))),
      h("p", { class: "soc-etiqueta" }, "Defiende tu respuesta"), x.nodo, pie, saltar));
    setTimeout(() => { if (retenida()) contenedor.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); }, 700);
    return { retener: true };
  });

  window.Socratico = { cargar, temas: S.temas, subdestrezas: SUBS, NIVELES, nivel, anotarRecuerdo, fuente,
    registro: id => Object.assign(sub0(), tutor().subs[id]), calibracion: () => tutor().cal };
})();
