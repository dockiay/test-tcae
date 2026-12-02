/* Test TCAE (oposición del Servicio Cántabro de Salud). Web estática sin dependencias.
   Parte de la app de autoescuela test-dgt.
   Las preguntas vienen de data/preguntas.js (generado por tools/build_data.py). */
(function () {
  "use strict";

  // ---------- Datos fijos ----------
  // Temas del temario: Anexo I de la Orden SAL/55/2023 (BOC 30/12/2023). 1 a 8, parte general; 9 a 30, parte específica.
  // Cada tema: número, nombre corto (propio) y texto literal del BOC. En los datos el número de tema viaja en el campo «materia».
  const MATERIAS = [
    [1, "Constitución y Estatuto de Autonomía", "Constitución Española de 1978. Estructura. Título Preliminar, Título I De los derechos y deberes fundamentales, Título VIII De la organización territorial del Estado. Ley Orgánica 8/1981, de 30 de diciembre, del Estatuto de Autonomía para Cantabria: Título I De las instituciones de la Comunidad Autónoma de Cantabria y Título II De las competencias de Cantabria."],
    [2, "Ley General de Sanidad", "Ley 14/1986, de 25 de abril, General de Sanidad: Título preliminar Del derecho a la protección de la salud, Capítulos I y II del Título I De los principios generales del Sistema de Salud y De las actuaciones sanitarias del Sistema de Salud, Título III De la estructura del Sistema Sanitario Público."],
    [3, "Ordenación Sanitaria de Cantabria", "Ley de Cantabria 7/2002, de 10 de diciembre, de Ordenación Sanitaria de Cantabria: Título I Disposiciones generales, Título II Del sistema sanitario público de Cantabria y Título III De los ciudadanos en el sistema autonómico de salud."],
    [4, "Estatuto Marco y personal estatutario (I)", "Ley 55/2003, de 16 de diciembre, del Estatuto Marco del Personal Estatutario de los Servicios de Salud y Ley de Cantabria 9/2010, de 23 de diciembre, de Personal Estatutario de Instituciones Sanitarias de la Comunidad Autónoma de Cantabria (I): Disposiciones o normas generales; Clasificación del personal estatutario; Planificación y ordenación del personal; Derechos y deberes; Adquisición y pérdida de la condición de personal estatutario fijo."],
    [5, "Estatuto Marco y personal estatutario (II)", "Ley 55/2003 y Ley de Cantabria 9/2010 (II): Provisión y selección; Promoción interna; Movilidad del personal; Carrera profesional; Retribuciones; Jornada, permisos y licencias; Situaciones del personal; Régimen disciplinario; Incompatibilidades; Representación, participación y negociación."],
    [6, "Igualdad de mujeres y hombres", "Ley Orgánica 3/2007, de 22 de marzo, para la igualdad efectiva de mujeres y hombres: Título Preliminar. Título I El principio de igualdad y la tutela contra la discriminación, Título II Políticas públicas para la igualdad, y Capítulo I Criterios de actuación de las Administraciones públicas del Título V El principio de igualdad en el empleo público."],
    [7, "El Servicio Cántabro de Salud", "El Servicio Cántabro de Salud: Estructura y Competencias. Ley 10/2001, de 28 de diciembre, de Creación del Servicio Cántabro de Salud. Decreto 27/2011, de 31 de marzo, por el que se establece el mapa sanitario de Cantabria."],
    [8, "Prevención de riesgos laborales", "Ley 31/1995, de 8 de noviembre, de Prevención de Riesgos Laborales: Capítulo I Objeto, ámbito de aplicación y definiciones, Capítulo II Política en materia de prevención de riesgos para proteger la seguridad y la salud en el trabajo y Capítulo III Derechos y obligaciones. Acuerdo del Consejo de Gobierno por el que se aprueba el Acuerdo Marco en salud laboral y participación de los trabajadores en materia de prevención de riesgos laborales en el Servicio Cántabro de Salud."],
    [9, "Salud, educación sanitaria y violencia de género", "Salud y enfermedad, influencia del medio físico, social y cultural, efectos generales del hecho de enfermar. Educación sanitaria. Promoción de salud. Prevención de la enfermedad y Educación para la salud. Programas terapéuticos. Promoción de la Igualdad de Género. Prevención y Protección Integral Contra la Violencia de Género."],
    [10, "Salud laboral", "Salud Laboral. Concepto. Condiciones físico-ambientales del trabajo. Riesgos de naturaleza biológico, químico y físico. Medidas de prevención. Patologías como consecuencia del trabajo: conceptos de enfermedad profesional, accidente de trabajo. Ergonomía: Mecánica corporal. Manipulación manual de cargas. Agresiones a profesionales. Factores de naturaleza psicosocial: Stress, burnout, mobbing."],
    [11, "Bioética y autonomía del paciente", "Principios fundamentales de bioética: Dilemas éticos. Normas legales de ámbito profesional. El secreto profesional: Concepto y regulación jurídica. Autonomía del paciente y derechos y obligaciones en materia de información y documentación clínica. Ley 41/2002, de 14 de noviembre, Básica Reguladora de la Autonomía del Paciente y de Derechos y Obligaciones en materia de Información y Documentación Clínica: El derecho de información sanitaria; El derecho a la intimidad; El respeto de la autonomía del paciente; La historia clínica. El consentimiento informado. Tarjeta sanitaria. Voluntades Previas."],
    [12, "Equipo, comunicación y funciones del TCAE", "Trabajo en equipo: Concepto de equipo, equipo multidisciplinar, el proceso de integración, consenso, motivación-incentivación y aprendizaje. Comunicación/Humanización: El proceso de comunicación y estilos de comunicación y relación. Habilidades sociales para la comunicación. La empatía y la escucha activa. Control del estrés. Actividades del Auxiliar de Enfermería en Atención Primaria y Atención Especializada. Coordinación entre niveles asistenciales. Valoración de las necesidades básicas. Concepto de cuidados básicos y auto-cuidados. El hospital y los problemas psico-sociales y de adaptación del paciente hospitalizado."],
    [13, "Residuos, citostáticos y almacén", "Gestión de residuos sanitarios: Definición, clasificación, transporte, eliminación y tratamiento. Manipulación de Citostáticos. Almacenamiento y control de existencias de un almacén, normativa de conservación y mantenimiento de productos o materiales."],
    [14, "Seguridad clínica", "Seguridad clínica: identificación de eventos adversos. Evitabilidad e impacto. Sistemas de notificación. Estrategia de Seguridad del Paciente."],
    [15, "Higiene hospitalaria y esterilización", "Conceptos generales de higiene hospitalaria. Limpieza, desinfección, asepsia y antisepsia. Desinfectantes y antisépticos: Mecanismos de acción. Métodos de limpieza y desinfección de material e instrumental sanitario. Esterilización: Concepto de esterilización. Preparación y tipos de material a esterilizar. Métodos de esterilización según tipo de material. Tipos de controles de esterilización. Control de calidad. Manipulación y conservación del material estéril."],
    [16, "Infecciones, aislamientos y muestras", "Infecciones Nosocomiales: Definición, cadena epidemiológica de la infección nosocomial, barreras higiénicas, consecuencia de las infecciones nosocomiales. Medidas de aislamiento, descripción y tipos de aislamiento, Precauciones estándar. Precauciones de transmisión aérea, por gotas y por contacto. Muestras biológicas: Concepto y tipos de muestras biológicas. Fase Pre-analítica y Recogida de Muestras. Manipulación, transporte y conservación. Medidas preventivas ante riesgos biológicos. Eliminación de residuos sanitarios."],
    [17, "Higiene del paciente", "Atención y cuidados del paciente en la necesidad de Higiene: Recién nacido y adulto. Concepto, higiene general y parcial, higiene del paciente, técnica de baño asistido (ducha y bañera), higiene del paciente encamado, zonas que requieren cuidados especiales. Procedimientos para preservar la intimidad al realizar la higiene del paciente. Registro de actividades."],
    [18, "Movilización y traslados", "Atención y cuidados del paciente en la necesidad de Movilización. Posición anatómica y alineación corporal. Higiene postural. Movilización y deambulación. Movilizaciones del sistema músculo esquelético, factores que afectan la movilidad. Técnicas de ayuda a la deambulación. Procedimientos de preparación para el traslado del paciente. Técnicas de traslado. Uso correcto dispositivos de ayuda. Riesgo de caídas, medidas preventivas. Registro de actividades."],
    [19, "Úlceras por presión", "Atención y cuidados del paciente con úlceras por presión: Concepto, factores de riesgo. Proceso de formación. Localización. Etiología. Medidas de prevención. Cuidados de la piel. Movilización y cambios posturales."],
    [20, "Constantes vitales y termoterapia", "Técnicas de aplicación de termoterapia, crioterapia e hidroterapia. Efectos sobre el organismo. Procedimientos y precauciones. Características fisiológicas de las constantes vitales y balance hídrico. Conceptos generales y valores normales. Procedimiento de toma de constantes vitales. Gráficas."],
    [21, "Oxigenoterapia y eliminación urinaria", "Colaboración en los cuidados del paciente con trastornos cardiorrespiratorios. Métodos de administración de oxígeno y aerosolterapia, precauciones y limpieza del material. Registro de actividades. Atención y cuidados del paciente en relación con la necesidad de Eliminación urinaria. Conceptos generales. Diuresis. Características de la orina. Recogida de muestras. Conocimiento y actividades de colaboración para la realización de los sondajes del aparato urinario."],
    [22, "Eliminación intestinal y ostomías", "Atención y cuidados del paciente en relación con la necesidad de Eliminación Intestinal. Conceptos generales. Factores que afectan a la defecación. Características de las heces. Recogida de muestras. Enemas: tipos y administración. Conocimiento y actividades de colaboración para la realización de los sondajes digestivo y rectal. Colaboración en los cuidados del paciente con trastornos gastrointestinales. Ostomía. Registro de actividades."],
    [23, "Alimentación y nutrición", "Atención y cuidados del paciente en la alimentación y nutrición. Conceptos generales. Los alimentos y su clasificación. Nutrientes esenciales. Dietas normales y terapéuticas: concepto y tipos. Normas para una dieta saludable. Higiene y manipulación de alimentos. Vías de alimentación oral y enteral. Técnicas para alimentación del paciente encamado. Manejo de disfagias. Alimentación por sonda gástrica. Colaboración en los cuidados del paciente con trastornos gastrointestinales. Nutrición parenteral y enteral. Principios fundamentales. Registro de actividades."],
    [24, "Administración de medicación", "Administración de medicación: Normas generales, tipos de medicamentos, vías de administración, precauciones previas, durante y tras la administración. Conservación y almacenaje de los medicamentos. Seguridad clínica relacionada con el proceso de conservación y almacenamiento. Caducidades, gestión de fármacos."],
    [25, "Exploraciones y cirugía", "Atención y cuidados del paciente en la preparación para una exploración y/o una intervención quirúrgica. Conocimiento y manejo del material empleado. Mantenimiento y reposición del material. Atención en las fases: pre-operatorio, intervención y post-operatorio. Drenajes y catéteres: manipulación y cuidados."],
    [26, "Urgencias, RCP y primeros auxilios", "Concepto de urgencia/emergencia y prioridad. Reanimación cardio-pulmonar básica, soporte vital básico. Carro de parada: reposición y mantenimiento del material. Primeros auxilios en situaciones: cardiacas, Politraumatizados, quemados, shock, intoxicación, heridas, hemorragias y asfixias."],
    [27, "El anciano", "Atención y cuidados en el anciano: Concepto de ancianidad, cuidados del anciano, cambios físicos asociados con el envejecimiento. Apoyo a la promoción de la salud y educación sanitaria. Medidas de apoyo a la persona cuidadora del anciano dependiente. Atención al paciente con demencia."],
    [28, "Salud mental", "Atención y cuidados al paciente de salud mental en los diferentes dispositivos de atención: hospitalización en unidades de agudos, comunidad terapéutica y hospital de día. En el ámbito de atención primaria, rehabilitación psicosocial, atención comunitaria, y visita domiciliaria. Actividades de apoyo a la valoración y educación para la salud del paciente y su familia."],
    [29, "Paciente terminal y cuidados paliativos", "Atención y cuidados de paciente en situación terminal/cuidados paliativos: Concepto de enfermedad terminal, principales problemas, cuidados físicos y psíquicos al paciente. Apoyo al cuidador principal y familia. Duelo, tipo y manifestaciones, apoyo al cuidador principal y familia. Cuidados post-mortem."],
    [30, "Gestante, parto y recién nacido", "Atención y cuidados en la salud de la mujer gestante y en el recién nacido sano. Concepto de embarazo, gestación, parto y puerperio. Introducción a la fecundación. Colaboración en la educación sanitaria alimentación, higiene, ejercicio y reposo para las gestantes y puérperas. Planificación Familiar. Atención y cuidados al recién nacido sano. Lactancia materna y artificial. Conceptos generales. Cuidados básicos del recién nacido (higiene general, cordón umbilical, ocular...). Atención a la familia. Fomento de hábitos saludables."],
  ];
  const TEMAS_GENERALES = 8; // la parte general no pasa del 20 % de las preguntas del examen
  // Nombre legible de los subtemas (campo «tema» de la pregunta). Si no está aquí, se usa el propio texto.
  const NOMBRE_TEMA = {};
  // Examen del SCS: las constantes y la fórmula de la nota están en progreso.js (Progreso.EXAMEN).
  const EXAMEN = window.Progreso.EXAMEN, EXAMEN_PREGUNTAS = EXAMEN.preguntas;
  // Nota con dos decimales y coma: 48,70.
  const fmtNota = n => (Math.round(n * 100) / 100).toFixed(2).replace(".", ",");
  const minutosExamen = n => Math.round(window.Progreso.segundosExamen(n) / 60);

  // ---------- Banco: solo preguntas con fuente completa ----------
  // Las mismas reglas que tools/build_data.py (formato en preguntas/formato-preguntas.md).
  const LETRAS = ["a", "b", "c", "d"];
  const URL_NORMA = /^https:\/\/(www\.boe\.es|boc\.cantabria\.es)\//;
  const URL_OFICIAL = /^https:\/\/([a-z0-9-]+\.)*(boe\.es|boc\.cantabria\.es|sanidad\.gob\.es|insst\.es|aemps\.gob\.es|aesan\.gob\.es|miteco\.gob\.es|scsalud\.es|saludcantabria\.es|cantabria\.es|who\.int|cdc\.gov)\//;
  const BANCO = window.BANCO || { preguntas: [], normativa: {} };
  const EXAMENES = BANCO.examenes || {};
  // La fuente depende de su tipo: norma (artículo y cita), examen (plantilla oficial), guia (documento de un
  // organismo público) o propio (contenido propio comprobado con un manual).
  function fuenteValida(p) {
    const f = p.fuente;
    if (!f || typeof f !== "object") return false;
    const tipo = f.tipo || "norma";
    if (tipo === "norma") return !!(f.norma && f.articulo && f.cita && URL_NORMA.test(f.url || ""));
    if (tipo === "examen") return !!(p.oficial && EXAMENES[p.oficial.examen]) && (!f.url || URL_OFICIAL.test(f.url));
    if (tipo === "guia") return !!(f.titulo && f.organismo && f.fecha && URL_OFICIAL.test(f.url || ""));
    if (tipo === "propio") return !!f.referencia && !f.url;
    return false;
  }
  function valida(p) {
    return p && p.id && p.enunciado && p.opciones && LETRAS.every(k => p.opciones[k]) &&
      p.opciones[p.correcta] && p.materia >= 1 && p.materia <= MATERIAS.length &&
      fuenteValida(p) && (!p.oficial || !!EXAMENES[p.oficial.examen]) && (!p.imagen || p.imagen.src);
  }
  const PREGUNTAS = (BANCO.preguntas || []).filter(valida);
  const POR_ID = new Map(PREGUNTAS.map(p => [p.id, p]));
  // Preguntas de examen oficial que ya no valen (cambió la norma o el criterio). No están en PREGUNTAS, así que no
  // salen en práctica, simulacros ni recuentos: solo las enseña el modo «examen oficial», sin puntuar.
  const DESACTUALIZADAS = (BANCO.desactualizadas || []).filter(p => valida(p) && p.oficial).map(p => Object.assign({}, p, { desactualizada: true, vigencia: p.vigencia || {} }));
  const POR_ID_DESACTUALIZADA = new Map(DESACTUALIZADAS.map(p => [p.id, p]));

  // ---------- Progreso (modelo en progreso.js) ----------
  const P = window.Progreso;
  // Test a medias (datos.enCurso): ver «Test a medias» más abajo. Se registra antes de cargar.
  // Gana la copia tocada más tarde; al terminar queda { t, fin: true } para que otro dispositivo no lo resucite.
  P.extender("enCurso", {
    normalizar: v => v && typeof v === "object" && v.t > 0 && (v.fin || (Array.isArray(v.ids) && v.ids.length)) ? v : null,
    combinar: (a, b) => !a ? b : !b ? a : (b.t > a.t ? b : a),
  });
  let datos = P.cargar();
  function guardar() { P.guardar(datos); }
  function seccionActual() { return (location.hash || "#/").slice(2).split("/")[0] || "inicio"; }
  // Tras cada respuesta registrada avisa con el evento "respuesta" (detail: {id, acierto, modo}),
  // para los módulos de extensiones (estudiar.js, errores.js, camino.js...).
  function registrar(p, acierto) {
    P.registrar(datos, p.id, acierto); guardar();
    const modo = sesion ? (sesion.limite ? "examen" : sesion.modo) : null, tipo = sesion && sesion.limite ? sesion.tipo : null;
    try { window.dispatchEvent(new CustomEvent("respuesta", { detail: { id: p.id, acierto, modo, tipo } })); } catch (e) { /* sin eventos */ }
  }
  const TODAS = PREGUNTAS.map(p => p.id);
  const POR_MATERIA = {};
  for (const p of PREGUNTAS) (POR_MATERIA[p.materia] = POR_MATERIA[p.materia] || []).push(p.id);
  const fallosActuales = () => P.enRepaso(datos, TODAS);   // todas las que están en el repaso espaciado
  const fallosDeHoy = () => P.paraHoy(datos, TODAS);       // las que toca repasar ya

  // ---------- Utilidades ----------
  function h(tag, attrs, ...hijos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of hijos.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : String(c));
    return el;
  }
  // Iconos de trazo sencillo, al estilo de SF Symbols.
  const ICONOS = {
    chevron: "M9 5l7 7-7 7", atras: "M15 5l-7 7 7 7", check: "M5 12.5l4.5 4.5L19 7.5", x: "M6.5 6.5l11 11M17.5 6.5l-11 11",
    reloj: "M12 7.5V12l3 2M12 21a9 9 0 100-18 9 9 0 000 18z",
    examen: "M9 4h6v3H9zM9 5.5H6V21h12V5.5h-3M9 14l2 2 4-4.5",
    libro: "M4 5.5c2.7-1.3 5.5-1.1 8 .7 2.5-1.8 5.3-2 8-.7V19c-2.7-1.3-5.5-1.1-8 .7-2.5-1.8-5.3-2-8-.7zM12 6.2v13.5",
    repetir: "M5 12a7 7 0 0112.2-4.7L19.5 9.5M19.5 5v4.5H15M19 12a7 7 0 01-12.2 4.7L4.5 14.5M4.5 19v-4.5H9",
    bandera: "M6 21V4.5M6 4.5h11.5l-2.2 3.8 2.2 3.7H6",
    rejilla: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z",
    info: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5.5M12 7.6v.1",
    enlace: "M14 5h5v5M19 5l-8 8M10 6.5H5.5v12h12V14",
    aviso: "M12 4.5l8.5 15h-17zM12 10.5v4M12 17.2v.1",
    lista: "M9 7h10M9 12h10M9 17h10M5 7h.1M5 12h.1M5 17h.1",
    llama: "M12.6 2.2c.7 3.4-1.3 5.2-3.1 7.2C7.8 11.2 6 13.2 6 15.9 6 19.3 8.7 22 12 22s6-2.7 6-6.1c0-2.6-1.2-4.6-2.6-6-.2 1.7-1 2.9-2.2 3.5.5-3.7-.2-8.1-.6-11.2z",
    trofeo: "M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M9.5 17h5",
    nube: "M7 18.5h10.5a4 4 0 00.6-7.95A6 6 0 006.4 9.1 4.75 4.75 0 007 18.5z",
    salir: "M14 4.5H6v15h8M10.5 12H20M17 8.5l3.5 3.5-3.5 3.5",
    escudo: "M12 3l7 2.8v5.4c0 4.6-3 8.3-7 9.8-4-1.5-7-5.2-7-9.8V5.8z",
    corona: "M4.5 18.5h15M5 15.5L3.5 7l5 3.8L12 4.5l3.5 6.3 5-3.8-1.5 8.5z",
    medalla: "M12 15a5.5 5.5 0 100-11 5.5 5.5 0 000 11zM8.3 13.6L6.5 21l5.5-2.6 5.5 2.6-1.8-7.4M12 7.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z",
    mapa: "M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2zM9 4.5v13M15 6.5v13",
    persona: "M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6",
    bombilla: "M9.5 18h5M10 21h4M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.4 1.1 2.2v.5h5V16c0-.8.4-1.6 1.1-2.2A6 6 0 0012 3z",
  };
  function ico(nombre, clase) {
    const NS = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "ico" + (clase ? " " + clase : "")); s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", ICONOS[nombre]); s.append(p);
    return s;
  }
  const app = document.getElementById("app"), nav = document.getElementById("nav"), navIzq = document.getElementById("nav-izq"),
    navTitulo = document.getElementById("nav-titulo"), reloj = document.getElementById("reloj"), barra = document.getElementById("barra");
  let teclas = null, tituloFijo = false;

  // Pinta una pantalla. op: { titulo, atras: {texto, href | accion}, fijo (título siempre en la barra), barra: [botones], teclas }
  function pantalla(op, ...hijos) {
    document.title = op.titulo ? `${op.titulo} · Test TCAE` : "Test TCAE";
    navTitulo.textContent = op.titulo || "";
    tituloFijo = !!op.fijo;
    const a = op.atras;
    navIzq.replaceChildren(...(a ? [a.href
      ? h("a", { class: "nav-boton" + (a.href === "#/" ? " atras-raiz" : ""), href: a.href }, a.icono === false ? null : ico("atras"), a.texto)
      : h("button", { class: "nav-boton", onclick: a.accion }, a.icono === false ? null : ico("atras"), a.texto)] : []));
    app.replaceChildren(...hijos.flat(Infinity).filter(c => c != null && c !== false));
    const b = (op.barra || []).filter(Boolean), fb = op.feedback;
    barra.hidden = !b.length;
    // Franja de respuesta (práctica): verde o roja, con el veredicto y el botón de continuar.
    barra.className = "barra-inferior" + (fb ? " feedback " + (fb.ok ? "ok" : "ko") : "");
    barra.replaceChildren(h("div", {}, fb ? h("div", { class: "feedback-texto" }, h("span", { class: "sello" }, ico(fb.ok ? "check" : "x")),
      h("span", {}, h("strong", {}, fb.titulo), fb.detalle ? h("span", {}, fb.detalle) : null)) : null, b));
    app.classList.toggle("con-barra", !!b.length);
    app.classList.toggle("con-feedback", !!fb);
    document.body.classList.toggle("sesion", !!op.sesion);
    teclas = op.teclas || null;
    if (typeof pintarLateral === "function" && document.getElementById("lateral").childElementCount) pintarLateral(seccionActual());
    if (!op.mantenerScroll) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); if (window.Animo) Animo.limpiar(); }
    alDesplazar();
  }
  function alDesplazar() {
    const y = window.scrollY;
    nav.classList.toggle("con-borde", y > 4);
    nav.classList.toggle("titulo-visible", tituloFijo || y > 44);
  }
  window.addEventListener("scroll", alDesplazar, { passive: true });
  document.addEventListener("keydown", e => {
    if (!teclas || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]") || /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
    const f = teclas[e.key.toLowerCase()];
    if (f) { e.preventDefault(); f(); }
  });

  // Hoja inferior (móvil) o alerta centrada (ordenador).
  function hoja({ titulo, mensaje, contenido, acciones = [], cancelar = "Cancelar" }) {
    const d = h("dialog", { class: "hoja", "aria-label": titulo });
    const cerrar = () => { if (d.open) d.close(); };
    d.append(h("div", { class: "hoja-cuerpo" },
      h("div", { class: "hoja-asa" }), h("h2", {}, titulo), mensaje ? h("p", { class: "mensaje" }, mensaje) : null, contenido,
      h("div", { class: "pila" },
        acciones.map(a => h("button", { class: "boton ancho " + (a.clase || ""), onclick: () => { cerrar(); a.accion(); } }, a.texto)),
        cancelar ? h("button", { class: "boton ancho plano", onclick: cerrar }, cancelar) : null)));
    d.addEventListener("click", e => { if (e.target === d) cerrar(); });
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    return d;
  }

  // Qué cae más (window.BANCO.frecuencia, de tools/frecuencia.py): peso de cada tema en los exámenes oficiales y
  // conceptos en los que se agrupan sus preguntas. No se enseña en ninguna pantalla: decide qué sale antes y
  // qué se repite más en el temario, el repaso y «Estudiar hoy».
  const FRECUENCIA = Object.assign({ examenes: [], temas: {}, conceptos: [] }, BANCO.frecuencia || {});
  const CONCEPTO_DE = new Map();
  for (const c of FRECUENCIA.conceptos) for (const id of c.preguntas) CONCEPTO_DE.set(id, c);
  // Exámenes distintos en los que ha caído cada subdestreza del tutor (por sus preguntas oficiales etiquetadas).
  const CAIDAS_SUB = {};
  for (const p of PREGUNTAS) if (p.oficial && p.subdestreza) (CAIDAS_SUB[p.subdestreza] || (CAIDAS_SUB[p.subdestreza] = new Set())).add(p.oficial.examen);
  // En cuántos exámenes oficiales ha caído lo que pregunta p: su concepto si es una pregunta oficial clasificada
  // y, si no, su subdestreza (así las preguntas propias heredan el peso de la parte del tema que trabajan).
  // 0 si no hay datos.
  function vecesCaida(p) {
    if (!p) return 0;
    const c = CONCEPTO_DE.get(p.id);
    if (c) return c.examenes.length;
    return p.subdestreza && CAIDAS_SUB[p.subdestreza] ? CAIDAS_SUB[p.subdestreza].size : 0;
  }
  // Peso en los sorteos de práctica según los exámenes en que ha caído (0, 1, 2, 3 o más).
  const PESO_CAIDA = [1, 1, 3, 6];
  const pesoCaida = p => PESO_CAIDA[Math.min(PESO_CAIDA.length - 1, vecesCaida(p))];
  // Lo que cae mucho se da por olvidado antes: divide la vida media del recuerdo (camino.js y «Estudiar hoy»),
  // así que vuelve al repaso más a menudo aunque ya esté dominado.
  const OLVIDO_CAIDA = [1, 1, 1.5, 2];
  const factorOlvido = p => OLVIDO_CAIDA[Math.min(OLVIDO_CAIDA.length - 1, vecesCaida(p))];

  function barajar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // Prioridad en la práctica (temario, Estudiar hoy, repasos, camino), nunca en los exámenes: barajado
  // ponderado (Efraimidis-Spirakis). El peso de una pregunta es el producto de dos cosas: 2 si tiene imagen
  // y el peso de lo que cae (PESO_CAIDA: 3 si ha caído en dos exámenes oficiales, 6 si en tres). Así lo visual
  // y lo que el tribunal repite sale antes y más a menudo sin dejar fuera a lo demás.
  // Una pregunta ya dominada vuelve a peso 1 para que la prioridad pase a las que aún cuestan.
  // Acepta ids o preguntas y devuelve una copia del mismo tipo.
  const PESO_IMAGEN = 2;
  function pesoVisual(p) {
    if (!p || P.estado(datos, p.id) === "dominada") return 1;
    return (p.imagen ? PESO_IMAGEN : 1) * pesoCaida(p);
  }
  const sorteo = (a, peso) => a.map(x => ({ x, k: Math.random() ** (1 / peso(typeof x === "string" ? POR_ID.get(x) : x)) }))
    .sort((u, v) => v.k - u.k).map(u => u.x);
  function priorizar(a) { return sorteo(a, pesoVisual); }
  // Igual, pero mirando solo lo que cae, la domine o no: para elegir qué entra en un test de paso.
  function porCaida(a) { return sorteo(a, p => (p ? pesoCaida(p) : 1)); }
  function fechaES(iso) { if (!iso) return ""; const [y, m, d] = iso.slice(0, 10).split("-"); return [d, m, y].filter(Boolean).join("/"); }
  function fechaCorta(ms) {
    const d = new Date(ms), hoy0 = new Date(); hoy0.setHours(0, 0, 0, 0);
    const dias = Math.round((new Date(d).setHours(0, 0, 0, 0) - hoy0) / 86400000);
    if (dias <= 0) return "Hoy"; if (dias === 1) return "Mañana";
    return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  }
  function mmss(s) { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const nombreTema = t => !t ? "Sin subtema" : NOMBRE_TEMA[t] || (t.charAt(0).toUpperCase() + t.slice(1)).replace(/_/g, " ");
  const materia = n => MATERIAS[n - 1];
  let temporizador = null;
  function pararReloj() { clearInterval(temporizador); temporizador = null; reloj.hidden = true; reloj.classList.remove("poco"); }

  // ---------- Piezas comunes ----------
  function fila({ icono, color, numero, titulo, detalle, valor, insignia, href, accion, chevron = true, externo, deshabilitada }) {
    const dentro = [
      icono || numero != null ? h("span", { class: "tesela t-" + (color || "azul") }, icono ? ico(icono) : numero) : null,
      h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, titulo), detalle ? h("span", { class: "fila-detalle" }, detalle) : null),
      insignia ? h("span", { class: "insignia" }, insignia) : null,
      valor != null ? h("span", { class: "fila-valor" }, valor) : null,
      (href || accion) && chevron ? ico(externo ? "enlace" : "chevron", "chevron") : null];
    if (href) return h("a", Object.assign({ class: "fila", href }, externo ? { target: "_blank", rel: "noopener" } : {}), dentro);
    if (accion) return h("button", { class: "fila", onclick: accion, disabled: deshabilitada }, dentro);
    return h("div", { class: "fila" }, dentro);
  }
  const grupo = (clase, ...filas) => h("ul", { class: "grupo " + (clase || "") }, filas.flat(Infinity).filter(Boolean).map(f => h("li", {}, f)));
  const cabecera = t => h("h2", { class: "cabecera" }, t);
  const cifras = (...c) => h("div", { class: "cifras" }, c.map(([v, t]) => h("div", { class: "cifra" }, h("b", {}, v), h("span", {}, t))));
  function segmentos(opciones, actual, alCambiar) {
    const caja = h("div", { class: "segmentos", role: "group" });
    const pintar = () => caja.replaceChildren(...opciones.map(([v, t]) => h("button", { "aria-pressed": String(v === actual), onclick: () => { actual = v; pintar(); alCambiar(v); } }, t)));
    pintar();
    return caja;
  }

  // Orden de las opciones: se baraja en cada sesión para que no se pueda acertar por posición.
  // No se baraja si alguna opción se refiere a la posición de otra ("las dos anteriores", "a y b"...)
  // o habla de cuáles son correctas ("todas son correctas"), como es habitual en los exámenes de oposición.
  const NATURAL = LETRAS;
  const DEPENDE_DEL_ORDEN = /anterior|ambas|las dos\b|los dos\b|ninguna (de|es)\b|todas (son|las (respuestas|opciones))|\b[abcd]\)|\b[abc] y [bcd]\b|opci[oó]n(es)? [abcd]\b|respuestas? [abcd]\b|\bson (correctas|ciertas|falsas|incorrectas|verdaderas)\b/i;
  let ordenes = new Map();
  function ordenDe(p) {
    if (!ordenes.has(p.id)) ordenes.set(p.id, NATURAL.some(k => DEPENDE_DEL_ORDEN.test(p.opciones[k])) ? NATURAL : barajar(NATURAL));
    return ordenes.get(p.id);
  }
  const letraVista = (p, k, orden) => "ABCD"[orden.indexOf(k)];
  // Otro orden para volver a plantear una pregunta (el tutor): distinto del que ya se vio, si la pregunta se puede barajar.
  function ordenNuevo(p, visto) {
    if (NATURAL.some(k => DEPENDE_DEL_ORDEN.test(p.opciones[k]))) return NATURAL;
    for (let i = 0; i < 8; i++) { const o = barajar(NATURAL); if (!visto || o.join("") !== visto.join("")) return o; }
    return barajar(NATURAL);
  }
  // Teclas para elegir opción: la letra o el número de su posición en pantalla.
  const teclasOpciones = (o, elegir) => Object.assign({}, ...o.map((k, i) => ({ ["abcd"[i]]: () => elegir(k), [i + 1]: () => elegir(k) })));
  function textoFuente(p) {
    const f = p.fuente, tipo = f.tipo || "norma";
    if (tipo === "examen") {
      const o = p.oficial, ex = EXAMENES[o.examen] || {};
      return `${ex.nombre || "Examen oficial"}, ${o.reserva ? "pregunta de reserva" : "pregunta"} ${o.numero}`;
    }
    if (tipo === "guia") return `${f.titulo} (${f.organismo}, ${f.fecha})${f.pagina ? `, pág. ${f.pagina}` : ""}`;
    if (tipo === "propio") return "Contenido propio";
    const norma = (BANCO.normas || {})[f.norma] || (BANCO.normativa[f.norma] || {}).nombre || f.norma;
    return `${norma}, ${/^(anexo|tema|disposici)/i.test(f.articulo) ? f.articulo : "art. " + f.articulo}`;
  }
  // Segunda línea de la referencia: qué clase de prueba es.
  function detalleFuente(p) {
    const f = p.fuente, tipo = f.tipo || "norma";
    if (tipo === "examen") return "Respuesta de la plantilla definitiva";
    if (tipo === "propio") return `Comprobado con: ${f.referencia}`;
    if (tipo === "guia") return "Documento de un organismo público";
    return f.version_consultada ? `Texto consolidado, versión del ${fechaES(f.version_consultada)}` : null;
  }
  // La descripción detallada y el crédito pueden revelar la respuesta: solo se muestran tras responder.
  function figura(p, corregida) {
    const i = p.imagen;
    if (!i || !i.src) return null;
    return h("figure", { class: "figura" },
      h("img", { src: i.src, alt: (corregida && i.alt_detalle) || i.alt || "Imagen de la pregunta", decoding: "async" }),
      corregida && (i.alt_detalle || i.credito) ? h("figcaption", {}, i.alt_detalle ? h("strong", {}, i.alt_detalle) : null, i.alt_detalle && i.credito ? h("br") : null, i.credito || null) : null);
  }
  function bloqueExplicacion(p, elegida, animada, orden) {
    const ok = elegida === p.correcta, f = p.fuente, letra = letraVista(p, p.correcta, orden);
    const filaDudosa = h("div", {});
    const pintarDudosa = () => {
      const m = datos.dudosas[p.id];
      filaDudosa.replaceChildren(h("button", { class: "fila", onclick: () => m ? (P.quitarDudosa(datos, p.id), guardar(), pintarDudosa()) : pedirNota(p, pintarDudosa) },
        ico("bandera"), h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, m ? "Quitar la marca de dudosa" : "Marcar como dudosa"),
          m && m.nota ? h("span", { class: "fila-detalle" }, m.nota) : null)));
    };
    pintarDudosa();
    return h("div", { class: "explicacion" + (ok ? "" : " mal") + (animada ? " animada" : ""), role: animada ? "status" : null },
      h("p", { class: "veredicto" }, ico(ok ? "check" : "x"),
        elegida == null ? `Sin responder. La correcta es la ${letra}` : ok ? "Correcto" : `Incorrecto. La correcta es la ${letra}`),
      // Sin citas literales a la vista: la referencia va en el enlace de abajo. Las citas siguen en
      // los datos para las comprobaciones; solo se enseñan si la pregunta no tiene otra explicación.
      // Una pregunta de examen oficial puede no tener todavía explicación: entonces no hay cuerpo.
      p.leccion || p.explicacion || f.cita ? h("div", { class: "explicacion-cuerpo" },
        p.leccion ? leccion(p, elegida, orden) : p.explicacion ? h("p", {}, p.explicacion)
          : h("blockquote", { class: "cita" }, `«${f.cita}»`)) : null,
      h(f.url ? "a" : "div", f.url ? { class: "fila", href: f.url, target: "_blank", rel: "noopener" } : { class: "fila" }, ico("libro"),
        h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, textoFuente(p)),
          detalleFuente(p) ? h("span", { class: "fila-detalle" }, detalleFuente(p)) : null),
        f.url ? ico("enlace", "chevron") : null),
      filaDudosa);
  }
  // Lección al fallar, en corto: la lógica de la respuesta, por qué no vale la que elegiste y un truco.
  function leccion(p, elegida, orden) {
    const l = p.leccion, motivo = elegida != null && elegida !== p.correcta ? l.descartes[elegida] : null;
    return h("div", { class: "leccion-pregunta" },
      h("p", { class: "lec-porque" }, l.porque),
      motivo ? h("p", { class: "lec-tuya" }, h("b", {}, `Tu respuesta (${letraVista(p, elegida, orden)}): `), motivo) : null,
      l.truco ? h("p", { class: "lec-truco" }, ico("bombilla"), h("span", {}, l.truco)) : null);
  }
  function pedirNota(p, despues) {
    const t = h("textarea", { placeholder: "¿Qué te parece raro? (opcional)", "aria-label": "Nota" });
    hoja({ titulo: "Marcar como dudosa", mensaje: "La pregunta se guardará en «Preguntas dudosas» para revisarla contra su fuente.", contenido: t,
      acciones: [{ texto: "Guardar", accion: () => { P.marcarDudosa(datos, p.id, t.value.trim()); guardar(); despues(); } }] });
  }
  // Pinta una pregunta. Si corregida, marca correcta/incorrecta (con icono, no solo color) y bloquea.
  function pregunta(p, elegida, corregida, alElegir, animada, orden = NATURAL) {
    const lista = h("ul", { class: "opciones" + (animada ? " recien" : "") }, orden.map((k, pos) => {
      let cls = "opcion", estado = null, voz = "";
      if (corregida) {
        if (k === p.correcta) { cls += " correcta"; estado = ico("check"); voz = ", respuesta correcta"; }
        else if (k === elegida) { cls += " incorrecta"; estado = ico("x"); voz = ", tu respuesta, incorrecta"; }
        else cls += " apagada";
      } else if (k === elegida) { cls += " elegida"; estado = ico("check"); }
      return h("li", {}, h("button", { class: cls, disabled: corregida, "aria-pressed": corregida ? null : String(k === elegida), "aria-label": `${"ABCD"[pos]}. ${p.opciones[k]}${voz}`, onclick: () => alElegir && alElegir(k) },
        h("span", { class: "letra" }, "ABCD"[pos]), h("span", { class: "texto" }, p.opciones[k]), h("span", { class: "estado" }, estado)));
    }));
    const ex = corregida ? bloqueExplicacion(p, elegida, animada, orden) : null;
    return [figura(p, corregida), h("p", { class: "enunciado" }, p.enunciado), lista, ex];
  }
  // La barra arranca en el ancho anterior y crece hasta el nuevo, para que se vea avanzar.
  let anchoAvance = 0;
  function avance(izq, der, hecho, total, clase) {
    const ancho = total ? (hecho / total) * 100 : 0, desde = ancho >= anchoAvance ? anchoAvance : ancho;
    const barraAvance = h("i", { style: `width:${desde}%` });
    anchoAvance = ancho;
    if (desde !== ancho) requestAnimationFrame(() => requestAnimationFrame(() => { barraAvance.style.width = ancho + "%"; }));
    return [h("div", { class: "avance" }, h("strong", {}, izq), h("span", {}, der)),
      h("div", { class: "progreso" + (clase ? " " + clase : ""), role: "progressbar", "aria-valuemin": 0, "aria-valuemax": total, "aria-valuenow": hecho }, barraAvance)];
  }

  // ---------- Racha y objetivo diario (datos en animo.js) ----------
  const FRASES_ACIERTO = ["¡Correcto!", "¡Muy bien!", "¡Eso es!", "¡Perfecto!", "¡Bien visto!"];
  const elegirFrase = l => l[Math.floor(Math.random() * l.length)];
  function tarjetaRacha(clase) {
    if (!window.Animo) return null;
    const r = Animo.racha(), pct = Math.min(100, Math.round(r.hoy / r.objetivo * 100));
    const viva = r.dias > 0;
    const titulo = viva ? [h("b", {}, plural(r.dias, "día", "días")), " de racha"] : "Empieza tu racha";
    const pr = r.protector;
    const texto = r.cumplidoHoy ? "Objetivo de hoy cumplido. ¡Así se hace!"
      : r.hoy ? `Te ${r.objetivo - r.hoy === 1 ? "falta 1 pregunta" : `faltan ${r.objetivo - r.hoy} preguntas`} para el objetivo de hoy.`
      : !viva ? "Responde preguntas cada día para sumar días seguidos."
      : r.descansoAyer ? "Ayer fue tu día de descanso. Responde hoy para seguir sumando."
      : pr && !pr.disponible ? "Ya usaste el descanso de esta semana: responde hoy para no perder la racha."
      : pr ? "Responde hoy para sumar un día más. Si hoy descansas, el protector guarda tu racha."
      : "Responde hoy para no perder la racha.";
    // Protector de racha: un día de descanso por semana (de lunes a domingo) que no rompe la racha.
    const diaSemana = k => new Date(k + "T12:00:00").toLocaleDateString("es-ES", { weekday: "long" });
    const protector = pr ? h("div", { class: "protector" + (pr.disponible ? " listo" : " usado") },
      ico("escudo"), h("span", {}, pr.disponible ? h("b", {}, "Protector de racha listo") : h("b", {}, `Descanso usado el ${diaSemana(pr.usado)}`),
        pr.disponible ? " · un día de descanso por semana sin perder la racha" : " · vuelve el lunes")) : null;
    return h("section", { class: "tarjeta racha " + (viva ? "viva" : "apagada") + (clase ? " " + clase : ""), "aria-label": "Racha y objetivo diario" },
      h("div", { class: "racha-llama" }, ico("llama")),
      h("div", { class: "racha-titulo" }, titulo),
      h("div", { class: "racha-texto" }, texto),
      h("div", { class: "semana", "aria-label": "Últimos 7 días" }, r.semana.map(d => h("span", { class: (d.hecho ? "hecho" : "") + (d.meta ? " cumplido" : "") + (d.hoy ? " hoy" : "") + (d.descanso ? " descanso" : ""),
        "aria-label": `${d.hoy ? "Hoy" : fechaES(d.fecha)}: ${d.meta ? "objetivo cumplido" : d.hecho ? "practicado" : d.descanso ? "día de descanso, la racha sigue" : "sin practicar"}` },
        h("i", {}, d.hecho ? ico("check") : d.descanso ? ico("escudo") : null), d.hoy ? "Hoy" : d.letra))),
      protector,
      h("div", { class: "meta" + (r.cumplidoHoy ? " cumplida" : "") },
        h("div", { class: "meta-cabecera" }, h("span", {}, `Hoy: ${Math.min(r.hoy, r.objetivo)}/${r.objetivo} preguntas`),
          h("button", { class: "boton plano", onclick: elegirObjetivo }, "Cambiar objetivo")),
        h("div", { class: "progreso", role: "progressbar", "aria-label": "Objetivo de hoy", "aria-valuemin": 0, "aria-valuemax": r.objetivo, "aria-valuenow": Math.min(r.hoy, r.objetivo) }, h("i", { style: `width:${pct}%` }))));
  }
  function elegirObjetivo() {
    let d;
    const r = Animo.racha(), actual = r.elegido || r.objetivo;
    d = hoja({ titulo: "Objetivo diario", mensaje: "¿Cuántas preguntas quieres responder cada día?", cancelar: "Cancelar",
      contenido: [r.ajustado ? h("p", { class: "nota-pie", style: "margin:0 0 12px" }, `Con la fecha de tu examen, tu objetivo de hoy sube a ${r.objetivo} preguntas. Si eliges más, manda el tuyo.`) : null,
        h("div", { class: "opciones-objetivo" }, Animo.OBJETIVOS.map(n => h("button", { class: "boton " + (n === actual ? "" : "gris"), "aria-pressed": String(n === actual),
        onclick: () => { Animo.cambiarObjetivo(n); Animo.sonar("toque"); d.close(); ruta(); } }, `${n}`)))] });
  }
  // Anota respuestas para la racha y celebra si se acaba de cumplir el objetivo del día.
  function sumarAlDia(n) {
    if (!window.Animo || !n) return false;
    const cumplido = Animo.sumar(n);
    if (cumplido) setTimeout(() => { Animo.sonar("meta"); Animo.aviso("¡Objetivo de hoy cumplido!", "meta"); }, 450);
    return cumplido;
  }
  const sonar = (nombre, arg) => window.Animo && Animo.sonar(nombre, arg);

  // ---------- Inicio ----------
  // La portada vive en inicio.js (una acción principal, el camino en el centro y el resto recogido).
  function inicio() {
    pararReloj();
    return window.Inicio.pintar();
  }
  const cuentasExamen = r => `${plural(r.total - r.fallos - r.blancos, "acierto", "aciertos")}, ${plural(r.fallos, "fallo", "fallos")} y ${r.blancos} en blanco`;
  const filasUltimosExamenes = n => datos.historial.slice(-n).reverse().map(r => h("div", { class: "fila" },
    h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, fechaES(r.fecha) + (r.tipo === "oficial" && EXAMENES[r.examen] ? ` · ${EXAMENES[r.examen].nombre}` : "")),
      h("span", { class: "fila-detalle" }, `${cuentasExamen(r)} · ${r.total} preguntas · ${mmss(r.segundos)} min`)),
    h("span", { class: "fila-valor " + (r.apto ? "apto" : "noapto") }, fmtNota(r.nota))));

  // ---------- Simulacro de examen ----------
  // Reparte n preguntas entre varios temas ({ ids, peso }) en proporción a su peso, sin pedir a ninguno más de las que tiene.
  function repartir(n, temas) {
    const cupo = temas.map(() => 0);
    let quedan = Math.min(n, temas.reduce((s, t) => s + t.ids.length, 0));
    while (quedan > 0) {
      const abiertos = temas.map((t, i) => i).filter(i => cupo[i] < temas[i].ids.length);
      const peso = abiertos.reduce((s, i) => s + temas[i].peso, 0);
      const partes = abiertos.map(i => { const x = quedan * temas[i].peso / peso; return { i, k: Math.min(Math.floor(x), temas[i].ids.length - cupo[i]), r: x - Math.floor(x) }; });
      let dados = partes.reduce((s, e) => s + e.k, 0);
      if (dados) for (const e of partes) cupo[e.i] += e.k;
      else for (const e of barajar(partes).sort((a, b) => b.r - a.r)) { if (dados >= quedan) break; cupo[e.i]++; dados++; } // restos mayores primero
      quedan -= dados;
    }
    return temas.flatMap((t, i) => barajar(t.ids).slice(0, cupo[i]));
  }
  // Simulacro con el reparto del examen. La parte general (temas 1 a 8) se lleva la proporción que ha tenido en los
  // exámenes oficiales del banco, sin pasar del 20 % que fijan las bases (y ese 20 % si aún no hay oficiales); el resto
  // es de la específica. Dentro de cada parte, un tema pesa según las preguntas que le han caído en esos exámenes
  // (más una, para que ninguno se quede sin salir). Si una parte no tiene bastantes, completa la otra.
  function componerSimulacro(n) {
    const caidas = {};
    let oficiales = 0, generales = 0;
    for (const p of PREGUNTAS) if (p.oficial) { caidas[p.materia] = (caidas[p.materia] || 0) + 1; oficiales++; if (p.materia <= TEMAS_GENERALES) generales++; }
    const cuota = oficiales >= 50 ? Math.min(EXAMEN.general, generales / oficiales) : EXAMEN.general;
    const parte = general => Object.keys(POR_MATERIA).map(Number).filter(m => (m <= TEMAS_GENERALES) === general).map(m => ({ ids: POR_MATERIA[m], peso: 1 + (caidas[m] || 0) }));
    const gen = parte(true), esp = parte(false), hay = t => t.reduce((s, x) => s + x.ids.length, 0);
    n = Math.min(n, PREGUNTAS.length);
    const nEsp = Math.min(n - Math.min(Math.round(n * cuota), hay(gen)), hay(esp)), nGen = Math.min(n - nEsp, hay(gen));
    return barajar([...repartir(nGen, gen), ...repartir(nEsp, esp)]).map(id => POR_ID.get(id));
  }
  // Tamaños que el banco permite; si no llega ni al más corto, uno con todas las preguntas que haya.
  const tamanosSimulacro = () => { const t = EXAMEN.tamanos.filter(n => n <= PREGUNTAS.length); return t.length ? t : (PREGUNTAS.length ? [PREGUNTAS.length] : []); };
  let tamanoSimulacro = 0; // el último elegido en la portada
  function portadaExamen() {
    pararReloj();
    const tamanos = tamanosSimulacro();
    if (!tamanos.includes(tamanoSimulacro)) tamanoSimulacro = tamanos[0] || 0;
    const info = h("div", {});
    const pintarInfo = () => info.replaceChildren(grupo("", fila({ titulo: "Preguntas", valor: String(tamanoSimulacro) }), fila({ titulo: "Tiempo", valor: `${minutosExamen(tamanoSimulacro)} minutos` }),
      fila({ titulo: "Para aprobar", valor: `${EXAMEN.notaMin} de ${EXAMEN.notaMax}` }), fila({ titulo: "17.ª mejor nota de 2026 (17 plazas)", valor: fmtNota(EXAMEN.plaza) })));
    pintarInfo();
    pantalla({ titulo: "Simulacro", atras: { texto: "Inicio", href: "#/" },
      barra: [h("button", { class: "boton", onclick: () => empezarExamen(), disabled: !tamanoSimulacro }, "Empezar simulacro")], teclas: { enter: () => tamanoSimulacro && empezarExamen() } },
      h("h1", { class: "titulo-grande" }, "Simulacro de examen"),
      h("p", { class: "subtitulo" }, "Contra reloj y con la puntuación del examen del Servicio Cántabro de Salud."),
      tamanos[0] < EXAMEN.preguntas ? h("div", { class: "aviso" }, ico("aviso"), h("span", {}, `Ahora mismo hay ${plural(PREGUNTAS.length, "pregunta verificada", "preguntas verificadas")}. El simulacro completo, de ${EXAMEN.preguntas}, llegará cuando el banco tenga más.`)) : null,
      h("div", { style: "height:16px" }),
      tamanos.length > 1 ? [segmentos(tamanos.map(n => [n, n === EXAMEN.preguntas ? `Completo (${n})` : `${n} preguntas`]), tamanoSimulacro, n => { tamanoSimulacro = n; pintarInfo(); }), h("div", { style: "height:12px" })] : null,
      info,
      h("p", { class: "nota-pie" }, `Cada acierto suma ${fmtNota(EXAMEN.acierto)} y cada fallo resta ${fmtNota(EXAMEN.fallo)}; las preguntas en blanco ni suman ni restan. En un simulacro corto la nota se lleva a la misma escala de ${EXAMEN.notaMax} puntos. Como mucho el ${Math.round(EXAMEN.general * 100)} % de las preguntas son de la parte general (temas 1 a ${TEMAS_GENERALES}), como en el examen.`),
      h("p", { class: "nota-pie" }, "Puedes moverte entre preguntas y cambiar o quitar tus respuestas hasta que termines. La corrección se muestra al final."),
      window.Oficiales && window.Oficiales.examenes().length ? [cabecera("Exámenes de verdad"), grupo("con-icono", fila({ icono: "examen", color: "azul", titulo: "Exámenes oficiales", detalle: "Los del SCS, con sus preguntas en el orden del cuadernillo", href: "#/oficial" }))] : null);
  }
  // op (opcional, para extensiones): { lista: [preguntas], tipo: "final" | "semanal" | "oficial", titulo, alTerminar(entrada),
  //   examen (clave del examen oficial), fijo (las opciones salen en su orden original), noPuntuan (Set de ids que se
  //   responden pero no entran en la nota: las reservas que no hicieron falta), limite (segundos), ctx (para retomarlo), vuelta }
  function empezarExamen(op) {
    op = op && op.lista ? op : {};
    const lista = op.lista || componerSimulacro(tamanoSimulacro || tamanosSimulacro()[0] || 0), e = op.estado;
    if (!lista.length) return portadaExamen();
    ordenes = e ? e.ordenes : new Map();
    if (op.fijo) for (const p of lista) if (!ordenes.has(p.id)) ordenes.set(p.id, NATURAL);
    const limite = e && e.limite ? e.limite : op.limite || P.segundosExamen(lista.length);
    // Al retomar un examen a medias, el reloj sigue con el tiempo que quedaba (se para mientras está cerrado).
    const ex = { lista, resp: e ? e.resp : {}, i: e ? e.i : 0, inicio: Date.now() - (e ? e.usados * 1000 : 0), limite, acabado: false,
      tipo: op.tipo || "final", titulo: op.titulo || "Simulacro", alTerminar: op.alTerminar || null, examen: op.examen || null, noPuntuan: op.noPuntuan || null,
      ctx: op.ctx, op, id: e ? e.id : nuevoId(), vuelta: op.vuelta || "#/" };
    sesion = ex;
    if (window.Celebracion) Celebracion.empezar();
    reloj.hidden = false;
    const hora = h("span", {});
    reloj.replaceChildren(ico("reloj"), hora);
    const tic = () => {
      if (document.visibilityState === "hidden") return; // en segundo plano el reloj está parado (ver «Test a medias»)
      const quedan = ex.limite - (Date.now() - ex.inicio) / 1000;
      hora.textContent = mmss(quedan);
      reloj.classList.toggle("poco", quedan <= 120);
      if (quedan <= 0) { const d = document.querySelector("dialog[open]"); if (d) d.close(); corregirExamen(ex, true); }
    };
    tic(); temporizador = setInterval(tic, 1000);
    pintarExamen(ex);
  }
  function pintarExamen(ex, mantener) {
    const p = ex.lista[ex.i], n = ex.lista.length, hechas = Object.keys(ex.resp).length;
    const ir = j => { if (j >= 0 && j < n) { ex.i = j; pintarExamen(ex); guardarEnCurso(ex); } };
    const o = ordenDe(p);
    // Tocar otra vez la opción elegida la quita: la pregunta vuelve a estar en blanco.
    const elegir = k => {
      if (ex.resp[p.id] === k) delete ex.resp[p.id]; else ex.resp[p.id] = k;
      sonar("toque"); pintarExamen(ex, true); guardarEnCurso(ex, true);
      const b = app.querySelector(".opcion.elegida"); if (b) b.classList.add("pulsada");
    };
    const quitar = () => { if (ex.resp[p.id]) elegir(ex.resp[p.id]); };
    const ultima = ex.i === n - 1;
    pantalla({ titulo: ex.titulo, fijo: true, sesion: true, mantenerScroll: mantener,
      atras: { texto: "Salir", icono: false, accion: () => hoja({ titulo: "¿Salir del examen?", mensaje: "Puedes seguir más tarde desde el inicio, en este o en otro dispositivo, con las mismas respuestas y el tiempo que te quedaba.", cancelar: "Seguir con el examen",
        acciones: [{ texto: "Salir y seguir luego", accion: () => { guardarEnCurso(ex, true); sesion = null; pararReloj(); location.hash = "#/"; inicio(); } },
          { texto: "Descartar el examen", clase: "gris destructivo", accion: () => { cerrarEnCurso(ex); sesion = null; pararReloj(); location.hash = "#/"; inicio(); } }] }) },
      barra: [
        h("button", { class: "boton gris estrecho", disabled: ex.i === 0, "aria-label": "Pregunta anterior", onclick: () => ir(ex.i - 1) }, ico("atras")),
        h("button", { class: "boton gris estrecho", "aria-label": `Ver todas las preguntas. ${hechas} de ${n} respondidas`, onclick: () => rejillaExamen(ex) }, ico("rejilla"), `${hechas}/${n}`),
        ultima ? h("button", { class: "boton", onclick: () => confirmarFin(ex) }, "Terminar") : h("button", { class: "boton", onclick: () => ir(ex.i + 1) }, "Siguiente")],
      teclas: { ...teclasOpciones(o, elegir), backspace: quitar, delete: quitar, 0: quitar,
        arrowright: () => ir(ex.i + 1), arrowleft: () => ir(ex.i - 1), enter: () => ultima ? confirmarFin(ex) : ir(ex.i + 1) } },
      avance(`Pregunta ${ex.i + 1} de ${n}`, plural(hechas, "respondida", "respondidas"), ex.i + 1, n, "examen"),
      pregunta(p, ex.resp[p.id], false, elegir, false, o),
      h("p", { class: "nota-pie", style: "text-align:center" }, ex.resp[p.id] ? h("button", { class: "boton plano", onclick: quitar }, "Dejarla en blanco")
        : "Sin responder. En blanco ni suma ni resta."));
  }
  function rejillaExamen(ex) {
    let d;
    const rej = h("div", { class: "rejilla-preg" }, ex.lista.map((q, j) =>
      h("button", { class: (ex.resp[q.id] ? "respondida" : "") + (j === ex.i ? " actual" : ""), "aria-label": `Pregunta ${j + 1}${ex.resp[q.id] ? ", respondida" : ", en blanco"}`,
        onclick: () => { d.close(); ex.i = j; pintarExamen(ex); } }, j + 1)));
    d = hoja({ titulo: "Preguntas", cancelar: "Cerrar",
      contenido: [h("div", { class: "leyenda" }, h("span", {}, h("i", { class: "r" }), "Respondida"), h("span", {}, h("i", {}), "En blanco")), rej],
      acciones: [{ texto: "Terminar y corregir", accion: () => confirmarFin(ex) }] });
  }
  function confirmarFin(ex) {
    const sin = ex.lista.length - Object.keys(ex.resp).length;
    hoja({ titulo: sin ? `Te ${sin === 1 ? "queda 1 pregunta" : `quedan ${sin} preguntas`} en blanco` : "¿Terminar el examen?",
      mensaje: sin ? `En blanco ni suman ni restan; un fallo resta ${fmtNota(EXAMEN.fallo)}. Ya no podrás cambiar tus respuestas.` : "Ya no podrás cambiar tus respuestas.",
      cancelar: sin ? "Seguir respondiendo" : "Revisar respuestas",
      acciones: [{ texto: "Terminar y corregir", accion: () => corregirExamen(ex, false) }] });
  }
  function corregirExamen(ex, porTiempo) {
    if (ex.acabado) return;
    ex.acabado = true;
    const segundos = Math.min(ex.limite, Math.round((Date.now() - ex.inicio) / 1000));
    pararReloj();
    const puntua = p => !(ex.noPuntuan && ex.noPuntuan.has(p.id));
    let aciertos = 0, fallos = 0, blancos = 0;
    const materias = {};
    for (const p of ex.lista) {
      const r = ex.resp[p.id], ok = r === p.correcta;
      // Una pregunta en blanco no es una respuesta, pero entra en el repaso: no se sabía.
      // Una desactualizada no deja rastro en el progreso: lo que hoy vale es otra cosa.
      if (p.desactualizada) continue;
      if (r) registrar(p, ok); else P.registrarBlanco(datos, p.id);
      if (!puntua(p)) continue;
      if (ok) aciertos++; else if (r) fallos++; else blancos++;
      const m = materias[p.materia] || (materias[p.materia] = [0, 0]); m[1]++; if (ok) m[0]++;
    }
    const total = aciertos + fallos + blancos, nota = P.nota(aciertos, fallos, total), apto = nota >= EXAMEN.notaMin;
    const entrada = { fecha: new Date().toISOString(), total, fallos, blancos, nota, apto, segundos, tipo: ex.tipo, materias };
    if (ex.examen) entrada.examen = ex.examen;
    P.registrarExamen(datos, entrada); cerrarEnCurso(ex, true); guardar();
    sesion = null;
    try { window.dispatchEvent(new CustomEvent("examen-corregido", { detail: entrada })); } catch (e) { /* sin eventos */ }
    const extra = ex.alTerminar ? ex.alTerminar(entrada) : null;
    sumarAlDia(Object.keys(ex.resp).length);
    const lista = h("div", {});
    const estadoDe = p => ex.resp[p.id] === p.correcta ? "acierto" : ex.resp[p.id] ? "fallo" : "blanco";
    const pintarLista = filtro => {
      const items = ex.lista.map((p, j) => ({ p, j })).filter(({ p }) => !filtro || estadoDe(p) === filtro);
      lista.replaceChildren(...(items.length ? items.map(({ p, j }) => h("section", { class: "revision" },
        h("p", { class: "etiqueta" }, `Pregunta ${j + 1} · ${materia(p.materia)[1]}${puntua(p) ? "" : p.desactualizada ? " · desactualizada, no puntúa" : " · reserva, no puntúa"}`),
        p.desactualizada ? h("div", { class: "aviso" }, ico("aviso"), h("span", {}, h("strong", {}, "Hoy no se preguntaría así. "), p.vigencia.motivo || "La norma o el criterio han cambiado desde el examen.")) : null,
        pregunta(p, ex.resp[p.id], true, null, false, ordenDe(p))))
        : [h("p", { class: "nota-pie", style: "text-align:center" }, filtro === "blanco" ? "No has dejado ninguna en blanco." : "No has fallado ninguna pregunta.")]));
    };
    pintarLista(null);
    const plaza = nota >= EXAMEN.plaza, falta = Math.round((EXAMEN.plaza - nota) * 100) / 100;
    const bruta = Math.round((aciertos * EXAMEN.acierto - fallos * EXAMEN.fallo) * 100) / 100;
    const viejas = ex.lista.filter(p => p.desactualizada).length, sinNota = ex.lista.length - total - viejas;
    const enRepaso = ex.lista.filter(p => !p.desactualizada && estadoDe(p) !== "acierto").length;
    pantalla({ titulo: "Resultado", atras: { texto: "Inicio", href: "#/" } },
      h("div", { class: "resultado " + (apto ? "apto" : "noapto") },
        h("div", { class: "simbolo" }, ico(apto ? "check" : "x")),
        h("h1", {}, `${fmtNota(nota)} de ${EXAMEN.notaMax}`),
        h("p", { class: "animo-frase" }, plaza ? "Nota de plaza." : apto ? "Aprobado. Ahora, a por la nota de plaza." : `Para aprobar hacen falta ${EXAMEN.notaMin} puntos.`),
        h("p", {}, porTiempo ? "Se ha acabado el tiempo. " : "",
          nota >= EXAMEN.top10 ? `Por encima de la 10.ª mejor nota del examen de 2026 (${fmtNota(EXAMEN.top10)}).`
            : plaza ? `Por encima de la 17.ª mejor nota del examen de 2026 (${fmtNota(EXAMEN.plaza)}), que tuvo 17 plazas.`
            : `En 2026 hubo 17 plazas y la 17.ª mejor nota fue ${fmtNota(EXAMEN.plaza)}: te faltan ${fmtNota(falta)} puntos.`)),
      h("div", { class: "cifras", style: "grid-template-columns:repeat(4,1fr)" },
        [[String(aciertos), "Aciertos"], [String(fallos), "Fallos"], [String(blancos), "En blanco"], [mmss(segundos), "Tiempo"]].map(([v, t]) => h("div", { class: "cifra" }, h("b", {}, v), h("span", {}, t)))),
      h("p", { class: "nota-pie" }, `${aciertos} × ${fmtNota(EXAMEN.acierto)} − ${fallos} × ${fmtNota(EXAMEN.fallo)} = ${fmtNota(bruta)} puntos`,
        total !== EXAMEN.preguntas ? `, que en la escala del examen de ${EXAMEN.preguntas} preguntas son ${fmtNota(nota)}.` : ".",
        sinNota ? ` ${sinNota === 1 ? "Hay 1 pregunta de reserva que no ha hecho falta y no entra" : `Hay ${sinNota} preguntas de reserva que no han hecho falta y no entran`} en la nota.` : "",
        viejas ? ` ${viejas === 1 ? "Tampoco entra 1 pregunta desactualizada: lo que preguntaba" : `Tampoco entran ${viejas} preguntas desactualizadas: lo que preguntaban`} ya no vale hoy.` : ""),
      extra,
      tarjetaRacha("racha-resultado"),
      h("div", { class: "pila" },
        ex.tipo === "final" ? h("button", { class: "boton ancho", onclick: () => empezarExamen() }, "Hacer otro simulacro") : null,
        enRepaso ? h("a", { class: "boton ancho gris", href: "#/fallos" }, "Repasar mis fallos") : null),
      cabecera("Corrección"),
      segmentos([[null, `Todas (${ex.lista.length})`], ["fallo", `Fallos (${ex.lista.filter(p => estadoDe(p) === "fallo").length})`], ["blanco", `En blanco (${ex.lista.filter(p => estadoDe(p) === "blanco").length})`]], null, pintarLista),
      h("div", { style: "height:20px" }), lista);
    // Celebración a pantalla completa (celebracion.js) por encima del resultado; si no la hay, sonido y confeti de siempre.
    const celebrada = window.Celebracion && Celebracion.terminar({ tipo: "examen", aciertos, hechas: total, fallos, blancos, nota, apto, plaza, segundos, completa: true });
    if (!celebrada) setTimeout(() => { sonar(apto ? "aprobado" : "suspenso"); if (plaza && window.Animo) Animo.confeti(); }, 150);
  }

  // ---------- Práctica (temario y fallos) ----------
  function listaTemario() {
    pararReloj();
    const cuenta = n => PREGUNTAS.filter(p => p.materia === n).length;
    pantalla({ titulo: "Temario", atras: { texto: "Inicio", href: "#/" } },
      h("h1", { class: "titulo-grande" }, "Temario"),
      h("p", { class: "subtitulo" }, "Los 30 temas del temario: parte general (1 a 8) y parte específica (9 a 30)."),
      h("div", { style: "height:8px" }),
      grupo("con-icono mosaico", MATERIAS.map(([n, nombre]) => {
        const c = cuenta(n);
        const r = c ? P.resumen(datos, POR_MATERIA[n]) : null;
        return fila({ numero: n, color: c ? "indigo" : "gris", titulo: nombre, detalle: c ? `${plural(c, "pregunta", "preguntas")} · ${Math.floor(r.dominio * 100)} % dominado` : "Aún sin preguntas verificadas",
          accion: () => { location.hash = `#/temario/${n}`; }, deshabilitada: !c, chevron: !!c });
      })),
      h("p", { class: "nota-pie" }, "Temas según el Anexo I de la Orden SAL/55/2023 (BOC de 30 de diciembre de 2023)."));
  }
  function portadaMateria(n) {
    pararReloj();
    const m = materia(n);
    if (!m) return listaTemario();
    const todas = PREGUNTAS.filter(p => p.materia === n);
    const temas = [...new Set(todas.map(p => p.tema))];
    const activos = new Set(temas);
    let cuantas = 10;
    const listaTemas = h("div", {}), info = h("p", { class: "nota-pie", role: "status" });
    const disponibles = () => todas.filter(p => activos.has(p.tema));
    const empezar = () => { const d = disponibles(); if (d.length) practicar(priorizar(d).slice(0, cuantas || undefined), "temario", `Tema ${n}`, `#/temario/${n}`); };
    const boton = h("button", { class: "boton", onclick: empezar }, "Empezar");
    const pintar = () => {
      listaTemas.replaceChildren(grupo("", temas.map(t => h("button", { class: "fila", role: "checkbox", "aria-checked": String(activos.has(t)), onclick: () => { activos.has(t) ? activos.delete(t) : activos.add(t); pintar(); } },
        h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, nombreTema(t))),
        h("span", { class: "fila-valor" }, todas.filter(p => p.tema === t).length),
        h("span", { style: "width:22px;display:inline-grid" }, activos.has(t) ? ico("check", "marca") : null)))));
      const d = disponibles().length;
      info.textContent = d ? `Practicarás ${plural(Math.min(d, cuantas || d), "pregunta", "preguntas")} de ${d} disponibles, en orden aleatorio.` : "Elige al menos un tema.";
      boton.disabled = !d;
    };
    pantalla({ titulo: `Tema ${n}`, atras: { texto: "Temario", href: "#/temario" }, barra: [boton], teclas: { enter: empezar } },
      h("p", { class: "etiqueta", style: "margin:6px 0 0" }, `Tema ${n} de ${MATERIAS.length}`),
      h("h1", { class: "titulo-medio" }, m[1]),
      h("p", { class: "subtitulo" }, m[2]),
      temas.length > 1 ? [cabecera("Temas"), listaTemas] : null,
      cabecera("Número de preguntas"),
      segmentos([[10, "10"], [20, "20"], [0, "Todas"]], cuantas, v => { cuantas = v; pintar(); }),
      info);
    pintar();
  }
  function vacio(icono, titulo, texto) { return h("div", { class: "vacio" }, h("div", { class: "simbolo" }, ico(icono)), h("h1", {}, titulo), h("p", {}, texto)); }
  function portadaFallos() {
    pararReloj();
    const todas = fallosActuales(), hoyIds = fallosDeHoy();
    const atras = { texto: "Inicio", href: "#/" };
    if (!todas.length) return pantalla({ titulo: "Mis fallos", atras }, vacio("check", "Sin fallos pendientes", "Cuando falles una pregunta en cualquier modo, aparecerá aquí para que la repases."));
    const empezar = ids => practicar(priorizar(ids.map(id => POR_ID.get(id))), "fallos", "Mis fallos", "#/fallos");
    const prox = P.proximoRepaso(datos, todas);
    const porMateria = {};
    for (const id of todas) { const m = POR_ID.get(id).materia; porMateria[m] = (porMateria[m] || 0) + 1; }
    const cajas = [0, 0, 0, 0, 0, 0];
    for (const id of todas) cajas[datos.preguntas[id].c]++;
    pantalla({ titulo: "Mis fallos", atras,
      barra: [hoyIds.length ? h("button", { class: "boton", onclick: () => empezar(hoyIds) }, `Repasar ${plural(hoyIds.length, "pregunta", "preguntas")} de hoy`)
        : h("button", { class: "boton gris", onclick: () => empezar(todas) }, "Repasar todas igualmente")],
      teclas: { enter: () => empezar(hoyIds.length ? hoyIds : todas) } },
      h("h1", { class: "titulo-grande" }, "Mis fallos"),
      h("p", { class: "subtitulo" }, "Repaso espaciado: cada vez que aciertas una pregunta fallada, vuelve más tarde (al día siguiente, a los 3, 7 y 16 días). Si la aciertas en todos los repasos, sale de la lista. Si la fallas, vuelve a empezar."),
      cifras([String(hoyIds.length), "Para hoy"], [String(todas.length - hoyIds.length), "Más adelante"], [prox ? fechaCorta(prox) : "–", "Próximo repaso"]),
      cabecera("En qué punto está cada una"),
      grupo("", [["Recién falladas", cajas[1]], ["Acertada 1 vez", cajas[2]], ["Acertada 2 veces", cajas[3]], ["Acertada 3 veces", cajas[4]], ["Último repaso", cajas[5]]]
        .filter(([, n]) => n).map(([t, n]) => fila({ titulo: t, valor: String(n) }))),
      cabecera("Por tema"),
      grupo("con-icono", Object.keys(porMateria).map(Number).sort((a, b) => a - b).map(m => fila({ numero: m, color: "naranja", titulo: materia(m)[1], valor: String(porMateria[m]) }))),
      h("div", { class: "pila" },
        hoyIds.length && hoyIds.length < todas.length ? h("button", { class: "boton plano", onclick: () => empezar(todas) }, `Repasar las ${todas.length}, aunque no toquen hoy`) : null,
        h("button", { class: "boton plano destructivo", onclick: () => hoja({ titulo: "¿Vaciar la lista de fallos?", mensaje: "Las preguntas saldrán del repaso. Esta acción no se puede deshacer.",
          acciones: [{ texto: "Vaciar la lista", clase: "gris destructivo", accion: () => { P.vaciarRepaso(datos); guardar(); portadaFallos(); } }] }) }, "Vaciar la lista")));
  }
  // op (opcional, para extensiones): { alTerminar(sesion) } devuelve nodos para la pantalla de resultado;
  // { repetir() } sustituye a «Repetir estas preguntas» (por ejemplo, para sacar preguntas nuevas).
  // { ctx } (dato sencillo) se guarda con el test a medias y se devuelve a App.reanudable(modo, fn) al retomarlo.
  function practicar(lista, modo, titulo, vuelta, op) {
    pararReloj();
    const e = op && op.estado;
    ordenes = e ? e.ordenes : new Map();
    const s = { lista, modo, titulo, vuelta, i: 0, resp: {}, aciertos: 0, seguidas: 0, mejorSerie: 0, alTerminar: (op && op.alTerminar) || null, repetir: (op && op.repetir) || null, inicio: Date.now(),
      ctx: op && op.ctx !== undefined ? op.ctx : null, id: e ? e.id : nuevoId() };
    if (e) Object.assign(s, { resp: e.resp, i: e.i, aciertos: e.aciertos, seguidas: e.seguidas, mejorSerie: e.mejorSerie, inicio: Date.now() - e.segundos * 1000 });
    sesion = s;
    if (window.Celebracion) Celebracion.empezar();
    pintarPractica(s);
  }
  // Lo común tras responder en práctica (pregunta o ejercicio): serie, guardado, sonido, objetivo del día.
  function trasResponder(s, ok) {
    s.seguidas = ok ? s.seguidas + 1 : 0; s.mejorSerie = Math.max(s.mejorSerie, s.seguidas);
    s.frase = ok ? elegirFrase(FRASES_ACIERTO) : "";
    guardarEnCurso(s);
    pintarPractica(s, true);
    if (ok) sonar("acierto"); else { sonar("fallo"); if (window.Animo) Animo.vibrar(60); }
    const cumplido = sumarAlDia(1);
    // Series de aciertos seguidos: 3, 5, 10 y cada 5 más.
    if (ok && !cumplido && (s.seguidas === 3 || (s.seguidas >= 5 && s.seguidas % 5 === 0)) && window.Animo) {
      setTimeout(() => { Animo.sonar("serie", s.seguidas); Animo.aviso(`¡${s.seguidas} seguidas!`); }, 380);
    }
    const ex = app.querySelector(".explicacion");
    if (ex) ex.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }
  function pintarPractica(s, recien) {
    const p = s.lista[s.i], n = s.lista.length;
    if (!p) return finPractica(s);
    if (p.ej) return pintarEjercicio(s, p, recien);
    const elegida = s.resp[p.id], corregida = elegida != null, hechas = Object.keys(s.resp).length, o = ordenDe(p);
    // Una extensión (App.alElegir) puede pedir algo entre elegir y corregir (la seguridad, por ejemplo):
    // mientras tanto la opción queda marcada, se puede cambiar y la barra de abajo es la de la extensión.
    const eligiendo = !corregida && s.eligiendo && s.eligiendo.id === p.id ? s.eligiendo : null;
    const elegir = k => {
      if (s.resp[p.id]) return;
      if (eligiendo) { eligiendo.k = k; return pintarPractica(s, true); }
      for (const fn of ALELEGIR) {
        const nuevo = { id: p.id, k };
        const confirmar = () => { if (s.eligiendo === nuevo && sesion === s) { s.eligiendo = null; corregir(nuevo.k); } };
        let x = null;
        try { x = fn({ p, modo: s.modo, sesion: s, confirmar }); } catch (e) { console.error(e); }
        if (x && x.barra) { s.eligiendo = Object.assign(nuevo, { barra: x.barra, teclas: x.teclas || {} }); return pintarPractica(s, true); }
      }
      corregir(k);
    };
    const corregir = k => {
      if (s.resp[p.id]) return;
      s.resp[p.id] = k;
      const ok = k === p.correcta; if (ok) s.aciertos++;
      registrar(p, ok);
      if (ok) for (const fn of ALACERTAR) {
        // La extensión pinta en contenedor, debajo de la corrección. Con { retener: true } no se puede
        // continuar hasta que llame a liberar().
        const extra = { id: p.id, contenedor: h("div", { class: "al-acertar" }), libre: true };
        const liberar = () => { if (s.extra === extra && !extra.libre) { extra.libre = true; if (sesion === s) pintarPractica(s, true); } };
        let x = null;
        try { x = fn({ p, modo: s.modo, sesion: s, orden: o, contenedor: extra.contenedor, liberar }); } catch (e) { console.error(e); }
        if (x) { extra.libre = !x.retener; s.extra = extra; break; }
      }
      if (!ok && ALFALLAR.length) {
        const contenedor = h("div", { class: "al-fallar" });
        const continuar = () => { if (s.pendiente === p.id) { s.pendiente = null; s.contenedor = null; s.sinPregunta = false; s.botonPendiente = null; if (sesion === s) pintarPractica(s, true); } };
        // ocultarPregunta(true) deja en pantalla solo el bloque de la extensión (para volver a plantear la pregunta, por ejemplo).
        const ocultarPregunta = v => { s.sinPregunta = !!v; if (sesion === s && s.pendiente === p.id) pintarPractica(s, true); };
        // boton(texto, accion) pone el botón de la barra de abajo mientras dura el turno; sin texto, vuelve el de espera.
        const boton = (texto, accion) => { s.botonPendiente = texto ? { texto, accion } : null; if (sesion === s && s.pendiente === p.id) pintarPractica(s, true); };
        for (const fn of ALFALLAR) {
          let quiere = false;
          try { quiere = fn({ p, elegida: k, modo: s.modo, sesion: s, orden: o, contenedor, continuar, ocultarPregunta, boton }) === true; } catch (e) { console.error(e); quiere = false; }
          if (quiere) { s.pendiente = p.id; s.contenedor = contenedor; break; }
        }
      }
      trasResponder(s, ok);
    };
    const extra = corregida && s.extra && s.extra.id === p.id ? s.extra : null, retenida = !!extra && !extra.libre;
    const seguir = () => { if (s.resp[p.id] && s.pendiente !== p.id && !retenida) { s.extra = null; s.i++; guardarEnCurso(s); pintarPractica(s); } };
    const acerto = corregida && elegida === p.correcta;
    // Una extensión (App.alFallar) se ha quedado el turno tras el fallo: pinta su bloque y, cuando
    // llame a continuar(), se muestra la corrección de siempre.
    if (s.pendiente === p.id) {
      return pantalla({ titulo: s.titulo, fijo: true, sesion: true, mantenerScroll: true,
        atras: { texto: "Terminar", icono: false, accion: () => finPractica(s) },
        barra: [s.botonPendiente ? h("button", { class: "boton", onclick: s.botonPendiente.accion }, s.botonPendiente.texto) : h("button", { class: "boton", disabled: true }, "Responde para continuar")] },
        avance(`Pregunta ${s.i + 1} de ${n}`, `${plural(s.aciertos, "acierto", "aciertos")} · ${plural(hechas - s.aciertos, "fallo", "fallos")}`, s.i, n),
        s.sinPregunta ? null : pregunta(p, elegida, false, null, false, o), s.contenedor);
    }
    pantalla({ titulo: s.titulo, fijo: true, sesion: true, mantenerScroll: recien,
      atras: { texto: "Terminar", icono: false, accion: () => hechas ? finPractica(s) : (sesion = null, cerrarEnCurso(s), location.hash = s.vuelta, ruta()) },
      feedback: corregida ? { ok: acerto, titulo: acerto ? (s.frase || "¡Correcto!") : "No es esa",
        detalle: acerto ? (s.seguidas >= 3 ? `${s.seguidas} aciertos seguidos` : null) : `La correcta es la ${letraVista(p, p.correcta, o)}. Lee la explicación.` } : null,
      barra: eligiendo ? eligiendo.barra : [h("button", { class: "boton" + (corregida ? (acerto ? " verde" : " rojo") : ""), disabled: !corregida || retenida, onclick: seguir },
        retenida ? "Responde para continuar" : corregida ? (s.i < n - 1 ? "Continuar" : "Ver resultado") : "Elige una respuesta")],
      // Con la opción marcada y la barra de la extensión, las letras cambian de opción y el resto de teclas son suyas.
      teclas: eligiendo ? Object.assign({}, ...o.map((k, i) => ({ ["abcd"[i]]: () => elegir(k) })), eligiendo.teclas) : { ...teclasOpciones(o, elegir), enter: seguir, arrowright: seguir } },
      avance(`Pregunta ${s.i + 1} de ${n}`, `${plural(s.aciertos, "acierto", "aciertos")} · ${plural(hechas - s.aciertos, "fallo", "fallos")}`, s.i + (corregida ? 1 : 0), n),
      pregunta(p, eligiendo ? eligiendo.k : elegida, corregida, elegir, recien, o), extra ? extra.contenedor : null);
  }
  // Ejercicio que no es tipo test (camino-ejercicios.js): p.ej = { crear(op), cabecera(), explicar(r), alResponder(ok) }.
  // Se guarda como si fuera una pregunta: s.resp[p.id] = p.correcta si acierta y otra letra si falla.
  function pintarEjercicio(s, p, recien) {
    const n = s.lista.length, hechas = Object.keys(s.resp).length, corregida = s.resp[p.id] != null, acerto = corregida && s.resp[p.id] === p.correcta;
    const vivos = s.vivos || (s.vivos = {});
    let v = vivos[p.id];
    const responder = r => {
      if (!r || s.resp[p.id] || sesion !== s) return;
      v.r = r;
      s.resp[p.id] = r.ok ? p.correcta : NATURAL.find(k => k !== p.correcta);
      if (r.ok) s.aciertos++;
      try { p.ej.alResponder(r.ok, r); } catch (e) { console.error(e); }
      trasResponder(s, r.ok);
    };
    if (!v) {
      v = vivos[p.id] = { listo: false };
      if (!corregida) v.inst = p.ej.crear({ cambio: l => { v.listo = !!l; if (v.boton) v.boton.disabled = !v.listo; }, fin: responder });
    }
    const comprobar = () => { if (v.inst && v.listo && !s.resp[p.id]) responder(v.inst.comprobar()); };
    const seguir = () => { if (s.resp[p.id]) { if (v.inst && v.inst.soltar) v.inst.soltar(); s.i++; guardarEnCurso(s); pintarPractica(s); } };
    if (corregida && !v.ex) v.ex = p.ej.explicar(v.r || { ok: acerto });
    const r = v.r || {};
    let boton;
    if (corregida) boton = h("button", { class: "boton " + (acerto ? "verde" : "rojo"), onclick: seguir }, s.i < n - 1 ? "Continuar" : "Ver resultado");
    else if (v.inst && v.inst.auto) boton = h("button", { class: "boton", disabled: true }, v.inst.pista || "Responde para continuar");
    else boton = v.boton = h("button", { class: "boton", disabled: !v.listo, onclick: comprobar }, "Comprobar");
    pantalla({ titulo: s.titulo, fijo: true, sesion: true, mantenerScroll: recien,
      atras: { texto: "Terminar", icono: false, accion: () => { if (v.inst && v.inst.soltar) v.inst.soltar(); hechas ? finPractica(s) : (sesion = null, cerrarEnCurso(s), location.hash = s.vuelta, ruta()); } },
      feedback: corregida ? { ok: acerto, titulo: acerto ? (s.frase || "¡Correcto!") : r.fallos ? "Casi" : "No es eso",
        detalle: acerto ? (s.seguidas >= 3 ? `${s.seguidas} aciertos seguidos` : null) : r.fallos != null ? "Mira la explicación." : r.correcta ? `Respuesta: ${r.correcta}` : null } : null,
      barra: [boton],
      teclas: { enter: () => (corregida ? seguir() : comprobar()), arrowright: () => corregida && seguir() } },
      avance(`Pregunta ${s.i + 1} de ${n}`, `${plural(s.aciertos, "acierto", "aciertos")} · ${plural(hechas - s.aciertos, "fallo", "fallos")}`, s.i + (corregida ? 1 : 0), n),
      h("div", { class: "ej-en-practica" }, p.ej.cabecera(), v.inst ? v.inst.nodo : null, v.ex || null));
  }
  function finPractica(s) {
    sesion = null;
    cerrarEnCurso(s);
    const hechas = Object.keys(s.resp).length, fallos = hechas - s.aciertos;
    const pct = hechas ? Math.round(s.aciertos / hechas * 100) : 0;
    const pendientes = fallosDeHoy().length;
    // Test de paso o reto legendario sin superar: la tarjeta del camino lo explica, sin frase de ánimo que lo contradiga.
    const noPasa = hechas === s.lista.length && ((s.modo === "paso" && window.Camino && fallos > Camino.fallosPaso(s.lista.length)) || (s.modo === "legendario" && fallos > 0));
    const bien = hechas >= 5 && pct >= 90, frase = !hechas || noPasa ? "" : pct === 100 ? "¡Todas bien! Impecable." : pct >= 90 ? "¡Nivel de examen!" : pct >= 70 ? "¡Buen trabajo! Vas por buen camino." : "Repasa los fallos y verás cómo sube.";
    const cifraPct = h("h1", {}, `${pct} %`);
    const alCamino = s.vuelta === "#/temario", aInicio = s.modo !== "temario" && !alCamino;
    pantalla({ titulo: "Resultado", atras: { texto: aInicio ? "Inicio" : "Temario", href: aInicio ? "#/" : "#/temario" } },
      h("div", { class: "resultado " + (fallos ? (bien ? "apto" : "neutro") : "apto") },
        h("div", { class: "simbolo" }, ico(bien || !fallos ? "trofeo" : "lista")),
        cifraPct,
        frase ? h("p", { class: "animo-frase" }, frase) : null,
        h("p", {}, `Has acertado ${s.aciertos} de ${plural(hechas, "pregunta", "preguntas")}.`, s.mejorSerie >= 3 ? ` Mejor serie: ${s.mejorSerie} seguidas.` : "")),
      cifras([String(s.aciertos), "Aciertos"], [String(fallos), "Fallos"], [String(s.lista.length - hechas), "Sin hacer"]),
      s.alTerminar ? s.alTerminar(s) : null,
      tarjetaRacha("racha-resultado"),
      h("div", { class: "pila" },
        s.modo === "fallos"
          ? (pendientes ? h("a", { class: "boton ancho", href: "#/fallos", onclick: () => setTimeout(ruta) }, `Seguir repasando (${pendientes})`) : null)
          : h("button", { class: "boton ancho" + (alCamino ? " gris" : ""), onclick: () => s.repetir ? s.repetir() : practicar(barajar(s.lista), s.modo, s.titulo, s.vuelta, { alTerminar: s.alTerminar, ctx: s.ctx }) }, s.repetir ? "Otra vez, con otras preguntas" : "Repetir estas preguntas"),
        s.modo !== "fallos" && fallos ? h("a", { class: "boton ancho gris", href: "#/fallos" }, "Repasar mis fallos") : null,
        h("a", { class: "boton ancho gris", href: s.modo === "fallos" ? "#/" : s.vuelta, onclick: () => setTimeout(ruta) }, s.modo === "temario" ? "Cambiar la selección" : alCamino ? "Volver al camino" : "Volver al inicio")));
    // Celebración a pantalla completa (celebracion.js); si no la hay, la animación sencilla de siempre.
    const celebrada = window.Celebracion && Celebracion.terminar({ tipo: "practica", modo: s.modo, aciertos: s.aciertos, hechas, fallos, completa: hechas === s.lista.length,
      segundos: Math.round((Date.now() - s.inicio) / 1000), mejorSerie: s.mejorSerie, destino: s.vuelta === "#/temario" ? "#/temario" : null });
    if (hechas && window.Animo && !celebrada) {
      Animo.contar(cifraPct, pct, { formato: v => `${v} %` });
      setTimeout(() => { if (bien || !fallos) Animo.sonar("aprobado"); else if (pct >= 70) Animo.sonar("meta"); if (bien) Animo.confeti(); }, 150);
    }
  }

  // ---------- Dudosas ----------
  function dudosas() {
    pararReloj();
    const ids = Object.keys(datos.dudosas);
    const atras = { texto: "Inicio", href: "#/" };
    if (!ids.length) return pantalla({ titulo: "Preguntas dudosas", atras }, vacio("bandera", "Ninguna pregunta marcada", "Después de responder, toca «Marcar como dudosa» si una pregunta te parece mal planteada o no coincide con lo que te han explicado."));
    const texto = ids.map(id => { const p = POR_ID.get(id), d = datos.dudosas[id]; return `${id} (${fechaES(d.fecha)})${p ? ": " + p.enunciado : ""}${d.nota ? "\n  Nota: " + d.nota : ""}`; }).join("\n");
    const copiar = h("button", { class: "boton", onclick: () => (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject())
      .then(() => { copiar.textContent = "Copiada"; setTimeout(() => copiar.textContent = "Copiar la lista", 2000); }, () => { copiar.textContent = "Selecciona el texto y cópialo"; }) }, "Copiar la lista");
    pantalla({ titulo: "Preguntas dudosas", atras, barra: [copiar] },
      h("h1", { class: "titulo-grande" }, "Preguntas dudosas"),
      h("p", { class: "subtitulo" }, "Copia la lista y envíala para que se revisen contra su fuente."),
      h("textarea", { class: "lista", readonly: true, "aria-label": "Lista de preguntas dudosas" }, texto),
      h("div", { class: "pila" }, h("button", { class: "boton plano destructivo", onclick: () => hoja({ titulo: "¿Borrar todas las marcas?", mensaje: "Esta acción no se puede deshacer.",
        acciones: [{ texto: "Borrar las marcas", clase: "gris destructivo", accion: () => { P.quitarDudosas(datos); guardar(); dudosas(); } }] }) }, "Borrar todas las marcas")),
      cabecera("Preguntas marcadas"),
      ids.filter(id => POR_ID.has(id)).map(id => h("section", { class: "revision" }, pregunta(POR_ID.get(id), POR_ID.get(id).correcta, true))));
  }

  // ---------- Fuentes ----------
  function fuentes() {
    pararReloj();
    const normas = Object.entries(BANCO.normativa || {});
    pantalla({ titulo: "Fuentes y aviso legal", atras: { texto: "Inicio", href: "#/" } },
      h("h1", { class: "titulo-grande" }, "Fuentes"),
      h("div", { class: "tarjeta prosa", style: "margin-top:12px" },
        h("p", {}, "Esta web no es oficial: no pertenece al Servicio Cántabro de Salud ni al Gobierno de Cantabria. Junto a cada respuesta se muestra la referencia que la justifica: la plantilla definitiva del examen oficial del que sale la pregunta o el texto de la norma."),
        h("p", {}, "La legislación se cita a partir de los textos consolidados de la Agencia Estatal Boletín Oficial del Estado, que tienen valor informativo; solo hace fe la publicación oficial.")),
      cabecera("Normas consultadas"),
      grupo("", normas.map(([k, v]) => fila({ titulo: v.nombre || k,
        detalle: [/^BOE-[A-Z]-\d{4}-\d+$/.test(v.ref) ? null : v.ref, v.ultima_actualizacion ? `Versión del ${fechaES(v.ultima_actualizacion)}` : null].filter(Boolean).join(" · "),
        href: /BOE-[A-Z]-\d{4}-\d+/.test(v.ref || "") ? `https://www.boe.es/buscar/act.php?id=${v.ref.match(/BOE-[A-Z]-\d{4}-\d+/)[0]}` : null, externo: true })),
        fila({ titulo: "Orden SAL/55/2023", detalle: "Bases, temario y baremo de la convocatoria (BOC de 30 de diciembre de 2023)" })),
      h("p", { class: "nota-pie" }, `Banco de preguntas generado el ${fechaES(BANCO.generado)}. Tus resultados, fallos y marcas se guardan solo en este navegador; puedes pasarlos a otro dispositivo desde «Estudiar en otro dispositivo».`));
  }

  // ---------- Mi progreso: dominio por materia y «lista para el examen» ----------
  function progresoPantalla() {
    pararReloj();
    const prep = P.preparacion(datos, TODAS, POR_MATERIA);
    const g = prep.global, racha = P.racha(datos);
    const barraDominio = r => h("span", { class: "dominio", role: "img", "aria-label": `${Math.floor(r.dominio * 100)} % dominado` },
      h("i", { class: "d-dominada", style: `width:${r.dominada / r.total * 100}%` }),
      h("i", { class: "d-vista", style: `width:${(r.vista) / r.total * 100}%` }),
      h("i", { class: "d-repaso", style: `width:${r.repaso / r.total * 100}%` }));
    pantalla({ titulo: "Mi progreso", atras: { texto: "Inicio", href: "#/" } },
      h("div", { class: "resultado " + (prep.lista ? "apto" : "neutro") },
        h("div", { class: "simbolo" }, ico(prep.lista ? "check" : "examen")),
        h("h1", {}, prep.lista ? "Todo listo para el examen" : `Preparación: ${Math.round(prep.avance * 100)} %`),
        h("p", {}, prep.lista ? "Cumples todos los criterios. Mantén el repaso al día hasta la fecha del examen." : "Cuando cumplas los cuatro criterios, tendrás todo listo para presentarte.")),
      cifras([String(g.dominada), "Dominadas"], [String(g.vistas), "Vistas"], [plural(racha, "día", "días"), "Racha"]),
      cabecera("Criterios"),
      grupo("con-icono", prep.criterios.map(c => fila({ icono: c.cumple ? "check" : "x", color: c.cumple ? "verde" : "gris", titulo: c.texto, detalle: c.detalle,
        href: c.id === "repaso" ? "#/fallos" : c.id === "examenes" ? "#/examen" : c.id === "materias" && c.materia ? `#/temario/${c.materia}` : null }))),
      h("p", { class: "nota-pie" }, "Una pregunta está dominada cuando aciertas las dos últimas veces que la respondes y no está en el repaso de fallos. Un acierto suelto no basta, porque con cuatro opciones se puede acertar por suerte."),
      cabecera("Dominio por tema"),
      grupo("con-icono", MATERIAS.filter(([n]) => POR_MATERIA[n]).map(([n, nombre]) => {
        const r = prep.materias[n];
        return h("a", { class: "fila", href: `#/temario/${n}` },
          h("span", { class: "tesela t-" + (r.dominio >= P.CRITERIOS.dominioMateria ? "verde" : "indigo") }, n),
          h("span", { class: "fila-cuerpo" }, h("span", { class: "fila-titulo" }, nombre),
            h("span", { class: "fila-detalle" }, `${r.dominada} de ${r.total} dominadas · ${r.vistas} vistas${r.repaso ? ` · ${r.repaso} en repaso` : ""}`), barraDominio(r)),
          h("span", { class: "fila-valor" }, `${Math.floor(r.dominio * 100)} %`), ico("chevron", "chevron"));
      })),
      h("div", { class: "leyenda" }, h("span", {}, h("i", { class: "d-dominada" }), "Dominada"), h("span", {}, h("i", { class: "d-vista" }), "Vista"), h("span", {}, h("i", { class: "d-repaso" }), "En repaso")),
      datos.historial.length ? [cabecera("Últimos simulacros"), grupo("", filasUltimosExamenes(5))] : null);
  }

  // ---------- Pasar el progreso a otro dispositivo ----------
  // La web es estática (GitHub Pages) y no tiene servidor: el progreso vive en cada navegador.
  // Para moverlo se genera un enlace o un fichero con el progreso, y al abrirlo en el otro
  // dispositivo se COMBINA con lo que ya haya allí (no se pierde nada de ninguno de los dos).
  // ---------- Guardado en la nube (nube.js) ----------
  const nube = () => window.Nube && Nube.estado.disponible ? Nube.estado : null;
  function textoNube(n) {
    if (n.sincronizando) return "Guardando en la nube…";
    if (n.error) return n.error;
    if (n.pendiente && navigator.onLine === false) return "Sin conexión. Se guardará en la nube cuando vuelva.";
    if (n.ultima) return `Guardado en la nube a las ${new Date(n.ultima).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
    return "Conectando con la nube…";
  }
  // Fila de la pantalla de inicio: lleva al perfil (perfil.js) con el estado del guardado.
  function filaPerfil() {
    const n = nube();
    const detalle = !n ? "Estadísticas, ajustes y copia de seguridad"
      : n.usuario ? [n.usuario.nombre, textoNube(n)].filter(Boolean).join(" · ")
      : "Sin cuenta: tu progreso solo se guarda en este dispositivo";
    return fila({ icono: "persona", color: n && n.usuario && !n.error ? "verde" : n ? "naranja" : "azul", titulo: "Mi perfil", detalle, href: "#/perfil" });
  }
  function seccionNube() {
    const n = nube();
    if (!n) return null;
    if (!n.usuario) return [cabecera("Guardado automático"),
      grupo("con-icono", fila({ icono: "nube", color: "azul", titulo: "Iniciar sesión con Google", detalle: "Tu progreso se guarda en la nube y se sincroniza solo entre el móvil y el ordenador", accion: () => Nube.entrar() })),
      n.error ? h("p", { class: "nota-pie", role: "status" }, n.error) : null];
    return [cabecera("Guardado automático"),
      grupo("con-icono",
        fila({ icono: "nube", color: n.error ? "naranja" : "verde", titulo: n.usuario.nombre || "Sesión iniciada", detalle: [n.usuario.correo, textoNube(n)].filter(Boolean).join(" · "), accion: () => Nube.sincronizar(), chevron: false }),
        fila({ icono: "salir", color: "gris", titulo: "Cerrar sesión", detalle: "El progreso sigue guardado en este dispositivo y en la nube", accion: () => hoja({ titulo: "¿Cerrar sesión?",
          mensaje: "Lo que ya has estudiado sigue en este dispositivo y en la nube. Mientras no vuelvas a iniciar sesión, lo nuevo solo se guardará aquí.",
          acciones: [{ texto: "Cerrar sesión", clase: "gris destructivo", accion: () => Nube.salir() }] }) }))];
  }
  // La nube trae progreso de otro dispositivo: se combina con el de aquí y se repinta si no hay nada a medias.
  window.addEventListener("progreso-nube", e => {
    datos = P.combinar(datos, e.detail); guardar();
    repintarSiSeguro();
  });
  let firmaNube = "";
  window.addEventListener("nube-estado", () => {
    const n = nube(), firma = n ? [n.usuario && n.usuario.correo, n.error, n.ultima].join("|") : "";
    if (["copia", "perfil"].includes(seccionActual())) return repintarSiSeguro();
    if (firma !== firmaNube) { firmaNube = firma; if (seccionActual() === "inicio") repintarSiSeguro(); }
  });
  function repintarSiSeguro() {
    if (sesion || document.querySelector("dialog[open]")) return;
    if (["inicio", "progreso", "copia", "perfil"].includes(seccionActual())) { const y = window.scrollY; ruta(); window.scrollTo(0, y); }
    else pintarLateral(seccionActual());
  }

  function copiaPantalla() {
    pararReloj();
    const estado = h("p", { class: "nota-pie", role: "status" });
    const compartir = async () => {
      try {
        const url = location.href.split("#")[0] + "#/importar/" + await P.exportarCodigo(datos);
        if (navigator.share) { try { await navigator.share({ title: "Mi progreso del test TCAE", url }); estado.textContent = "Enlace compartido."; return; } catch (e) { if (e.name === "AbortError") return; } }
        await navigator.clipboard.writeText(url);
        estado.textContent = "Enlace copiado. Pégalo en un mensaje para ti (por ejemplo, en WhatsApp o en un correo) y ábrelo en el otro dispositivo.";
      } catch (e) { estado.textContent = "No se ha podido crear el enlace. Usa el fichero de copia."; }
    };
    const descargar = () => {
      const blob = new Blob([P.exportarFichero(datos)], { type: "application/json" });
      const a = h("a", { href: URL.createObjectURL(blob), download: `progreso-test-tcae-${P.claveDia(Date.now())}.json` });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      estado.textContent = "Fichero descargado. Ábrelo en el otro dispositivo con «Cargar un fichero de copia».";
    };
    const entrada = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: async () => {
      const f = entrada.files[0]; entrada.value = "";
      if (!f) return;
      try { confirmarImportacion(P.leerPaquete(await f.text())); } catch (e) { estado.textContent = e.message; }
    } });
    const pegar = () => {
      const t = h("textarea", { placeholder: "Pega aquí el enlace o el código", "aria-label": "Enlace o código" });
      hoja({ titulo: "Pegar un enlace de progreso", contenido: t, acciones: [{ texto: "Cargar", accion: async () => {
        try { confirmarImportacion(await P.importarCodigo(t.value)); } catch (e) { estado.textContent = e.message; }
      } }] });
    };
    const g = P.resumen(datos, TODAS);
    pantalla({ titulo: "Copia y otro dispositivo", atras: { texto: "Perfil", href: "#/perfil" } },
      h("h1", { class: "titulo-grande" }, "Estudiar en otro dispositivo"),
      h("p", { class: "subtitulo" }, nube()
        ? "Inicia sesión con Google en el móvil y en el ordenador y tu progreso se sincroniza solo. Sin conexión también se guarda aquí, y se sube a la nube cuando vuelve."
        : "Tu progreso se guarda en este navegador. Para seguir en el móvil o en el ordenador, envíatelo con un enlace y ábrelo allí: se combina con lo que ya tengas en ese dispositivo, sin borrar nada."),
      cifras([String(g.vistas), "Vistas"], [String(g.dominada), "Dominadas"], [String(datos.historial.length), "Exámenes"]),
      seccionNube(),
      cabecera(nube() ? "Copia manual" : "Enviar mi progreso"),
      grupo("con-icono",
        fila({ icono: "enlace", color: "verde", titulo: navigator.share ? "Compartir enlace" : "Copiar enlace", detalle: "Envíatelo por WhatsApp o correo y ábrelo en el otro dispositivo", accion: compartir }),
        fila({ icono: "lista", color: "gris", titulo: "Descargar fichero de copia", detalle: "También sirve como copia de seguridad", accion: descargar })),
      cabecera("Recibir progreso"),
      grupo("con-icono",
        fila({ icono: "enlace", color: "azul", titulo: "Pegar un enlace o código", accion: pegar }),
        fila({ icono: "lista", color: "azul", titulo: "Cargar un fichero de copia", accion: () => entrada.click() })),
      entrada, estado,
      h("p", { class: "nota-pie" }, nube() ? "La copia manual sirve como copia de seguridad, o para pasar el progreso sin iniciar sesión. Al cargarla se combina con lo que ya haya, sin borrar nada." : "Consejo: al terminar de estudiar en un dispositivo, envía el enlace y ábrelo en el otro antes de empezar allí. Si estudias en los dos sin pasarlo, no pasa nada: al combinar, de cada pregunta se queda la respuesta más reciente."));
  }
  function confirmarImportacion({ datos: otros, exportado, animo }) {
    const g = P.resumen(otros, TODAS), cuando = exportado ? new Date(exportado).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" }) : null;
    hoja({ titulo: "¿Combinar este progreso?", mensaje: `${cuando ? `Copia del ${cuando}. ` : ""}${plural(g.vistas, "pregunta vista", "preguntas vistas")}, ${plural(g.dominada, "dominada", "dominadas")} y ${plural(otros.historial.length, "examen", "exámenes")}. Se combinará con el progreso de este dispositivo; no se borra nada.`,
      acciones: [{ texto: "Combinar", accion: () => {
        otros.reinicio = datos.reinicio; // una copia importada a mano se combina aunque sea de antes de «Borrar mi progreso»
        datos = P.combinar(datos, otros); guardar(); P.combinarAnimo(animo);
        history.replaceState(null, "", location.pathname + location.search + "#/progreso"); ruta();
        hoja({ titulo: "Progreso combinado", mensaje: "Ya puedes seguir estudiando en este dispositivo.", cancelar: "Aceptar" });
      } }] });
  }
  async function importarDesdeEnlace(codigo) {
    inicio();
    try { confirmarImportacion(await P.importarCodigo(codigo)); }
    catch (e) { hoja({ titulo: "No se ha podido leer el enlace", mensaje: e.message, cancelar: "Aceptar" }); }
    history.replaceState(null, "", location.pathname + location.search + "#/");
  }

  // ---------- Test a medias ----------
  // Cada respuesta (y cada cambio de pregunta) guarda el test en datos.enCurso, que viaja con el progreso a
  // la cuenta. Al volver, «Continuar test» en el inicio lo retoma: mismas preguntas, mismo orden de las
  // opciones, respuestas dadas y pregunta en la que se estaba. Solo hay uno: empezar otro y responder lo sustituye.
  // Las extensiones recuperan sus funciones (alTerminar, repetir) con App.reanudable(modo, ctx => op).
  // En exámenes la clave es "examen:" + tipo.
  const REANUDAR = {};
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function guardarEnCurso(s, aunSinRespuestas) {
    if (!s || s.acabado || sesion !== s) return;
    if (!aunSinRespuestas && !Object.keys(s.resp).length) return;
    const examen = !!s.limite, segundos = Math.round((Date.now() - s.inicio) / 1000);
    const ords = {};
    for (const p of s.lista) if (ordenes.has(p.id)) ords[p.id] = ordenes.get(p.id).join("");
    const e = { id: s.id, t: Date.now(), clase: examen ? "examen" : "practica", titulo: s.titulo, vuelta: s.vuelta || "#/",
      ids: s.lista.map(p => p.id), resp: Object.assign({}, s.resp), i: s.i, ordenes: ords };
    if (examen) Object.assign(e, { tipo: s.tipo, ctx: s.ctx, usados: Math.min(s.limite, segundos), limite: s.limite });
    else Object.assign(e, { modo: s.modo, ctx: s.ctx, aciertos: s.aciertos, seguidas: s.seguidas, mejorSerie: s.mejorSerie, segundos });
    datos.enCurso = e; guardar();
  }
  // Solo cierra el test guardado si es este mismo (otro test que se abre y se deja sin responder no lo borra).
  function cerrarEnCurso(s, sinGuardar) {
    const e = datos.enCurso;
    if (!e || e.fin || (s && e.id !== s.id)) return;
    datos.enCurso = { t: Date.now(), fin: true };
    if (!sinGuardar) guardar();
  }
  // Preguntas del banco o, si una extensión las conoce (App.items), ejercicios del camino.
  const ITEMS = [];
  const itemPorId = id => POR_ID.get(id) || POR_ID_DESACTUALIZADA.get(id) || ITEMS.reduce((x, fn) => x || fn(id), null);
  function testEnCurso() {
    const e = datos.enCurso;
    if (!e || e.fin) return null;
    const lista = e.ids.map(itemPorId).filter(Boolean);
    if (!lista.length) return null;
    const ids = new Set(lista.map(p => p.id)), resp = {};
    for (const [id, k] of Object.entries(e.resp || {})) if (ids.has(id) && NATURAL.includes(k)) resp[id] = k;
    return { e, lista, resp, hechas: Object.keys(resp).length, examen: e.clase === "examen" };
  }
  function reanudar() {
    const x = testEnCurso();
    if (!x) { cerrarEnCurso(); return ruta(); }
    const { e, lista, resp } = x;
    const ords = new Map();
    for (const [id, o] of Object.entries(e.ordenes || {})) if (typeof o === "string" && o.length === NATURAL.length) ords.set(id, o.split(""));
    const fn = REANUDAR[x.examen ? "examen:" + (e.tipo || "final") : e.modo];
    let op = {};
    try { op = (fn && fn(e.ctx)) || {}; } catch (err) { console.error(err); op = {}; }
    const estado = { id: e.id, resp, ordenes: ords, i: Math.max(0, Math.min(e.i | 0, lista.length - (x.examen ? 1 : 0))) };
    if (x.examen) {
      empezarExamen(Object.assign({}, op, { lista, tipo: e.tipo || "final", titulo: e.titulo, estado: Object.assign(estado, { usados: Math.max(0, e.usados | 0), limite: e.limite | 0 }) }));
    } else {
      // La práctica no cambia de pantalla al empezar; con esto la ruta queda en la de vuelta, como al lanzarla allí.
      if (e.vuelta && e.vuelta !== location.hash) history.replaceState(null, "", location.pathname + location.search + e.vuelta);
      const aciertos = lista.filter(p => resp[p.id] === p.correcta).length;
      practicar(lista, e.modo || "temario", e.titulo || "Práctica", e.vuelta || "#/", Object.assign({}, op, { ctx: e.ctx,
        estado: Object.assign(estado, { aciertos, seguidas: e.seguidas | 0, mejorSerie: Math.max(e.mejorSerie | 0, e.seguidas | 0), segundos: Math.max(0, e.segundos | 0) }) }));
    }
  }
  function tarjetaContinuar() {
    const x = testEnCurso();
    if (!x) return null;
    const { e, lista, hechas } = x, n = lista.length;
    const quedan = x.examen ? Math.max(0, (e.limite || P.segundosExamen(n)) - (e.usados | 0)) : 0;
    const detalle = `${hechas} de ${n} respondidas` + (x.examen ? ` · quedan ${mmss(quedan)}` : "");
    const descartar = () => hoja({ titulo: "¿Descartar el test a medias?", mensaje: "Las respuestas que ya diste siguen contando en tu progreso, pero el test no se podrá continuar.",
      acciones: [{ texto: "Descartar", clase: "gris destructivo", accion: () => { cerrarEnCurso(); ruta(); } }] });
    return h("section", { class: "tarjeta continuar-test", "aria-label": "Test a medias" },
      h("div", { class: "continuar-cabeza" },
        h("span", { class: "tesela t-" + (x.examen ? "azul" : "indigo") }, ico(x.examen ? "reloj" : "libro")),
        h("div", {}, h("p", { class: "etiqueta" }, "Tienes un test a medias"), h("h2", {}, e.titulo || "Test"), h("p", { class: "continuar-detalle" }, detalle))),
      h("div", { class: "progreso" + (x.examen ? " examen" : ""), role: "progressbar", "aria-valuemin": 0, "aria-valuemax": n, "aria-valuenow": hechas }, h("i", { style: `width:${n ? hechas / n * 100 : 0}%` })),
      h("div", { class: "continuar-botones" },
        h("button", { class: "boton", onclick: reanudar }, "Continuar test"),
        h("button", { class: "boton plano destructivo", onclick: descartar }, "Descartar")));
  }
  // Al salir de la web o pasar a otra app se guarda (el reloj del examen se para mientras no se ve).
  let oculto = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { oculto = Date.now(); if (sesion) guardarEnCurso(sesion); }
    else if (oculto) { if (sesion && sesion.limite && !sesion.acabado) sesion.inicio += Date.now() - oculto; oculto = 0; }
  });
  window.addEventListener("pagehide", () => { if (sesion) guardarEnCurso(sesion); });

  // ---------- Rutas ----------
  let sesion = null;
  const RUTAS = {}, INICIO = { destacado: [], arriba: [], practicar: [], abajo: [] }, LATERAL = [], ALFALLAR = [], ALELEGIR = [], ALACERTAR = [];
  function extrasInicio(lugar) {
    return INICIO[lugar].map(fn => { try { return fn(); } catch (e) { console.error(e); return null; } });
  }
  // Barra lateral (solo en pantallas anchas, como en las apps de iPad y Mac).
  const lateral = document.getElementById("lateral");
  function pintarLateral(seccion) {
    const nf = fallosDeHoy().length, nd = Object.keys(datos.dudosas).length;
    const item = (id, href, icono, color, texto, extra) => h("li", {}, h("a", { class: "lateral-item" + (seccion === id ? " activo" : ""), href, "aria-current": seccion === id ? "page" : null },
      h("span", { class: "tesela t-" + color }, ico(icono)), h("span", { class: "lateral-texto" }, texto), extra ? h("span", { class: "lateral-cuenta" }, extra) : null));
    lateral.replaceChildren(
      h("a", { class: "lateral-marca", href: "#/" }, h("img", { src: "icono.svg", alt: "" }), h("span", {}, "Test TCAE")),
      h("p", { class: "lateral-cabecera" }, "Practicar"),
      h("ul", {}, item("inicio", "#/", "lista", "gris", "Resumen"), LATERAL.map(l => item(l.id, l.href, l.icono, l.color, l.texto, l.cuenta ? l.cuenta() : null)),
        item("examen", "#/examen", "examen", "azul", "Simulacro de examen"), item("temario", "#/temario", "libro", "indigo", "Examen por temario")),
      h("p", { class: "lateral-cabecera" }, "Repasar"),
      h("ul", {}, item("fallos", "#/fallos", "repetir", "naranja", "Mis fallos", nf ? String(nf) : null), item("dudosas", "#/dudosas", "bandera", "rojo", "Preguntas dudosas", nd ? String(nd) : null),
        item("progreso", "#/progreso", "check", "verde", "Mi progreso")),
      h("p", { class: "lateral-cabecera" }, "Información"),
      h("ul", {}, item("perfil", "#/perfil", "persona", "azul", "Mi perfil"), item("copia", "#/copia", "enlace", "verde", "Copia y otro dispositivo"), item("fuentes", "#/fuentes", "info", "gris", "Fuentes y aviso legal")),
      h("p", { class: "lateral-pie" }, `${PREGUNTAS.length} preguntas verificadas`));
  }
  function ruta() {
    const d = document.querySelector("dialog[open]"); if (d) d.close();
    const r = (location.hash || "#/").slice(1).split("/").filter(Boolean);
    pintarLateral(r[0] || "inicio");
    // Pantallas de las extensiones (App.ruta). Ganan sobre las de aquí; si devuelven false, sigue la de siempre.
    if (r[0] && RUTAS[r[0]]) { pararReloj(); if (RUTAS[r[0]](r.slice(1)) !== false) return; }
    if (r[0] === "examen") return portadaExamen();
    if (r[0] === "temario") return r[1] ? portadaMateria(Number(r[1])) : listaTemario();
    if (r[0] === "fallos") return portadaFallos();
    if (r[0] === "dudosas") return dudosas();
    if (r[0] === "fuentes") return fuentes();
    if (r[0] === "progreso") return progresoPantalla();
    if (r[0] === "copia") return copiaPantalla();
    if (r[0] === "importar") return importarDesdeEnlace(r.slice(1).join("/"));
    return inicio();
  }
  window.addEventListener("hashchange", () => { if (sesion) guardarEnCurso(sesion); sesion = null; ruta(); });
  // ---------- API para extensiones (estudiar.js, errores.js, camino.js, companero.js) ----------
  // Se cargan después de app.js; la primera pantalla se pinta cuando ya están todas (DOMContentLoaded).
  window.App = {
    h, ico, ICONOS, fila, grupo, cabecera, cifras, segmentos, pantalla, hoja, vacio, avance, pregunta, barajar, priorizar, porCaida, FRECUENCIA, vecesCaida, factorOlvido, plural, fechaES, fechaCorta, mmss,
    materia, nombreTema, textoFuente, ordenNuevo, tarjetaRacha, tarjetaContinuar, extrasInicio, fallosDeHoy, sonar, seccionNube, textoNube, repintarSiSeguro, practicar, empezarExamen, pararReloj, repintar: () => ruta(),
    MATERIAS, TEMAS_GENERALES, LETRAS, EXAMENES, PREGUNTAS, DESACTUALIZADAS, POR_ID, POR_MATERIA, TODAS, EXAMEN, EXAMEN_PREGUNTAS, fmtNota, minutosExamen, componerSimulacro, cuentasExamen,
    get datos() { return datos; }, guardar,
    get sesion() { return sesion; },
    // Test a medias: fn(ctx) devuelve { alTerminar, repetir } para retomar un test del modo dado
    // (en exámenes, "examen:" + tipo). ctx es el que se pasó a practicar(..., { ctx }).
    reanudable(modo, fn) { REANUDAR[modo] = fn; },
    reanudar, get enCurso() { return testEnCurso(); },
    pantallas: { inicio, listaTemario, portadaMateria, portadaExamen, portadaFallos },
    // Pantalla #/nombre/...: fn(partes) recibe el resto de la ruta.
    ruta(nombre, fn) { RUTAS[nombre] = fn; },
    // Bloques extra en la portada (inicio.js). lugar: "arriba" (tras la acción principal), "practicar" (filas
    // al principio de «Más práctica», que se pintan como teselas) o "abajo" (al final). fn() devuelve nodos o null.
    inicioExtra(fn, lugar = "abajo") { (INICIO[lugar] || INICIO.abajo).push(fn); },
    // Entrada en la barra lateral del ordenador, sección «Practicar»: { id, href, icono, color, texto, cuenta() }.
    lateralExtra(l) { LATERAL.push(l); },
    // Tras un fallo en práctica (no en exámenes): fn({ p, elegida, modo, sesion, orden, contenedor, continuar, ocultarPregunta, boton })
    // devuelve true si se queda el turno; entonces pinta en contenedor y llama a continuar() para ver la corrección.
    // Mientras tanto puede dejar en pantalla solo su bloque (ocultarPregunta) y poner el botón de la barra (boton).
    alFallar(fn) { ALFALLAR.push(fn); },
    // Al elegir una opción en práctica, antes de corregir: fn({ p, modo, sesion, confirmar }) devuelve { barra, teclas }
    // si quiere preguntar algo antes (los nodos de la barra de abajo y sus teclas) y llama a confirmar() para corregir.
    alElegir(fn) { ALELEGIR.push(fn); },
    // Tras un acierto en práctica: fn({ p, modo, sesion, orden, contenedor, liberar }) pinta en contenedor (sale bajo la
    // corrección) y devuelve {} o { retener: true }; con retener no se puede continuar hasta que llame a liberar().
    alAcertar(fn) { ALACERTAR.push(fn); },
    // Ejercicios que no son preguntas del banco: fn(id) devuelve el objeto que va en la lista de practicar (con p.ej) o null.
    items(fn) { ITEMS.push(fn); },
    registrar,
  };
  // Si hay un test a medias, la web se abre en el inicio, donde está «Continuar test».
  const arrancar = () => { if (testEnCurso() && !/^#\/(importar|perfil)/.test(location.hash) && location.hash && location.hash !== "#/") history.replaceState(null, "", location.pathname + location.search + "#/"); ruta(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar); else arrancar();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
