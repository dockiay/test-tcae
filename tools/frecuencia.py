#!/usr/bin/env python3
"""Qué cae más en los exámenes oficiales del SCS: peso de cada tema y conceptos que se repiten.

Lee preguntas/banco-oficial-*.json y preguntas/conceptos-oficiales.json (la clasificación a mano de
cada pregunta oficial en subtema y concepto) y calcula:

  - por tema: preguntas en cada examen, cuota media (cada examen pesa lo mismo, tenga 110 o 160
    preguntas) y cuántas preguntas tocarían en un examen de 150
  - por concepto: en cuántos exámenes distintos ha caído y con qué preguntas
  - preguntas repetidas entre exámenes (mismo concepto y enunciado o respuesta casi iguales)

Cuentan todas las preguntas del cuadernillo, también las de reserva, las anuladas y las
desactualizadas: dicen igualmente qué pregunta el tribunal.

Uso:
  python3 -I tools/frecuencia.py              resumen por pantalla; falla si la clasificación no cuadra
  python3 -I tools/frecuencia.py --md DIR     además escribe en DIR el informe (README.md, tNN.md, frecuencia.json)

tools/build_data.py usa datos_web() para publicar el resultado en window.BANCO.frecuencia.
"""
import collections, difflib, glob, json, os, re, sys, unicodedata

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMAS = 30
PARECIDO = 0.8  # a partir de aquí dos enunciados (o dos respuestas) se consideran el mismo
GENERICA = re.compile(r"\b(todas|ninguna|respuestas?|son correctas|son ciertas)\b")


def cargar_banco():
    """Preguntas oficiales de los bancos, por id."""
    ps = {}
    for f in sorted(glob.glob(os.path.join(WEB, "preguntas", "banco-*.json"))):
        for p in json.load(open(f, encoding="utf-8")).get("preguntas", []):
            if p.get("oficial"):
                ps[p["id"]] = p
    return ps


def cargar_conceptos():
    return json.load(open(os.path.join(WEB, "preguntas", "conceptos-oficiales.json"), encoding="utf-8"))


def respuesta(p):
    """Texto normalizado de la opción correcta ("" si no la hay, como en las anuladas)."""
    return normal((p.get("opciones") or {}).get(p.get("correcta"), ""))


def normal(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9ñ ]", " ", s)).strip()


def analizar():
    """Devuelve (datos, problemas). datos tiene examenes, temas, conceptos y repetidas."""
    banco, clas = cargar_banco(), cargar_conceptos()
    problemas = []
    examenes = sorted({p["oficial"]["examen"] for p in banco.values()})
    tam = collections.Counter(p["oficial"]["examen"] for p in banco.values())

    conceptos, visto = [], {}
    for t in range(1, TEMAS + 1):
        subs = (clas.get("temas", {}).get(str(t)) or {}).get("subtemas", [])
        k = 0
        for s in subs:
            for c in s.get("conceptos", []):
                k += 1
                cid = f"t{t:02d}-c{k:02d}"
                ids = c.get("preguntas", [])
                if not c.get("nombre") or not ids:
                    problemas.append(f"{cid}: concepto sin nombre o sin preguntas")
                for q in ids:
                    if q not in banco:
                        problemas.append(f"{cid}: {q} no es una pregunta oficial del banco")
                    elif q in visto:
                        problemas.append(f"{q} está en dos conceptos ({visto[q]} y {cid})")
                    visto[q] = cid
                ids = [q for q in ids if q in banco]
                exs = sorted({banco[q]["oficial"]["examen"] for q in ids})
                conceptos.append({"id": cid, "tema": t, "subtema": s.get("nombre", ""), "nombre": c.get("nombre", ""),
                                  "examenes": exs, "preguntas": ids})
    for q in sorted(set(banco) - set(visto)):
        problemas.append(f"{q} (tema {banco[q].get('materia')}) no está clasificada en ningún concepto")

    temas = {}
    for t in range(1, TEMAS + 1):
        caidas = [sum(1 for p in banco.values() if p["materia"] == t and p["oficial"]["examen"] == e) for e in examenes]
        cuotas = [c / tam[e] for c, e in zip(caidas, examenes)]
        media = sum(cuotas) / len(cuotas) if cuotas else 0
        temas[t] = {"caidas": caidas, "cuota": round(media * 100, 1), "esperadas": round(media * 150, 1),
                    "minimo": round(min(cuotas) * 150, 1) if cuotas else 0, "maximo": round(max(cuotas) * 150, 1) if cuotas else 0}
    for puesto, t in enumerate(sorted(temas, key=lambda t: -temas[t]["cuota"]), 1):
        temas[t]["puesto"] = puesto

    # Preguntas repetidas: dentro de un concepto y en exámenes distintos, el mismo enunciado (muy parecido) o la
    # misma respuesta concreta (no cuenta «todas son correctas» ni «A y B»).
    repetidas = []
    for c in conceptos:
        qs = c["preguntas"]
        for i, a in enumerate(qs):
            for b in qs[i + 1:]:
                if banco[a]["oficial"]["examen"] == banco[b]["oficial"]["examen"]:
                    continue
                en = difflib.SequenceMatcher(None, normal(banco[a]["enunciado"]), normal(banco[b]["enunciado"])).ratio()
                ra, rb = respuesta(banco[a]), respuesta(banco[b])
                concretas = bool(ra and rb) and not GENERICA.search(ra) and not GENERICA.search(rb)
                re_ = difflib.SequenceMatcher(None, ra, rb).ratio() if concretas else 0
                if en >= PARECIDO or re_ >= PARECIDO:
                    distinta = en >= PARECIDO and concretas and (re_ < 0.6 or re.findall(r"\d+", ra) != re.findall(r"\d+", rb))
                    repetidas.append({"concepto": c["id"], "a": a, "b": b, "enunciado": round(en, 2), "respuesta": round(re_, 2),
                                      "distinta": distinta})
    return {"examenes": examenes, "tamanos": dict(tam), "temas": temas, "conceptos": conceptos, "repetidas": repetidas,
            "banco": banco}, problemas


def datos_web():
    """Lo que publica build_data.py en window.BANCO.frecuencia. Devuelve (datos, problemas)."""
    d, problemas = analizar()
    return {
        "examenes": d["examenes"],
        "preguntas": len(d["banco"]),
        "repeticion": resumen(d),
        "temas": {str(t): {k: v[k] for k in ("caidas", "cuota", "esperadas", "puesto")} for t, v in d["temas"].items()},
        "conceptos": [{k: c[k] for k in ("id", "tema", "subtema", "nombre", "examenes", "preguntas")} for c in d["conceptos"]],
    }, problemas


def anio(examen):
    return examen.split("-")[-1]


def resumen(d):
    """Cifras globales: cuánto de cada examen ya había caído antes."""
    banco, de = d["banco"], {q: c for c in d["conceptos"] for q in c["preguntas"]}
    lit = collections.defaultdict(set)
    for l in d["repetidas"]:
        a, b = sorted((l["a"], l["b"]), key=lambda q: banco[q]["oficial"]["examen"])
        lit[b].add(a)
    out = {}
    for i, e in enumerate(d["examenes"]):
        if not i:
            continue
        antes = set(d["examenes"][:i])
        mias = [q for q, p in banco.items() if p["oficial"]["examen"] == e]
        concepto = sum(1 for q in mias if any(banco[x]["oficial"]["examen"] in antes for x in de[q]["preguntas"]))
        literal = sum(1 for q in mias if lit[q])
        out[e] = {"preguntas": len(mias), "concepto_visto": concepto, "repetida": literal}
    return out


def linea_pregunta(p):
    o = p["oficial"]
    marca = {"anulada": " (anulada)", "desactualizada": " (desactualizada)"}.get(p.get("estado"), "")
    resp = (p.get("opciones") or {}).get(p.get("correcta"), "")
    en = re.sub(r"\s+", " ", p["enunciado"]).strip()
    return f"- `{p['id']}`{marca} {en}" + (f" **→ {resp}**" if resp and not marca.startswith(" (anul") else "")


def informe(d, carpeta, nombres):
    os.makedirs(carpeta, exist_ok=True)
    banco, exs = d["banco"], d["examenes"]
    de = {q: c for c in d["conceptos"] for q in c["preguntas"]}
    lit = collections.defaultdict(list)
    for l in d["repetidas"]:
        lit[l["concepto"]].append(l)
    res = resumen(d)
    cab = " | ".join(anio(e) for e in exs)
    rep = [c for c in d["conceptos"] if len(c["examenes"]) > 1]

    L = ["# Qué cae más en los exámenes oficiales de TCAE del SCS", "",
         f"Análisis de las {len(banco)} preguntas de los exámenes de {', '.join(anio(e) for e in exs[:-1])} y {anio(exs[-1])} "
         f"({', '.join(str(d['tamanos'][e]) for e in exs)} preguntas en cada uno, contando reservas, anuladas y desactualizadas). "
         "Lo genera `tools/frecuencia.py` del repositorio test-tcae a partir de `preguntas/conceptos-oficiales.json`.", "",
         "## Para quien escribe fichas", "",
         "- Cada tema tiene su fichero `tNN.md` con sus subtemas, sus conceptos y las preguntas oficiales de cada uno.",
         "- Un concepto marcado con **3 de 3** o **2 de 3** ha caído en varios exámenes: merece una idea propia en la ficha, "
         "su peldaño de recuerdo sin opciones y, si la hay, la trampa que el tribunal repite.",
         "- Las preguntas repetidas entre exámenes (mismo enunciado o misma respuesta) se señalan en cada concepto: conviene "
         "que el contenido lleve a la respuesta que dio la plantilla, y avisar cuando dos plantillas no coinciden.",
         "- El peso del tema (preguntas esperadas en un examen de 150) orienta cuántas subdestrezas e ideas darle.",
         "- Son solo tres exámenes y la agrupación en conceptos está hecha a mano: la frecuencia orienta la prioridad, no "
         "sustituye al temario. Si un concepto está mal agrupado, se corrige en `preguntas/conceptos-oficiales.json`.", "",
         "## Cuánto se repite", ""]
    for e, r in res.items():
        L.append(f"- Examen de {anio(e)}: {r['concepto_visto']} de {r['preguntas']} preguntas ({round(100 * r['concepto_visto'] / r['preguntas'])} %) "
                 f"son de un concepto que ya había caído antes, y {r['repetida']} repiten el enunciado o la respuesta de una pregunta anterior.")
    L += [f"- {len(rep)} de {len(d['conceptos'])} conceptos han caído en más de un examen; "
          f"{sum(1 for c in rep if len(c['examenes']) == len(exs))} han caído en los {len(exs)}.", "",
          "## Peso de cada tema", "",
          f"| Puesto | Tema | {cab} | Cuota media | En un examen de 150 |", "|---|---|" + "---|" * len(exs) + "---|---|"]
    for t in sorted(d["temas"], key=lambda t: d["temas"][t]["puesto"]):
        v = d["temas"][t]
        L.append(f"| {v['puesto']} | {t}. {nombres.get(t, '')} | {' | '.join(str(x) for x in v['caidas'])} | {str(v['cuota']).replace('.', ',')} % | "
                 f"{str(v['esperadas']).replace('.', ',')} (entre {str(v['minimo']).replace('.', ',')} y {str(v['maximo']).replace('.', ',')}) |")
    gen = sum(d["temas"][t]["cuota"] for t in range(1, 9))
    L += ["", f"La parte general (temas 1 a 8) suma de media el {str(round(gen, 1)).replace('.', ',')} % del examen.", "",
          "## Conceptos que han caído en más de un examen", "",
          "| Exámenes | Tema | Concepto | Preguntas |", "|---|---|---|---|"]
    for c in sorted(rep, key=lambda c: (-len(c["examenes"]), -len(c["preguntas"]), c["tema"])):
        L.append(f"| {len(c['examenes'])} de {len(exs)} | {c['tema']} | {c['nombre']} | {len(c['preguntas'])} |")
    open(os.path.join(carpeta, "README.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")

    for t in range(1, TEMAS + 1):
        v = d["temas"][t]
        mios = [c for c in d["conceptos"] if c["tema"] == t]
        L = [f"# Tema {t}. {nombres.get(t, '')}: qué ha caído", "",
             f"Puesto {v['puesto']} de {TEMAS} por peso. Preguntas en {', '.join(anio(e) for e in exs)}: {', '.join(str(x) for x in v['caidas'])}. "
             f"Cuota media del {str(v['cuota']).replace('.', ',')} %, unas {str(v['esperadas']).replace('.', ',')} preguntas en un examen de 150.", ""]
        orden = sorted(mios, key=lambda c: (-len(c["examenes"]), -len(c["preguntas"])))
        if orden:
            L += ["## Prioridad dentro del tema", ""]
            for c in orden:
                n = len(c["preguntas"])
                L.append(f"- {len(c['examenes'])} de {len(exs)} exámenes, {n} {'pregunta' if n == 1 else 'preguntas'}: {c['nombre']} ({', '.join(anio(e) for e in c['examenes'])})")
            L.append("")
        sub = None
        for c in mios:
            if c["subtema"] != sub:
                sub = c["subtema"]
                L += [f"## {sub}", ""]
            L += [f"### {c['nombre']} · {len(c['examenes'])} de {len(exs)} exámenes", ""]
            for q in c["preguntas"]:
                otro = f" (el banco la tiene en el tema {banco[q]['materia']})" if banco[q]["materia"] != t else ""
                L.append(linea_pregunta(banco[q]) + otro)
            for l in lit.get(c["id"], []):
                como = "mismo enunciado" if l["enunciado"] >= PARECIDO else "misma respuesta con otro enunciado"
                aviso = " Ojo: las plantillas no dan la misma respuesta." if l["distinta"] else ""
                if "anulada" in (banco[l["a"]].get("estado"), banco[l["b"]].get("estado")):
                    aviso = " Una de las dos fue anulada."
                L.append(f"- Repetida ({como}): `{l['a']}` y `{l['b']}`.{aviso}")
            L.append("")
        fuera = [q for q, p in banco.items() if p["materia"] == t and de[q]["tema"] != t]
        if fuera:
            L += ["## Preguntas de este tema clasificadas en un concepto de otro tema", ""]
            for q in sorted(fuera):
                L.append(linea_pregunta(banco[q]) + f" Está en «{de[q]['nombre']}» (tema {de[q]['tema']}).")
            L.append("")
        open(os.path.join(carpeta, f"t{t:02d}.md"), "w", encoding="utf-8").write("\n".join(L))
    web, _ = datos_web()
    web["repetidas"] = d["repetidas"]
    json.dump(web, open(os.path.join(carpeta, "frecuencia.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def nombres_temas():
    """Nombres cortos de los temas, leídos de app.js para no duplicarlos."""
    js = open(os.path.join(WEB, "app.js"), encoding="utf-8").read()
    return {int(n): nombre for n, nombre in re.findall(r'^\s*\[(\d+), "([^"]+)", "', js, re.M)}


def main():
    d, problemas = analizar()
    for p in problemas:
        print("PROBLEMA", p)
    exs = d["examenes"]
    print(f"{len(d['banco'])} preguntas oficiales, {len(d['conceptos'])} conceptos, "
          f"{sum(1 for c in d['conceptos'] if len(c['examenes']) > 1)} en más de un examen, {len(d['repetidas'])} parejas de preguntas repetidas.")
    for e, r in resumen(d).items():
        print(f"  {e}: {r['concepto_visto']} de {r['preguntas']} con concepto ya visto; {r['repetida']} repiten enunciado o respuesta")
    for t in sorted(d["temas"], key=lambda t: d["temas"][t]["puesto"]):
        v = d["temas"][t]
        print(f"  {v['puesto']:2d}. tema {t:2d}: {v['caidas']} cuota {v['cuota']} % esperadas {v['esperadas']}")
    if "--md" in sys.argv:
        carpeta = sys.argv[sys.argv.index("--md") + 1]
        informe(d, carpeta, nombres_temas())
        print(f"Informe escrito en {carpeta}")
    if problemas:
        sys.exit(1)


if __name__ == "__main__":
    main()
