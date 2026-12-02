#!/usr/bin/env python3
"""Informe de cobertura del banco: preguntas por tema, por origen y por subdestreza.

Uso:  python3 tools/cobertura.py [--md preguntas/cobertura.md]
Lee preguntas/banco-*.json. Cuenta las verificadas por tema del temario (campo "materia", 1-30),
separa las de examen oficial de las propias y lista cuántas tienen subdestreza e ideas equivocadas.
El peso de cada tema en los exámenes oficiales sale de aquí y ordena el trabajo de contenido.
"""
import collections, glob, json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(AQUI)
TEMAS_GENERALES = 8


def nombres_de_temas():
    """Nombres cortos de los temas, leídos de MATERIAS en app.js para no repetirlos aquí."""
    js = open(os.path.join(WEB, "app.js"), encoding="utf-8").read()
    return {int(n): json.loads(t) for n, t in re.findall(r'^    \[(\d+), ("(?:[^"\\]|\\.)*"),', js, re.M)}


def main():
    md = sys.argv[sys.argv.index("--md") + 1] if "--md" in sys.argv else None
    temas = nombres_de_temas()
    total, oficiales, con_sub, con_ideas, anuladas = (collections.Counter() for _ in range(5))
    por_examen, subs = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    for f in sorted(glob.glob(os.path.join(WEB, "preguntas", "banco-*.json"))):
        for q in json.load(open(f, encoding="utf-8"))["preguntas"]:
            m, o = q.get("materia"), q.get("oficial")
            if q.get("estado") == "anulada":
                anuladas[m] += 1
                continue
            if q.get("estado") != "verificada":
                continue
            total[m] += 1
            if o:
                oficiales[m] += 1
                por_examen[o["examen"]][m] += 1
            if q.get("subdestreza"):
                con_sub[m] += 1
                subs[m][q["subdestreza"]] += 1
            if q.get("ideas"):
                con_ideas[m] += 1
    n_of = sum(oficiales.values())
    examenes = sorted(por_examen)
    lineas = ["# Cobertura del banco de preguntas", "",
              f"Verificadas: **{sum(total.values())}** ({n_of} de examen oficial). Anuladas guardadas: {sum(anuladas.values())}.", "",
              "| Tema | Preguntas | Oficiales | % de las oficiales | " + " | ".join(examenes) + (" | " if examenes else "") + "Con subdestreza | Con ideas |",
              "|---|---|---|---|" + "---|" * (len(examenes) + 2)]
    for m in sorted(temas):
        pct = f"{100 * oficiales[m] / n_of:.1f} %" if n_of else "–"
        celdas = [f"{m}. {temas[m]}", total[m], oficiales[m], pct] + [por_examen[e][m] for e in examenes] + [con_sub[m], con_ideas[m]]
        lineas.append("| " + " | ".join(str(c) for c in celdas) + " |")
    general = sum(oficiales[m] for m in temas if m <= TEMAS_GENERALES)
    if n_of:
        lineas += ["", f"Parte general (temas 1 a {TEMAS_GENERALES}): {general} de {n_of} oficiales, el {100 * general / n_of:.1f} %. Las bases la limitan al 20 %."]
    sin = [f"{m}. {temas[m]}" for m in sorted(temas) if not total[m]]
    if sin:
        lineas += ["", "## Temas sin ninguna pregunta", ""] + [f"- {t}" for t in sin]
    if subs:
        lineas += ["", "## Subdestrezas con menos de tres preguntas", "",
                   "Cada subdestreza necesita al menos tres para poder volver a preguntar desde otro ángulo.", ""]
        lineas += [f"- Tema {m}: `{s}` ({n})" for m in sorted(subs) for s, n in sorted(subs[m].items()) if n < 3] or ["- Ninguna."]
    texto = "\n".join(lineas) + "\n"
    if md:
        with open(os.path.join(WEB, md) if not os.path.isabs(md) else md, "w", encoding="utf-8") as o:
            o.write(texto)
        print(f"Escrito {md}")
    else:
        print(texto)


if __name__ == "__main__":
    main()
