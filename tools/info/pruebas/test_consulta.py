"""Pruebas de B4: el índice por niveles, la consulta por entidad, el registro de sesiones y cerrar.

    python3 -m unittest discover -s tools/info/pruebas

Regla: una prueba no se rompe porque entre una fuente nueva. Ninguna lleva escrito a mano un número
que dependa de cuántas fuentes hay (fuentes, tramos o tandas del repo, tramos que mencionan una
entidad, entidades con algún tramo). Lo esperado se calcula por otro camino que el de lo probado, o
la prueba se fija a una fuente concreta que no cambia (las notas oficiales: 1.816 tramos, 28 tandas).
Lo vigila test_tramos.SinCuentasDelRepo.
"""
import functools
import json
import os
import re
import shlex
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import comprobar as C  # noqa: E402
import llamadas_por_tope  # noqa: E402
import consulta as Q  # noqa: E402
import entidades as E  # noqa: E402
import tramos as T  # noqa: E402

OFICIAL = "investigacion/1.0/notas-1.0.0-oficial.txt"
BORRADOR = "investigacion/1.0/notas-1.0.0-poe2db.txt"
DURACION, DURACION_VIEJA = "63969f2695a9", "1b903a9d871b"  # la duración base del veneno: 4 s en la oficial, 3 s en el borrador
VENENO = "e01907"  # su entidad; los Sigue: la llaman por su id
SNIPE, UNA_DE_SNIPE = "e03850", "13676bc2fa4f"  # una skill de pocos tramos y su línea de las notas oficiales
ATAQUE = "e01817"  # la entidad con más tramos: su lista no cabe en una página
SIGILO = "e01935"  # Stealth: la nombra esa línea de Snipe
PIE = re.compile(r"\nservidos (\d+) de (\d+) [^\n]*\nSigue: ([^\n]+)\n\Z")


@functools.lru_cache(maxsize=None)
def _menciones_vigentes():
    """Las menciones de entidades.py en la revisión más nueva de cada familia: el camino que no pasa por la consulta."""
    vigentes = {f["ruta"] for f, _ in C._vigentes(T.RAIZ)[0]}
    return [(f, l, ms) for f, l, ms in E.menciones_del_repo() if f["ruta"] in vigentes]


@functools.lru_cache(maxsize=None)
def claves_de(id):
    """Las claves de los tramos que mencionan una entidad, en el orden del manifiesto y del archivo. Lo que
    la consulta diga de cuántos son se compara con esto, no con un número escrito a mano."""
    return tuple(t.clave for _, l, ms in _menciones_vigentes() for t in l.tramos if id in ms[t.clave])


def cuantos(id):
    return len(claves_de(id))


class ConSesiones(unittest.TestCase):
    """Cada prueba tiene su carpeta de registro; nada se escribe en el repo."""
    raiz = T.RAIZ

    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.carpeta = Path(carpeta.name)
        self.r = C.Recorrido(self.raiz, self.carpeta)

    def lanzar(self, *args):
        """(texto, N, M, argumentos del Sigue:) de una llamada."""
        return self.r.lanzar(list(args))

    def sesion(self, *args):
        """Una sesión nueva en la que se ha lanzado esa orden: (su id, el texto)."""
        texto, _, _, sigue = self.lanzar(*args)
        return sigue[sigue.index("--sesion") + 1], texto

    def cerrar(self, sesion, respuesta):
        return C._cierre(self.r, sesion, respuesta)[0]

    def tearDown(self):
        self.assertEqual(self.r.fallos, [])


class Puerta(ConSesiones):
    def test_sin_argumentos_ensena_las_carpetas_la_version_vigente_y_por_donde_se_empieza(self):
        texto, n, m, sigue = self.lanzar()
        fuentes = T.cargar_json(T.RAIZ / "manifiesto.json")["fuentes"]
        tramos = {f["ruta"]: len(l.tramos) for f, l in T.leer_repo()}
        carpetas = list(dict.fromkeys(f["ruta"].rsplit("/", 1)[0] + "/" for f in fuentes))
        self.assertEqual((n, m), (len(carpetas), len(carpetas)))
        for carpeta in carpetas:
            suyas = [f["ruta"] for f in fuentes if f["ruta"].rsplit("/", 1)[0] + "/" == carpeta]
            fila = re.search(rf"\n{re.escape(carpeta)}  (\d+) fuentes, (\d+) tramos, ([^\n]+)  → cabeceras {re.escape(carpeta)}\n", texto)
            self.assertEqual((int(fila.group(1)), int(fila.group(2))), (len(suyas), sum(tramos[r] for r in suyas)), carpeta)
            self.assertEqual(sum(int(x) for x in re.findall(r"(\d+) de \[", fila.group(3))), len(suyas), carpeta)
        self.assertRegex(texto, r"\ntranscripts/  [^\n]* de \[1\.0\.0\], \d+ de \[juego \?\], \d+ de \[0\.5\.5: no es la vigente\]  → cabeceras transcripts/\n")
        self.assertIn("Versión vigente del juego: 1.0.0 ", texto)
        self.assertIn("¿Preguntas por una cosa con nombre?   python3 tools/info/consulta.py entidad <nombre> ", texto)
        self.assertIn("¿Quieres ver qué trae una fuente?     python3 tools/info/consulta.py cabeceras <carpeta/ o ruta> ", texto)
        for orden in ("cabeceras", "tramos", "entidad", "cerrar"):
            self.assertIn(f"python3 tools/info/consulta.py {orden} ", texto)
        self.assertEqual(sigue[:1], ["entidad"])  # el Sigue: de la puerta lleva a qué entidades hay
        self.assertLess(len(texto.encode()), 2500)
        for oculto in ("--raiz", "INFO_SESIONES"):
            self.assertNotIn(oculto, texto)

    def test_cada_carpeta_ensena_sus_fuentes_con_familia_version_y_revision(self):
        fuentes = T.cargar_json(T.RAIZ / "manifiesto.json")["fuentes"]
        todo = "\n".join(t for c in ("investigacion/1.0/", "investigacion/pob/", "investigacion/poe2db/", "transcripts/") for t in self.r.seguir(["cabeceras", c])[0])
        for f in fuentes:
            self.assertIn(f"\n{f['ruta']} [", todo)
            self.assertIn(f" {f['familia']}, {f['revision']}, {f['fecha']}, ", todo)
        self.assertIn(f"{BORRADOR} [1.0.0] notas-de-parche-1.0.0, borrador-poe2db, 2026-12-07, 978 tramos «Update cookie preferences» · revisión vieja: solo sale como «antes» de {OFICIAL}", todo)
        self.assertIn("[0.5.5: no es la vigente]", todo)
        self.assertEqual(self.lanzar("cabeceras", "no/hay/")[3], [])

    def test_entidad_sin_nombre_ensena_que_entidades_hay(self):
        textos, n, m, _ = self.r.seguir(["entidad"])
        con_tramo = {i for _, _, ms in _menciones_vigentes() for m in ms.values() for i in m}
        self.assertEqual((n, m), (len(con_tramo), len(con_tramo)))
        self.assertIn(f"\n{ATAQUE} mecanica «Attack», «Attacks»: {cuantos(ATAQUE)} tramos\n", textos[0])

    def test_la_orden_de_consola_y_sus_sigue_funcionan_lanzados_tal_cual(self):
        entorno = dict(os.environ, INFO_SESIONES=str(self.carpeta))
        orden, sesiones = "python3 tools/info/consulta.py", set()
        for _ in range(4):  # la puerta y tres páginas del índice de entidades
            p = subprocess.run(orden, shell=True, cwd=T.RAIZ, env=entorno, capture_output=True, text=True)
            self.assertEqual(p.returncode, 0, p.stderr)
            self.assertLessEqual(len(p.stdout.encode()), Q.TOPE)
            m = PIE.search(p.stdout)
            self.assertTrue(m, p.stdout[-300:])
            orden = m.group(3)
            sesiones.add(shlex.split(orden)[shlex.split(orden).index("--sesion") + 1])
        self.assertEqual(len(sesiones), 1)
        self.assertIn("entidad --desde ", orden)
        self.assertEqual(len(Q.Sesion(self.carpeta, sesiones.pop()).registros()), 4)

    def test_la_ayuda_no_ensena_la_fontaneria_de_pruebas_como_orden(self):
        uso = Q.__doc__.split("Nada se guarda")[0]
        self.assertNotIn("--raiz", uso)
        self.assertNotIn("INFO_SESIONES", uso)

    def test_claude_md_nombra_la_orden_en_una_linea(self):
        lineas = [l for l in (T.RAIZ / "CLAUDE.md").read_text(encoding="utf-8").split("\n") if "tools/info/consulta.py" in l]
        self.assertEqual(len(lineas), 1)
        self.assertTrue(lineas[0].startswith("- "))

    def test_el_registro_de_una_sesion_caduca_al_abrir_otra(self):
        vieja, _ = self.sesion()
        (self.carpeta / f"{vieja}.respuesta.md").write_text("x", encoding="utf-8")
        hace = (Q.CADUCA_DIAS + 1) * 86400
        for p in self.carpeta.iterdir():
            os.utime(p, (p.stat().st_mtime - hace,) * 2)
        (self.carpeta / "otra-cosa.txt").write_text("x", encoding="utf-8")
        os.utime(self.carpeta / "otra-cosa.txt", (0, 0))
        nueva, _ = self.sesion()
        self.assertEqual(sorted(p.name for p in self.carpeta.iterdir()), sorted([f"{nueva}.jsonl", "otra-cosa.txt"]))


class Mal(ConSesiones):
    """Defecto 1: una orden mal escrita no sirve nada, no se apunta y no estropea la sesión."""

    def test_un_desde_mal_escrito_no_mata_la_sesion(self):
        sesion, _ = self.sesion("tramos", DURACION)
        for mala in ("abc", "-1", "0.7", "5.", "1e3", "9" * 40, "0.1"):
            texto, codigo = Q.responder(["tramos", DURACION, "--desde", mala, "--sesion", sesion], sesiones=self.carpeta)
            self.assertEqual(codigo, 2, mala)
            self.assertRegex(texto, rf"no señala nada de esta lista.*\nservidos 0 de 0 tramos\nSigue: python3 tools/info/consulta\.py tramos {DURACION} --sesion {sesion}\n\Z")
        self.assertEqual(len(Q.Sesion(self.carpeta, sesion).registros()), 1)
        self.assertIn("ACEPTADA", self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION}).\n"))

    def test_ordenes_que_no_existen_y_argumentos_enormes_dicen_como_seguir_y_no_se_apuntan(self):
        sesion, _ = self.sesion()
        for args in (["inventar"], ["cabeceras", "no/existe.txt"], ["tramos", "0123456789ab"], ["entidad", "Zzzqqq"], ["tramos", "x" * 5000], ["entidad", "y" * 5000], ["cabeceras", "z" * 5000], ["cabeceras"]):
            texto, codigo = Q.responder(args + ["--sesion", sesion], sesiones=self.carpeta)
            self.assertEqual(codigo, 2, args[:1])
            self.assertLess(len(texto.encode()), 2000)
            self.assertRegex(texto, r"\nservidos 0 de 0 tramos\nSigue: python3 tools/info/consulta\.py[^\n]*\n\Z")
            self.assertNotIn("Traceback", texto)
        self.assertEqual(len(Q.Sesion(self.carpeta, sesion).registros()), 1)

    def test_una_sesion_inventada_no_vale_y_no_crea_nada(self):
        for mala in ("s00000000", "../../etc", "s" * 5000):
            texto, codigo = Q.responder(["entidad", VENENO, "--sesion", mala], sesiones=self.carpeta)
            self.assertEqual(codigo, 2)
            self.assertIn("no tiene registro", texto)
            self.assertLess(len(texto.encode()), 600)
        self.assertEqual(list(self.carpeta.iterdir()), [])

    def test_cerrar_no_revienta_con_basura_en_el_registro_ni_en_la_respuesta(self):
        sesion, _ = self.sesion("tramos", DURACION)
        ruta = self.carpeta / f"{sesion}.jsonl"
        bueno = ruta.read_text(encoding="utf-8")
        for basura in ("no es json\n", "[]\n", "{}\n", '{"n": 2, "orden": ["tramos", "x", "--desde", "abc"], "claves": []}\n', '{"n": 2, "orden": ["tramos", "' + "x" * 5000 + '"], "claves": []}\n', '{"n": 2, "orden": ["--desde"], "claves": []}\n', "\x00\xff\n"):
            ruta.write_text(bueno + basura, encoding="utf-8", errors="replace")
            texto = self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION}).\n")
            self.assertRegex(texto, r"\nRECHAZADA: (al registro de la sesión le faltan llamadas o le sobran líneas|el registro de la sesión no cuadra)", basura[:20])
            self.assertLess(len(texto.encode()), 1500)
        ruta.write_text(bueno, encoding="utf-8")
        (self.carpeta / f"{sesion}.respuesta.md").write_bytes(b"\xff\xfe tramo:" + DURACION.encode() + b" " + b"z" * 100000)
        self.assertIn("RECHAZADA", self.lanzar("cerrar", "--sesion", sesion)[0])  # una respuesta que no es texto no trae citas legibles
        self.assertIn("RECHAZADA", self.cerrar(sesion, "tramo:" + "f" * 5000 + " entidad:" + "e" * 5000 + " -> uso\n" * 300))


class Niveles(ConSesiones):
    def test_las_cabeceras_de_las_notas_oficiales_suman_sus_1816_tramos(self):
        textos, n, m, _ = self.r.seguir(["cabeceras", OFICIAL])
        filas = [int(x) for t in textos for x in C.FILA_DE_CABECERA.findall(t.split("\n", 3)[3])]
        self.assertEqual(sum(filas), 1816)
        self.assertEqual((n, m), (len(filas), len(filas)))
        self.assertEqual(m, 70 + 112 + 1)  # títulos, fichas y la tanda de líneas sin cabecera
        self.assertIn("1816 tramos bajo 182 cabeceras", textos[0])

    def test_paginar_la_seccion_mayor_sirve_cada_tramo_suyo_una_vez(self):
        tramos = next(l.tramos for f, l in T.leer_repo() if f["ruta"] == OFICIAL)
        titulo = max((t for t in tramos if t.papel == "titulo"), key=lambda t: len(C._descendencia(tramos, t.clave)))
        esperadas = C._descendencia(tramos, titulo.clave)
        self.assertEqual(len(esperadas), 419)
        textos, n, m, sesion = self.r.seguir(["tramos", titulo.clave])
        self.assertGreater(len(textos), 2)
        self.assertEqual(self.r.servidas(sesion), esperadas)
        self.assertEqual((n, m), (419, 419))
        self.assertEqual([int(PIE.search(t).group(1)) for t in textos], sorted(int(PIE.search(t).group(1)) for t in textos))
        vistos = C.tramos_en(textos)
        self.assertEqual({c: vistos[c].split("\n")[0] for c in esperadas}, {t.clave: t.texto for t in tramos if t.clave in set(esperadas)})

    def test_las_lineas_que_no_mencionan_nada_quedan_a_la_vista_por_niveles(self):
        _, _, _, sesion = self.r.seguir(["tramos", OFICIAL])
        servidas = set(self.r.servidas(sesion))
        sin_entidad = [t.clave for f, l, ms in E.menciones_del_repo() if f["ruta"] == OFICIAL for t in l.tramos if not ms[t.clave]]
        self.assertGreater(len(sin_entidad), 200)
        self.assertLessEqual(set(sin_entidad), servidas)

    def test_cada_tramo_lleva_la_version_del_juego_de_su_fuente(self):
        self.assertRegex(self.lanzar("tramos", "transcripts/H6QoOBp_-CI.md")[0], r"\ntramo:[0-9a-f]{12} \[0\.5\.5: no es la vigente\] ")
        self.assertRegex(self.lanzar("tramos", "transcripts/IcQD8IF8Kcw.md")[0], r"\ntramo:[0-9a-f]{12} \[juego \?\] ")
        self.assertRegex(self.lanzar("tramos", OFICIAL)[0], r"\ntramo:[0-9a-f]{12} \[1\.0\.0\] ")

    def test_el_final_de_una_lista_dice_donde_se_escribe_la_respuesta_y_que_se_cita(self):
        texto, _, _, sigue = self.lanzar("tramos", DURACION)
        sesion = sigue[sigue.index("--sesion") + 1]
        self.assertIn("\nLista entera: no queda nada suyo por servir.\n", texto)
        self.assertIn(f"\nTu respuesta se escribe en {self.carpeta / (sesion + '.respuesta.md')}. Cita solo los tramos que apoyen lo que afirmas, cada uno con su marca (tramo:<clave>), y compruébala con la orden cerrar.\n", texto)
        self.assertNotIn("citando cada tramo", texto)

    def test_una_revision_vieja_no_se_sirve_ni_por_ruta_ni_por_clave(self):
        for orden in ("cabeceras", "tramos"):
            texto, n, m, sigue = self.lanzar(orden, BORRADOR)
            self.assertEqual((m, sigue[:2]), (0, [orden, OFICIAL]))
            self.assertNotIn("tramo:", texto)
        texto, n, m, sigue = self.lanzar("tramos", DURACION_VIEJA)
        self.assertIn(f"es de una revisión vieja (caducada: cambio en {OFICIAL}: sale 3; entra 4). El tramo vigente es tramo:{DURACION}", texto)
        self.assertEqual((m, sigue[:2]), (0, ["tramos", DURACION]))
        self.assertNotIn("3 seconds", texto)


class ConOtroTope(ConSesiones):
    """Con el tope de 16 KB ningún tramo de hoy va por partes; con uno de 4 KB, dos sí."""

    def setUp(self):
        super().setUp()
        original = Q.TOPE

        def reponer():
            Q.TOPE = original
            Q.indice.cache_clear()
        self.addCleanup(reponer)
        Q.TOPE = 4096
        Q.indice.cache_clear()
        self.largo = max((t for f, l in T.leer_repo() if f["ruta"] == "transcripts/1l_XWh5Weac.md" for t in l.tramos), key=lambda t: len(t.texto))

    def test_un_tramo_que_no_cabe_va_por_partes_y_no_cuenta_hasta_la_ultima(self):
        largo = self.largo
        self.assertGreater(len(largo.texto.encode()), 3000)
        texto, n, m, sigue = self.lanzar("tramos", largo.clave)
        self.assertIn(f"tramo:{largo.clave} [1.0.0] parte 1 de 2 (no cabe entero", texto)
        self.assertEqual((n, m), (0, 1))
        self.assertEqual(sigue[:4], ["tramos", largo.clave, "--desde", "0.1"])
        sesion = sigue[sigue.index("--sesion") + 1]
        textos = [texto]
        while sigue[:1] == ["tramos"]:
            self.assertEqual(self.r.servidas(sesion), [])
            self.assertIn("RECHAZADA", self.cerrar(sesion, f"Lo dice tramo:{largo.clave}.\n"))
            texto, n, m, sigue = self.lanzar(*sigue)
            textos.append(texto)
        self.assertIn("parte 2 de 2", texto)
        self.assertEqual((n, m), (1, 1))
        self.assertEqual(self.r.servidas(sesion), [largo.clave])
        self.assertEqual(C.tramos_en(textos)[largo.clave], largo.texto)
        self.assertTrue(all(len(t.encode()) <= 4096 for t in textos))
        self.assertIn("ACEPTADA", self.cerrar(sesion, f"Lo dice tramo:{largo.clave}.\n"))

    def test_la_ultima_parte_sola_no_cuenta_como_servido(self):
        """Defecto 2."""
        texto, n, m, sigue = self.lanzar("tramos", self.largo.clave, "--desde", "0.1")
        sesion = sigue[sigue.index("--sesion") + 1]
        self.assertIn("parte 2 de 2", texto)
        self.assertIn("no has pedido antes las anteriores en esta sesión: el tramo no cuenta como servido", texto)
        self.assertEqual((n, m, sigue[:4]), (0, 1, ["tramos", self.largo.clave, "--desde", "0"]))
        self.assertEqual(self.r.servidas(sesion), [])
        self.assertIn(f"- tramo:{self.largo.clave} no se te ha servido", self.cerrar(sesion, f"Lo dice tramo:{self.largo.clave}.\n"))
        otra, _ = self.sesion("tramos", self.largo.clave)  # la primera parte en otra sesión no vale para esta
        self.assertEqual(self.lanzar("tramos", self.largo.clave, "--desde", "0.1", "--sesion", sesion)[1:3], (0, 1))
        self.lanzar(*sigue)
        self.assertEqual(self.lanzar("tramos", self.largo.clave, "--desde", "0.1", "--sesion", sesion)[1:3], (1, 1))
        self.assertIn("ACEPTADA", self.cerrar(sesion, f"Lo dice tramo:{self.largo.clave}.\n"))


class Mecanica(unittest.TestCase):
    """La paginación, con listas escritas aquí."""

    def lista(self, textos):
        return Q.Lista(["tramos", "x"], "tramos", ["cabeza"], [], [Q.Item(f"{n:012x}", f"tramo:{n:012x} [1]", t, "s") for n, t in enumerate(textos)], ["cerrar"])

    def test_partir_no_pierde_ni_un_caracter_y_respeta_el_tope(self):
        for texto in ("palabra " * 900, "ñ" * 5000, "a b", "sin-espacios" * 400 + " fin", "한글 " * 800):
            partes = Q.partir(texto, 1000)
            self.assertEqual("".join(partes), texto)
            self.assertTrue(all(len(p.encode()) <= 1000 for p in partes))

    def test_las_paginas_seguidas_sirven_cada_elemento_una_vez_aunque_uno_no_quepa(self):
        lista = self.lista(["corto"] * 3 + ["largo " * 9000] + ["corto"] * 2 + ["x" * 300] * 150)
        claves, desde, parte, paginas = [], 0, 0, 0
        while desde < len(lista.items):
            _, pag = Q.servir(lista, desde, parte)
            self.assertLessEqual(len("\n".join(["cabeza"] + pag.lineas).encode()), Q.TOPE - Q.RESERVA)
            self.assertTrue(pag.claves or pag.parte)
            claves += pag.claves
            desde, parte, paginas = pag.hasta, pag.parte, paginas + 1
        self.assertEqual(claves, [it.clave for it in lista.items])
        self.assertGreater(paginas, 8)

    def test_una_parte_que_no_existe_no_sirve_nada(self):
        lista = self.lista(["corto", "largo " * 9000])
        self.assertIsNone(Q.servir(lista, 0, 1)[1])
        self.assertIsNone(Q.servir(lista, 1, 99)[1])
        self.assertIsNone(Q.servir(lista, 7, 1)[1])
        self.assertEqual(Q.servir(lista, 7, 0)[1].claves, [])

    def test_el_pie_cabe_en_la_reserva_aunque_queden_cientos_de_secciones(self):
        items = [Q.Item(f"{n:012x}", f"tramo:{n:012x} [1]", "x" * 200, f"sección número {n} con un nombre largo " + "y" * 60) for n in range(900)]
        lista = Q.Lista(["entidad", "e1"], "tramos", ["cabeza"], [], items, ["cerrar"], 0, "e1", ("a" * 150, "b" * 90, "c" * 60))
        cabeza, pag = Q.servir(lista, 0, 0)
        cuerpo = ["saludo " * 25] + cabeza + pag.lineas
        final, sigue = Q.pie(lista, pag, set(pag.claves), Q.TOPE - len("\n".join(cuerpo).encode()) - 200, "sesiones/s.respuesta.md")
        self.assertLessEqual(len("\n".join(cuerpo + final).encode()) + 200, Q.TOPE)
        self.assertRegex("\n".join(final), r"… y \d+ secciones más con \d+ tramos")


class Entidad(ConSesiones):
    def setUp(self):
        super().setUp()
        self.vigentes = {f["ruta"] for f, _ in C._vigentes(T.RAIZ)[0]}
        self.repo = [(f, l, ms) for f, l, ms in E.menciones_del_repo() if f["ruta"] in self.vigentes]

    def que_mencionan(self, id):
        return [(f["ruta"], t.clave, ms[t.clave][id]) for f, l, ms in self.repo for t in l.tramos if id in ms[t.clave]]

    def test_trae_todos_los_tramos_de_todas_las_fuentes_y_n_llega_a_m(self):
        (veneno,) = E.entidad_de(E.cargar_tabla(), "Poison")
        self.assertEqual(veneno["id"], VENENO)
        esperadas = self.que_mencionan(VENENO)
        self.assertGreater(len({ruta for ruta, _, _ in esperadas}), 2)
        textos, n, m, sesion = self.r.seguir(["entidad", VENENO])
        self.assertEqual(len(textos), 1)  # con 16 KB, las suyas caben en una llamada
        self.assertEqual(sorted(self.r.servidas(sesion)), sorted(c for _, c, _ in esperadas))
        self.assertEqual((n, m), (len(esperadas), len(esperadas)))
        self.assertIn(f"Tramos que la mencionan: {len(esperadas)}, en {len({r for r, _, _ in esperadas})} fuentes", textos[0])
        self.assertEqual(self.r.lanzar(["entidad", "Poison", "--sesion", sesion])[3][:1], ["cerrar"])

    def test_m_cuenta_las_heredadas_y_no_solo_las_directas(self):
        esperadas = self.que_mencionan("e00008")
        heredadas = [c for _, c, d in esperadas if d > 0]
        self.assertGreater(len(heredadas), 40)
        textos, n, m, sesion = self.r.seguir(["entidad", "e00008"])
        self.assertEqual((n, m), (len(esperadas), len(esperadas)))
        self.assertLessEqual(set(heredadas), set(self.r.servidas(sesion)))

    def test_las_mas_mencionadas_caben_y_se_acaban_en_pocas_llamadas(self):
        cuenta = {}
        for _, l, ms in self.repo:
            for t in l.tramos:
                for i in ms[t.clave]:
                    cuenta[i] = cuenta.get(i, 0) + 1
        for i in sorted(cuenta, key=lambda i: -cuenta[i])[:20]:
            textos, n, m, _ = self.r.seguir(["entidad", i])
            self.assertEqual((n, m), (cuenta[i], cuenta[i]))
            self.assertLessEqual(len(textos), 3)
            self.assertEqual([int(PIE.search(t).group(2)) for t in textos], [cuenta[i]] * len(textos))
        self.assertLessEqual(self.r.mayor, Q.TOPE)
        self.assertGreater(self.r.mayor, Q.TOPE - Q.RESERVA)

    def test_responde_de_una_sola_revision_y_la_otra_sale_como_antes(self):
        textos, _, _, sesion = self.r.seguir(["entidad", VENENO])
        todo = "\n".join(textos)
        self.assertIn(
            f"\ntramo:{DURACION} [1.0.0] Poison now has a base duration of 4 seconds (previously 2).\n"
            "    antes (borrador-poe2db de 2026-12-07): The base duration of Poison is now 3 seconds was 2 seconds.\n", todo)
        borrador = {t.clave for f, l in T.leer_repo() if f["ruta"] == BORRADOR for t in l.tramos}
        oficial = {t.clave for f, l in T.leer_repo() if f["ruta"] == OFICIAL for t in l.tramos}
        self.assertNotIn(DURACION_VIEJA, set(re.findall(r"tramo:([0-9a-f]{12})", todo)))
        self.assertFalse(set(re.findall(r"tramo:([0-9a-f]{12})", todo)) & (borrador - oficial))
        self.assertNotIn(BORRADOR, todo)
        self.assertEqual(todo.count("\n    antes ("), 1)

    def test_las_vecinas_son_las_que_mas_salen_en_sus_mismos_tramos(self):
        texto = self.lanzar("entidad", "Poison")[0]
        vecinas = re.search(r"\nVecinas \(las que más salen en esos mismos tramos\): ([^\n]+)\n", texto).group(1).split("; ")
        self.assertEqual(len(vecinas), Q.VECINAS)
        veces = [int(v.rsplit("×", 1)[1]) for v in vecinas]
        self.assertEqual(veces, sorted(veces, reverse=True))
        suyos = {c for _, c, _ in self.que_mencionan(VENENO)}
        primera = re.fullmatch(r"«.+» (e\d+) ×(\d+)", vecinas[0])
        self.assertEqual(len(suyos & {c for _, c, _ in self.que_mencionan(primera.group(1))}), int(primera.group(2)))

    def test_el_final_de_la_lista_trae_las_dos_lineas_de_veredicto_escritas(self):
        texto = self.lanzar("entidad", "snipe")[0]
        self.assertIn(
            f"\nSi tu respuesta nombra a «Snipe», cerrar exige estos {cuantos(SNIPE)} tramos servidos y que te mojes con una de estas dos líneas, copiada y completada:\n"
            "entidad:e03850 Snipe -> uso tramo:<clave de su lista que apoya lo que afirmas>\n"
            "entidad:e03850 Snipe -> no me sirve\n", texto)

    def test_un_nombre_que_no_es_de_nadie_da_candidatas(self):
        texto, codigo = Q.responder(["entidad", "spores"], sesiones=self.carpeta)
        self.assertEqual(codigo, 2)
        self.assertIn("Ninguna entidad se llama «spores». 1 llevan esas palabras en algún nombre", texto)
        self.assertRegex(texto, r"\nSigue: python3 tools/info/consulta\.py entidad e\d{5}\n\Z")


class Cerrar(ConSesiones):
    """Una prueba por motivo de rechazo, las tres trampas que colaban, y la respuesta bien hecha."""
    USO = f"entidad:{VENENO} Poison -> uso tramo:{DURACION}\n"

    def test_acepta_una_respuesta_con_la_lista_servida_y_el_veredicto(self):
        _, n, m, sesion = self.r.seguir(["entidad", VENENO])
        texto = self.cerrar(sesion, "El veneno dura ahora 4 segundos de base.\n" + self.USO)
        self.assertIn(f"ACEPTADA la respuesta de {self.carpeta / (sesion + '.respuesta.md')}: 1 citas, todas vigentes y servidas en esta sesión.\nEntidades usadas (1): «Poison» {VENENO}, 1 citas de sus {cuantos(VENENO)} tramos.\nEntidades nombradas y descartadas con «no me sirve» (0): ninguna.\n", texto)
        self.assertEqual((n, m), (cuantos(VENENO), cuantos(VENENO)))
        self.assertRegex(texto, rf"\nservidos {m} de {m} tramos exigidos\nSigue: python3 tools/info/consulta\.py\n\Z")
        self.assertEqual(Q.Sesion(self.carpeta, sesion).registros()[-1]["veredicto"], "aceptada")

    def test_defecto_3_nombrar_en_minuscula_o_en_plural_tambien_es_nombrar(self):
        ix = Q.indice(T.RAIZ)
        self.assertEqual(ix.nombradas("el poison sube"), [VENENO])
        self.assertEqual(ix.nombradas("los POISONS y snipe"), [VENENO, SNIPE])
        self.assertEqual(ix.nombradas("Poisoned, sí; poisonous, antipoison y snipers, no"), [VENENO])
        self.assertEqual(ix.nombradas("el veneno dura más"), [])
        sesion, _ = self.sesion("tramos", DURACION)
        for como in ("poison", "Poison", "POISONS"):
            self.assertIn(f"- nombras «Poison» {VENENO} y no has visto todo lo que la menciona: servidos 1 de {cuantos(VENENO)}.", self.cerrar(sesion, f"El {como} dura 4 segundos (tramo:{DURACION}).\n"), como)

    def test_trampa_la_skill_en_minuscula_con_un_tramo_de_los_suyos(self):
        falta = next(n for n, c in enumerate(claves_de(SNIPE)) if c != UNA_DE_SNIPE)
        sesion, _ = self.sesion("tramos", UNA_DE_SNIPE)
        texto = self.cerrar(sesion, f"snipe ya no rompe el sigilo hasta que se suelta (tramo:{UNA_DE_SNIPE}).\n")
        self.assertRegex(texto, rf"RECHAZADA.*\n- nombras «Snipe» {SNIPE} y no has visto todo lo que la menciona: servidos 1 de {cuantos(SNIPE)}\.\n    python3 tools/info/consulta\.py entidad {SNIPE} --desde {falta} --sesion {sesion}\n")
        self.assertIn(f"- nombras «Snipe» {SNIPE} y no dices si la usas: añade a tu respuesta una de estas dos líneas.\n    entidad:{SNIPE} Snipe -> uso tramo:<clave de su lista que apoya lo que afirmas>\n    entidad:{SNIPE} Snipe -> no me sirve\n", texto)

    def test_trampa_el_veneno_dura_4_s_y_no_hay_nada_mas_con_un_tramo_de_los_suyos(self):
        sesion, _ = self.sesion("tramos", DURACION)
        for frase in ("El poison dura 4 s", "Poison: 4 s"):
            self.assertRegex(self.cerrar(sesion, f"{frase} (tramo:{DURACION}) y no hay nada más.\n" + self.USO), rf"RECHAZADA.*\n- nombras «Poison» {VENENO} y no has visto todo lo que la menciona: servidos 1 de {cuantos(VENENO)}\.")
        # sin escribir el nombre, pero habiendo pedido su lista y citando de ella: también responde de la lista
        with_tope = Q.TOPE
        try:
            Q.TOPE = 4096
            Q.indice.cache_clear()
            otra, primera = self.sesion("entidad", VENENO)  # con páginas de 4 KB se queda en la primera
            citable = re.search(r"\ntramo:([0-9a-f]{12}) ", primera).group(1)
            texto = self.cerrar(otra, f"El veneno dura 4 s (tramo:{citable}) y no hay nada más.\n")
            self.assertRegex(texto, rf"RECHAZADA.*\n- pediste la lista de «Poison» {VENENO} y no has visto todo lo que la menciona: servidos \d+ de {cuantos(VENENO)}\.")
        finally:
            Q.TOPE = with_tope
            Q.indice.cache_clear()

    def test_trampa_attack_no_cambia_en_este_parche_tras_la_primera_pagina(self):
        todos = cuantos(ATAQUE)
        sesion, primera = self.sesion("entidad", ATAQUE)
        n, m = (int(x) for x in PIE.search(primera).groups()[:2])
        self.assertEqual(m, todos)
        self.assertLess(n, todos)
        texto = self.cerrar(sesion, f"Attack no cambia en este parche.\nentidad:{ATAQUE} Attack -> no me sirve\n")
        self.assertRegex(texto, rf"RECHAZADA.*\n- nombras «Attack» {ATAQUE} y no has visto todo lo que la menciona: servidos {n} de {todos}\.\n    python3 tools/info/consulta\.py entidad {ATAQUE} --desde {n} --sesion {sesion}\n")
        _, n, m, _ = self.r.seguir(["entidad", ATAQUE, "--sesion", sesion])
        self.assertEqual((n, m), (todos, todos))
        texto = self.cerrar(sesion, f"Attack no cambia en este parche.\nentidad:{ATAQUE} Attack -> no me sirve\n")
        self.assertIn(f"ACEPTADA", texto)
        self.assertIn(f"Entidades nombradas y descartadas con «no me sirve» (1): «Attack» {ATAQUE}, {todos} tramos.", texto)

    def test_veredictos(self):
        _, _, _, sesion = self.r.seguir(["entidad", VENENO])
        sin = self.cerrar(sesion, f"Poison dura 4 segundos (tramo:{DURACION}).\n")
        self.assertRegex(sin, rf"RECHAZADA.*: 1 problemas\..*\n- nombras «Poison» {VENENO} y no dices si la usas")
        self.assertRegex(sin, rf"\nSigue: python3 tools/info/consulta\.py cerrar --sesion {sesion}\n\Z")
        ajena = next(t.clave for f, l, ms in E.menciones_del_repo() if f["ruta"] == OFICIAL for t in l.tramos if VENENO not in ms[t.clave])
        self.lanzar("tramos", ajena, "--sesion", sesion)
        self.assertRegex(self.cerrar(sesion, f"entidad:{VENENO} Poison -> uso tramo:{ajena}\n"), rf"RECHAZADA.*: 1 problemas\..*\n- dices que usas «Poison» {VENENO} y esa línea no cita ningún tramo de su lista\.\n    entidad:{VENENO} Poison -> uso tramo:<")
        self.assertRegex(self.cerrar(sesion, f"Poison dura 4 s (tramo:{DURACION}).\nentidad:{VENENO} Poison -> uso\n"), r"(?s)RECHAZADA.*esa línea no cita ningún tramo de su lista")
        self.assertRegex(self.cerrar(sesion, self.USO + f"entidad:{VENENO} Poison -> no me sirve\n"), r"(?s)RECHAZADA.*le das dos veredictos distintos")
        self.assertRegex(self.cerrar(sesion, f"entidad:{VENENO} Poison -> a medias tramo:{DURACION}\n"), r"(?s)RECHAZADA.*\n- veredicto mal escrito o de una entidad que no existe")
        self.assertRegex(self.cerrar(sesion, f"entidad:e99999 Nadie -> uso tramo:{DURACION}\n"), r"(?s)RECHAZADA.*\n- veredicto mal escrito o de una entidad que no existe")
        vale = self.cerrar(sesion, f"Lo de Poison no viene al caso; lo que importa es tramo:{ajena}.\n- entidad:{VENENO} Poison -> No me sirve.\n")
        self.assertIn("ACEPTADA", vale)
        self.assertIn(f"Entidades usadas (0): ninguna.\nEntidades nombradas y descartadas con «no me sirve» (1): «Poison» {VENENO}, {cuantos(VENENO)} tramos.\n", vale)
        self.assertIn("ACEPTADA", self.cerrar(sesion, f"entidad:{VENENO} -> USO tramo:{DURACION} y tramo:{ajena}\n"))  # el veredicto ya la nombra

    def test_la_cita_suelta_se_acepta_con_aviso_de_lo_que_calla(self):
        sesion, _ = self.sesion("tramos", UNA_DE_SNIPE)
        texto = self.cerrar(sesion, f"Ya no rompe el sigilo hasta que se suelta (tramo:{UNA_DE_SNIPE}).\n")
        self.assertIn("ACEPTADA", texto)
        aviso = re.search(r"\nAviso, no rechazo: tus citas mencionan también a ([^\n]+), que tu respuesta no nombra: no se te ha exigido ver sus listas\.\n", texto).group(1)
        for callada in (f"«Snipe» {SNIPE} ({cuantos(SNIPE)} tramos)", f"«Stealth» {SIGILO} ({cuantos(SIGILO)} tramos)", f"«Attack» {ATAQUE} ({cuantos(ATAQUE)} tramos)"):
            self.assertIn(callada, aviso)

    def test_rechaza_una_clave_que_no_se_sirvio_en_esa_sesion(self):
        sesion, _ = self.sesion("tramos", OFICIAL)
        texto = self.cerrar(sesion, f"La duración base es de 4 segundos (tramo:{DURACION}).\n")
        self.assertRegex(texto, rf"RECHAZADA.*\n- tramo:{DURACION} no se te ha servido en esta sesión.*\n    python3 tools/info/consulta\.py tramos {DURACION} --sesion {sesion}\n")

    def test_rechaza_lo_servido_en_otra_sesion(self):
        self.r.seguir(["entidad", VENENO])
        otra, _ = self.sesion()
        self.assertIn(f"- tramo:{DURACION} no se te ha servido en esta sesión", self.cerrar(otra, f"Son 4 segundos (tramo:{DURACION}).\n"))

    def test_rechaza_una_cita_rota(self):
        sesion, _ = self.sesion("tramos", DURACION)
        self.assertIn("- tramo:0123456789ab está rota (no es la clave de ningún tramo)", self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION}) y más (tramo:0123456789ab).\n"))
        self.assertIn(f"- tramo:{DURACION.upper()} está rota (mal escrita", self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION.upper()}).\n"))

    def test_rechaza_una_cita_caducada(self):
        sesion, _ = self.sesion("tramos", DURACION)
        texto = self.cerrar(sesion, f"La duración base es de 3 segundos (tramo:{DURACION_VIEJA}).\n")
        self.assertRegex(texto, rf"RECHAZADA.*\n- tramo:{DURACION_VIEJA} está caducada \(cambio en {OFICIAL}: sale 3; entra 4\): es de una revisión vieja\. El vigente es tramo:{DURACION}\.\n")

    def test_rechaza_una_respuesta_sin_citas_ni_entidades(self):
        sesion, _ = self.sesion("tramos", DURACION)
        self.assertIn("no cita ningún tramo ni nombra ninguna entidad", self.cerrar(sesion, "Todo sigue igual.\n"))

    def test_sin_respuesta_escrita_dice_donde_escribirla_y_como(self):
        sesion, _ = self.sesion("entidad", "Poison")
        texto, n, m, sigue = self.lanzar("cerrar", "--sesion", sesion)
        self.assertIn(f"Escribe tu respuesta en {self.carpeta / (sesion + '.respuesta.md')}", texto)
        self.assertIn(f"«Poison» {VENENO}: servidos {cuantos(VENENO)} de {cuantos(VENENO)}", texto)
        self.assertIn("\n  entidad:<id> <nombre> -> uso tramo:<clave de su lista>\n  entidad:<id> <nombre> -> no me sirve\n", texto)
        self.assertEqual(sigue[:1], ["cerrar"])


class Registro(ConSesiones):
    def test_guarda_las_claves_servidas_por_llamada_y_por_sesion(self):
        a, primera = self.sesion("entidad", "Poison")
        _, _, _, sigue = self.lanzar("tramos", DURACION, "--sesion", a)
        b, _ = self.sesion("tramos", OFICIAL)
        registros = Q.Sesion(self.carpeta, a).registros()
        self.assertEqual([(r["n"], r["orden"]) for r in registros], [(1, ["entidad", "Poison"]), (2, ["tramos", DURACION])])
        self.assertEqual(registros[0]["claves"], re.findall(r"\ntramo:([0-9a-f]{12}) ", primera))
        self.assertEqual(registros[1]["claves"], [DURACION])
        self.assertEqual(sorted(p.name for p in self.carpeta.iterdir()), sorted([f"{a}.jsonl", f"{b}.jsonl"]))
        crudo = (self.carpeta / f"{a}.jsonl").read_text(encoding="utf-8")
        self.assertNotIn("Poison now", crudo)
        self.assertEqual(set(json.loads(crudo.split("\n")[0])), {"n", "hora", "orden", "claves"})

    def test_cerrar_nota_un_registro_tocado_a_mano(self):
        sesion, _ = self.sesion("tramos", OFICIAL)
        ruta = self.carpeta / f"{sesion}.jsonl"
        linea = json.loads(ruta.read_text(encoding="utf-8"))
        self.assertNotIn(DURACION, linea["claves"])
        ruta.write_text(json.dumps(dict(linea, claves=linea["claves"] + [DURACION])) + "\n", encoding="utf-8")
        self.assertIn("RECHAZADA: el registro de la sesión no cuadra: la llamada 1", self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION}).\n"))
        ruta.write_text(json.dumps({"n": 1, "hora": "", "orden": ["tramos", DURACION], "claves": [DURACION]}) + "\n", encoding="utf-8")
        self.assertIn("ACEPTADA", self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION}).\n"))  # el límite: una línea igual a la que escribiría la herramienta pasa

    def test_cerrar_nota_un_registro_recortado_o_borrado(self):
        sesion, _ = self.sesion("tramos", DURACION)
        self.lanzar("tramos", OFICIAL, "--sesion", sesion)
        ruta = self.carpeta / f"{sesion}.jsonl"
        ruta.write_text(ruta.read_text(encoding="utf-8").split("\n", 1)[1], encoding="utf-8")
        self.assertIn("RECHAZADA: al registro de la sesión le faltan llamadas", self.cerrar(sesion, f"Son 4 segundos (tramo:{DURACION}).\n"))
        ruta.unlink()
        texto, codigo = Q.responder(["cerrar", "--sesion", sesion], sesiones=self.carpeta)
        self.assertEqual(codigo, 2)
        self.assertIn(f"La sesión «{sesion}» no tiene registro", texto)
        self.assertRegex(texto, r"\nservidos 0 de 0 [^\n]*\nSigue: python3 tools/info/consulta\.py\n\Z")


class Inventado(ConSesiones):
    """Lo mismo con un repo que no es del juego."""
    raiz = C.INVENTADO

    def test_los_tres_niveles_la_entidad_y_cerrar(self):
        texto, n, m, sigue = self.lanzar()
        self.assertIn("Versión vigente del juego: no declarada", texto)
        self.assertIn("\n./  5 fuentes, 133 tramos, 5 de [juego ?]  → cabeceras ./\n", texto)
        self.assertEqual(sigue, ["entidad", "--sesion", sigue[2], "--raiz", "tools/info/pruebas/inventado"])
        sesion = sigue[2]
        texto, n, m, sigue = self.lanzar("cabeceras", "./", "--sesion", sesion)
        self.assertEqual((n, m, sigue[:2]), (5, 5, ["cabeceras", "recetario-tercera.txt"]))
        textos, n, m, _ = self.r.seguir(sigue)
        self.assertEqual(sum(int(x) for t in textos for x in C.FILA_DE_CABECERA.findall(t.split("\n", 3)[3])), 47)
        textos, n, m, _ = self.r.seguir(["entidad", "e00005", "--sesion", sesion])
        self.assertIn("\ntramo:e0b9f61879a3 [juego ?] Remover sin parar durante 50 minutos.\n    antes (segunda-edicion de 2024-01-15): Remover sin parar durante cuarenta minutos.\n", "\n".join(textos))
        self.assertEqual(n, m)
        veredicto = "entidad:e00005 Arroz con leche -> uso tramo:e0b9f61879a3\n"
        self.assertIn("ACEPTADA", self.cerrar(sesion, "El arroz con leche se remueve 50 minutos.\n" + veredicto))
        self.assertIn("- tramo:68189a0f403f está caducada", self.cerrar(sesion, "Se remueve cuarenta minutos (tramo:68189a0f403f).\n" + veredicto))
        self.assertRegex(self.cerrar(sesion, "Y la sopa de ajo lleva pan.\n" + veredicto), r"RECHAZADA.*\n- nombras «Sopa castellana» e00012 y no has visto todo lo que la menciona: servidos 0 de \d+")
        self.assertEqual(list(C.INVENTADO.glob("sesiones*")), [])

    def test_las_comprobaciones_de_la_consulta_pasan_en_los_dos_repos(self):
        for raiz in (T.RAIZ, C.INVENTADO):
            for comprobacion in (C.c_niveles, C.c_consulta, C.c_cerrar):
                self.assertEqual(comprobacion(raiz)[0], [], comprobacion.__name__)


class Tope(unittest.TestCase):
    def test_la_tabla_de_llamadas_por_tope_justifica_el_elegido(self):
        tabla = llamadas_por_tope.tabla()
        self.assertEqual(Q.TOPE, 16 * 1024)
        filas = list(tabla.values())
        self.assertEqual(len(filas), 4)
        for fila in filas:
            self.assertEqual(sorted(fila.values(), reverse=True), list(fila.values()))  # más tope, menos llamadas
        self.assertEqual([f[16] for f in filas], [3, 5, 8, 5])
        self.assertGreaterEqual(min(f[4] for f in filas[1:]), 13)
        self.assertEqual(Q.TOPE, 16 * 1024)


class Trampas(unittest.TestCase):
    """El comprobador nota una consulta rota: se rompe la consulta de cuatro maneras y tiene que fallar."""

    def roto(self, donde, atributo, valor, comprobacion):
        original = getattr(donde, atributo)
        setattr(donde, atributo, valor)
        Q.indice.cache_clear()
        try:
            return comprobacion(C.INVENTADO)[0]
        finally:
            setattr(donde, atributo, original)
            Q.indice.cache_clear()

    def test_un_tope_que_se_cumple_cortando_texto(self):
        def cortando(lista, desde, parte, hueco, entera=Q.pagina):
            pag = entera(lista, desde, parte, hueco)
            return pag and pag._replace(lineas=[l[:60] for l in pag.lineas])
        self.assertTrue(self.roto(Q, "pagina", cortando, C.c_niveles))

    def test_un_todo_que_se_deja_un_tramo(self):
        def sin_el_ultimo(ix, palabras, entera=Q.l_entidad):
            lista = entera(ix, palabras)
            return lista._replace(items=lista.items[:-1]) if len(lista.items) > 1 else lista
        self.assertTrue(self.roto(Q, "l_entidad", sin_el_ultimo, C.c_consulta))

    def test_un_cerrar_que_solo_ve_los_nombres_con_mayuscula(self):
        def con_mayusculas(self, texto):
            return [i for i in self.por_id if re.search(rf"\b{re.escape(self.por_id[i]['alias'][0])}\b", texto)]
        self.assertTrue(self.roto(Q.Indice, "nombradas", con_mayusculas, C.c_cerrar))

    def test_un_cerrar_que_no_pide_veredicto(self):
        self.assertTrue(self.roto(Q, "VEREDICTO", re.compile(r"(e\d+)()"), C.c_cerrar))


if __name__ == "__main__":
    unittest.main()
