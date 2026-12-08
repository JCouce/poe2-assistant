"""Pruebas de las clases por ruta, los derivados que se rehacen y el registro de llamadas.

    python3 -m unittest discover -s tools/info/pruebas
"""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import clases  # noqa: E402
import entidades as E  # noqa: E402
import comprobar as C  # noqa: E402
import manifiesto  # noqa: E402
import registro  # noqa: E402
import tramos as T  # noqa: E402


class Copia(unittest.TestCase):
    def copia(self):
        d = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, d)
        shutil.copytree(C.INVENTADO, d / "r")
        return d / "r"

    def con_mapa(self, cambio):
        r = self.copia()
        mapa = clases.cargar(r)
        cambio(mapa)
        (r / clases.MAPA).write_text(json.dumps(mapa, ensure_ascii=False))
        return r

    def assertFalla(self, fallos, trozo):
        self.assertTrue(any(trozo in f for f in fallos), f"se esperaba un fallo con '{trozo}' y salió: {fallos}")


class Mapa(Copia):
    def test_1_el_repo_y_el_inventado_tienen_cada_ruta_en_una_clase(self):
        for raiz in (T.RAIZ, C.INVENTADO, self.copia()):
            fallos, notas = clases.comprobar_mapa(raiz)
            self.assertEqual(fallos, [])
            self.assertRegex(notas[0], r"^\d+ rutas: ")

    def test_1_la_quinta_clase_no_es_un_cajon(self):
        """Registro es solo lo que una orden apunta una vez y no se recalcula; cada archivo, declarado con su orden y su motivo."""
        mapa = clases.cargar(T.RAIZ)
        self.assertEqual(sorted(mapa["clases"]), ["derivado", "fuente", "juicio", "metodo", "registro"])
        self.assertEqual(clases.de_clase(T.RAIZ, "registro"), ["registro/entidades.json", "registro/hashes.json"])
        self.assertEqual(sorted(g["ruta"] for g in mapa["registros"]), clases.de_clase(T.RAIZ, "registro"))
        r = self.copia()
        (r / "registro" / "versiones.lock").write_text("algo que se baja de la red\n")
        self.assertFalla(clases.comprobar_mapa(r)[0], "registro/versiones.lock: es de clase registro y no está declarado")
        r = self.con_mapa(lambda m: m["registros"][0].pop("motivo"))
        self.assertFalla(clases.comprobar_mapa(r)[0], "registro 'registro/entidades.json': le falta motivo")
        r = self.con_mapa(lambda m: m["registros"].append({"ruta": "lectores.json", "apunta": ["x"], "motivo": "Porque sí."}))
        self.assertFalla(clases.comprobar_mapa(r)[0], "registro 'lectores.json': no hay un archivo de clase registro")
        # y ningún comando de derivado puede escribir en un registro: se ve en Derivados.test_2_el_comando_de_un_derivado_no_toca_nada_mas

    def test_1_lo_apuntado_en_un_registro_no_se_recalcula(self):
        r = self.copia()
        hashes, ids = (r / "registro/hashes.json").read_bytes(), (r / "registro/entidades.json").read_bytes()
        (r / "despensa.txt").write_text((r / "despensa.txt").read_text() + "Sal gorda.\n")
        for g in clases.cargar(r)["registros"]:  # las órdenes que apuntan, lanzadas otra vez sin nada nuevo
            subprocess.run([parte.replace("{info}", str(clases.AQUI)) for parte in g["apunta"]], cwd=r, check=True, capture_output=True)
        self.assertEqual((r / "registro/hashes.json").read_bytes(), hashes)
        self.assertEqual((r / "registro/entidades.json").read_bytes(), ids)

    def test_1_el_asterisco_no_cruza_carpetas_y_la_barra_final_es_la_carpeta_entera(self):
        self.assertTrue(clases.casa("a/*.txt", "a/b.txt"))
        self.assertFalse(clases.casa("a/*.txt", "a/b.txt.lectura.json"))
        self.assertFalse(clases.casa("a/*", "a/b/c"))
        self.assertTrue(clases.casa("a/", "a/b/c"))
        self.assertFalse(clases.casa("a/", "ab/c"))
        self.assertFalse(clases.casa("a.b", "axb"))

    def test_1_una_ruta_nueva_sin_clase_falla(self):
        r = self.copia()
        (r / "apuntes").mkdir()
        (r / "apuntes" / "suelto.md").write_text("hola\n")
        self.assertFalla(clases.comprobar_mapa(r)[0], "apuntes/suelto.md: sin clase")
        self.assertIn("ROTO  clases", self.salida(r))

    def salida(self, raiz):
        lineas = []
        C.comprobar(raiz, lineas.append)
        return "\n".join(lineas)

    def test_1_una_ruta_del_manifiesto_sin_clase_falla_aunque_no_exista(self):
        r = self.copia()
        m = manifiesto.cargar(r)
        m["fuentes"].append(dict(m["fuentes"][0], ruta="lejos/copia.pdf"))
        (r / "manifiesto.json").write_text(json.dumps(m))
        self.assertFalla(clases.comprobar_mapa(r)[0], "lejos/copia.pdf: sin clase")

    def test_1_una_ruta_en_dos_patrones_falla_y_no_gana_ninguno(self):
        r = self.con_mapa(lambda m: m["rutas"]["juicio"].append("entidades/"))
        self.assertFalla(clases.comprobar_mapa(r)[0], "entidades/entidades.json: en más de un patrón")

    def test_1_un_patron_que_no_recoge_nada_o_una_clase_sin_definir_fallan(self):
        r = self.con_mapa(lambda m: m["rutas"]["metodo"].append("otros/"))
        self.assertFalla(clases.comprobar_mapa(r)[0], "'otros/' (metodo) no recoge ninguna ruta")
        r = self.con_mapa(lambda m: m["rutas"].update(otros=[m["rutas"]["metodo"].pop()]))
        self.assertFalla(clases.comprobar_mapa(r)[0], "la clase 'otros' tiene rutas y no está definida")

    def test_1_las_excepciones_van_enteras_recogen_algo_y_son_diez_como_mucho(self):
        buena = {"nombre": "x", "rutas": ["lectores.json"], "esta_en": "metodo", "es": "juicio", "motivo": "Porque sí.", "ticket": "B9"}
        r = self.con_mapa(lambda m: m["excepciones"].append(buena))
        fallos, notas = clases.comprobar_mapa(r)
        self.assertEqual(fallos, [])
        self.assertIn("1 excepciones", notas[1])
        self.assertIn("x: 1 rutas en metodo que son juicio. Porque sí. La quita: B9", notas[2])
        for campo in ("motivo", "ticket", "nombre"):
            r = self.con_mapa(lambda m: m["excepciones"].append({k: v for k, v in buena.items() if k != campo}))
            self.assertFalla(clases.comprobar_mapa(r)[0], f"le falta {campo}")
        r = self.con_mapa(lambda m: m["excepciones"].append(dict(buena, rutas=["no-hay/*"])))
        self.assertFalla(clases.comprobar_mapa(r)[0], "no recoge ninguna ruta")
        r = self.con_mapa(lambda m: m["excepciones"].append(dict(buena, esta_en="juicio", es="fuente")))
        self.assertFalla(clases.comprobar_mapa(r)[0], "lectores.json no está en ruta de clase juicio")
        r = self.con_mapa(lambda m: m["excepciones"].append(dict(buena, es="efimero")))
        self.assertFalla(clases.comprobar_mapa(r)[0], "tiene que ser otra clase de las definidas")
        r = self.con_mapa(lambda m: m["excepciones"].extend([dict(buena, nombre=f"x{i}") for i in range(11)]))
        self.assertFalla(clases.comprobar_mapa(r)[0], "11 excepciones; el tope son 10")

    def test_1_las_excepciones_del_repo_son_estas_y_salen_contadas(self):
        """Añadir una excepción obliga a tocar esta lista, a la vista."""
        mapa = clases.cargar(T.RAIZ)
        self.assertEqual([e["nombre"] for e in mapa["excepciones"]],
                         ["salidas-de-pob-en-las-pruebas", "arbol-de-pob-en-la-web", "fichas-de-pob-en-los-casos-de-rechazo"])
        self.assertEqual({e["ticket"] for e in mapa["excepciones"]}, {"B8"})
        _, notas = C.c_clases(T.RAIZ)
        self.assertIn("3 excepciones", notas[1])
        for e in mapa["excepciones"]:
            self.assertTrue(any(n.strip().startswith(e["nombre"] + ":") for n in notas))
        self.assertEqual(clases.cargar(C.INVENTADO)["excepciones"], [])

    def test_1_las_tandas_de_agentes_son_juicio_esten_donde_esten(self):
        mapa = clases.cargar(T.RAIZ)
        for ruta in ("tools/escalera/pruebas/temporada-1/amazon-a/run.json", "tools/escalera/ejemplo/t10opus/run.json", "tools/escalera/capas/ejemplo/spark/run.json"):
            self.assertEqual([c for c, _ in clases.clases_de(mapa, ruta)], ["juicio"], ruta)
        self.assertEqual([c for c, _ in clases.clases_de(mapa, "mcp-tools/uv.lock")], ["metodo"])
        de_excepcion = [r for r in clases.rutas(T.RAIZ) if any(clases.casa(p, r) for e in mapa["excepciones"] for p in e["rutas"])]
        fichas = [r for r in clases.rutas(T.RAIZ) if r.endswith("/ficha.json")]
        self.assertEqual(len(fichas), 18)
        self.assertLessEqual(set(fichas), set(de_excepcion))


class FuentesYManifiesto(Copia):
    def test_4_una_fuente_que_no_esta_en_el_manifiesto_falla(self):
        r = self.copia()
        (r / "otra.txt").write_text("Una fuente nueva.\n")
        self.assertFalla(manifiesto.comprobar(r), "sin apuntar otra.txt")
        self.assertFalla(C.c_manifiesto(r)[0], "sin apuntar otra.txt")

    def test_4_una_del_manifiesto_que_no_esta_en_ruta_de_fuente_falla(self):
        r = self.copia()
        m = manifiesto.cargar(r)
        m["fuentes"].append(dict(m["fuentes"][0], ruta="lectores.json"))
        (r / "manifiesto.json").write_text(json.dumps(m))
        self.assertFalla(manifiesto.comprobar(r), "lectores.json está en el manifiesto y su ruta no es de clase fuente")

    def test_4_una_fuente_borrada_falla(self):
        r = self.copia()
        (r / "charla.md").unlink()
        self.assertFalla(manifiesto.comprobar(r), "falta charla.md")

    def test_4_una_fuente_tocada_sigue_fallando_despues_de_rehacerlo_todo(self):
        r = self.copia()
        with open(r / "charla.md", "a") as f:
            f.write(",")
        antes = (r / "registro/hashes.json").read_bytes()
        self.assertFalla(manifiesto.comprobar(r), "ha cambiado charla.md")
        clases.rehacer(r, salida=lambda s: None)
        self.assertEqual(manifiesto.apuntar(r), [])
        self.assertEqual(manifiesto.main.__module__, "manifiesto")
        self.assertEqual(subprocess.run([sys.executable, str(clases.AQUI / "manifiesto.py"), str(r)], capture_output=True).returncode, 0)
        self.assertEqual(subprocess.run([sys.executable, str(clases.AQUI / "registro.py"), "apuntar", str(r)], capture_output=True).returncode, 0)
        self.assertEqual((r / "registro/hashes.json").read_bytes(), antes)
        self.assertFalla(manifiesto.comprobar(r), "ha cambiado charla.md")
        self.assertFalla(C.c_manifiesto(r)[0], "ha cambiado charla.md")

    def test_4_cambiar_un_hash_es_un_gesto_aparte_que_dice_que_fuente_y_deja_constancia(self):
        r = self.copia()
        viejo = manifiesto.hashes(r)["charla.md"]
        with self.assertRaisesRegex(ValueError, "no ha cambiado"):
            manifiesto.cambiar(r, "charla.md", "Por probar.")
        with open(r / "charla.md", "a") as f:
            f.write(",")
        with self.assertRaisesRegex(ValueError, "motivo"):
            manifiesto.cambiar(r, "charla.md", " ")
        with self.assertRaisesRegex(ValueError, "no es una fuente"):
            manifiesto.cambiar(r, "lectores.json", "Por probar.")
        orden = [sys.executable, str(clases.AQUI / "manifiesto.py"), "--cambia", "charla.md"]
        self.assertEqual(subprocess.run(orden, capture_output=True).returncode, 2)  # sin motivo no hay orden
        self.assertFalla(manifiesto.comprobar(r), "ha cambiado charla.md")
        self.assertEqual(subprocess.run(orden + ["La transcripción traía una errata.", str(r)], capture_output=True).returncode, 0)
        self.assertEqual(manifiesto.comprobar(r), [])
        nuevo = manifiesto.hashes(r)
        self.assertNotEqual(nuevo["charla.md"]["sha256"], viejo["sha256"])
        (cambio,) = nuevo["charla.md"]["cambios"]
        self.assertEqual((cambio["sha256_anterior"], cambio["bytes_anterior"], cambio["motivo"]), (viejo["sha256"], viejo["bytes"], "La transcripción traía una errata."))
        self.assertRegex(cambio["fecha"], r"^\d{4}-\d\d-\d\d$")
        self.assertEqual({k: v for k, v in nuevo.items() if k != "charla.md"}, {k: v for k, v in manifiesto.hashes(C.INVENTADO).items() if k != "charla.md"})

    def test_4_una_fuente_nueva_se_apunta_sin_tocar_las_demas(self):
        r = self.copia()
        antes = manifiesto.hashes(r)
        (r / "otra.txt").write_text("Una fuente nueva.\n")
        self.assertFalla(manifiesto.comprobar(r), "sin hash otra.txt")
        self.assertEqual(manifiesto.apuntar(r), ["otra.txt"])
        despues = manifiesto.hashes(r)
        self.assertEqual({k: v for k, v in despues.items() if k != "otra.txt"}, antes)

    def test_4_el_hash_es_registro_y_no_derivado(self):
        for raiz in (T.RAIZ, C.INVENTADO):
            mapa = clases.cargar(raiz)
            self.assertEqual([c for c, _ in clases.clases_de(mapa, manifiesto.cargar(raiz)["hashes"])], ["registro"])
            self.assertFalse(any("manifiesto.py" in " ".join(d["comando"]) for d in mapa["derivados"]))

    def test_4_el_manifiesto_ya_no_guarda_nada_calculado(self):
        for raiz in (T.RAIZ, C.INVENTADO):
            m = manifiesto.cargar(raiz)
            self.assertNotIn("patrones", m)
            for f in m["fuentes"]:
                self.assertEqual(sorted(f), sorted(("ruta",) + manifiesto.DECLARADO))
            self.assertEqual(sorted(manifiesto.hashes(raiz)), sorted(f["ruta"] for f in m["fuentes"]))


class Derivados(Copia):
    def con_derivado(self, comando, lee=("charla.md",), escribe=("derivado/nuevo.json",), antes=None):
        def cambio(m):
            m["rutas"]["derivado"].append("derivado/")
            m["derivados"].append({"comando": ["python3", "-c", comando], "escribe": list(escribe), "lee": list(lee)})
        r = self.con_mapa(cambio)
        (r / "derivado").mkdir()
        (antes or (lambda r: shutil.copyfile(r / "charla.md", r / "derivado/nuevo.json")))(r)
        return clases.comprobar_derivados(r)[0]

    COPIA_CHARLA = "import pathlib; pathlib.Path('derivado/nuevo.json').write_text(pathlib.Path('charla.md').read_text())"

    def test_2_borrar_y_rehacer_da_lo_mismo_en_el_repo_y_en_el_inventado(self):
        for raiz in (T.RAIZ, C.INVENTADO, self.copia()):
            fallos, notas = clases.comprobar_derivados(raiz)
            self.assertEqual(fallos, [])
            self.assertIn("1 derivados borrados y rehechos", notas[0])

    def test_2_los_derivados_del_repo_no_estan_vacios_y_tienen_dentro_lo_que_dicen(self):
        self.assertGreater(len(T.cargar_json(T.RAIZ / "entidades/entidades.json")["entidades"]), 1000)

    def test_2_un_derivado_viejo_falla(self):
        r = self.copia()
        t = json.loads((r / "entidades/entidades.json").read_text())
        t["entidades"][2]["alias"].pop()
        (r / "entidades/entidades.json").write_text(json.dumps(t))
        self.assertFalla(clases.comprobar_derivados(r)[0], "entidades/entidades.json: rehecho no sale igual")

    def test_2_un_derivado_vacio_falla(self):
        r = self.copia()
        (r / "entidades/entidades.json").write_text("\n")
        self.assertFalla(clases.comprobar_derivados(r)[0], "entidades/entidades.json: está vacío")
        vacia = "import pathlib; pathlib.Path('charla.md').read_text(); pathlib.Path('derivado/nuevo.json').write_text('')"
        fallos = self.con_derivado(vacia, antes=lambda r: (r / "derivado/nuevo.json").write_text("algo\n"))
        self.assertFalla(fallos, "derivado/nuevo.json: rehecho sale vacío")

    def test_2_se_rehace_de_verdad_no_vale_que_el_viejo_siga_ahi(self):
        fallos = self.con_derivado("pass", antes=lambda r: (r / "derivado/nuevo.json").write_text("algo\n"))
        self.assertFalla(fallos, "derivado/nuevo.json: su comando no lo ha escrito")
        fallos = self.con_derivado(self.COPIA_CHARLA, antes=lambda r: shutil.copyfile(r / "charla.md", r / "derivado/nuevo.json"))
        self.assertEqual(fallos, [])

    def test_2_un_archivo_constante_no_pasa_por_derivado(self):
        fijo = "import pathlib; pathlib.Path('derivado/nuevo.json').write_text('{\"siempre\": 1}')"
        guardar = lambda r: (r / "derivado/nuevo.json").write_text('{"siempre": 1}')  # noqa: E731
        self.assertFalla(self.con_derivado(fijo, antes=guardar), "saca lo mismo sin 'charla.md': no depende de eso")
        self.assertFalla(self.con_derivado(fijo, lee=(), antes=guardar), "no declara qué lee")
        self.assertFalla(self.con_derivado(fijo, lee=("no-hay/",), antes=guardar), "dice leer 'no-hay/' y no hay nada ahí")

    def test_2_fallar_porque_si_al_faltar_lo_leido_no_demuestra_que_se_lea(self):
        def con_sh(orden):
            def cambio(m):
                m["rutas"]["derivado"].append("derivado/")
                m["derivados"].append({"comando": ["sh", "-c", orden], "escribe": ["derivado/c.txt"], "lee": ["charla.md"]})
            r = self.con_mapa(cambio)
            (r / "derivado").mkdir()
            (r / "derivado/c.txt").write_text("constante")
            return clases.comprobar_derivados(r)[0]
        self.assertFalla(con_sh("test -f charla.md && printf constante > derivado/c.txt"), "falla sin 'charla.md' y no dice que le falte")
        self.assertFalla(con_sh("test -f charla.md || { echo roto >&2; exit 1; }; printf constante > derivado/c.txt"), "falla sin 'charla.md' y no dice que le falte")
        # el mismo comando, cuando de verdad lee el archivo y por eso dice cuál le falta, pasa
        r = self.con_mapa(lambda m: (m["rutas"]["derivado"].append("derivado/"),
                                     m["derivados"].append({"comando": ["sh", "-c", "cat charla.md > derivado/c.txt"], "escribe": ["derivado/c.txt"], "lee": ["charla.md"]})))
        (r / "derivado").mkdir()
        shutil.copyfile(r / "charla.md", r / "derivado/c.txt")
        self.assertEqual(clases.comprobar_derivados(r)[0], [])

    def test_2_sin_red(self):
        red = "import urllib.request, pathlib; pathlib.Path('charla.md').read_text(); pathlib.Path('derivado/nuevo.json').write_bytes(urllib.request.urlopen('http://example.com').read())"
        fallos = self.con_derivado(red, antes=lambda r: (r / "derivado/nuevo.json").write_text("algo\n"))
        self.assertFalla(fallos, "falla en una copia limpia y sin red")
        self.assertFalla(fallos, "sin red")

    def test_2_el_comando_de_un_derivado_no_toca_nada_mas(self):
        toca = self.COPIA_CHARLA + "; pathlib.Path('lectores.json').write_text('{}')"
        self.assertFalla(self.con_derivado(toca), "lectores.json: lo ha tocado el comando de un derivado")
        apunta = self.COPIA_CHARLA + "; pathlib.Path('registro/hashes.json').write_text('{}')"
        self.assertFalla(self.con_derivado(apunta), "registro/hashes.json: lo ha tocado el comando de un derivado")

    def test_3_un_derivado_que_ningun_comando_escribe_falla(self):
        r = self.con_mapa(lambda m: m["rutas"]["derivado"].append("derivado/"))
        (r / "derivado").mkdir()
        (r / "derivado" / "huerfano.json").write_text('{"de": "una carpeta temporal"}\n')
        self.assertFalla(clases.comprobar_derivados(r)[0], "derivado/huerfano.json: es de clase derivado y ningún comando lo escribe")
        self.assertIn("ROTO  derivados", Mapa.salida(self, r))
        r = self.con_mapa(lambda m: m["derivados"].pop())
        self.assertFalla(clases.comprobar_derivados(r)[0], "entidades/entidades.json: es de clase derivado y ningún comando lo escribe")

    def test_3_un_comando_no_escribe_fuera_de_la_clase_derivado(self):
        fallos = self.con_derivado(self.COPIA_CHARLA.replace("derivado/nuevo.json", "nuevo.txt"), escribe=("nuevo.txt",), antes=lambda r: None)
        self.assertFalla(fallos, "nuevo.txt: lo escribe")
        self.assertFalla(fallos, "su ruta no es de clase derivado")


class RegistroDeEntidades(Copia):
    def test_la_tabla_sale_del_registro_y_apuntar_otra_vez_no_cambia_nada(self):
        for raiz in (T.RAIZ, C.INVENTADO):
            reg = registro.cargar(raiz)
            tabla, _ = registro.tabla_de(reg, raiz)
            self.assertEqual(tabla, T.cargar_json(Path(raiz) / manifiesto.cargar(raiz)["entidades"]))
            self.assertEqual(registro.de_tabla(tabla), reg)

    def test_rehacer_la_tabla_no_asigna_ids_hay_que_apuntar(self):
        r = self.copia()
        reg = registro.cargar(r)
        ida = reg["entidades"].pop()
        (r / "registro/entidades.json").write_text(registro.escribir(reg))
        self.assertEqual(registro.main(["registro.py", "tabla", str(r)]), 1)
        self.assertFalla(clases.comprobar_derivados(r)[0], "el registro no cuadra")
        self.assertEqual(registro.main(["registro.py", "apuntar", str(r)]), 0)
        nuevo = registro.cargar(r)
        self.assertEqual(nuevo["entidades"][:-1], reg["entidades"])
        self.assertNotEqual(nuevo["entidades"][-1]["id"], ida["id"])  # un id que ya se dio no se vuelve a dar
        self.assertEqual(registro.main(["registro.py", "tabla", str(r)]), 0)


    def test_un_id_dado_no_pasa_a_otra_entidad_se_entre_por_donde_se_entre(self):
        """Zeta entra primero y se queda su id; Alfa, que va antes por orden alfabético, recibe el siguiente."""
        r = self.copia()

        def nueva(nombre):
            curado = T.cargar_json(r / "entidades/curado.json")
            curado.setdefault("nuevas", []).append({"tipo": "utensilio", "alias": [nombre]})
            (r / "entidades/curado.json").write_text(json.dumps(curado, ensure_ascii=False))

        def ids():
            return {e["nombre"]: e["id"] for e in registro.cargar(r)["entidades"]}

        libre = registro.cargar(r)["siguiente"]
        nueva("Zeta Cosa")
        self.assertEqual(registro.main(["registro.py", "apuntar", str(r)]), 0)
        self.assertEqual(ids()["Zeta Cosa"], f"e{libre:05d}")
        nueva("Alfa Cosa")
        self.assertEqual(registro.main(["registro.py", "apuntar", str(r)]), 0)
        self.assertEqual((ids()["Zeta Cosa"], ids()["Alfa Cosa"]), (f"e{libre:05d}", f"e{libre + 1:05d}"))
        self.assertEqual({e["alias"][0]: e["id"] for e in E.cargar_tabla(r)["entidades"]}, ids())
        self.assertEqual(clases.comprobar_derivados(r)[0], [])

    def test_solo_hay_una_puerta_para_asignar_ids(self):
        llamadas = []
        original = registro.main
        registro.main = lambda argv: llamadas.append(argv) or 0
        try:
            self.assertEqual(E.main(["entidades.py", "proponer"]), 0)
        finally:
            registro.main = original
        self.assertEqual(llamadas, [["registro.py", "apuntar"]])
        codigo = (clases.AQUI / "entidades.py").read_text()
        self.assertNotIn("guardar_tabla(", codigo[codigo.index("def main("):])
        escriben = [p.name for p in clases.AQUI.glob("*.py") if "guardar_tabla(" in p.read_text() and p.name != "entidades.py"]
        self.assertEqual(escriben, ["registro.py"])
        self.assertNotIn("lanzar proponer", (T.RAIZ / "entidades/propuestas.json").read_text())

    def test_sin_registro_o_sin_curado_la_tabla_no_se_inventa(self):
        r = self.copia()
        (r / "registro/entidades.json").unlink()
        with self.assertRaises(FileNotFoundError):
            registro.main(["registro.py", "tabla", str(r)])
        r = self.copia()
        (r / "entidades/curado.json").unlink()
        self.assertEqual(registro.main(["registro.py", "tabla", str(r)]), 1)


class RegistroDeLlamadas(unittest.TestCase):
    @unittest.skipUnless(shutil.which("node"), "sin node")
    def test_5_respuesta_entera_y_corta_si_no_puede_escribir(self):
        r = subprocess.run(["node", "--test", str(T.RAIZ / "tools/escalera/pob.test.mjs")], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for nombre in ("guarda la respuesta entera", "no se puede escribir, corta con error y no llama a nada", "a media tanda, corta ahí"):
            self.assertRegex(r.stdout, rf"✔ [^\n]*{nombre}")

    def test_5_el_lanzador_ya_no_recorta_ni_se_traga_el_error(self):
        codigo = (T.RAIZ / "tools/escalera/pob.mjs").read_text()
        self.assertNotIn("catch {}", codigo)
        self.assertNotIn("slice(0, 4000)", codigo)


class Inventado(Copia):
    def test_6_las_comprobaciones_nuevas_pasan_con_el_repo_inventado(self):
        self.assertIn(("clases", C.c_clases), C.COMPROBACIONES)
        self.assertIn(("derivados", C.c_derivados), C.COMPROBACIONES)
        self.assertLess(C.COMPROBACIONES.index(("derivados", C.c_derivados)), C.COMPROBACIONES.index(("inventado", C.c_inventado)))
        self.assertEqual(C.c_inventado(T.RAIZ)[0], [])
        mapa = clases.cargar(C.INVENTADO)
        self.assertEqual(mapa["clases"], clases.cargar(T.RAIZ)["clases"])
        for clase in mapa["clases"]:
            self.assertTrue(clases.de_clase(C.INVENTADO, clase), clase)


if __name__ == "__main__":
    unittest.main()
