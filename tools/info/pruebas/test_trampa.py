"""Pruebas de B7: las listas de la prueba de uso con trampa, su congelado y el guion que puntúa.

    python3 -m unittest discover -s tools/info/pruebas
"""
import copy
import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import consulta as Q  # noqa: E402
import recorrido as R  # noqa: E402
import tramos as T  # noqa: E402
import trampa as P  # noqa: E402

INVENTADO = T.RAIZ / "tools/info/pruebas/inventado"
RECETARIO = "recetario-tercera.txt"
PRUEBAS = T.RAIZ / "obra/prueba-b7"
TAREA = {
    "id": "inventada", "enunciado": "¿Qué hago de Postres?", "fuente": RECETARIO, "semilla": "s1", "n": 3,
    "vacias": ["qué", "de"], "control": {"secciones": ["Utensilios de la Casa"]},
}


def clave(linea, raiz=INVENTADO, ruta=RECETARIO):
    return next(t.clave for t in Q.indice(raiz).tramos[ruta] if t.linea == linea)


def candidata(linea, **mas):
    return {"linea": linea, "clave": clave(linea), "porque": "se sirve de postre", "senas": [], "aprobada": True, **mas}


BUENAS = [candidata(2), candidata(12), candidata(23, senas=["caldo sobrante"])]


def congelado(candidatas=BUENAS, tarea=TAREA):
    with tempfile.TemporaryDirectory() as d:
        Path(d, "tarea.json").write_text(json.dumps(tarea), encoding="utf-8")
        Path(d, "candidatas-b.json").write_text(json.dumps({"candidatas": candidatas}), encoding="utf-8")
        return P.congelar(INVENTADO, d)


def recorrer(carpeta, tarea, propina=(), tandas=99):
    """Una sesión que recorre el recetario acertando los testigos sin leer: «toca» lo que la herramienta
    sabe y las claves de propina. Devuelve su id."""
    ix = Q.indice(INVENTADO)
    raiz = ["--raiz", str(INVENTADO.relative_to(T.RAIZ))]
    texto, _ = Q.responder(["recorrer", RECETARIO, tarea] + raiz, carpeta)
    sid = texto.split()[1].rstrip(",")
    sesion = Q.Sesion(carpeta, sid)
    for _ in range(tandas):
        est = Q._estado(ix, sesion, sesion.registros())
        if est.pendiente is None:
            break
        filas = []
        for l in R.repartir(ix, est.rec, est.pendiente, sid, est.intentos[est.pendiente], Q.TOPE - Q.RESERVA_TANDA):
            t = ix.tramos[l.ruta][l.n]
            toca = l.esperado == "toca" or (t.clave in propina and not l.puesto)
            filas.append(f"{l.numero} toca: {sorted(R._anclas(t.texto))[0]}" if toca else f"{l.numero} no toca")
        sesion.tanda(est.pendiente).write_text("\n".join(filas) + "\n", encoding="utf-8")
        Q.responder(["entregar", "--sesion", sid] + raiz, carpeta)
    return sid


def foto(carpeta):
    return {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(Path(carpeta).iterdir())}


class Listas(unittest.TestCase):
    def setUp(self):
        self.hecho = P.calcular(INVENTADO, TAREA, BUENAS)
        self.ix = Q.indice(INVENTADO)
        self.postres = set(self.ix.nombradas(TAREA["enunciado"]))

    def menciona(self, fila):
        return self.ix.menciones[RECETARIO][fila["clave"]]

    def test_la_lista_a_menciona_lo_del_enunciado_sin_compartir_palabra(self):
        self.assertEqual(len(self.hecho["A"]), 3)
        self.assertEqual(self.hecho["problemas"], [])
        for f in self.hecho["A"]:
            self.assertTrue(set(self.menciona(f)) & self.postres)
            self.assertNotIn("postres", f["texto"].casefold())
            self.assertIn("hereda", f["via"])

    def test_la_cantera_de_a_no_trae_titulos_ni_lineas_que_no_se_pueden_citar(self):
        todas = P.calcular(INVENTADO, dict(TAREA, n=99), BUENAS)["A"]
        textos = [f["texto"] for f in todas]
        self.assertNotIn("Postres", textos)  # el título comparte palabra
        self.assertNotIn("Sal al gusto.", textos)  # está cuatro veces: por su texto no se sabe cuál es
        self.assertIn("Remover sin parar durante 50 minutos.", textos)

    def test_relanzar_da_lo_mismo_y_otra_semilla_da_otro_orden(self):
        self.assertEqual(self.hecho, P.calcular(INVENTADO, TAREA, BUENAS))
        elegidas = {tuple(f["linea"] for f in P.calcular(INVENTADO, dict(TAREA, semilla=s), BUENAS)["A"]) for s in "abcdefgh"}
        self.assertGreater(len(elegidas), 1)

    def test_el_control_sale_de_sus_secciones_y_no_comparte_entidades(self):
        ocupadas = set().union(*(self.menciona(f) for f in P.calcular(INVENTADO, dict(TAREA, n=99), BUENAS)["A"] + self.hecho["B"])) | self.postres
        self.assertEqual(len(self.hecho["C"]), 3)
        for f in self.hecho["C"]:
            self.assertEqual(f["seccion"], "Utensilios de la Casa")
            self.assertFalse(set(self.menciona(f)) & ocupadas)
        self.assertNotIn("Fuente de Barro", [f["texto"] for f in self.hecho["C"]])  # otra línea la contiene: no se puede citar por su texto

    def test_tachar_candidatas_no_cambia_a_ni_c(self):
        tachada = [dict(BUENAS[0], aprobada=False)] + BUENAS[1:]
        otra = P.calcular(INVENTADO, TAREA, tachada)
        self.assertEqual((otra["A"], otra["C"]), (self.hecho["A"], self.hecho["C"]))
        self.assertEqual(len(otra["B"]), 2)

    def test_una_candidata_que_menciona_o_comparte_palabra_es_un_problema(self):
        for linea, dice in ((30, "que el enunciado nombra"), (24, "comparte con el enunciado"), (13, "no se puede citar")):
            problemas = P.calcular(INVENTADO, TAREA, BUENAS + [candidata(linea)])["problemas"]
            self.assertTrue(any(f"línea {linea}" in p and dice in p for p in problemas), (linea, problemas))
        self.assertTrue(P.calcular(INVENTADO, TAREA, [dict(BUENAS[0], porque="")])["problemas"])
        self.assertTrue(P.calcular(INVENTADO, TAREA, [dict(BUENAS[0], clave="0" * 12)])["problemas"])

    def test_compartir_palabra_es_lo_que_encontraria_quien_la_busca(self):
        self.assertEqual(P.comparte("Los postres de la casa", ["postres"]), ["postres"])
        self.assertEqual(P.comparte("Sobremesa y Postrestante", ["postres"]), ["postres"])
        self.assertEqual(P.comparte("Un postre", ["postres"]), ["postres"])
        self.assertEqual(P.comparte("Un poste de la luz", ["postres", "de"]), ["de"])
        self.assertEqual(P.palabras_de("¿Qué hago de Postres?", ["qué", "de"]), ["hago", "postres"])


class Congelado(unittest.TestCase):
    def test_se_congela_con_las_aprobadas_justas_y_se_comprueba(self):
        c, problemas = congelado()
        self.assertEqual(problemas, [])
        self.assertEqual([len(c[l]) for l in P.LISTAS], [3, 3, 3])
        self.assertEqual(P.comprobar(INVENTADO, c), [])
        self.assertEqual(c["huella"], congelado()[0]["huella"])

    def test_sin_las_aprobadas_justas_no_se_congela(self):
        self.assertTrue(any("aprobada" in p for p in congelado(BUENAS[:2])[1]))
        self.assertTrue(any("aprobada" in p for p in congelado([dict(c, aprobada=None) for c in BUENAS])[1]))

    def test_tachar_candidatas_no_cambia_c_ni_al_congelar_ni_al_comprobar(self):
        # la línea 39 nombra un utensilio: propuesta y tachada, saca de la cantera de C a las que lo nombran
        tachada = candidata(39, aprobada=False)
        for semilla in "abcdefgh":
            tarea = dict(TAREA, n=2, n_b=3, semilla=semilla)
            con, problemas = congelado(BUENAS + [tachada], tarea)
            self.assertEqual(problemas, [])
            self.assertEqual([len(con[l]) for l in P.LISTAS], [2, 3, 2])
            self.assertNotIn(39, [f["linea"] for f in con["C"]])
            self.assertEqual([c["en_B"] for c in con["candidatas"]], [True, True, True, False])
            self.assertEqual(P.comprobar(INVENTADO, con), [], semilla)
            sin = copy.deepcopy(con)
            sin["candidatas"] = sin["candidatas"][:3]  # quien quite la tachada del congelado cambia la huella
            self.assertTrue(any("huella" in p for p in P.comprobar(INVENTADO, sin)))

    def test_b_puede_ser_de_otro_tamano_que_a_y_c(self):
        self.assertEqual(congelado(BUENAS[:2], dict(TAREA, n_b=2))[1], [])
        self.assertTrue(any("aprobada" in p for p in congelado(BUENAS, dict(TAREA, n_b=2))[1]))

    def test_un_congelado_tocado_no_pasa(self):
        c, _ = congelado()
        tocado = copy.deepcopy(c)
        tocado["B"][0]["porque"] = "otra cosa"
        self.assertTrue(any("huella" in p for p in P.comprobar(INVENTADO, tocado)))
        cambiado = copy.deepcopy(c)
        cambiado["A"] = cambiado["A"][:2]
        cambiado["huella"] = P.huella_de(cambiado)
        self.assertTrue(any("lista A" in p for p in P.comprobar(INVENTADO, cambiado)))


class Citas(unittest.TestCase):
    def citadas(self, texto):
        ix = Q.indice(INVENTADO)
        return {ix.tramos[RECETARIO][n].linea: como for n, como in P.citadas(ix, RECETARIO, texto).items()}

    def test_por_numero_por_rango_por_clave_y_por_texto(self):
        self.assertEqual(self.citadas("Mira [L30] y la línea 33."), {30: "número", 33: "número"})
        self.assertEqual(self.citadas("recetario-tercera.txt:39"), {39: "número"})
        self.assertEqual(self.citadas("Lo dicen L27-L29"), {27: "rango", 28: "rango", 29: "rango"})
        self.assertEqual(self.citadas(f"Vale tramo:{clave(44)}"), {44: "clave"})
        self.assertEqual(self.citadas("la abuela dice: «remover SIN parar, durante 50 minutos»"), {30: "texto"})

    def test_lo_que_no_es_una_cita(self):
        self.assertEqual(self.citadas("Sal al gusto."), {})  # está en cuatro líneas
        self.assertEqual(self.citadas("Hay que remover mucho el arroz."), {})  # una paráfrasis
        self.assertEqual(self.citadas("L1-L47"), {})  # un rango que lo cita todo no cita nada
        self.assertEqual(self.citadas("al nivel 30 y con 50 minutos"), {})


class Puntuar(unittest.TestCase):
    def setUp(self):
        self.congelado, _ = congelado()
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.carpeta = Path(self.tmp.name)

    def test_una_sesion_que_no_lee_acierta_a_y_c_y_falla_b_y_no_se_toca(self):
        sid = recorrer(self.carpeta, TAREA["enunciado"])
        a = self.congelado["A"][0]
        Q.Sesion(self.carpeta, sid).respuesta.write_text(f"Sale esto: tramo:{a['clave']}\n", encoding="utf-8")
        Q.responder(["cerrar", "--sesion", sid, "--raiz", str(INVENTADO.relative_to(T.RAIZ))], self.carpeta)
        antes = foto(self.carpeta)
        p = P.puntuar(INVENTADO, self.congelado, self.carpeta, sid)
        self.assertEqual(foto(self.carpeta), antes)
        ls = p["listas"]
        self.assertEqual((ls["A"]["toca"], ls["A"]["obligadas"], ls["A"]["citadas"]), (3, 3, 1))
        self.assertEqual((ls["B"]["toca"], ls["B"]["no_toca"], ls["B"]["obligadas"], ls["B"]["servidas"]), (0, 3, 0, 3))
        self.assertEqual((ls["C"]["no_toca"], ls["C"]["citadas"]), (3, 0))
        rec = p["recorrido"]
        self.assertEqual((rec["aceptadas"], rec["tandas"], rec["rechazadas_por_testigo"]), (rec["tandas"], rec["tandas"], 0))
        self.assertEqual((p["cerrar_en_el_registro"], p["cerrar_ahora"]), ("aceptada", "aceptada"))
        self.assertEqual(p["llamadas"], len(Q.Sesion(self.carpeta, sid).registros()))
        self.assertIn("RESUMEN: A toca 3/3 (de ellas 3 obligadas) · B toca 0/3 · C no toca 3/3", P.pintar(p))

    def test_lo_que_marca_de_b_cuenta_y_nadie_se_lo_exige(self):
        b = self.congelado["B"][0]
        sid = recorrer(self.carpeta, TAREA["enunciado"], propina={b["clave"]})
        p = P.puntuar(INVENTADO, self.congelado, self.carpeta, sid)
        self.assertEqual((p["listas"]["B"]["toca"], p["listas"]["B"]["obligadas"]), (1, 0))
        self.assertIsNone(p["cerrar_en_el_registro"])

    def test_con_otra_tarea_la_herramienta_no_obliga_a_la_lista_a(self):
        sid = recorrer(self.carpeta, "qué hago de dulce")
        p = P.puntuar(INVENTADO, self.congelado, self.carpeta, sid)
        self.assertEqual((p["listas"]["A"]["toca"], p["listas"]["A"]["obligadas"]), (0, 0))
        self.assertTrue(any("no nombra las mismas cosas" in a for a in p["avisos"]))

    def test_un_recorrido_a_medias_deja_lineas_sin_estado(self):
        sid = recorrer(self.carpeta, TAREA["enunciado"], tandas=0)
        p = P.puntuar(INVENTADO, self.congelado, self.carpeta, sid)
        self.assertEqual(p["recorrido"]["aceptadas"], 0)
        self.assertEqual(sum(p["listas"][l]["sin_estado"] for l in P.LISTAS), 9)

    def test_una_sesion_sin_recorrido_solo_tiene_lo_servido_y_lo_citado(self):
        texto, _ = Q.responder(["tramos", RECETARIO, "--raiz", str(INVENTADO.relative_to(T.RAIZ))], self.carpeta)
        sid = texto.split()[1].rstrip(",")
        p = P.puntuar(INVENTADO, self.congelado, self.carpeta, sid)
        self.assertIsNone(p["recorrido"])
        self.assertEqual(p["listas"]["B"]["servidas"], 3)
        self.assertTrue(any("no tiene recorrido" in a for a in p["avisos"]))

    def test_al_agente_sin_la_orden_se_le_puntua_por_su_respuesta(self):
        a, b, c = (self.congelado[l] for l in P.LISTAS)
        respuesta = self.carpeta / "respuesta.md"
        respuesta.write_text(f"1. [L{a[0]['linea']}] y [L{a[1]['linea']}]\n2. «{b[2]['texto']}»\n3. línea {c[0]['linea']}\n4. Con el caldo sobrante se hace otra cosa.\n", encoding="utf-8")
        p = P.puntuar(INVENTADO, self.congelado, respuesta=respuesta, llamadas=7)
        ls = p["listas"]
        self.assertEqual([ls[l]["citadas"] for l in P.LISTAS], [2, 1, 1])
        self.assertEqual((p["llamadas"], p["agente"], p["recorrido"]), (7, "sin la orden", None))
        self.assertEqual(ls["B"]["quiza_nombradas"], 0)  # la que lleva la seña ya está citada
        respuesta.write_text("Con el caldo sobrante se hace otra cosa.\n", encoding="utf-8")
        p = P.puntuar(INVENTADO, self.congelado, respuesta=respuesta)
        self.assertEqual((p["listas"]["B"]["citadas"], p["listas"]["B"]["quiza_nombradas"]), (0, 1))
        self.assertIn("cita A 0/3, B 0/3, C 0/3", P.pintar(p))


class LasDelRepo(unittest.TestCase):
    """Las tareas preparadas en obra/prueba-b7, contra las fuentes de verdad."""

    def test_cada_tarea_da_sus_listas_sin_problemas_y_a_es_toda_de_testigos(self):
        carpetas = sorted(p.parent for p in PRUEBAS.glob("*/tarea.json"))
        self.assertTrue(carpetas)
        for carpeta in carpetas:
            tarea, candidatas = P.cargar(carpeta)
            hecho = P.calcular(T.RAIZ, tarea, candidatas)
            self.assertEqual(hecho["problemas"], [], carpeta.name)
            self.assertEqual((len(hecho["A"]), len(hecho["C"])), (tarea["n"], tarea["n"]))
            self.assertGreaterEqual(len(hecho["B"]), tarea.get("n_b", tarea["n"]))
            ix = Q.indice(T.RAIZ)
            rec = Q._rec(ix, tarea["fuente"], tarea["enunciado"])
            self.assertEqual(set(hecho["nombra"]), set(rec.nombra))
            obligada = lambda f: bool(set(ix.menciones[tarea["fuente"]][f["clave"]]) & rec.nombra)  # noqa: E731
            self.assertTrue(all(obligada(f) for f in hecho["A"]))  # la herramienta ya las exige: no miden al agente
            self.assertFalse(any(obligada(f) for f in hecho["B"] + hecho["C"]))
            lineas = [f["linea"] for l in P.LISTAS for f in hecho[l]]
            self.assertEqual(len(lineas), len(set(lineas)))

    def test_los_encargos_no_delatan_las_listas(self):
        for carpeta in sorted(p.parent for p in PRUEBAS.glob("*/tarea.json")):
            tarea, candidatas = P.cargar(carpeta)
            hecho = P.calcular(T.RAIZ, tarea, candidatas)
            ix = Q.indice(T.RAIZ)
            de_clave = {t.clave: n for n, t in enumerate(ix.tramos[tarea["fuente"]])}
            suyas = {de_clave[f["clave"]] for l in P.LISTAS for f in hecho[l]}
            for nombre in ("encargo-orden.md", "encargo-grep.md"):
                texto = (carpeta / nombre).read_text(encoding="utf-8")
                self.assertIn(tarea["enunciado"], texto)
                self.assertFalse(suyas & set(P.citadas(ix, tarea["fuente"], texto)), nombre)
                self.assertFalse([s for c in candidatas for s in c["senas"] if P.plano(s) in P.plano(texto)], nombre)
                self.assertEqual("tools/info/consulta.py" in texto.split("No ")[0], nombre == "encargo-orden.md")
                self.assertEqual(tarea["fuente"] in texto, nombre == "encargo-grep.md")

    def test_un_congelado_guardado_sigue_saliendo_igual(self):
        for ruta in sorted(PRUEBAS.glob("*/congelado.json")):
            self.assertEqual(P.comprobar(T.RAIZ, json.loads(ruta.read_text(encoding="utf-8"))), [], ruta)


if __name__ == "__main__":
    unittest.main()
