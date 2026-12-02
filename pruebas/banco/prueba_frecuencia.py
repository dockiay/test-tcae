#!/usr/bin/env python3
"""Pruebas del análisis de lo que más cae (tools/frecuencia.py) sobre el banco oficial del repositorio.
Uso: python3 pruebas/banco/prueba_frecuencia.py"""
import os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(os.path.dirname(AQUI))
sys.path.insert(0, os.path.join(WEB, "tools"))
import frecuencia as F

fallos = n = 0
def caso(nombre, bien, detalle=""):
    global fallos, n
    n += 1
    if not bien:
        fallos += 1
    print(("ok   " if bien else "MAL  ") + nombre + ("" if bien or not detalle else f": {detalle}"))

d, problemas = F.analizar()
banco = d["banco"]
caso("toda pregunta oficial está en un concepto y solo en uno", not problemas, "; ".join(problemas[:5]))
caso("los conceptos reúnen exactamente las preguntas oficiales", sorted(q for c in d["conceptos"] for q in c["preguntas"]) == sorted(banco))
caso("ningún concepto mezcla menos exámenes de los que dicen sus preguntas",
     all(c["examenes"] == sorted({banco[q]["oficial"]["examen"] for q in c["preguntas"]}) for c in d["conceptos"]))
caso("hay peso para los 30 temas", sorted(d["temas"]) == list(range(1, 31)))
caso("las cuotas medias suman 100 %", abs(sum(t["cuota"] for t in d["temas"].values()) - 100) < 1, str(sum(t["cuota"] for t in d["temas"].values())))
caso("los puestos van del 1 al 30 sin repetir", sorted(t["puesto"] for t in d["temas"].values()) == list(range(1, 31)))
caso("el tema con más cuota es el puesto 1", max(d["temas"].values(), key=lambda t: t["cuota"])["puesto"] == 1)
caso("las caídas por tema suman el tamaño de cada examen",
     [sum(t["caidas"][i] for t in d["temas"].values()) for i in range(len(d["examenes"]))] == [d["tamanos"][e] for e in d["examenes"]])
caso("una pregunta repetida une dos exámenes distintos",
     all(banco[r["a"]]["oficial"]["examen"] != banco[r["b"]]["oficial"]["examen"] for r in d["repetidas"]))
caso("normal() quita tildes, mayúsculas y signos", F.normal("¿Cuál  es la Posición de Fowler?") == "cual es la posicion de fowler")
caso("«todas son correctas» no cuenta como respuesta concreta", bool(F.GENERICA.search(F.normal("Todas las respuestas son correctas."))))
web, _ = F.datos_web()
caso("lo que va a la web lleva temas, conceptos y cuánto se repite cada examen",
     set(web) >= {"examenes", "temas", "conceptos", "repeticion", "preguntas"} and all(e in d["examenes"] for e in web["repeticion"]))
print(f"{n} casos, {fallos} fallos")
sys.exit(1 if fallos else 0)
