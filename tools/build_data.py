#!/usr/bin/env python3
"""Genera data/preguntas.js a partir de los bancos de preguntas verificadas.

Uso:  python3 tools/build_data.py [carpeta_de_bancos]
Por defecto lee preguntas/banco-*.json junto a la web (o ../preguntas/ si no existe).
El formato completo está en preguntas/formato-preguntas.md.

Solo entra una pregunta si:
  - estado == "verificada" (las de estado "anulada" se aplazan sin dar error; las "desactualizadas"
    se validan igual y van a la lista aparte window.BANCO.desactualizadas, que la práctica no usa)
  - tiene 4 opciones (a, b, c, d) y "correcta" es una de ellas
  - trae su tema del temario en el campo "materia" (1-30, Anexo I de la Orden SAL/55/2023)
  - su fuente está completa según su tipo (norma, examen, guia o propio)
  - si sale de un examen oficial, "oficial" dice de cuál y qué número de pregunta
  - su id no está repetido
Las que no cumplen se listan y NO se publican. Si alguna falla, el script termina con código 1
(salvo --permitir-descartes), para que nada dudoso llegue a la web sin que nadie lo vea.
"""
import datetime, glob, json, os, re, shutil, sys

LETRAS = ["a", "b", "c", "d"]
TEMAS = 30

# Normas admitidas en fuente.norma (tipo "norma"). Son las que cita el temario.
NORMAS = {
    "CE": "Constitución Española",
    "EAC": "Estatuto de Autonomía para Cantabria (LO 8/1981)",
    "LGS": "Ley 14/1986, General de Sanidad",
    "LOSCAN": "Ley de Cantabria 7/2002, de Ordenación Sanitaria",
    "EM": "Estatuto Marco del personal estatutario (Ley 55/2003)",
    "LPECAN": "Ley de Cantabria 9/2010, de personal estatutario",
    "LOI": "LO 3/2007, para la igualdad efectiva de mujeres y hombres",
    "LSCS": "Ley de Cantabria 10/2001, de creación del Servicio Cántabro de Salud",
    "DMAPA": "Decreto 27/2011, mapa sanitario de Cantabria",
    "LPRL": "Ley 31/1995, de Prevención de Riesgos Laborales",
    "AMSL": "Acuerdo Marco de salud laboral del Servicio Cántabro de Salud",
    "LAP": "Ley 41/2002, de autonomía del paciente",
    "LVGCAN": "Ley de Cantabria 13/2007, contra la violencia de género",
}
# Exámenes oficiales del Servicio Cántabro de Salud con plantilla definitiva publicada.
EXAMENES = {
    "scs-2023": {"nombre": "Examen oficial SCS 2023", "orden": "SAN/43/2021", "preguntas": 150, "reservas": 10},
    "scs-2024": {"nombre": "Examen oficial SCS 2024 (estabilización)", "orden": "SAN/77/2022", "preguntas": 100, "reservas": 10},
    "scs-2026": {"nombre": "Examen oficial SCS 2026", "orden": "SAL/55/2023", "preguntas": 150, "reservas": 10, "minutos": 185},
}
# Webs admitidas en fuente.url: boletines para las normas y organismos públicos para las guías.
URL_NORMA = re.compile(r"^https://(www\.boe\.es|boc\.cantabria\.es)/")
URL_OFICIAL = re.compile(r"^https://([a-z0-9-]+\.)*(boe\.es|boc\.cantabria\.es|sanidad\.gob\.es|insst\.es|aemps\.gob\.es|aesan\.gob\.es"
                         r"|miteco\.gob\.es|scsalud\.es|saludcantabria\.es|cantabria\.es|who\.int|cdc\.gov)/")
ID_CORTO = re.compile(r"^[a-z0-9][a-z0-9-]{1,59}$")

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    permitir = "--permitir-descartes" in sys.argv
    aqui = os.path.dirname(os.path.abspath(__file__))
    web = os.path.dirname(aqui)
    if args:
        carpeta = args[0]
    elif os.path.isdir(os.path.join(web, "preguntas")):
        carpeta = os.path.join(web, "preguntas")
    else:
        carpeta = os.path.join(web, "..", "preguntas")
    ficheros = sorted(glob.glob(os.path.join(carpeta, "banco-*.json")))
    if not ficheros:
        sys.exit(f"No hay ficheros banco-*.json en {carpeta}")

    # Copia las imágenes preparadas (imagenes/ o ../imagenes/) a img/.
    origen_img = os.path.join(web, "imagenes")
    if not os.path.isdir(origen_img):
        origen_img = os.path.join(web, "..", "imagenes")
    if os.path.isdir(origen_img):
        for raiz, _, nombres in os.walk(origen_img):
            for nombre in nombres:
                if nombre.lower().endswith((".svg", ".png", ".webp", ".jpg", ".jpeg")):
                    rel = os.path.relpath(os.path.join(raiz, nombre), origen_img)
                    os.makedirs(os.path.dirname(os.path.join(web, "img", rel)), exist_ok=True)
                    shutil.copyfile(os.path.join(raiz, nombre), os.path.join(web, "img", rel))

    # Lecciones al fallar (preguntas/lecciones/*.json): solo se publican si la pregunta no ha
    # cambiado desde que se escribieron (misma huella). Ver tools/lecciones.py.
    sys.path.insert(0, aqui)
    import lecciones as lec
    lecs = lec.cargar() if os.path.isdir(os.path.join(carpeta, "lecciones")) else {}
    desfasadas = []

    preguntas, desactualizadas, normas, descartes, aplazadas, ids = [], [], {}, [], [], set()
    for f in ficheros:
        d = json.load(open(f, encoding="utf-8"))
        for k, v in d.get("normativa_consultada", {}).items():
            normas[k] = dict({"nombre": NORMAS.get(k, k)}, **v)
        for p in d.get("preguntas", []):
            pid = p.get("id", "?")
            img = p.get("imagen")
            if isinstance(img, dict) and img.get("pendiente") is not None:
                aplazadas.append(f"{os.path.basename(f)} {pid}: imagen pendiente")
                continue
            if p.get("estado") == "anulada":
                aplazadas.append(f"{os.path.basename(f)} {pid}: anulada por el tribunal")
                continue
            fallo = validar(p, ids, web)
            if fallo:
                descartes.append(f"{os.path.basename(f)} {pid}: {fallo}")
                continue
            ids.add(pid)
            materia = p["materia"]
            # Las desactualizadas (oficiales que ya no valen por un cambio de norma o de criterio) van en
            # una lista aparte: no salen en práctica, pero el examen oficial las enseña en su sitio.
            lista = desactualizadas if p["estado"] == "desactualizada" else preguntas
            lista.append({
                "id": pid, "tema": p.get("tema", ""), "subtema": p.get("subtema", ""), "materia": materia,
                "enunciado": p["enunciado"], "opciones": p["opciones"], "correcta": p["correcta"],
                "explicacion": p.get("explicacion", ""), "fuente": p["fuente"],
                "imagen": p.get("imagen"), "verificado_el": p.get("verificado_el", ""),
            })
            for k in ("oficial", "subdestreza", "ideas", "vigencia"):
                if p.get(k):
                    lista[-1][k] = p[k]
            if lista is desactualizadas:
                continue
            l = lecs.get(pid)
            if l and l.get("huella") == lec.huella(p) and not lec.problemas(l, p, comprobar_citas=False):
                preguntas[-1]["leccion"] = lec.para_web(l)
            elif l:
                desfasadas.append(pid)

    for x in aplazadas:
        print("APLAZADA", x)
    for x in descartes:
        print("DESCARTADA", x)
    if desfasadas:
        print(f"LECCIONES SIN PUBLICAR (pregunta cambiada o lección con fallos; ver tools/lecciones.py): {', '.join(desfasadas)}")
    salida = {
        "generado": datetime.date.today().isoformat(),
        "normativa": normas,
        "normas": NORMAS,
        "examenes": EXAMENES,
        "preguntas": preguntas,
        "desactualizadas": desactualizadas,
    }
    destino = os.path.join(web, "data", "preguntas.js")
    with open(destino, "w", encoding="utf-8") as o:
        o.write("// Generado por tools/build_data.py. No editar a mano.\n")
        o.write("window.BANCO = ")
        json.dump(salida, o, ensure_ascii=False, indent=1)
        o.write(";\n")
    print(f"{len(preguntas)} preguntas publicadas en {destino}; {len(desactualizadas)} desactualizadas; {len(aplazadas)} aplazadas (imagen pendiente o anuladas); {len(descartes)} descartadas; {sum(1 for q in preguntas if "leccion" in q)} con lección.")
    if descartes and not permitir:
        sys.exit(1)

def validar_fuente(p):
    f = p.get("fuente")
    if not isinstance(f, dict):
        return "sin fuente"
    tipo = f.get("tipo", "norma")
    lleno = lambda k: bool(str(f.get(k) or "").strip())
    if tipo == "norma":
        for k in ("norma", "articulo", "url", "cita"):
            if not lleno(k):
                return f"fuente sin {k}"
        if f["norma"] not in NORMAS:
            return f"norma desconocida {f['norma']}"
        if not URL_NORMA.match(f["url"]):
            return "url de la norma fuera del BOE o el BOC"
    elif tipo == "examen":
        if not p.get("oficial"):
            return "fuente de tipo examen sin el campo oficial"
        if lleno("url") and not URL_OFICIAL.match(f["url"]):
            return "url de fuente fuera de las webs oficiales admitidas"
    elif tipo == "guia":
        for k in ("titulo", "organismo", "fecha", "url"):
            if not lleno(k):
                return f"fuente sin {k}"
        if not URL_OFICIAL.match(f["url"]):
            return "url de fuente fuera de las webs oficiales admitidas"
    elif tipo == "propio":
        if not lleno("referencia"):
            return "fuente propia sin referencia (libro y página con que se verificó)"
        if lleno("url"):
            return "una fuente propia no lleva url"
    else:
        return f"tipo de fuente desconocido {tipo!r}"
    return None


def validar_oficial(p):
    o = p.get("oficial")
    if o is None:
        return None
    if not isinstance(o, dict) or o.get("examen") not in EXAMENES:
        return f"examen oficial desconocido {o.get('examen') if isinstance(o, dict) else o!r}"
    ex, n, reserva = EXAMENES[o["examen"]], o.get("numero"), bool(o.get("reserva"))
    tope = ex["reservas"] if reserva else ex["preguntas"]
    if not (isinstance(n, int) and 1 <= n <= tope):
        return f"número de pregunta oficial fuera de 1-{tope}"
    return None


def validar(p, ids, web):
    if p.get("estado") not in ("verificada", "desactualizada"):
        return f"estado {p.get('estado')!r}"
    if p["estado"] == "desactualizada":
        v = p.get("vigencia")
        if not (isinstance(v, dict) and str(v.get("motivo") or "").strip()):
            return "desactualizada sin vigencia.motivo"
    if p.get("id") in ids:
        return "id repetido"
    if not str(p.get("enunciado", "")).strip():
        return "sin enunciado"
    op = p.get("opciones") or {}
    if sorted(op.keys()) != LETRAS or not all(str(v).strip() for v in op.values()):
        return "opciones incompletas (deben ser a, b, c y d)"
    if p.get("correcta") not in op:
        return "correcta no válida"
    m = p.get("materia")
    if not (isinstance(m, int) and not isinstance(m, bool) and 1 <= m <= TEMAS):
        return f"materia (número de tema) fuera de 1-{TEMAS}"
    fallo = validar_fuente(p) or validar_oficial(p)
    if fallo:
        return fallo
    sub = p.get("subdestreza")
    if sub is not None and not (isinstance(sub, str) and ID_CORTO.match(sub)):
        return "subdestreza con formato no válido"
    ideas = p.get("ideas")
    if ideas is not None:
        falsas = [k for k in LETRAS if k != p["correcta"]]
        if not isinstance(ideas, dict) or any(k not in falsas for k in ideas):
            return "ideas debe asignar ideas equivocadas solo a las opciones falsas"
        if any(not (isinstance(v, str) and ID_CORTO.match(v)) for v in ideas.values()):
            return "idea equivocada con formato no válido"
    img = p.get("imagen")
    if img is not None and not (isinstance(img, dict) and img.get("src") and img.get("alt")):
        return "imagen sin src o alt"
    if img is not None and not os.path.isfile(os.path.join(web, img["src"])):
        return f"no existe el fichero de imagen {img['src']}"
    return None


if __name__ == "__main__":
    main()
