#!/usr/bin/env python3
"""Valida el contenido del tutor socrático de cada tema (socratico/tNN/).

Uso:
  python3 -I tools/build_socratico.py                  valida todos los temas (código 1 si hay errores)
  python3 -I tools/build_socratico.py --exportar-citas citas.json
                                                       además escribe todas las citas, para comprobarlas
                                                       contra el texto del BOE donde esté disponible

Cada tema tiene tres ficheros (ver socratico/FORMATO.md):
  tema.json       ficha, subdestrezas, ideas equivocadas con su escalera y lección, recuerdo y objeciones
  preguntas.json  preguntas en el formato de los bancos (versión 2), con subdestreza e ideas
  lecciones.json  lección de cada pregunta: porque, descartes y truco

No publica nada si:
  - un id no lleva el prefijo del tema (t<número>-) o tiene caracteres fuera de [a-z0-9-]
  - una opción falsa no tiene idea equivocada, o la idea no existe
  - una idea no tiene escalera de 2 o 3 pasos, o le falta la lección
  - un paso no tiene exactamente una respuesta correcta o no tiene fuente con cita
  - una lección nombra una opción por su letra (las opciones se barajan)

Las citas se comprueban literalmente (normalizando espacios) si existe el texto de la norma en la carpeta
FUENTES_TXT (por defecto /mnt/project-files/tcae/fuentes/txt), con un fichero <NORMA>.txt por norma.
"""
import glob, json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(AQUI)
FUENTES_TXT = os.environ.get("FUENTES_TXT", "/mnt/project-files/tcae/fuentes/txt")
ID = re.compile(r"^[a-z0-9-]{2,60}$")
LETRA = re.compile(r"\b(?:la|opción|respuesta)\s+[«\"(]?[abcdABCD][»\")]?(?=[\s,.;:)]|$)")
TIPOS_FUENTE = {"norma": ("norma", "articulo", "url", "cita"), "guia": ("titulo", "organismo", "fecha", "url"),
                "propio": ("referencia",), "examen": ()}
URLS = ("https://www.boe.es/", "https://boc.cantabria.es/")


def norm(s):
    s = s.replace("­", "").replace("‐", "-").replace("’", "'")
    return re.sub(r"\s+", " ", s).strip()


class Tema:
    def __init__(self, carpeta):
        self.carpeta = carpeta
        self.errores, self.avisos, self.citas = [], [], []
        self.t = json.load(open(os.path.join(carpeta, "tema.json"), encoding="utf-8"))
        self.p = json.load(open(os.path.join(carpeta, "preguntas.json"), encoding="utf-8"))["preguntas"]
        self.l = {x["id"]: x for x in json.load(open(os.path.join(carpeta, "lecciones.json"), encoding="utf-8"))["lecciones"]}
        self.pref = f"t{self.t['tema']}-"

    def err(self, donde, que):
        self.errores.append(f"{donde}: {que}")

    def id_ok(self, donde, i):
        if not isinstance(i, str) or not ID.match(i) or not i.startswith(self.pref):
            self.err(donde, f"id «{i}» no válido (minúsculas, cifras y guiones, con prefijo {self.pref})")

    def fuente(self, donde, f):
        if not isinstance(f, dict):
            return self.err(donde, "sin fuente")
        tipo = f.get("tipo", "norma")
        if tipo not in TIPOS_FUENTE:
            return self.err(donde, f"tipo de fuente desconocido «{tipo}»")
        for c in TIPOS_FUENTE[tipo]:
            if not f.get(c):
                self.err(donde, f"fuente {tipo} sin «{c}»")
        if tipo == "norma":
            if f.get("norma") not in self.t["normas"]:
                self.err(donde, f"norma «{f.get('norma')}» no declarada en tema.json")
            if f.get("url") and not f["url"].startswith(URLS):
                self.err(donde, f"url no oficial {f['url']}")
            if f.get("cita"):
                self.citas.append({"donde": donde, "norma": f.get("norma"), "articulo": f.get("articulo"), "cita": f["cita"]})

    def paso(self, donde, s):
        t = s.get("tipo")
        if t == "elegir":
            ops = s.get("opciones") or []
            if not s.get("pregunta") or not 2 <= len(ops) <= 4 or len(set(ops)) != len(ops):
                self.err(donde, "elegir necesita pregunta y de 2 a 4 opciones distintas")
            if not isinstance(s.get("correcta"), int) or not 0 <= s["correcta"] < len(ops):
                self.err(donde, "elegir: «correcta» debe ser el índice de una opción")
        elif t == "vf":
            if not s.get("afirmacion") or not isinstance(s.get("correcta"), bool):
                self.err(donde, "vf necesita afirmación y correcta true o false")
        elif t == "completar":
            ops = s.get("opciones") or []
            if (s.get("texto") or "").count("{}") != 1:
                self.err(donde, "completar necesita exactamente un hueco {}")
            if not 2 <= len(ops) <= 4 or len(set(ops)) != len(ops):
                self.err(donde, "completar necesita de 2 a 4 opciones distintas")
            if not isinstance(s.get("correcta"), int) or not 0 <= s["correcta"] < len(ops):
                self.err(donde, "completar: «correcta» debe ser el índice de una opción")
        elif t == "ordenar":
            els = s.get("elementos") or []
            if not s.get("pregunta") or not 3 <= len(els) <= 6 or len(set(els)) != len(els):
                self.err(donde, "ordenar necesita pregunta y de 3 a 6 elementos distintos, en el orden correcto")
        else:
            self.err(donde, f"tipo de paso desconocido «{t}»")
        if not s.get("pista"):
            self.err(donde, "falta «pista»: la pregunta que reorienta tras el primer fallo del paso")
        if not s.get("tras"):
            self.err(donde, "falta «tras»: la explicación del porqué que se enseña al cerrar el paso")
        self.fuente(donde, s.get("fuente"))

    def validar(self):
        subs = {s["id"] for s in self.t["subdestrezas"]}
        for s in self.t["subdestrezas"]:
            self.id_ok("subdestreza", s["id"])
            if not s.get("nombre") or not s.get("objetivo"):
                self.err(s["id"], "subdestreza sin nombre u objetivo")
        if not 4 <= len(subs) <= 10:
            self.err("tema", f"{len(subs)} subdestrezas (deben ser de 4 a 10)")
        ideas = {}
        for i in self.t["ideas"]:
            self.id_ok("idea", i["id"])
            if i["id"] in ideas:
                self.err(i["id"], "idea repetida")
            ideas[i["id"]] = i
            if i.get("subdestreza") not in subs:
                self.err(i["id"], f"subdestreza «{i.get('subdestreza')}» no existe")
            if not i.get("creencia"):
                self.err(i["id"], "sin «creencia»")
            esc = i.get("escalera") or []
            if not 2 <= len(esc) <= 3:
                self.err(i["id"], f"escalera de {len(esc)} pasos (deben ser 2 o 3)")
            for n, s in enumerate(esc, 1):
                self.paso(f"{i['id']} paso {n}", s)
            le = i.get("leccion") or {}
            if not le.get("texto") or not 1 <= len(le.get("fuentes") or []) <= 2:
                self.err(i["id"], "la lección necesita texto y una o dos fuentes")
            for f in le.get("fuentes", []):
                self.fuente(f"{i['id']} lección", f)
        usadas, por_sub, ids = set(), {s: 0 for s in subs}, set()
        for p in self.p:
            d = p.get("id")
            self.id_ok("pregunta", d)
            if d in ids:
                self.err(d, "pregunta repetida")
            ids.add(d)
            ops = p.get("opciones") or {}
            if sorted(ops) != list("abcd"):
                self.err(d, "debe tener cuatro opciones a, b, c y d")
            if p.get("correcta") not in ops:
                self.err(d, "«correcta» no es una opción")
            if p.get("materia") != self.t["tema"]:
                self.err(d, "«materia» no coincide con el tema")
            if p.get("subdestreza") not in subs:
                self.err(d, f"subdestreza «{p.get('subdestreza')}» no existe")
            else:
                por_sub[p["subdestreza"]] += 1
            falsas = sorted(set(ops) - {p.get("correcta")})
            m = p.get("ideas") or {}
            if sorted(m) != falsas:
                self.err(d, f"«ideas» debe cubrir exactamente las opciones falsas {falsas}")
            for k, v in m.items():
                if v not in ideas:
                    self.err(d, f"la opción {k} apunta a una idea que no existe: {v}")
                usadas.add(v)
            self.fuente(d, p.get("fuente"))
            le = self.l.get(d)
            if not le:
                self.err(d, "sin lección en lecciones.json")
                continue
            if sorted(le.get("descartes") or {}) != falsas:
                self.err(d, "la lección debe tener «descartes» para las tres opciones falsas")
            textos = [le.get("porque") or "", le.get("truco") or ""] + list((le.get("descartes") or {}).values())
            if any(LETRA.search(x) for x in textos):
                self.err(d, "la lección nombra una opción por su letra")
        for i in ideas:
            if i not in usadas:
                self.avisos.append(f"{i}: ninguna pregunta apunta a esta idea")
        for s, n in por_sub.items():
            if n < 2:
                self.avisos.append(f"{s}: solo {n} pregunta(s); hacen falta al menos tres para volver a probar desde otro ángulo")
        for r in self.t.get("recuerdo", []):
            self.id_ok("recuerdo", r["id"])
            if r.get("subdestreza") not in subs:
                self.err(r["id"], "subdestreza no existe")
            self.fuente(r["id"], r.get("fuente"))
        for o in self.t.get("objeciones", []):
            self.id_ok("objeción", o["id"])
            if o.get("tras_pregunta") not in ids:
                self.err(o["id"], "«tras_pregunta» no existe")
            self.paso(o["id"], o.get("paso") or {})
        for d in self.t.get("diagnostico", []):
            if d not in ids:
                self.err("diagnóstico", f"pregunta {d} no existe")
        return {"subdestrezas": len(subs), "ideas": len(ideas), "pasos": sum(len(i["escalera"]) for i in ideas.values()),
                "preguntas": len(self.p)}

    def comprobar_citas(self):
        textos = {}
        for c in self.citas:
            n = c["norma"]
            if n not in textos:
                ruta = os.path.join(FUENTES_TXT, f"{n}.txt")
                textos[n] = norm(open(ruta, encoding="utf-8").read()) if os.path.exists(ruta) else None
            if textos[n] is None:
                continue
            if norm(c["cita"]) not in textos[n]:
                self.err(c["donde"], f"la cita no aparece literal en {n}: «{c['cita'][:80]}…»")
        sin = sorted(n for n, t in textos.items() if t is None)
        if sin:
            self.avisos.append(f"citas sin comprobar: falta el texto de {', '.join(sin)} en {FUENTES_TXT}")


def main():
    exportar = None
    if "--exportar-citas" in sys.argv:
        exportar = sys.argv[sys.argv.index("--exportar-citas") + 1]
    temas = sorted(glob.glob(os.path.join(WEB, "socratico", "t[0-9]*")))
    if not temas:
        sys.exit("No hay temas en socratico/")
    fallos, todas = 0, []
    for c in temas:
        t = Tema(c)
        cuenta = t.validar()
        t.comprobar_citas()
        todas += t.citas
        print(f"{os.path.basename(c)}: {cuenta['subdestrezas']} subdestrezas, {cuenta['ideas']} ideas, "
              f"{cuenta['pasos']} pasos de escalera, {cuenta['preguntas']} preguntas")
        for a in t.avisos:
            print("  aviso:", a)
        for e in t.errores:
            print("  ERROR:", e)
        fallos += len(t.errores)
    if exportar:
        json.dump(todas, open(exportar, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"{len(todas)} citas escritas en {exportar}")
    if fallos:
        sys.exit(f"{fallos} errores")
    print("Todo correcto.")


if __name__ == "__main__":
    main()
