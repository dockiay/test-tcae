/* Celebración al terminar una lección o un examen.
   Secuencia de recompensa en pantallas cortas, cada una con su «Continuar»:
     1. El personaje entra andando, salta y suena la fanfarria; título y tres cifras que aparecen una a una y suben
        contando (aciertos, precisión y tiempo).
     2. Si la racha ha subido o se acaba de cumplir el objetivo del día: llama grande, el número cambia
        al nuevo y el día de hoy se rellena en la semana.
     3. Si hay logros o coronas nuevos en esta sesión: medallas que aparecen una a una.
   Al cerrar queda la pantalla de resultado de siempre (con la corrección).
   Respeta «reducir movimiento» (sin desplazamientos ni confeti, cifras directas) y el botón de sonido.
   Depende de animo.js (window.Animo) y app.js (window.App); los logros salen de camino.js si está. */
(function () {
  "use strict";
  const A = window.App, An = window.Animo;
  if (!A || !An) return;
  const { h, ico, plural, mmss } = A;
  const sinMovimiento = () => An.sinMovimiento();
  const sonar = (n, x) => An.sonar(n, x);

  // ---------- Foto al empezar la sesión ----------
  let foto = null;
  function empezar() {
    const r = An.racha();
    foto = { t: Date.now(), racha: r.dias, hoy: r.hoy, objetivo: r.objetivo, logros: new Set(Object.keys((A.datos && A.datos.logros) || {})) };
  }

  // ---------- Textos ----------
  function nivel(pct) {
    if (pct === 100) return "Perfecto";
    if (pct >= 90) return "Excelente";
    if (pct >= 80) return "Muy bien";
    if (pct >= 60) return "Bien";
    return "En marcha";
  }
  function textos(x) {
    if (x.tipo === "examen") {
      // x.plaza: la nota supera la de referencia de la última convocatoria (ver Progreso.EXAMEN).
      const limpio = x.fallos === 0 && !x.blancos;
      if (x.plaza) return { titulo: "¡Nota de plaza!", frase: limpio ? "Sin un fallo ni una en blanco." : "Con esta nota se sacaba plaza en el último examen.", humor: limpio ? "perfecto" : "feliz" };
      if (x.apto) return { titulo: "¡Aprobado!", frase: "Pasas del 30. Ahora, a por la nota de plaza.", humor: "feliz" };
      return { titulo: "Examen terminado", frase: "Lo que has fallado o dejado en blanco ya está en tu repaso.", humor: "animo" };
    }
    const pct = x.pct;
    // Test de paso y reto legendario del camino: aprobar o no depende de los fallos, no del porcentaje.
    const C = window.Camino;
    if (x.completa && x.modo === "paso" && C) {
      if (x.fallos > C.fallosPaso(x.hechas)) return { titulo: "Esta vez no", frase: `${plural(x.fallos, "fallo", "fallos")}: para pasar ${C.fallosPaso(x.hechas) ? `se admiten ${C.fallosPaso(x.hechas)} como máximo` : "no se admite ninguno"}. Repasa los fallos y vuelve a intentarlo.`, humor: "animo" };
      return { titulo: "¡Test de paso aprobado!", frase: x.fallos ? `Con ${plural(x.fallos, "fallo", "fallos")}. Unidad superada.` : "Sin un solo fallo. Unidad superada.", humor: x.fallos ? "feliz" : "perfecto" };
    }
    if (x.completa && x.modo === "legendario") {
      if (x.fallos) return { titulo: `Casi: ${plural(x.fallos, "fallo", "fallos")}`, frase: "El reto legendario no admite ningún fallo. Repásalos y vuelve a por el oro.", humor: "animo" };
      return { titulo: "¡Unidad legendaria!", frase: "Ni un solo fallo: la unidad pasa a oro.", humor: "perfecto" };
    }
    if (!x.completa) return { titulo: "¡Buen rato de estudio!", frase: `${plural(x.hechas, "pregunta", "preguntas")} más en el bolsillo.`, humor: pct >= 70 ? "feliz" : "animo" };
    if (pct === 100) return { titulo: "¡Lección perfecta!", frase: "Ni un fallo. Así se llega al examen.", humor: "perfecto" };
    if (pct >= 90) return { titulo: "¡Lección completada!", frase: "Esto ya es nivel de examen.", humor: "feliz" };
    if (pct >= 70) return { titulo: "¡Lección completada!", frase: "Vas por muy buen camino.", humor: "feliz" };
    return { titulo: "¡Lección completada!", frase: "Lo que has fallado ya está en tu repaso: así se aprende.", humor: "animo" };
  }

  // ---------- Dibujos (originales del proyecto) ----------
  const NS = "http://www.w3.org/2000/svg";
  function svg(marcado, clase) {
    const t = document.createElement("template");
    t.innerHTML = `<svg xmlns="${NS}" class="${clase}" aria-hidden="true" focusable="false">${marcado}</svg>`;
    return t.content.firstChild;
  }
  // El personaje: un muñeco redondo con uniforme verde azulado de sanitario, cofia y zuecos. Entra andando,
  // derrapa con un chirrido de zuecos, da saltitos y saluda (con ánimo, solo asiente).
  function personaje(humor) {
    const boca = humor === "animo" ? `<path d="M74 70q6-3 12 0" class="c-boca"/>` : `<path d="M71 66q9 9 18 0" class="c-boca"/>`;
    const brazo = (d, cls) => `<g class="${cls}"><path class="c-brazo-borde" d="${d}"/><path class="c-brazo" d="${d}"/></g>`;
    const s = svg(`
      <g class="c-sombra"><ellipse cx="80" cy="113" rx="42" ry="6"/></g>
      <g class="c-salta">
      <ellipse class="c-pie" cx="67" cy="107" rx="10" ry="5.5"/><ellipse class="c-pie c-pie2" cx="93" cy="107" rx="10" ry="5.5"/>
      <g class="c-cuerpo">
        ${brazo("M44 80q-9 4-11 14", "c-brazo-izq")}
        ${brazo(humor === "animo" ? "M116 80q9 4 11 14" : "M116 78q10-4 13-15", "c-brazo-der")}
        <path class="c-piel" d="M80 24c27 0 42 19 42 45 0 24-17 38-42 38S38 93 38 69c0-26 15-45 42-45z"/>
        <path class="c-uniforme" d="M40.5 80c3 17 18 27 39.5 27s36.5-10 39.5-27H97l-17 13-17-13z"/>
        <path class="c-bolsillo" d="M96 89h12v8.5a3 3 0 01-3 3h-6a3 3 0 01-3-3z"/><path class="c-boli" d="M100 86.5v5"/>
        <path class="c-cofia" d="M57 33c7-10 39-10 46 0l-3 8c-12-5-28-5-40 0z"/>
        <path class="c-cruz" d="M78.2 27.5h3.6v2.7h2.7v3.6h-2.7v2.7h-3.6v-2.7h-2.7v-3.6h2.7z"/>
        <g class="c-ojos"><ellipse class="c-ojo" cx="68" cy="56" rx="4.6" ry="5.6"/><ellipse class="c-ojo" cx="92" cy="56" rx="4.6" ry="5.6"/>
        <circle class="c-brillo" cx="69.6" cy="54" r="1.7"/><circle class="c-brillo" cx="93.6" cy="54" r="1.7"/></g>
        ${boca}
        <path class="c-moflete" d="M59 66h.1M101 66h.1"/>
      </g>
      </g>
      <g class="c-humo"><circle cx="34" cy="104" r="5"/><circle cx="25" cy="98" r="3.5"/></g>`, "personaje humor-" + humor);
    s.setAttribute("viewBox", "0 0 160 122");
    return s;
  }
  function destellos() {
    const s = svg(Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2, x = 50 + Math.cos(a) * 44, y = 50 + Math.sin(a) * 40;
      return `<path class="d" style="--i:${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0-6l1.6 4.4L6 0l-4.4 1.6L0 6l-1.6-4.4L-6 0l4.4-1.6z"/>`;
    }).join(""), "destellos");
    s.setAttribute("viewBox", "0 0 100 100");
    return s;
  }
  const DIANA = "M12 21a9 9 0 100-18 9 9 0 000 18zM12 16.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM12 12.1v-.2";
  function icono(nombre) {
    if (nombre !== "diana") return ico(nombre);
    const s = svg(`<path d="${DIANA}"/>`, "ico"); s.setAttribute("viewBox", "0 0 24 24"); return s;
  }

  // ---------- Contador con tictac ----------
  function contar(el, hasta, formato, ms, alFinal) {
    if (sinMovimiento() || hasta <= 0) { el.textContent = formato(hasta); if (alFinal) alFinal(); return () => {}; }
    let ultimo = -1, ultimoTic = 0, vivo = true;
    const t0 = performance.now();
    (function paso(t) {
      if (!vivo) return;
      const k = Math.min(1, (t - t0) / ms), v = Math.round(hasta * (1 - Math.pow(1 - k, 3)));
      if (v !== ultimo) { el.textContent = formato(v); ultimo = v; if (t - ultimoTic > 55 && k < 1) { sonar("tic", k); ultimoTic = t; } }
      if (k < 1) requestAnimationFrame(paso); else if (alFinal) alFinal();
    })(t0);
    return () => { vivo = false; el.textContent = formato(hasta); };
  }

  // ---------- Capa ----------
  let capa = null, temporizadores = [], paradas = [];
  const despues = (ms, fn) => temporizadores.push(setTimeout(fn, sinMovimiento() ? Math.min(ms, 60) : ms));
  function limpiarTiempos() { temporizadores.forEach(clearTimeout); temporizadores = []; paradas.forEach(f => f()); paradas = []; }
  function cerrar() {
    if (!capa) return;
    limpiarTiempos();
    const c = capa; capa = null;
    document.body.classList.remove("celebrando");
    window.removeEventListener("keydown", teclas, true);
    window.removeEventListener("hashchange", cerrar);
    c.classList.add("saliendo");
    setTimeout(() => c.remove(), sinMovimiento() ? 0 : 260);
    const app = document.getElementById("app"); if (app) app.focus({ preventScroll: true });
  }
  function teclas(e) {
    if (!capa) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrar(); return; }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); e.stopPropagation();
      const b = capa.querySelector(".celebra-pie .boton"); if (b) b.click();
      return;
    }
    // El resto de atajos de la web (A, B, C…) no deben llegar a la pantalla de debajo.
    if (e.key !== "Tab") e.stopPropagation();
  }

  // Cada paso devuelve { nodo, animar() }.
  function pasoResumen(x) {
    const t = textos(x);
    const pct = x.hechas ? Math.round(x.aciertos / x.hechas * 100) : 0;
    const cifras = x.tipo === "examen"
      ? [{ c: "verde", ic: "check", cab: "Aciertos", v: x.aciertos, f: v => `${v}/${x.hechas}`, aria: `${x.aciertos} aciertos de ${x.hechas}` },
         { c: x.apto ? "ambar" : "naranja", ic: "diana", cab: "Nota", v: Math.round((x.nota || 0) * 10), f: v => (v / 10).toFixed(1).replace(".", ","), aria: `Nota: ${(x.nota || 0).toFixed(2).replace(".", ",")} de 60` },
         { c: "azul", ic: "reloj", cab: "Tiempo", v: x.segundos, f: mmss, aria: `Tiempo: ${mmss(x.segundos)}` }]
      : [{ c: "verde", ic: "check", cab: "Aciertos", v: x.aciertos, f: v => String(v), aria: `${x.aciertos} aciertos de ${x.hechas}` },
         { c: "ambar", ic: "diana", cab: nivel(pct), v: pct, f: v => `${v} %`, aria: `Precisión: ${pct} %, ${nivel(pct).toLowerCase()}` },
         { c: "azul", ic: "reloj", cab: "Tiempo", v: x.segundos, f: mmss, aria: `Tiempo: ${mmss(x.segundos)}` }];
    const valores = [];
    const teselas = cifras.map((c, i) => {
      const val = h("span", { class: "cel-valor" }, c.f(0));
      valores.push(val);
      return h("div", { class: "cel-cifra c-" + c.c, style: `--i:${i}`, role: "group", "aria-label": c.aria },
        h("span", { class: "cel-cabecera", "aria-hidden": "true" }, c.cab),
        h("span", { class: "cel-cuerpo", "aria-hidden": "true" }, icono(c.ic), val));
    });
    const heroe = h("div", { class: "cel-heroe humor-" + t.humor }, h("div", { class: "cel-rayos", "aria-hidden": "true" }), personaje(t.humor), t.humor !== "animo" ? destellos() : null);
    const nodo = h("div", { class: "cel-paso cel-resumen" },
      heroe,
      h("h1", { id: "cel-titulo", class: "cel-titulo" }, t.titulo),
      h("p", { class: "cel-frase" }, t.frase),
      x.mejorSerie >= 3 ? h("p", { class: "cel-serie" }, ico("llama"), `Mejor serie: ${x.mejorSerie} seguidas`) : null,
      h("div", { class: "cel-cifras" }, teselas));
    const animar = () => {
      const buena = t.humor !== "animo";
      const fanfarria = () => { sonar(buena ? "fanfarria" : "toque"); if (buena) { An.confeti(t.humor === "perfecto" ? 170 : 120); An.vibrar([18, 50, 18]); } };
      if (sinMovimiento()) despues(380, fanfarria);
      else {
        // Los sonidos del personaje y la fanfarria salen de los propios eventos de la animación CSS, así van a su compás
        // aunque el móvil vaya lento o la animación cambie de tiempos.
        let sonada = false;
        const dur = el => parseFloat(getComputedStyle(el).animationDuration) || undefined;
        nodo.addEventListener("animationstart", e => {
          const n = e.animationName;
          if (n === "cel-entrar") sonar("llegada", dur(e.target));
          else if (n === "cel-frenar") sonar("frenazo");
          else if (n === "cel-salto") sonar("salto", dur(e.target));
          else if (n === "pop" && e.target.classList.contains("cel-titulo") && !sonada) { sonada = true; fanfarria(); }
        });
        nodo.addEventListener("animationiteration", e => { if (e.animationName === "cel-salto") sonar("salto", dur(e.target)); });
        despues(700, () => { if (!sonada) { sonada = true; fanfarria(); } });
      }
      teselas.forEach((el, i) => despues(1050 + i * 420, () => {
        el.classList.add("visible"); sonar("golpe", i); An.vibrar(12);
        paradas.push(contar(valores[i], cifras[i].v, cifras[i].f, 650, () => { el.classList.add("lista"); if (i === teselas.length - 1) sonar("brillo"); }));
      }));
    };
    return { nodo, animar, tarde: 1050 + teselas.length * 420 + 400 };
  }

  function pasoRacha(antes, r, cumplido) {
    const subio = r.dias > antes;
    const numero = h("span", { class: "cel-numero" },
      subio ? h("span", { class: "cel-rodillo" }, h("span", {}, String(antes)), h("span", {}, String(r.dias))) : h("span", {}, String(r.dias)));
    const hoyIdx = r.semana.findIndex(d => d.hoy);
    const semana = h("div", { class: "cel-semana", "aria-hidden": "true" }, r.semana.map((d, i) =>
      h("span", { class: "cel-dia" + (d.hecho && i !== hoyIdx ? " hecho" : "") + (d.descanso ? " descanso" : "") + (i === hoyIdx ? " hoy" : "") },
        h("i", {}, d.descanso && i !== hoyIdx ? ico("escudo") : ico("check")), h("b", {}, d.hoy ? "Hoy" : d.letra))));
    const barra = h("i", { style: "width:0%" });
    const meta = h("div", { class: "cel-meta" + (r.cumplidoHoy ? " cumplida" : "") },
      h("span", { class: "cel-meta-texto" }, r.cumplidoHoy ? [ico("check"), " Objetivo de hoy cumplido"] : `Hoy: ${r.hoy}/${r.objetivo} preguntas`),
      h("div", { class: "progreso", role: "progressbar", "aria-label": "Objetivo de hoy", "aria-valuemin": 0, "aria-valuemax": r.objetivo, "aria-valuenow": Math.min(r.hoy, r.objetivo) }, barra));
    const titulo = subio ? (r.dias === 1 ? "¡Empieza tu racha!" : `¡${r.dias} días de racha!`) : "¡Objetivo cumplido!";
    const frase = subio
      ? (r.dias === 1 ? "Primer día. Vuelve mañana para sumar el segundo." : r.cumplidoHoy ? "Y además has cumplido el objetivo de hoy." : "Un día más sumado. Mañana, a por otro.")
      : `${plural(r.objetivo, "pregunta", "preguntas")} hoy. Tu racha sigue en ${plural(r.dias, "día", "días")}.`;
    const nodo = h("div", { class: "cel-paso cel-racha" + (subio ? " subio" : "") },
      h("div", { class: "cel-llama", "aria-hidden": "true" }, h("div", { class: "cel-rayos" }), ico("llama"), numero),
      h("h1", { id: "cel-titulo", class: "cel-titulo" }, titulo),
      h("p", { class: "cel-frase" }, frase),
      semana, meta,
      r.protector && r.protector.disponible ? h("p", { class: "cel-protector" }, ico("escudo"), "Protector listo: un día de descanso a la semana no rompe la racha.") : null);
    const animar = () => {
      despues(250, () => { sonar("racha"); An.vibrar([10, 40, 10, 40, 24]); });
      if (subio) despues(700, () => nodo.classList.add("gira"));
      despues(1050, () => { const d = semana.children[hoyIdx]; if (d) { d.classList.add("hecho", "pop"); sonar("golpe", 2); } });
      despues(1350, () => { barra.style.width = Math.min(100, Math.round(r.hoy / r.objetivo * 100)) + "%"; if (cumplido) despues(500, () => { sonar("meta"); meta.classList.add("brilla"); }); });
    };
    return { nodo, animar, tarde: 1500 };
  }

  function pasoLogros(nuevos) {
    const nodo = h("div", { class: "cel-paso cel-logros" },
      h("div", { class: "cel-heroe" }, h("div", { class: "cel-rayos", "aria-hidden": "true" }), h("div", { class: "cel-medalla-grande", "aria-hidden": "true" }, ico(nuevos[0].icono)), destellos()),
      h("h1", { id: "cel-titulo", class: "cel-titulo" }, nuevos.length === 1 ? "¡Logro nuevo!" : `¡${nuevos.length} logros nuevos!`),
      h("ul", { class: "cel-lista-logros" }, nuevos.map((l, i) => h("li", { style: `--i:${i}` },
        h("span", { class: "cel-sello " + (l.corona ? "corona" : "") }, ico(l.icono)),
        h("span", {}, h("b", {}, l.titulo), l.texto ? h("small", {}, l.texto) : null)))));
    const animar = () => {
      despues(200, () => { sonar("logro"); An.confeti(90); An.vibrar([16, 40, 16]); });
      [...nodo.querySelectorAll(".cel-lista-logros li")].forEach((li, i) => despues(700 + i * 300, () => { li.classList.add("visible"); sonar("golpe", i); }));
    };
    return { nodo, animar, tarde: 700 + nuevos.length * 300 };
  }

  function logrosNuevos() {
    if (!foto || !A.datos || !A.datos.logros) return [];
    const C = window.Camino, out = [];
    for (const id of Object.keys(A.datos.logros)) {
      if (foto.logros.has(id)) continue;
      const m = /^corona-m(\d+)$/.exec(id);
      if (m) { const mat = A.materia(Number(m[1])); out.unshift({ corona: true, icono: "corona", titulo: `Tema ${m[1]} coronado`, texto: mat ? mat[1] : "" }); continue; }
      const l = C && C.POR_ID_LOGRO ? C.POR_ID_LOGRO.get(id) : null;
      if (l) out.push({ icono: l.icono || "medalla", titulo: l.titulo, texto: l.texto });
    }
    return out;
  }

  function mostrar(pasos, destino, x0) {
    cerrar();
    capa = h("div", { class: "celebra", role: "dialog", "aria-modal": "true", "aria-labelledby": "cel-titulo" });
    const escena = h("div", { class: "celebra-escena" });
    const boton = h("button", { class: "boton ancho verde" }, "Continuar");
    const pie = h("div", { class: "celebra-pie" }, boton);
    capa.append(escena, pie);
    document.body.append(capa);
    document.body.classList.add("celebrando");
    window.addEventListener("keydown", teclas, true);
    window.addEventListener("hashchange", cerrar);
    let i = -1;
    const siguiente = () => {
      limpiarTiempos();
      i++;
      if (i >= pasos.length) { cerrar(); if (destino) { if (location.hash === destino && window.App) window.App.repintar(); else location.hash = destino; } return; }
      const p = pasos[i]();
      escena.replaceChildren(p.nodo);
      escena.scrollTop = 0;
      boton.classList.remove("late");
      boton.textContent = i < pasos.length - 1 || destino ? "Continuar" : x0.tipo === "examen" ? "Ver la corrección" : "Ver el resultado";
      p.animar();
      despues(p.tarde, () => boton.classList.add("late"));
      boton.focus({ preventScroll: true });
    };
    boton.addEventListener("click", siguiente);
    siguiente();
  }

  // x: { tipo: "practica"|"examen", aciertos, hechas, fallos, segundos, completa, mejorSerie } y, en examen, { blancos, nota, apto, plaza }
  // Devuelve true si la celebración se ha encargado de los sonidos y el confeti.
  function terminar(x) {
    if (!x || !x.hechas || (x.tipo !== "examen" && !x.completa && x.hechas < 3)) { foto = null; return false; }
    x.pct = Math.round(x.aciertos / x.hechas * 100);
    // Si no ha pasado el test de paso o el reto, se queda en el resultado, que trae «Intentarlo otra vez».
    const C = window.Camino;
    if (x.completa && C && ((x.modo === "paso" && x.fallos > C.fallosPaso(x.hechas)) || (x.modo === "legendario" && x.fallos))) x.destino = null;
    const r = An.racha(), antes = foto ? foto.racha : r.dias;
    const cumplido = foto ? foto.hoy < foto.objetivo && r.hoy >= r.objetivo : false;
    const logros = logrosNuevos();
    foto = null;
    const pasos = [() => pasoResumen(x)];
    if (r.dias > antes || cumplido) pasos.push(() => pasoRacha(antes, r, cumplido));
    if (logros.length) pasos.push(() => pasoLogros(logros));
    mostrar(pasos, x.destino, x);
    return true;
  }

  window.Celebracion = { empezar, terminar, cerrar, get abierta() { return !!capa; } };
})();
