#!/usr/bin/env python3
"""Pruebas del validador de bancos (tools/build_data.py). Uso: python3 pruebas/banco/prueba_validador.py"""
import copy, os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
import build_data as b

BASE = {
    "id": "x-0001", "materia": 11, "enunciado": "¿…?", "opciones": {"a": "1", "b": "2", "c": "3", "d": "4"}, "correcta": "c",
    "fuente": {"tipo": "norma", "norma": "LAP", "articulo": "8.1", "url": "https://www.boe.es/buscar/act.php?id=BOE-A-2002-22188#a8", "cita": "texto"},
    "estado": "verificada",
}


def con(**cambios):
    p = copy.deepcopy(BASE)
    for k, v in cambios.items():
        if v is None:
            p.pop(k, None)
        else:
            p[k] = v
    return p


CASOS = [
    ("pregunta base", con(), True),
    ("tres opciones", con(opciones={"a": "1", "b": "2", "c": "3"}), False),
    ("cinco opciones", con(opciones={"a": "1", "b": "2", "c": "3", "d": "4", "e": "5"}), False),
    ("opción vacía", con(opciones={"a": "1", "b": "2", "c": "3", "d": " "}), False),
    ("correcta fuera de las opciones", con(correcta="e"), False),
    ("tema 31", con(materia=31), False),
    ("tema 0", con(materia=0), False),
    ("sin tema", con(materia=None), False),
    ("estado pendiente", con(estado="pendiente_revision"), False),
    ("norma desconocida", con(fuente=dict(BASE["fuente"], norma="RGC")), False),
    ("norma sin cita", con(fuente={k: v for k, v in BASE["fuente"].items() if k != "cita"}), False),
    ("norma con url ajena", con(fuente=dict(BASE["fuente"], url="https://es.wikipedia.org/wiki/X")), False),
    ("norma del BOC", con(fuente=dict(BASE["fuente"], norma="LOSCAN", url="https://boc.cantabria.es/boces/verAnuncioAction.do?idAnuBlob=1")), True),
    ("fuente sin tipo se entiende norma", con(fuente={k: v for k, v in BASE["fuente"].items() if k != "tipo"}), True),
    ("examen oficial", con(fuente={"tipo": "examen"}, oficial={"examen": "scs-2026", "numero": 150, "reserva": False}), True),
    ("examen sin campo oficial", con(fuente={"tipo": "examen"}), False),
    ("examen desconocido", con(fuente={"tipo": "examen"}, oficial={"examen": "sas-2020", "numero": 1}), False),
    ("número fuera del examen", con(fuente={"tipo": "examen"}, oficial={"examen": "scs-2024", "numero": 101}), False),
    ("reserva 10", con(fuente={"tipo": "examen"}, oficial={"examen": "scs-2024", "numero": 10, "reserva": True}), True),
    ("reserva 11", con(fuente={"tipo": "examen"}, oficial={"examen": "scs-2024", "numero": 11, "reserva": True}), False),
    ("oficial con fuente de norma", con(oficial={"examen": "scs-2023", "numero": 5}), True),
    ("guía oficial", con(fuente={"tipo": "guia", "titulo": "Estrategia de Seguridad del Paciente", "organismo": "Ministerio de Sanidad", "fecha": "2015",
                                 "url": "https://seguridaddelpaciente.sanidad.gob.es/x.pdf"}), True),
    ("guía sin fecha", con(fuente={"tipo": "guia", "titulo": "T", "organismo": "O", "url": "https://www.insst.es/x"}), False),
    ("guía de web no oficial", con(fuente={"tipo": "guia", "titulo": "T", "organismo": "O", "fecha": "2020", "url": "https://sanidad.gob.es.ejemplo.com/x"}), False),
    ("contenido propio", con(fuente={"tipo": "propio", "referencia": "Técnicas básicas de enfermería, McGraw-Hill, p. 120"}), True),
    ("propio sin referencia", con(fuente={"tipo": "propio"}), False),
    ("propio con url", con(fuente={"tipo": "propio", "referencia": "Libro", "url": "https://www.boe.es/x"}), False),
    ("tipo de fuente inventado", con(fuente={"tipo": "blog", "url": "https://x"}), False),
    ("subdestreza e ideas", con(subdestreza="t11-consentimiento", ideas={"a": "t11-idea-1", "b": "t11-idea-2"}), True),
    ("idea en la opción correcta", con(ideas={"c": "t11-idea-1"}), False),
    ("subdestreza con mayúsculas", con(subdestreza="T11 Consentimiento"), False),
]

fallos = 0
for nombre, p, debe_valer in CASOS:
    motivo = b.validar(p, set(), ".")
    if (motivo is None) != debe_valer:
        fallos += 1
        print(f"FALLO {nombre}: se esperaba {'válida' if debe_valer else 'rechazada'} y el validador dice {motivo!r}")
if b.validar(con(), {"x-0001"}, ".") != "id repetido":
    fallos += 1
    print("FALLO id repetido")
print(f"{len(CASOS) + 1} casos, {fallos} fallos")
sys.exit(1 if fallos else 0)
