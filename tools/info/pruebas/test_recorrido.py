"""Pruebas de B5: el recorrido. Una fuente entregada en tandas, un estado por tramo, testigos y cerrar.

    python3 -m unittest discover -s tools/info/pruebas
"""
import functools
import json
import re
import shutil
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import comprobar as C  # noqa: E402
import consulta as Q  # noqa: E402
import cuenta_del_recorrido  # noqa: E402
import entidades as E  # noqa: E402
import manifiesto  # noqa: E402
import recorrido as R  # noqa: E402
import tramos as T  # noqa: E402

OFICIAL = "investigacion/1.0/notas-1.0.0-oficial.txt"
BORRADOR = "investigacion/1.0/notas-1.0.0-poe2db.txt"
CORTA = "transcripts/8dGMXubPfAo.md"  # una transcripción de 25 párrafos: dos tandas
TAREA = "qué dice de Cyclone"
CYCLONE, VENENO, UNICO = "e03574", "e01907", "e04901"  # una skill, una mecánica y un único con ficha: cuatro líneas suyas no llevan su nombre
HUECO = Q.TOPE - Q.RESERVA_TANDA


@functools.lru_cache(maxsize=None)
def menciones(raiz):
    return E.menciones_del_repo(raiz)


def fuentes_que_cuentan(raiz):
    """[(fuente, lectura, menciones)] de la revisión más nueva de cada familia cuyo texto cuenta."""
    vigentes = {f["ruta"] for f, _ in C._vigentes(raiz)[0]}
    return [(f, l, ms) for f, l, ms in menciones(raiz) if f["ruta"] in vigentes]


@functools.lru_cache(maxsize=None)
def directas_de(raiz):
    """{texto de un tramo: las entidades que nombra directamente}, de todas las fuentes cuyo texto cuenta."""
    salida = {}
    for _, l, ms in menciones(raiz):
        for t in l.tramos:
            salida.setdefault(t.texto, set()).update(i for i, d in ms[t.clave].items() if d == 0)
    return salida


class Partir(unittest.TestCase):
    """La mecánica de cortar en tandas, con costes y honduras inventados."""

    def test_las_tandas_van_seguidas_y_ninguna_pasa_del_tope_ni_del_hueco(self):
        for total in (0, 1, 79, 80, 81, 200, 1816):
            for coste, hueco in ((lambda n: 10, 10 ** 6), (lambda n: 100 + n % 7 * 50, 3000)):
                tandas = R.partir(coste, lambda n: n % 5, 0, total, hueco)
                self.assertEqual([a for a, _ in tandas], [0][:total > 0] + [b for _, b in tandas[:-1]])
                self.assertEqual(tandas[-1][1] if tandas else 0, total)
                for a, b in tandas:
                    self.assertTrue(0 < b - a <= R.TANDA)
                    self.assertLessEqual(sum(coste(n) for n in range(a, b)), hueco)

    def test_corta_donde_empieza_la_seccion_menos_honda_de_la_segunda_mitad(self):
        hondo = lambda n: 0 if n in (10, 50, 70) else 1 if n % 10 == 5 else 2  # noqa: E731
        self.assertEqual(R.partir(lambda n: 1, hondo, 0, 300, 10 ** 6)[0], (0, 70))  # el último título de la segunda mitad, no el 50
        sin_titulos = lambda n: 1 if n % 10 == 5 else 2  # noqa: E731
        self.assertEqual(R.partir(lambda n: 1, sin_titulos, 0, 300, 10 ** 6)[0], (0, 75))  # sin título, la última ficha
        self.assertEqual(R.partir(lambda n: 1, lambda n: 0, 0, 300, 10 ** 6)[0], (0, 80))  # todo igual de hondo: la tanda entera

    def test_la_cola_no_se_queda_en_una_tanda_de_nada(self):
        tandas = R.partir(lambda n: 1, lambda n: 0, 0, 83, 10 ** 6)
        self.assertEqual(tandas, [(0, 42), (42, 83)])

    def test_un_tramo_que_no_cabe_va_solo_en_su_tanda(self):
        tandas = R.partir(lambda n: 5000 if n == 3 else 10, lambda n: 0, 0, 6, 1000)
        self.assertIn((3, 4), tandas)
        self.assertEqual([n for a, b in tandas for n in range(a, b)], list(range(6)))


class Tandas(unittest.TestCase):
    def test_1_la_union_de_las_tandas_de_cada_fuente_son_sus_tramos_sin_repetir_ni_saltar(self):
        for raiz in (T.RAIZ, C.INVENTADO):
            ix = Q.indice(raiz.resolve())
            fuentes = fuentes_que_cuentan(raiz)
            self.assertGreaterEqual(len(fuentes), 3)
            for f, l, _ in fuentes:
                rec = Q._rec(ix, f["ruta"], TAREA)
                self.assertEqual([n for a, b in rec.tandas for n in range(a, b)], list(range(len(l.tramos))), f["ruta"])
                for k, (a, b) in enumerate(rec.tandas, 1):
                    self.assertLessEqual(b - a, R.TANDA)
                    for sesion in ("s00000001", "s0000beef"):
                        lineas = R.repartir(ix, rec, k, sesion, 0, HUECO)
                        self.assertEqual([x.n for x in lineas if not x.puesto], list(range(a, b)))  # los suyos, todos y en su orden
                        self.assertEqual([x.numero for x in lineas], [f"t{k}-{pos:03d}" for pos in range(1, len(lineas) + 1)])
                        self.assertLessEqual(sum(1 for x in lineas if x.puesto), sum(n for _, n in R.PUESTOS))
                        self.assertFalse(lineas[0].puesto)
                        self.assertLessEqual(len("\n".join(R.pintar(ix, rec, lineas)).encode()), HUECO)  # con sus testigos, cabe en la página
                        self.assertEqual(R.claves(ix, rec, k), [t.clave for t in l.tramos[a:b]])

    def test_las_notas_oficiales_son_28_tandas_y_todas_empiezan_en_una_cabecera(self):
        ix = Q.indice(T.RAIZ)
        rec = Q._rec(ix, OFICIAL, TAREA)
        tamanos = [b - a for a, b in rec.tandas]
        self.assertEqual((len(tamanos), sum(tamanos), max(tamanos), min(tamanos)), (28, 1816, 80, 35))
        ts = ix.tramos[OFICIAL]
        empiezan = Counter(ts[a].papel for a, _ in rec.tandas)
        self.assertEqual(empiezan["titulo"] + empiezan["ficha"], 28 - empiezan["linea"])
        self.assertGreaterEqual(empiezan["titulo"] + empiezan["ficha"], 14)
        self.assertEqual(empiezan["hija"], 0)  # ninguna parte un bloque declarado

    def test_una_seccion_se_recorre_por_su_clave_y_solo_ella(self):
        ix = Q.indice(T.RAIZ)
        a = ix.arbol(OFICIAL)
        n = max((n for n, t in enumerate(a.tramos) if t.papel == "titulo"), key=lambda n: a.fin[n] - n)
        rec = Q._rec(ix, a.tramos[n].clave, TAREA)
        self.assertEqual((rec.ruta, rec.desde, rec.hasta), (OFICIAL, n, a.fin[n]))
        self.assertEqual([k for x, y in rec.tandas for k in range(x, y)], list(range(n, a.fin[n])))
        self.assertGreater(len(rec.tandas), 2)

    def test_lo_que_no_se_puede_recorrer_se_dice(self):
        ix = Q.indice(T.RAIZ)
        for pedido, dice in ((BORRADOR, "hay otra más nueva"), ("investigacion/pob/nombres-pob-5b1fd93.txt", "es una lista de nombres"), ("no/existe.txt", "no es una fuente ni la clave"), ("0123456789ab", "no es una fuente ni la clave")):
            aviso = Q._rec(ix, pedido, TAREA)
            self.assertIsInstance(aviso, Q.Lista)
            self.assertEqual(aviso.codigo, 2)
            self.assertIn(dice, "\n".join(aviso.cabeza))

    def test_el_reparto_solo_depende_de_la_sesion_la_tanda_y_el_intento(self):
        ix = Q.indice(T.RAIZ)
        rec = Q._rec(ix, OFICIAL, "qué cambia para Poison")
        self.assertEqual(rec.nombra, {VENENO})
        base = R.repartir(ix, rec, 3, "s00000001", 0, HUECO)
        self.assertEqual(R.repartir(ix, rec, 3, "s00000001", 0, HUECO), base)
        puestos = lambda lineas: [(x.numero, x.ruta, x.n) for x in lineas if x.puesto]  # noqa: E731
        self.assertNotEqual(puestos(R.repartir(ix, rec, 3, "s00000002", 0, HUECO)), puestos(base))
        self.assertNotEqual(puestos(R.repartir(ix, rec, 3, "s00000001", 1, HUECO)), puestos(base))
        self.assertNotEqual(puestos(R.repartir(ix, rec, 4, "s00000001", 0, HUECO)), puestos(base))

    def test_los_testigos_puestos_son_lo_que_dicen_ser(self):
        ix = Q.indice(T.RAIZ)
        rec = Q._rec(ix, OFICIAL, "qué cambia para Poison")
        suyas, ts, textos = ix.menciones[OFICIAL], ix.tramos[OFICIAL], {t.texto for t in ix.tramos[OFICIAL]}
        directas = {(f["ruta"], t.clave): {i for i, d in ms[t.clave].items() if d == 0} for f, l, ms in menciones(T.RAIZ) for t in l.tramos}
        cuenta, sin_pareja = Counter(), {t.clave for t in ix.hechas[("notas-de-parche-1.0.0", BORRADOR)][0].sin_pareja}
        for k in range(1, len(rec.tandas) + 1):
            lineas = R.repartir(ix, rec, k, "s00000007", 0, HUECO)
            a, b = rec.tandas[k - 1]
            for pos, x in enumerate(lineas):
                t = ix.tramos[x.ruta][x.n]
                if not x.puesto:
                    self.assertEqual(x.esperado, "toca" if VENENO in suyas[t.clave] else None)  # natural: lo menciona, directa o heredada
                    continue
                cuenta[x.esperado, x.ruta] += 1
                previa = lineas[pos - 1]
                self.assertFalse(previa.puesto)  # nunca dos seguidos
                self.assertEqual(x.sangria, previa.sangria)
                self.assertEqual(ix.arbol(OFICIAL).fin[previa.n], previa.n + 1)  # entra tras un tramo sin hijos
                self.assertTrue(x.n and ix.arbol(x.ruta).fin[x.n] == x.n + 1)  # y él tampoco los tiene, ni es el arranque de su fuente
                if x.esperado == "toca":
                    self.assertIn(VENENO, directas[x.ruta, t.clave])
                    self.assertFalse(x.ruta == OFICIAL and a <= x.n < b)
                else:
                    self.assertEqual(x.ruta, BORRADOR)  # de otra fuente con el mismo lector: aquí, la revisión vieja
                    self.assertIn(t.clave, sin_pareja)
                    self.assertNotIn(t.texto, textos)
                    self.assertTrue(directas[x.ruta, t.clave])
                    self.assertNotIn(VENENO, directas[x.ruta, t.clave])
                    self.assertNotIn(VENENO, suyas[ts[previa.n].clave])
        self.assertEqual(sum(n for (lado, _), n in cuenta.items() if lado == "toca"), 2 * len(rec.tandas))
        self.assertEqual(cuenta["no toca", BORRADOR], len(rec.tandas))

    def test_ningun_intruso_nombra_la_entidad_de_la_tarea_ni_en_minuscula(self):
        ix = Q.indice(T.RAIZ)
        for tarea in ("qué cambia para Poison", "qué cambia para Minion"):
            (entidad,) = ix.nombradas(tarea)
            intrusos = 0
            for f, l, _ in fuentes_que_cuentan(T.RAIZ):
                rec = Q._rec(ix, f["ruta"], tarea)
                for k in range(1, len(rec.tandas) + 1):
                    for sesion in ("s00000001", "s00000002", "s00000003"):
                        for x in R.repartir(ix, rec, k, sesion, 0, HUECO):
                            if x.puesto and x.esperado == "no toca":
                                intrusos += 1
                                self.assertNotIn(entidad, ix.nombradas(ix.tramos[x.ruta][x.n].texto), (tarea, f["ruta"], k, ix.tramos[x.ruta][x.n].texto[:80]))
            self.assertGreater(intrusos, 200)

    def test_en_una_transcripcion_el_de_no_toca_entra_donde_le_toca_por_su_marca_de_tiempo(self):
        ix = Q.indice(T.RAIZ)
        rec = Q._rec(ix, "transcripts/yul3Bt_irNY.md", "qué cuentan de The Shadow")
        vistos = 0
        for k in range(1, len(rec.tandas) + 1):
            for sesion in ("s00000001", "s00000002", "s00000003"):
                lineas = R.repartir(ix, rec, k, sesion, 0, HUECO)
                textos = [ix.tramos[x.ruta][x.n].texto for x in lineas]
                for pos, x in enumerate(lineas):
                    if x.puesto and x.esperado == "no toca":
                        vistos += 1
                        self.assertNotEqual(x.ruta, rec.ruta)
                        self.assertLessEqual(textos[pos - 1], textos[pos])
                        self.assertLessEqual(textos[pos], textos[pos + 1])
        self.assertGreater(vistos, 10)


class ConRecorrido(unittest.TestCase):
    """Cada prueba tiene su carpeta de registro y sesiones de id fijo: el reparto de testigos es siempre el mismo."""
    raiz, fuente, tarea = T.RAIZ, CORTA, TAREA

    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.carpeta = Path(carpeta.name)
        self.r = C.Recorrido(self.raiz, self.carpeta)
        self.sesiones = 0

    def tearDown(self):
        self.assertEqual(self.r.fallos, [])

    def abrir(self, fuente=None, tarea=None):
        """Una sesión nueva con el recorrido abierto: (el sabio de esa fuente, k, líneas de la tanda 1, el texto)."""
        fuente, tarea = fuente or self.fuente, tarea or self.tarea
        self.sesiones += 1
        sesion = C._sesion_fija(self.r, self.sesiones)
        f, l, ms = next(x for x in fuentes_que_cuentan(self.raiz) if x[0]["ruta"] == fuente)
        sabio = C.Sabio(self.r, sesion, l, ms, directas_de(self.raiz), set(Q.indice(self.raiz.resolve()).nombradas(tarea)))
        texto = self.r.lanzar(["recorrer", fuente, tarea, "--sesion", sesion])[0]
        return (sabio, *sabio.tanda(texto), texto)

    def registros(self, sabio):
        return Q.Sesion(self.carpeta, sabio.sesion).registros()

    def acabar(self, sabio, k, lineas):
        """Entrega bien esa tanda y las que queden: (claves que tocan, claves que no, el último texto)."""
        tocan, no = [], []
        while True:
            tocan += [c for _, dicho, c in lineas if c and sabio.toca(dicho, c)]
            no += [c for _, dicho, c in lineas if c and not sabio.toca(dicho, c)]
            texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
            self.assertIn(f"ACEPTADA la tanda {k}:", texto)
            if sigue[:1] != ["entregar"]:
                return tocan, no, texto
            k, lineas = sabio.tanda(texto)

    def cerrar(self, sabio, respuesta):
        return C._cierre(self.r, sabio.sesion, respuesta)[0]


class Entrega(ConRecorrido):
    def test_la_tanda_trae_cabecera_lineas_numeradas_y_como_se_contesta(self):
        sabio, k, lineas, texto = self.abrir()
        self.assertIn(f"\nRecorrido de {CORTA} (video-8dGMXubPfAo, revisión 1 de 2026-12-04, juego 1.0.0): 25 tramos en 2 tandas. Tarea: «{TAREA}».\n", texto)
        self.assertIn(f"\nTu tarea nombra: «Cyclone» {CYCLONE}. Toca siempre lo que nombre algo de eso: la línea, o la ficha o el título del que cuelga.\n", texto)
        self.assertIn("\nTanda 1 de 2: 16 líneas, cada una con su número.\n", texto)
        self.assertEqual((k, [n for n, _, _ in lineas]), (1, [f"t1-{pos:03d}" for pos in range(1, 17)]))
        self.assertEqual(sum(1 for _, _, c in lineas if c), 13)
        self.assertRegex(texto, rf"\nEscribe en \S*{sabio.sesion}\.tanda-1\.md un estado por cada línea de la tanda, con su número:\n  t1-001 no toca\n  t1-016 toca: <por qué, [^\n]*>\n")
        self.assertIn("Un estado por línea: ni rangos ni líneas sin estado.", texto)
        self.assertIn("Entre las líneas hay testigos", texto)
        self.assertRegex(texto, rf"\nservidos 13 de 25 tramos del recorrido; tandas aceptadas: 0 de 2\nSigue: python3 tools/info/consulta\.py entregar --sesion {sabio.sesion}\n\Z")
        self.assertNotIn("tramo:", texto)  # ni una clave: en una tanda solo hay números cortos
        for oculto in ("puesto", "intento", "--raiz"):
            self.assertNotIn(oculto, texto)
        self.assertLessEqual(len(texto.encode()), Q.TOPE)

    def test_7_de_punta_a_punta_con_una_transcripcion_corta(self):
        sabio, k, lineas, texto = self.abrir()
        l = next(l for f, l, _ in fuentes_que_cuentan(T.RAIZ) if f["ruta"] == CORTA)
        puestas = [n for n, _, c in lineas if c is None]
        self.assertEqual(len(puestas), 3)
        texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
        self.assertRegex(texto, rf"\nACEPTADA la tanda 1: de sus 13 tramos, \d+ tocan\. Eran testigos puestos por la herramienta: {', '.join(puestas)}\. No son de esta parte de la fuente: no cuentan, no se citan")
        self.assertIn("\nTanda 2 de 2: ", texto)
        self.assertEqual(sigue[:1], ["entregar"])
        k, lineas = sabio.tanda(texto)
        texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas))
        self.assertRegex(texto, r"\nRecorrido completo: las 2 tandas están aceptadas\. Tandas rechazadas por un testigo: 0\.[^\n]*\nservidos 25 de 25 tramos del recorrido; tandas aceptadas: 2 de 2\n")
        self.assertEqual(sigue[:1], ["recorrer"])
        # El registro: las tandas entregadas con las claves de sus tramos (los testigos puestos no) y cada entrega con su veredicto.
        registros = self.registros(sabio)
        self.assertEqual([(g["orden"][0], g.get("tanda"), g.get("entrega"), g.get("veredicto")) for g in registros], [("recorrer", 1, None, None), ("entregar", 2, 1, "aceptada"), ("entregar", None, 2, "aceptada")])
        self.assertEqual([c for g in registros for c in g["claves"]], [t.clave for t in l.tramos])
        # La lista cerrada: lo que toca, con su clave y su porqué; y cuánto no.
        textos, n, m, sigue = self.r.seguir(sigue)
        toca = [t.clave for t in l.tramos if CYCLONE in sabio.menciona[t.clave]]
        self.assertEqual(sorted(c for t in textos for c in C.TOCA_EN_LA_LISTA.findall(t)), sorted(toca))
        self.assertEqual((n, m), (len(toca),) * 2)
        self.assertIn(f"\nTocan {len(toca)} y no tocan {25 - len(toca)}. Tandas rechazadas por un testigo: 0.\n", textos[0])
        self.assertRegex(textos[0], rf"\ntramo:{toca[0]} t1-001 toca: [^\n]+\n    «# \[PoE 2\] My 1\.0 Plans! Cyclone ")
        self.assertRegex(textos[0], rf"\nTu respuesta se escribe en \S*{sabio.sesion}\.respuesta\.md y sale de esta lista")
        # Y la respuesta, con sus citas.
        respuesta = f"# Lo que dice\n\nEs la skill principal (tramo:{toca[1]}) y se combina con otra (tramo:{toca[2]}).\n"
        texto = self.cerrar(sabio, respuesta)
        self.assertRegex(texto, rf"(?s)ACEPTADA.*\nRecorrido de {CORTA}: 2 tandas aceptadas; tocan {len(toca)} tramos y no tocan {25 - len(toca)}; la respuesta cita 2 de los que tocan\.\nTestigos: \d+ de «toca» y 2 de «no toca»; tandas rechazadas por un testigo: 0\.\n")
        self.assertEqual(list(T.RAIZ.glob("sesiones/s0000000*")), [])

    def test_2_falta_un_estado_sobra_uno_o_no_es_de_los_dos(self):
        sabio, k, lineas, _ = self.abrir()
        buenas = sabio.estados(lineas)
        for filas, dice in (
            (buenas[:4] + buenas[5:], r"- faltan los estados de 1 líneas: t1-005\."),
            ([], r"- faltan los estados de 16 líneas: t1-001, [^\n]*, t1-008…\."),
            (buenas + ["t1-017 no toca"], r"- sobran 1 estados de líneas que no son de esta tanda: t1-017\."),
            (buenas + ["t2-001 no toca"], r"- sobran 1 estados de líneas que no son de esta tanda: t2-001\."),
            (buenas[:4] + ["t1-005 quizá"] + buenas[5:], r"- línea 5 «t1-005 quizá»: no la entiendo\. Cada línea es «<número> no toca» o «<número> toca: <porqué>»"),
            (buenas[:4] + ["t1-005 visto"] + buenas[5:], r"- línea 5 «t1-005 visto»: no la entiendo"),
            (buenas[:4] + ["t1-005 NO TOCA"] + buenas[5:], r"- línea 5 «t1-005 NO TOCA»: no la entiendo"),
            (buenas[:4] + ["t1-005"] + buenas[5:], r"- línea 5 «t1-005»: no la entiendo"),
            (buenas[:4] + ["no toca"] + buenas[5:], r"- línea 5 «no toca»: no la entiendo.*\n- faltan los estados de 1 líneas: t1-005\."),
            (buenas[:4] + ["t1-005 no toca: de relleno"] + buenas[5:], r"- t1-005: «no toca» va sin texto\."),
            (buenas + buenas[:1], r"- hay líneas con más de un estado: t1-001\."),
        ):
            texto, _, _, sigue = sabio.entregar(k, filas)
            self.assertRegex(texto, re.compile(rf"\nRECHAZADA la tanda 1: \d problemas en {sabio.sesion}\.tanda-1\.md\. Corrígelo y lanza entregar otra vez\. La tanda no cambia; para verla de nuevo: python3 tools/info/consulta\.py recorrer --sesion {sabio.sesion}\n.*{dice}", re.S))
            self.assertEqual(sigue[:1], ["entregar"])
            self.assertNotIn("testigo", texto)
        self.assertEqual([g.get("veredicto") for g in self.registros(sabio)], [None] + ["rechazada"] * 11)
        self.assertEqual(sabio.tanda(self.r.lanzar(["recorrer", "--sesion", sabio.sesion])[0]), (k, lineas))  # la tanda no ha cambiado
        self.assertIn("ACEPTADA la tanda 1:", sabio.entregar(k, buenas)[0])

    def test_2_un_rango_no_vale_por_ochenta_lineas(self):
        sabio, k, _, _ = self.abrir()
        for rango in ("t1-001 a t1-016: no toca", "t1-001..t1-016 no toca", "t1-001 - t1-016 no toca", "todas no toca", "t1-0* no toca"):
            texto = sabio.entregar(k, [rango])[0]
            self.assertRegex(texto, r"RECHAZADA la tanda 1: 2 problemas[^\n]*\n- línea 1 «[^\n]*»: no la entiendo\. [^\n]* un estado por línea, sin rangos\.\n- faltan los estados de 16 líneas")

    def test_4_un_toca_sin_su_porque_o_con_uno_que_no_nombra_nada_de_la_linea(self):
        sabio, k, lineas, _ = self.abrir()
        buenas = sabio.estados(lineas)
        n = next(n for n, fila in enumerate(buenas) if " toca: " in fila)
        numero = lineas[n][0]
        for mala, dice in (
            (f"{numero} toca", rf"- {numero} dice «toca» sin su porqué: «{numero} toca: <por qué, con una palabra o un número copiados de esa línea>»\."),
            (f"{numero} toca:", rf"- {numero} dice «toca» sin su porqué"),
            (f"{numero} toca:    ", rf"- {numero} dice «toca» sin su porqué"),
            (f"{numero} toca: es relevante", rf"- {numero}: su porqué no nombra nada de esa línea, ni una palabra ni un número suyos\."),
            (f"{numero} toca: sí", rf"- {numero}: su porqué no nombra nada de esa línea"),
        ):
            self.assertRegex(sabio.entregar(k, buenas[:n] + [mala] + buenas[n + 1:])[0], r"RECHAZADA la tanda 1: 1 problemas[^\n]*\n" + dice)
        for vale in (f"{numero} toca: habla de cyclone", f"{numero} toca : Cyclone.", f"{numero}   toca:Cyclone"):
            sabio.entregar(k, buenas[:n] + [vale] + buenas[n + 1:])
            self.assertIn(self.registros(sabio)[-1]["veredicto"], ("aceptada",), vale)
            Q.Sesion(self.carpeta, sabio.sesion).ruta.write_text("\n".join(json.dumps(g, ensure_ascii=False) for g in self.registros(sabio)[:-1]) + "\n", encoding="utf-8")  # como si no se hubiera entregado

    def test_3_todo_no_toca_falla_un_testigo_y_la_tanda_vuelve_con_otro_reparto(self):
        sabio, k, lineas, _ = self.abrir()
        texto, _, _, sigue = sabio.entregar(k, sabio.estados(lineas, "nada"))
        self.assertRegex(texto, r"\nRECHAZADA la tanda 1: falla un testigo, una línea de la que la herramienta sabe la respuesta\. No se dice cuál: has dicho «no toca» de alguna línea que nombra una cosa de tu tarea \(ella, o la ficha o el título del que cuelga\)\.\nTu archivo de estados se ha borrado y la tanda se te entrega otra vez con otro reparto: los números de línea han cambiado\.")
        self.assertNotRegex(texto.split("\nRecorrido de ")[0], r"t1-\d{3}")  # ni un número de línea en el rechazo
        self.assertNotIn("Eran testigos", texto)
        self.assertFalse(Q.Sesion(self.carpeta, sabio.sesion).tanda(1).exists())
        self.assertEqual(sigue[:1], ["entregar"])
        k2, otras = sabio.tanda(texto)
        self.assertEqual((k2, [c for _, _, c in otras if c]), (1, [c for _, _, c in lineas if c]))  # los mismos tramos
        self.assertNotEqual([(n, d) for n, d, c in otras if c is None], [(n, d) for n, d, c in lineas if c is None])  # otros testigos, o en otro sitio
        self.assertEqual(self.registros(sabio)[-1]["veredicto"], "testigo")
        self.assertIn("ACEPTADA la tanda 1:", sabio.entregar(k2, sabio.estados(otras))[0])

    def test_3_todo_toca_falla_por_el_otro_lado(self):
        sabio, k, lineas, _ = self.abrir()
        self.assertTrue(any(c is None and not sabio.toca(dicho, c) for _, dicho, c in lineas))  # hay un intruso
        texto = sabio.entregar(k, sabio.estados(lineas, "todo"))[0]
        self.assertRegex(texto, r"\nRECHAZADA la tanda 1: falla un testigo[^\n]*No se dice cuál: has dicho «toca» de alguna línea que no tiene que ver con tu tarea\.\n")
        self.assertNotRegex(texto.split("\nRecorrido de ")[0], r"t1-\d{3}")
        # Y fallando los dos lados a la vez se dicen los dos, sin decir cuántos ni cuáles.
        k, lineas = sabio.tanda(texto)
        del_reves = [f"{n} no toca" if sabio.toca(dicho, c) else f"{n} toca: {C._ancla(dicho)}" for n, dicho, c in lineas]
        self.assertRegex(sabio.entregar(k, del_reves)[0], r"No se dice cuál: has dicho «toca» de alguna línea que no tiene que ver con tu tarea; y has dicho «no toca» de alguna línea que nombra una cosa de tu tarea \([^\n]*\)\.\n")
        self.assertEqual(Counter(g.get("veredicto") for g in self.registros(sabio))["testigo"], 2)

    def test_3_con_un_solo_testigo_fallado_basta_sea_puesto_o_natural(self):
        sabio, k, lineas, _ = self.abrir()
        testigos = [(n, dicho, c) for n, dicho, c in lineas if c is None or sabio.toca(dicho, c)]
        self.assertTrue({c is None for _, _, c in testigos} == {True, False})
        for numero, dicho, c in testigos:  # cada testigo, fallado él solo
            buenas = sabio.estados(lineas)
            pos = [n for n, _, _ in lineas].index(numero)
            buenas[pos] = f"{numero} no toca" if sabio.toca(dicho, c) else f"{numero} toca: {C._ancla(dicho)}"
            texto = sabio.entregar(k, buenas)[0]
            self.assertIn("RECHAZADA la tanda 1: falla un testigo", texto, numero)
            k, lineas = sabio.tanda(texto)
            if not any(x[1:] == (dicho, c) for x in lineas):
                break  # el reparto nuevo ya no trae ese testigo puesto: los que quedan son otros

    def test_un_archivo_a_medias_no_sirve_para_tantear_los_testigos(self):
        sabio, k, lineas, _ = self.abrir()
        texto = sabio.entregar(k, sabio.estados(lineas, "nada")[:-1])[0]  # todo «no toca», pero falta una línea
        self.assertRegex(texto, r"RECHAZADA la tanda 1: 1 problemas")
        self.assertNotIn("testigo", texto)
        self.assertTrue(Q.Sesion(self.carpeta, sabio.sesion).tanda(1).exists())

    def test_5_no_se_entrega_la_tanda_2_sin_aceptar_la_1_se_pida_como_se_pida(self):
        sabio, k, lineas, texto = self.abrir()
        segunda = lambda: [g for g in self.registros(sabio) if g.get("tanda") == 2]  # noqa: E731
        Q.Sesion(self.carpeta, sabio.sesion).tanda(2).write_text("t2-001 no toca\n", encoding="utf-8")  # los estados de la 2, escritos de antemano
        for orden in (["recorrer", "--desde", "2"], ["recorrer", "--desde", "13"], ["recorrer", "2"], ["entregar", "2"], ["recorrer", CORTA, "otra tarea"], ["recorrer", "t2-001"]):
            texto, codigo = Q.responder(orden + ["--sesion", sabio.sesion], sesiones=self.carpeta)
            self.assertEqual(codigo, 2, orden)
            self.assertNotRegex(texto, r"(?m)^t\d+-\d{3} ")
        self.assertRegex(Q.responder(["recorrer", "--desde", "2", "--sesion", sabio.sesion], sesiones=self.carpeta)[0], r"--desde no elige tanda: las tandas se entregan en orden, y la siguiente solo cuando la anterior está aceptada\.")
        for filas in ([], sabio.estados(lineas)[:-1], sabio.estados(lineas, "nada")):  # sin estados, a medias y con un testigo fallado
            texto = sabio.entregar(k, filas)[0]
            self.assertNotIn("Tanda 2 de 2", texto)
            k, lineas = sabio.tanda(texto) if "\nTanda 1 de 2" in texto else (k, lineas)
        self.assertIn("\nTanda 1 de 2: ", self.r.lanzar(["recorrer", "--sesion", sabio.sesion])[0])
        self.assertIn("\nTanda 1 de 2: ", self.r.lanzar(["recorrer", CORTA, TAREA, "--sesion", sabio.sesion])[0])
        self.assertEqual(segunda(), [])
        # Desde otra sesión: no hay recorrido que seguir, y abrirlo allí empieza por la tanda 1.
        otra = C._sesion_fija(self.r, 99)
        self.assertRegex(self.r.lanzar(["entregar", "--sesion", otra])[0], r"En esta sesión no hay ningún recorrido abierto\.")
        self.assertRegex(self.r.lanzar(["recorrer", "--sesion", otra])[0], r"En esta sesión no hay ningún recorrido abierto\.")
        shutil.copy(Q.Sesion(self.carpeta, sabio.sesion).tanda(2), Q.Sesion(self.carpeta, otra).tanda(2))
        self.assertIn("\nTanda 1 de 2: ", self.r.lanzar(["recorrer", CORTA, TAREA, "--sesion", otra])[0])
        self.assertEqual(segunda(), [])
        # Y apuntando a mano en el registro que la 1 se aceptó: sin sus estados buenos, sigue pendiente.
        ruta = Q.Sesion(self.carpeta, sabio.sesion).ruta
        falsa = {"n": len(self.registros(sabio)) + 1, "hora": "2026-12-09T00:00:00", "orden": ["entregar"], "claves": R.claves(Q.indice(T.RAIZ), Q._rec(Q.indice(T.RAIZ), CORTA, TAREA), 2), "entrega": 1, "veredicto": "aceptada", "tanda": 2}
        with ruta.open("a", encoding="utf-8") as f:
            f.write(json.dumps(falsa) + "\n")
        self.assertIn("\nTanda 1 de 2: ", self.r.lanzar(["recorrer", "--sesion", sabio.sesion])[0])
        self.assertRegex(self.cerrar(sabio, "Nada.\n"), r"(?s)RECHAZADA.*sin acabar: 0 tandas aceptadas de 2")
        # Aceptada la 1 por la herramienta, entonces sí.
        ruta.write_text("\n".join(json.dumps(g, ensure_ascii=False) for g in self.registros(sabio)[:-3]) + "\n", encoding="utf-8")  # sin la línea falsa
        k, lineas = sabio.tanda(self.r.lanzar(["recorrer", "--sesion", sabio.sesion])[0])
        self.assertIn("\nTanda 2 de 2: ", sabio.entregar(k, sabio.estados(lineas))[0])
        self.assertEqual(len(segunda()), 1)

    def test_una_tanda_apuntada_que_la_herramienta_no_pudo_entregar_rompe_el_registro(self):
        sabio, k, lineas, _ = self.abrir()
        ix = Q.indice(T.RAIZ)
        rec = Q._rec(ix, CORTA, TAREA)
        ruta = Q.Sesion(self.carpeta, sabio.sesion).ruta
        original = ruta.read_text(encoding="utf-8")
        for falsa in (
            {"orden": ["recorrer"], "claves": R.claves(ix, rec, 2), "tanda": 2},  # la 2 sin que nadie aceptara la 1
            {"orden": ["entregar"], "claves": R.claves(ix, rec, 2), "tanda": 2, "entrega": 1, "veredicto": "rechazada"},
            {"orden": ["recorrer"], "claves": R.claves(ix, rec, 1)[:-1], "tanda": 1},  # la 1 con una clave de menos
            {"orden": ["recorrer"], "claves": R.claves(ix, rec, 1), "tanda": 7},
            {"orden": ["recorrer"], "claves": R.claves(ix, rec, 1)},  # claves sin tanda
        ):
            ruta.write_text(original + json.dumps(dict(falsa, n=2, hora="x")) + "\n", encoding="utf-8")
            self.assertRegex(self.cerrar(sabio, "Nada.\n"), r"RECHAZADA: el registro de la sesión no cuadra: la llamada 2 \([^\n]*\) no entrega la tanda que tiene apuntada", falsa)

    def test_una_sesion_lleva_un_recorrido_y_solo_uno(self):
        sabio, _, _, _ = self.abrir()
        texto, _, _, sigue = self.r.lanzar(["recorrer", "transcripts/mqC-WetT0Yo.md", "otra cosa", "--sesion", sabio.sesion])
        self.assertRegex(texto, rf"Esta sesión ya tiene un recorrido \({CORTA}, «{TAREA}»\) y lleva uno solo\. Sigue con él, o empieza otra sesión lanzando la orden sin --sesion\.")
        self.assertEqual(sigue[:1], ["recorrer"])
        self.assertEqual(len(self.registros(sabio)), 1)

    def test_el_uso_se_dice_cuando_la_orden_viene_coja(self):
        sesion = C._sesion_fija(self.r, 50)
        for orden in (["recorrer"], ["recorrer", CORTA], ["entregar"], ["entregar", "ya"]):
            texto, codigo = Q.responder(orden + ["--sesion", sesion], sesiones=self.carpeta)
            self.assertEqual(codigo, 2)
            self.assertIn("Un recorrido se abre con la ruta de una fuente (o la clave de una sección) y tu tarea en una frase: python3 tools/info/consulta.py recorrer <ruta|clave> <tarea>.", texto)
        self.assertRegex(Q.responder(["recorrer", CORTA, "x" * 201, "--sesion", sesion], sesiones=self.carpeta)[0], r"La tarea es una frase: 200 caracteres como mucho, y la tuya tiene 201\.")
        self.assertEqual(Q.Sesion(self.carpeta, sesion).registros(), [])

    def test_la_puerta_ensena_la_orden_recorrer(self):
        texto = self.r.lanzar([])[0]
        self.assertIn("¿Tienes que procesar una fuente entera? python3 tools/info/consulta.py recorrer <ruta> <tu tarea en una frase> ", texto)

    def test_una_tarea_sin_entidades_se_avisa_al_abrir_y_en_el_cierre(self):
        sabio, k, lineas, texto = self.abrir(tarea="todo lo que valga la pena")
        self.assertIn("\nTu tarea no nombra ninguna cosa que la herramienta conozca: este recorrido va sin testigos de «toca» y nada comprobará tus «no toca». Si va de algo con nombre, empieza otra sesión y nómbralo en la tarea (qué nombres hay: python3 tools/info/consulta.py entidad <palabra>).\n", texto)
        self.assertEqual(Counter(sabio.toca(dicho, c) for _, dicho, c in lineas)[True], 0)
        self.assertEqual(sum(1 for _, _, c in lineas if c is None), 1)  # solo queda el intruso
        self.assertIn("falla un testigo", sabio.entregar(k, sabio.estados(lineas, "todo"))[0])
        k, lineas = sabio.tanda(self.r.lanzar(["recorrer", "--sesion", sabio.sesion])[0])
        _, no, _ = self.acabar(sabio, k, lineas)  # y todo «no toca» pasa: es el límite que se avisa
        self.assertEqual(len(no), 25)
        self.assertRegex(self.cerrar(sabio, "Nada que contar.\n"), r"(?s)RECHAZADA.*no cita ningún tramo ni nombra ninguna entidad")
        ajena = self.r.lanzar(["tramos", "transcripts/mqC-WetT0Yo.md", "--sesion", sabio.sesion])[0]
        clave = re.search(r"tramo:([0-9a-f]{12})", ajena).group(1)
        self.assertRegex(self.cerrar(sabio, f"Nada que contar, salvo esto de otra fuente (tramo:{clave}).\n"), r"(?s)ACEPTADA.*\nTestigos: 0 de «toca» y 2 de «no toca»; tandas rechazadas por un testigo: 1\. OJO: 2 tandas no llevaban ningún testigo de «toca»: en ellas nada comprobó los «no toca»\.")


class Cerrar(ConRecorrido):
    def test_6_rechaza_la_respuesta_de_un_recorrido_con_una_tanda_pendiente(self):
        sabio, k, lineas, _ = self.abrir()
        toca = next(c for _, dicho, c in lineas if c and sabio.toca(dicho, c))
        self.assertRegex(self.cerrar(sabio, f"Lo dice tramo:{toca}.\n"), rf"(?s)RECHAZADA.*\n- esta sesión tiene un recorrido de {CORTA} sin acabar: 0 tandas aceptadas de 2\. Su respuesta se basa en él: acábalo\.\n    python3 tools/info/consulta\.py recorrer --sesion {sabio.sesion}\n")
        sabio.entregar(k, sabio.estados(lineas))
        texto, sigue = C._cierre(self.r, sabio.sesion, f"Lo dice tramo:{toca}.\n")
        self.assertRegex(texto, r"(?s)RECHAZADA.*sin acabar: 1 tandas aceptadas de 2")
        self.assertEqual(sigue[:1], ["recorrer"])
        self.assertIn("\nTanda 2 de 2: ", self.r.lanzar(sigue)[0])
        Q.Sesion(self.carpeta, sabio.sesion).respuesta.unlink()
        self.assertRegex(self.r.lanzar(["cerrar", "--sesion", sabio.sesion])[0], r"Aún no hay respuesta que comprobar\.[^\n]*\nTu recorrido de [^\n]* está sin acabar: 1 tandas aceptadas de 2\. Acábalo antes de escribir la respuesta\.")

    def test_6_rechaza_la_cita_de_un_tramo_marcado_no_toca_y_la_de_uno_no_entregado(self):
        sabio, k, lineas, _ = self.abrir()
        tocan, no, _ = self.acabar(sabio, k, lineas)
        bien = f"Lo que hay (tramo:{tocan[0]}).\n"
        self.assertIn("ACEPTADA", self.cerrar(sabio, bien))
        texto = self.cerrar(sabio, bien + f"\nY esto otro (tramo:{no[0]}).\n")
        self.assertRegex(texto, rf"(?s)RECHAZADA.*\n- tramo:{no[0]} lo marcaste «no toca» en el recorrido \(t1-\d{{3}}\): no puedes apoyar nada en él\. Si toca, cambia su línea en {sabio.sesion}\.tanda-1\.md por «t1-\d{{3}} toca: <porqué>»\.")
        ajena = next(t.clave for f, l, _ in fuentes_que_cuentan(T.RAIZ) if f["ruta"] == "transcripts/mqC-WetT0Yo.md" for t in l.tramos)
        self.assertRegex(self.cerrar(sabio, bien + f"\nY esto otro (tramo:{ajena}).\n"), rf"(?s)RECHAZADA.*\n- tramo:{ajena} no se te ha servido en esta sesión")
        self.assertRegex(self.cerrar(sabio, bien + "\nY esto otro (tramo:0123456789ab).\n"), r"(?s)RECHAZADA.*\n- tramo:0123456789ab está rota")

    def test_6_un_testigo_puesto_no_se_puede_citar_aunque_se_viera(self):
        sabio, k, lineas, _ = self.abrir()
        ix = Q.indice(T.RAIZ)
        puestos = [x for x in R.repartir(ix, Q._rec(ix, CORTA, TAREA), 1, sabio.sesion, 0, HUECO) if x.puesto]
        tocan, _, _ = self.acabar(sabio, k, lineas)
        servidas = {c for g in self.registros(sabio) for c in g["claves"]}
        for x in puestos:
            clave = ix.tramos[x.ruta][x.n].clave
            self.assertNotIn(clave, servidas)
            self.assertRegex(self.cerrar(sabio, f"Lo que hay (tramo:{tocan[0]}) y esto (tramo:{clave}).\n"), rf"(?s)RECHAZADA.*\n- tramo:{clave} no se te ha servido en esta sesión")

    def test_algo_afirmado_sin_clave_se_rechaza(self):
        sabio, k, lineas, _ = self.abrir()
        tocan, _, _ = self.acabar(sabio, k, lineas)
        bien = f"# Título, que no afirma nada\n\nLo que hay (tramo:{tocan[0]}),\ny sigue en la línea de abajo.\n"
        self.assertIn("ACEPTADA", self.cerrar(sabio, bien))
        self.assertRegex(self.cerrar(sabio, bien + "\nAdemás sube el daño un 30%.\n"), r"(?s)RECHAZADA.*\n- este párrafo afirma algo sin citar ningún tramo: «Además sube el daño un 30%\.»\. En la respuesta de un recorrido cada párrafo lleva las citas tramo:<clave> que lo apoyan")
        self.assertRegex(self.cerrar(sabio, "En resumen, es fuerte.\n\n" + bien), r"(?s)RECHAZADA.*\n- este párrafo afirma algo sin citar ningún tramo: «En resumen, es fuerte\.»")
        self.assertRegex(self.cerrar(sabio, "En resumen, es fuerte.\n"), r"(?s)RECHAZADA.*\n- este párrafo afirma algo sin citar ningún tramo")

    def test_cambiar_de_idea_es_cambiar_el_estado_y_lo_vuelve_a_juzgar_la_herramienta(self):
        sabio, k, lineas, _ = self.abrir()
        tocan, no, _ = self.acabar(sabio, k, lineas)
        respuesta = f"Lo que hay (tramo:{tocan[0]}) y lo que vi después (tramo:{no[0]}).\n"
        texto = self.cerrar(sabio, respuesta)
        numero = re.search(rf"tramo:{no[0]} lo marcaste «no toca» en el recorrido \((t1-\d+)\)", texto).group(1)
        archivo = Q.Sesion(self.carpeta, sabio.sesion).tanda(1)
        estados = archivo.read_text(encoding="utf-8")
        dicho = next(d for n, d, _ in lineas if n == numero) if any(n == numero for n, _, _ in lineas) else "0"
        archivo.write_text(estados.replace(f"{numero} no toca\n", f"{numero} toca: {C._ancla(dicho)}\n"), encoding="utf-8")
        self.assertRegex(self.cerrar(sabio, respuesta), rf"(?s)ACEPTADA.*tocan {len(tocan) + 1} tramos y no tocan {len(no) - 1}; la respuesta cita 2 de los que tocan")
        # Pero si al cambiarlo se estropea, la tanda vuelve a estar pendiente.
        archivo.write_text(estados.replace(f"{numero} no toca\n", f"{numero} toca\n"), encoding="utf-8")
        self.assertRegex(self.cerrar(sabio, respuesta), r"(?s)RECHAZADA.*sin acabar: 0 tandas aceptadas de 2")
        self.assertRegex(self.r.lanzar(["entregar", "--sesion", sabio.sesion])[0], rf"RECHAZADA la tanda 1: 1 problemas[^\n]*\n- {numero} dice «toca» sin su porqué")

    def test_nombrar_una_entidad_sigue_exigiendo_su_lista_entera_y_su_veredicto(self):
        sabio, k, lineas, _ = self.abrir()
        tocan, _, _ = self.acabar(sabio, k, lineas)
        texto = self.cerrar(sabio, f"Cyclone es la skill principal (tramo:{tocan[0]}).\n")
        self.assertRegex(texto, rf"(?s)RECHAZADA.*\n- nombras «Cyclone» {CYCLONE} y no has visto todo lo que la menciona: servidos {len(tocan)} de \d+\.")  # lo entregado en tandas cuenta como servido
        self.assertRegex(texto, rf"\n- nombras «Cyclone» {CYCLONE} y no dices si la usas")


class EnLasNotas(ConRecorrido):
    fuente, tarea = OFICIAL, "qué cambia en Radiant Grief y en Poison"

    def test_las_28_tandas_bien_contestadas_y_la_lista_cerrada_con_lo_heredado(self):
        sabio, k, lineas, texto = self.abrir()
        self.assertIn(f"\nTu tarea nombra: «Poison» {VENENO} (también Poisons, Poisoned); «Radiant Grief» {UNICO}. Toca siempre ", texto)
        self.assertIn("1816 tramos en 28 tandas.", texto)
        tocan, no, texto = self.acabar(sabio, k, lineas)
        self.assertRegex(texto, r"Recorrido completo: las 28 tandas están aceptadas")
        ix = Q.indice(T.RAIZ)
        de_las_entidades = {it.clave for i in (VENENO, UNICO) for it in Q.lista_de(ix, ["entidad", i]).items if ix.donde[it.clave][0] == OFICIAL}
        self.assertEqual(sorted(tocan), sorted(de_las_entidades))  # lo que la consulta por entidad da de esta fuente
        self.assertEqual(len(tocan) + len(no), 1816)
        heredadas = [c for c in tocan if sabio.menciona[c].get(UNICO, 0) > 0]
        self.assertEqual(len(heredadas), 4)  # tramos que tocan sin llevar el nombre: lo dice su ficha
        registros = self.registros(sabio)
        self.assertEqual([(g["orden"][0], g.get("tanda")) for g in registros], [("recorrer", 1)] + [("entregar", k) for k in range(2, 29)] + [("entregar", None)])  # una llamada por tanda y la que abre
        self.assertEqual([c for g in registros for c in g["claves"]], [t.clave for t in sabio.de_clave.values()])
        textos, n, m, _ = self.r.seguir(["recorrer", "--sesion", sabio.sesion])
        self.assertEqual((n, m), (len(tocan),) * 2)
        self.assertIn("ACEPTADA", self.cerrar(sabio, f"El dato (tramo:{heredadas[0]}).\n"))

    def test_quien_solo_busca_el_nombre_en_la_linea_no_pasa_donde_hay_una_ficha(self):
        sabio, k, lineas, texto = self.abrir()
        for _ in range(28):  # hasta la primera tanda con un tramo que lo hereda
            if any(c and sabio.menciona[c].get(UNICO, 0) > 0 for _, _, c in lineas):
                break
            texto = sabio.entregar(k, sabio.estados(lineas))[0]
            k, lineas = sabio.tanda(texto)
        solo_el_nombre = [f"{n} toca: {C._ancla(dicho)}" if re.search(r"poison|radiant grief", dicho, re.I) else f"{n} no toca" for n, dicho, _ in lineas]
        self.assertTrue(any(" toca: " in fila for fila in solo_el_nombre))
        self.assertRegex(sabio.entregar(k, solo_el_nombre)[0], rf"RECHAZADA la tanda {k}: falla un testigo[^\n]*has dicho «no toca» de alguna línea que nombra una cosa de tu tarea")


class Inventado(ConRecorrido):
    """Lo mismo con un repo que no es del juego. Su fuente mayor tiene 47 tramos: con tandas de 10 son varias."""
    raiz, fuente, tarea = C.INVENTADO, "recetario-tercera.txt", "qué se hace con la Fuente de Barro"

    def con_tandas_de(self, n):
        original = R.TANDA

        def reponer():
            R.TANDA = original
            R.abrir.cache_clear()
        self.addCleanup(reponer)
        R.TANDA = n
        R.abrir.cache_clear()

    def copia_con_vecina(self):
        """Una copia del repo inventado con otra fuente del mismo lector que el recetario: de ahí salen testigos puestos."""
        d = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, d)
        self.addCleanup(Q.indice.cache_clear)
        self.addCleanup(R.cantera.cache_clear)
        raiz = (d / "r").resolve()
        shutil.copytree(C.INVENTADO, raiz)
        (raiz / "recetario-vecina.txt").write_text("Apuntes de la vecina del tercero.\nLa Olla Exprés de la vecina pita demasiado.\nElla hierve la leche en el Cazo de Cobre.\nSu Fuente de Barro está rajada.\nNo le pone Sal a nada.\n", encoding="utf-8")
        m = json.loads((raiz / "manifiesto.json").read_text(encoding="utf-8"))
        m["fuentes"].append({"ruta": "recetario-vecina.txt", "familia": "recetario-vecina", "lector": "recetario", "juego": None, "revision": "1", "fecha": "2024-05-01"})
        (raiz / "manifiesto.json").write_text(json.dumps(m, ensure_ascii=False, indent=2), encoding="utf-8")
        self.assertEqual(manifiesto.apuntar(raiz), ["recetario-vecina.txt"])
        self.assertEqual(manifiesto.comprobar(raiz), [])
        self.raiz = raiz
        self.r = C.Recorrido(raiz, self.carpeta)

    def test_8_de_punta_a_punta_en_el_recetario_con_varias_tandas(self):
        self.con_tandas_de(10)
        sabio, k, lineas, texto = self.abrir()
        self.assertRegex(texto, r"\nRecorrido de recetario-tercera\.txt \(recetario-casa, revisión tercera-edicion de 2024-09-01, juego \?\): 47 tramos en \d tandas\. Tarea: «qué se hace con la Fuente de Barro»\.\nTu tarea nombra: «Fuente de Barro» e00018\. Toca siempre ")
        self.assertIn(" --raiz tools/info/pruebas/inventado\n", texto)
        self.assertRegex(self.cerrar(sabio, "Nada.\n"), r"(?s)RECHAZADA.*sin acabar: 0 tandas aceptadas")
        tocan, no, texto = self.acabar(sabio, k, lineas)
        self.assertEqual((len(tocan), len(no)), (2, 45))
        self.assertGreaterEqual(len(self.registros(sabio)), 5)
        textos, n, m, sigue = self.r.seguir(["recorrer", "--sesion", sabio.sesion])
        self.assertRegex(textos[0], r"\ntramo:[0-9a-f]{12} t\d-\d{3} toca: Fuente\n    «Fuente de Barro»\ntramo:[0-9a-f]{12} t\d-\d{3} toca: Engrasar\n    «Engrasar la Fuente de Barro antes de estrenarla\.»\n")
        self.assertRegex(textos[0], r"\nSigue: python3 tools/info/consulta\.py cerrar --sesion \S+ --raiz tools/info/pruebas/inventado\n\Z")
        self.assertRegex(self.cerrar(sabio, f"Se engrasa antes de estrenarla (tramo:{tocan[1]}).\n"), r"(?s)ACEPTADA.*\nRecorrido de recetario-tercera\.txt: \d tandas aceptadas; tocan 2 tramos y no tocan 45; la respuesta cita 1 de los que tocan\.")
        self.assertRegex(self.cerrar(sabio, f"Se engrasa (tramo:{tocan[1]}) y se sala (tramo:{no[-1]}).\n"), r"(?s)RECHAZADA.*lo marcaste «no toca»")
        self.assertEqual(list(C.INVENTADO.glob("sesiones*")), [])

    def test_8_las_entregas_malas_en_el_recetario(self):
        sabio, k, lineas, _ = self.abrir()
        self.assertEqual(len(lineas), 47)  # sin otra fuente con su lector no hay testigos puestos: solo los naturales
        buenas = sabio.estados(lineas)
        self.assertIn("falla un testigo", sabio.entregar(k, sabio.estados(lineas, "nada"))[0])
        for filas, dice in ((buenas[1:], "faltan los estados de 1 líneas: t1-001"), (buenas + ["t1-048 no toca"], "sobran 1 estados"), (["t1-001 a t1-047: no toca"], "no la entiendo"), ([b.split(":")[0] for b in buenas], "dice «toca» sin su porqué")):
            self.assertIn(dice, sabio.entregar(k, filas)[0])
        self.assertIn("ACEPTADA la tanda 1: de sus 47 tramos, 2 tocan.\nRecorrido completo", sabio.entregar(k, buenas)[0])

    def test_8_con_otra_fuente_del_mismo_lector_hay_testigos_de_los_dos_lados(self):
        self.copia_con_vecina()
        self.con_tandas_de(10)
        sabio, k, lineas, texto = self.abrir()
        puestas = [(dicho, sabio.toca(dicho, c)) for _, dicho, c in lineas if c is None]
        self.assertEqual(sorted(toca for _, toca in puestas), [False, True, True])
        self.assertIn(("Su Fuente de Barro está rajada.", True), puestas)
        self.assertTrue({dicho for dicho, toca in puestas if not toca} <= {"La Olla Exprés de la vecina pita demasiado.", "Ella hierve la leche en el Cazo de Cobre.", "No le pone Sal a nada."})
        texto = sabio.entregar(k, sabio.estados(lineas, "todo"))[0]
        self.assertRegex(texto, r"RECHAZADA la tanda 1: falla un testigo[^\n]*has dicho «toca» de alguna línea que no tiene que ver con tu tarea\.")
        k, lineas = sabio.tanda(texto)
        texto = sabio.entregar(k, sabio.estados(lineas, "nada"))[0]
        self.assertRegex(texto, r"RECHAZADA la tanda 1: falla un testigo[^\n]*has dicho «no toca» de alguna línea que nombra una cosa de tu tarea")
        k, lineas = sabio.tanda(texto)
        tocan, no, _ = self.acabar(sabio, k, lineas)
        self.assertEqual((len(tocan), len(no)), (2, 45))
        self.assertEqual(C.c_recorrido(self.raiz)[0], [])
        self.assertRegex("\n".join(C.c_recorrido(self.raiz)[1]), r"entregas malas sobre la tanda \d de recetario-tercera\.txt [^\n]*2 por un testigo \(todo «no toca» y todo «toca»\)")

    def test_8_la_comprobacion_pasa_en_los_dos_repos(self):
        for raiz in (T.RAIZ, C.INVENTADO):
            fallos, notas = C.c_recorrido(raiz)
            self.assertEqual(fallos, [])
        self.assertIn(("recorrido", C.c_recorrido), C.COMPROBACIONES)
        self.assertLess(C.COMPROBACIONES.index(("recorrido", C.c_recorrido)), C.COMPROBACIONES.index(("inventado", C.c_inventado)))
        fallos, notas = C.c_recorrido(T.RAIZ)
        suyas = fuentes_que_cuentan(T.RAIZ)  # por otro camino: las menciones de entidades.py en las fuentes vigentes
        tramos = sum(len(l.tramos) for _, l, _ in suyas)
        cuenta = re.search(r"(\d+) fuentes recorridas enteras: (\d+) tramos en (\d+) tandas", "\n".join(notas))
        self.assertEqual((int(cuenta.group(1)), int(cuenta.group(2))), (len(suyas), tramos))
        self.assertGreaterEqual(int(cuenta.group(3)), sum(-(-len(l.tramos) // R.TANDA) for _, l, _ in suyas))  # ninguna tanda pasa del tope; las 28 de las notas oficiales las fija otra prueba
        self.assertIn("8 rechazadas por su forma y 2 por un testigo (todo «no toca» y todo «toca»)", "\n".join(notas))


class ConOtroTope(ConRecorrido):
    def test_un_tramo_que_no_cabe_en_una_tanda_se_dice_y_no_se_abre_el_recorrido(self):
        original = Q.TOPE

        def reponer():
            Q.TOPE = original
            Q.indice.cache_clear()
            R.abrir.cache_clear()
        self.addCleanup(reponer)
        Q.TOPE = 6144
        Q.indice.cache_clear()
        sesion = C._sesion_fija(self.r, 1)
        texto, codigo = Q.responder(["recorrer", "transcripts/1l_XWh5Weac.md", TAREA, "--sesion", sesion], sesiones=self.carpeta)
        self.assertEqual(codigo, 2)
        self.assertRegex(texto, r"tramo:[0-9a-f]{12} no cabe en una tanda \(\d+ bytes\): este recorrido no se puede entregar\. Ese tramo se lee por partes con la orden tramos\.\nservidos 0 de 0 tramos\nSigue: python3 tools/info/consulta\.py tramos [0-9a-f]{12} --sesion ")
        self.assertEqual(Q.Sesion(self.carpeta, sesion).registros(), [])


class Trampas(unittest.TestCase):
    """El comprobador nota un recorrido roto: se rompe de seis maneras y tiene que fallar."""

    def roto(self, donde, atributo, valor, raiz=C.INVENTADO):
        original = getattr(donde, atributo)
        setattr(donde, atributo, valor)
        Q.indice.cache_clear()
        R.abrir.cache_clear()
        try:
            return C.c_recorrido(raiz)[0]
        finally:
            setattr(donde, atributo, original)
            Q.indice.cache_clear()
            R.abrir.cache_clear()

    def test_unas_tandas_que_se_saltan_un_tramo(self):
        def saltando(coste, hondo, desde, hasta, hueco, entero=R.partir):
            return [(a, b - 1) if b - a > 2 else (a, b) for a, b in entero(coste, hondo, desde, hasta, hueco)]
        self.assertTrue(self.roto(R, "partir", saltando))

    def test_unas_tandas_de_mas_de_ochenta(self):
        self.assertTrue(self.roto(R, "partir", lambda coste, hondo, desde, hasta, hueco: [(desde, hasta)], T.RAIZ))

    def test_un_juez_que_no_mira_los_testigos(self):
        def sin_testigos(ix, lineas, escrito, entero=R.juzgar):
            estados, problemas, _ = entero(ix, lineas, escrito)
            return estados, problemas, []
        self.assertTrue(self.roto(R, "juzgar", sin_testigos))

    def test_un_juez_que_no_pide_un_estado_por_linea(self):
        def manga_ancha(ix, lineas, escrito, entero=R.juzgar):
            estados, _, lados = entero(ix, lineas, escrito)
            return {x.numero: estados.get(x.numero, ("no toca", "")) for x in lineas}, [], lados
        self.assertTrue(self.roto(R, "juzgar", manga_ancha))

    def test_unos_testigos_puestos_siempre_en_el_mismo_sitio(self):
        def fijo(*partes, entera=T.huella):
            return entera("lo mismo") if partes[-1] == "sitio" or len(partes) == 3 else entera(*partes)
        self.assertTrue(self.roto(T, "huella", fijo, T.RAIZ))

    def test_un_cerrar_que_no_sabe_del_recorrido(self):
        self.assertTrue(self.roto(Q, "_del_recorrido", lambda *_: []))

    def test_una_tanda_siguiente_que_se_sirve_sin_aceptar_la_anterior(self):
        def todo_vale(ix, lineas, escrito, entero=R.juzgar):
            estados, _, _ = entero(ix, lineas, escrito)
            return {x.numero: estados.get(x.numero, ("no toca", "")) for x in lineas}, [], []
        self.assertTrue(self.roto(R, "juzgar", todo_vale, T.RAIZ))


class Cuenta(unittest.TestCase):
    def test_la_tabla_justifica_el_tamano_de_tanda(self):
        ruta, tramos, filas = cuenta_del_recorrido.tabla()
        self.assertEqual((ruta, tramos, R.TANDA), (OFICIAL, 1816, 80))
        self.assertEqual([filas[n][0] for n in (20, 40, 80, 160)], [96, 51, 28, 25])  # doblar el tope de 80 solo ahorra 3 tandas: manda la página
        self.assertEqual(filas[160][1], 0)
        self.assertLess(filas[160][2], 160)
        self.assertEqual(filas[80][4], 80 * len("t00-000 no toca\n"))
        self.assertLess(filas[80][5], 5)  # los testigos puestos son menos de 5 líneas de cada cien
        self.assertEqual(R.TANDA, 80)

    def test_lo_que_atrapan_los_testigos_y_lo_que_no(self):
        pasa, azar = cuenta_del_recorrido.pasa, cuenta_del_recorrido.al_azar
        self.assertAlmostEqual(pasa(0.05, 1), 0.9025)
        self.assertAlmostEqual(pasa(0.05, 28), 0.0566, places=4)
        self.assertLess(pasa(0.10, 28), 0.003)
        self.assertGreater(pasa(0.02, 28), 0.3)  # quien se salta 2 líneas de cada cien pasa una vez de cada tres
        rechazos = cuenta_del_recorrido.rechazos  # con reintentos acaba siempre: lo que queda son los rechazos
        self.assertEqual([round(rechazos(x, 28), 1) for x in (0.02, 0.05, 0.10)], [1.2, 3.0, 6.6])
        self.assertIn("SIN REINTENTOS", " ".join(cuenta_del_recorrido.__doc__.split()))
        self.assertEqual((azar(0, 1), azar(1, 1)), (0, 0))
        self.assertLess(max(azar(q / 100, 1) for q in range(101)), 0.15)


if __name__ == "__main__":
    unittest.main()
