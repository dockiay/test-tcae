#!/usr/bin/env python3
"""Pruebas de lo que tools/build_data.py comprueba y publica del tutor socrático.
Uso: python3 pruebas/banco/prueba_tutor.py"""
import json, os, shutil, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(os.path.dirname(AQUI))
sys.path.insert(0, os.path.join(WEB, "tools"))
import build_data as bd

TEMA = {"tema": 1, "titulo": "Tema de prueba", "subdestrezas": [{"id": "t1-uno", "nombre": "Uno"}],
        "ideas": [{"id": "t1-idea", "subdestreza": "t1-uno", "creencia": "c", "escalera": [], "leccion": {"texto": "x"}}]}
P = {"id": "x-1", "materia": 1, "enunciado": "¿?", "opciones": {"a": "1", "b": "2", "c": "3", "d": "4"}, "correcta": "a",
     "fuente": {"tipo": "propio", "referencia": "Manual, p. 1"}, "estado": "verificada"}
fallos = n = 0
def caso(nombre, real, esperado):
    global fallos, n
    n += 1
    bien = (real is None) if esperado is None else (real is not None and esperado in real)
    if not bien:
        fallos += 1
    print(("ok   " if bien else "MAL  ") + nombre + ("" if bien else f": {real!r}"))

temas = {1: TEMA}
caso("sin subdestreza ni ideas no hay nada que comprobar", bd.validar_tutor(P, temas), None)
caso("subdestreza e idea de la ficha", bd.validar_tutor(dict(P, subdestreza="t1-uno", ideas={"b": "t1-idea"}), temas), None)
caso("subdestreza que no está en la ficha", bd.validar_tutor(dict(P, subdestreza="t1-otra"), temas), "subdestreza t1-otra")
caso("idea que no está en la ficha", bd.validar_tutor(dict(P, ideas={"b": "t1-nada"}), temas), "idea t1-nada")
caso("tema sin ficha: no se comprueba", bd.validar_tutor(dict(P, materia=2, subdestreza="t2-x"), temas), None)

# De punta a punta en una copia: etiquetas sobre un banco, ficheros publicados y etiqueta huérfana.
tmp = tempfile.mkdtemp()
try:
    for d in ("tools", "preguntas", "data"):
        os.makedirs(os.path.join(tmp, d))
    for f in ("build_data.py", "lecciones.py"):
        shutil.copy(os.path.join(WEB, "tools", f), os.path.join(tmp, "tools", f))
    json.dump({"version": 2, "preguntas": [P]}, open(os.path.join(tmp, "preguntas", "banco-x.json"), "w"))
    os.makedirs(os.path.join(tmp, "socratico", "t01"))
    json.dump(TEMA, open(os.path.join(tmp, "socratico", "t01", "tema.json"), "w"))
    def construir(etiquetas):
        json.dump({"version": 1, "etiquetas": etiquetas}, open(os.path.join(tmp, "socratico", "t01", "etiquetas.json"), "w"))
        r = subprocess.run([sys.executable, os.path.join(tmp, "tools", "build_data.py")], capture_output=True, text=True)
        return r.returncode, r.stdout + r.stderr
    cod, out = construir({"x-1": {"subdestreza": "t1-uno", "ideas": {"b": "t1-idea"}}})
    js = open(os.path.join(tmp, "data", "preguntas.js"), encoding="utf-8").read()
    caso("la etiqueta se aplica a la pregunta del banco", js if cod == 0 else None, '"subdestreza": "t1-uno"')
    caso("se publica el índice del tutor", open(os.path.join(tmp, "data", "socratico.js"), encoding="utf-8").read(), '"t1-uno"')
    caso("se publica el contenido del tema", open(os.path.join(tmp, "data", "socratico", "t01.js"), encoding="utf-8").read(), '"t1-idea"')
    cod, out = construir({"x-1": {"subdestreza": "t1-uno", "ideas": {"a": "t1-idea"}}})
    caso("una idea en la opción correcta se rechaza", out if cod else None, "x-1")
    cod, out = construir({"no-existe": {"subdestreza": "t1-uno"}})
    caso("una etiqueta para una pregunta que no existe da error", out if cod else None, "no-existe")
finally:
    shutil.rmtree(tmp)
print(f"{n} casos, {fallos} fallos")
sys.exit(1 if fallos else 0)
