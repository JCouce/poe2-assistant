"""Pruebas de tramos, manifiesto y comprobador.

    python3 -m unittest discover -s tools/info/pruebas

Regla, para todas las pruebas de esta carpeta: una prueba no se rompe porque entre una fuente nueva.
Ninguna lleva escrito a mano un número que dependa de cuántas fuentes hay (fuentes, tramos o tandas
del repo, tramos que mencionan una entidad, entidades con algún tramo). Lo esperado se calcula por
otro camino que el de lo probado, o la prueba se fija a una fuente concreta que no cambia (las notas
oficiales: 1.816 tramos, 28 tandas). SinCuentasDelRepo, abajo, caza los totales de hoy escritos a mano.
"""
import io
import json
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
import comprobar as C  # noqa: E402
import entidades as E  # noqa: E402
import tramos as T  # noqa: E402

OFICIAL = "investigacion/1.0/notas-1.0.0-oficial.txt"
BORRADOR = "investigacion/1.0/notas-1.0.0-poe2db.txt"

LECTOR = {
    "unidad": "linea",
    "conectores": ["de", "la", "y"],
    "formas": [{"papel": "ficha", "molde": "Receta: <nombre>."}, {"papel": "titulo", "forma": "titular"}],
}


def leer(lineas, bloques=(), cierres=(), familia="prueba"):
    """bloques: (abre, hijas, ultima) o (abre, "fin"); cierres: (linea, "ficha" o "seccion")."""
    decl = {
        "bloques": [{"abre": b[0], "hasta": "fin"} if b[1] == "fin" else {"abre": b[0], "hijas": b[1], "ultima": b[2]} for b in bloques],
        "cierres": [{"linea": l, "cierra": c} for l, c in cierres],
    }
    return T.leer("\n".join(lineas), familia, LECTOR, decl)


def claves(lectura):
    return {t.texto: t.clave for t in lectura.tramos}


class Mecanica(unittest.TestCase):
    def test_normalizar_solo_toca_espacios_y_unicode(self):
        self.assertEqual(T.normalizar("  Hola \t mundo raro  "), "Hola mundo raro")
        self.assertEqual(T.normalizar("café"), "café")
        self.assertNotEqual(T.normalizar("Hola."), T.normalizar("hola"))

    def test_molde_es_forma_con_hueco(self):
        casa = T.compilar_molde("Receta: <nombre>.").fullmatch
        self.assertEqual(casa("Receta: Flan de huevo.")["nombre"], "Flan de huevo")
        self.assertTrue(casa("receta: Flan"))  # ni mayúsculas ni punto final
        self.assertFalse(casa("Receta: Flan. Es una frase entera que no cabe en un hueco de nombre."))
        self.assertFalse(casa("La Receta: Flan."))

    def test_el_padre_sale_de_titulo_ficha_y_bloque(self):
        l = leer(["Postres", "Suelta.", "Receta: Flan.", "Lleva:", "Huevo.", "Leche.", "Cuajar.", "Receta: Natillas.", "Remover."], [("Lleva:", 2, "Leche")])
        p = {t.texto: t for t in l.tramos}
        self.assertEqual(l.problemas, [])
        self.assertEqual(p["Postres"].padre, T.raiz_de("prueba"))
        self.assertEqual(p["Suelta."].padre, p["Postres"].clave)
        self.assertEqual(p["Receta: Flan."].padre, p["Postres"].clave)
        self.assertEqual(p["Lleva:"].padre, p["Receta: Flan."].clave)
        self.assertEqual(p["Huevo."].padre, p["Lleva:"].clave)
        self.assertEqual(p["Leche."].padre, p["Lleva:"].clave)
        self.assertEqual(p["Cuajar."].padre, p["Receta: Flan."].clave)  # hermana del bloque, no hija
        self.assertEqual(p["Remover."].padre, p["Receta: Natillas."].clave)

    def test_misma_linea_bajo_fichas_distintas_da_claves_distintas(self):
        l = leer(["Postres", "Receta: Flan.", "Sal.", "Receta: Natillas.", "Sal."])
        sal = [t for t in l.tramos if t.texto == "Sal."]
        self.assertNotEqual(sal[0].clave, sal[1].clave)

    def test_hermanos_identicos_se_distinguen_por_ordinal(self):
        uno = leer(["Postres", "Remover.", "Cocer."])
        dos = leer(["Postres", "Remover.", "Cocer.", "Remover.", "Remover."])
        gemelos = [t.clave for t in dos.tramos if t.texto == "Remover."]
        self.assertEqual(len(set(gemelos)), 3)
        self.assertEqual(gemelos[0], claves(uno)["Remover."])  # el primero no cambia porque llegue otro
        movido = leer(["Postres", "Remover.", "Remover.", "Remover.", "Cocer."])
        self.assertEqual([t.clave for t in movido.tramos if t.texto == "Remover."], gemelos)  # ordinal entre iguales, no posición

    def test_la_posicion_no_entra_en_la_clave(self):
        a = leer(["Postres", "Receta: Flan.", "Uno.", "Dos."])
        b = leer(["", "", "Postres", "", "Receta: Flan.", "Dos.", "", "Uno."])
        self.assertEqual(claves(a), claves(b))

    def test_dos_puntos_sin_declarar_es_problema(self):
        self.assertTrue(any("dos puntos" in p for p in leer(["Postres", "Lleva:", "Huevo."]).problemas))

    def test_declaraciones_que_no_cuadran_son_problema(self):
        base = ["Postres", "Lleva:", "Huevo.", "Leche.", "Cuajar."]
        self.assertEqual(leer(base, [("Lleva:", 2, "Leche")]).problemas, [])
        for hijas in (1, 3):
            self.assertTrue(any("no cuadra" in p for p in leer(base, [("Lleva:", hijas, "Leche")]).problemas), hijas)
        borrada = ["Postres", "Lleva:", "Leche.", "Cuajar."]
        self.assertTrue(any("no cuadra" in p for p in leer(borrada, [("Lleva:", 2, "Leche")]).problemas))
        self.assertTrue(any("no casa" in p for p in leer(["Postres", "Uno."], [("Lleva:", 2, "x")]).problemas))
        self.assertTrue(any("más de las que quedan" in p for p in leer(["Postres", "Lleva:", "Huevo."], [("Lleva:", 3, "x")]).problemas))
        self.assertTrue(any("sin ficha abierta" in p for p in leer(["Postres", "Fin."], cierres=[("Fin.", "ficha")]).problemas))

    def test_cero_hijas_solo_vale_dicho_a_las_claras(self):
        def con(bloque):
            return T.leer("Postres\nLleva:\nHuevo.", "prueba", LECTOR, {"bloques": [bloque]}).problemas
        self.assertTrue(any("mal declarado" in p for p in con({"abre": "Lleva:", "hijas": 0})))
        self.assertTrue(any("mal declarado" in p for p in con({"abre": "Lleva:", "hijas": 1})))  # falta la última
        self.assertEqual(con({"abre": "Lleva:", "sin_bloque": True}), [])

    def test_un_cierre_devuelve_las_lineas_al_titulo(self):
        l = leer(["Postres", "Receta: Flan.", "Cuajar.", "Fin de las recetas.", "Suelta."], cierres=[("Fin de las recetas.", "ficha")])
        p = {t.texto: t for t in l.tramos}
        self.assertEqual(l.problemas, [])
        self.assertEqual(p["Suelta."].padre, p["Postres"].clave)
        self.assertEqual(p["Fin de las recetas."].padre, p["Postres"].clave)

    def test_un_añadido_que_repite_titulos_no_los_hace_gemelos(self):
        cuerpo = ["Postres", "Receta: Flan.", "Cuajar.", "Bebidas", "Agua."]
        añadido = ["Hasta aquí.", "Añadido:", "Bebidas", "Vino.", "Postres", "Receta: Natillas.", "Remover."]
        decl = dict(bloques=[("Añadido:", "fin")], cierres=[("Hasta aquí.", "seccion")])
        l = leer(cuerpo + añadido, **decl)
        self.assertEqual(l.problemas, [])
        self.assertEqual(C.gemelos_con_descendencia(l), [])
        raiz = T.raiz_de("prueba")
        p = {t.linea: t for t in l.tramos}
        self.assertEqual([p[n].padre for n in (1, 4, 6, 7)], [raiz] * 4)  # los dos títulos, el cierre y la línea que abre
        self.assertEqual([p[n].padre for n in (8, 10)], [p[7].clave] * 2)  # los títulos de dentro cuelgan del añadido
        # Dentro del añadido las secciones cambian de sitio sin que cambie ninguna clave.
        girado = cuerpo + añadido[:2] + añadido[4:] + añadido[2:4]
        self.assertEqual(C._firma(leer(girado, **decl)), C._firma(l))
        # Sin declarar el añadido, los títulos repetidos son gemelos con descendencia: eso es lo que el comprobador rechaza.
        plano = leer(cuerpo + ["Bebidas", "Vino."])
        self.assertEqual([t.texto for t in C.gemelos_con_descendencia(plano)], ["Bebidas", "Bebidas"])

    def test_mover_dentro_del_mismo_padre_no_cambia_claves_y_cambiar_de_padre_si(self):
        base = ["Postres", "Receta: Flan.", "Cuajar.", "Receta: Natillas.", "Remover.", "Bebidas", "Receta: Horchata.", "Colar."]
        seccion = base[5:] + base[:5]
        ficha = ["Postres", "Receta: Natillas.", "Remover.", "Receta: Flan.", "Cuajar."] + base[5:]
        self.assertEqual(claves(leer(base)), claves(leer(seccion)))
        self.assertEqual(claves(leer(base)), claves(leer(ficha)))
        otra = ["Postres", "Receta: Flan.", "Cuajar.", "Bebidas", "Receta: Natillas.", "Remover.", "Receta: Horchata.", "Colar."]
        self.assertNotEqual(claves(leer(base))["Remover."], claves(leer(otra))["Remover."])  # el padre es parte de la clave

    def test_parrafos(self):
        lector = {"unidad": "parrafo"}
        l = T.leer("# T\nFecha: x\n\n---\n\n[00:00:01] uno\ndos\n\n\n[00:00:09] tres\n", "v", lector)
        self.assertEqual([t.texto for t in l.tramos], ["# T Fecha: x", "---", "[00:00:01] uno dos", "[00:00:09] tres"])
        self.assertEqual({t.padre for t in l.tramos}, {T.raiz_de("v")})


class FuentesReales(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lecturas = T.leer_repo()
        cls.por_ruta = {f["ruta"]: l for f, l in cls.lecturas}
        cls.oficial = cls.por_ruta[OFICIAL]
        cls.por_clave = {t.clave: t for t in cls.oficial.tramos}

    def padre(self, tramo):
        return self.por_clave[tramo.padre]

    def test_la_cuenta_cierra_en_todas(self):
        self.assertEqual([f["ruta"] for f, _ in self.lecturas], [f["ruta"] for f in T.cargar_json(T.RAIZ / "manifiesto.json")["fuentes"]])  # una lectura por fuente del manifiesto
        for f, l in self.lecturas:
            self.assertEqual(len(l.tramos), l.unidades, f["ruta"])
            self.assertEqual(l.problemas, [], f["ruta"])
        self.assertEqual(len(self.oficial.tramos), 1816)
        self.assertEqual(len(self.por_ruta[BORRADOR].tramos), 978)

    def test_las_cuatro_de_spirit(self):
        cuatro = [t for t in self.oficial.tramos if t.texto.startswith("Now has 50% reduced Spirit. Existing items are not affected")]
        self.assertEqual(len(cuatro), 4)
        self.assertEqual(len({t.clave for t in cuatro}), 4)
        padres = [self.padre(t) for t in cuatro]
        self.assertTrue(all(p.papel == "ficha" for p in padres))
        self.assertEqual(len({p.texto for p in padres}), 4)

    def test_infernal_covenant(self):
        ts = self.oficial.tramos
        i = next(i for i, t in enumerate(ts) if t.texto.endswith("The available choices are:"))
        self.assertIn("Infernal Covenant", ts[i].texto)
        for hija, dios in zip(ts[i + 1:i + 4], ("Beidat", "Ghorr", "K'Tash")):
            self.assertTrue(hija.texto.startswith(f"Grants Skill: Covenant of {dios}."))
            self.assertEqual(hija.padre, ts[i].clave)
        self.assertEqual(ts[i + 4].padre, ts[i].padre)
        self.assertEqual(self.padre(ts[i]).texto, "Infernalist")

    def test_una_linea_con_pinta_de_cabecera_no_abre_ficha(self):
        estrella = next(t for t in self.oficial.tramos if t.texto.startswith("The Stars Answer: Small Stars"))
        self.assertEqual(estrella.papel, "linea")
        self.assertEqual(self.padre(estrella).papel, "ficha")
        siguiente = self.oficial.tramos[self.oficial.tramos.index(estrella) + 1]
        self.assertNotEqual(siguiente.padre, estrella.clave)

    def test_cola_de_la_seccion_de_unicos_cuelga_del_titulo(self):
        cola = next(t for t in self.oficial.tramos if t.texto.startswith("The Strugglescream Unique Amulet"))
        self.assertEqual(self.padre(cola).texto, "Unique Items")

    def test_gemelos_reales_en_el_borrador(self):
        dos = [t for t in self.por_ruta[BORRADOR].tramos if t.texto == "Added a new Unique: Fidelio."]
        self.assertEqual(len(dos), 2)
        self.assertEqual(dos[0].padre, dos[1].padre)
        self.assertNotEqual(dos[0].clave, dos[1].clave)

    def test_misma_familia_misma_clave_para_el_mismo_titulo(self):
        def de(ruta):
            return next(t.clave for t in self.por_ruta[ruta].tramos if t.texto == "Player Changes")
        self.assertEqual(de(OFICIAL), de(BORRADOR))

    def test_el_veneno_se_contesta_citando_claves(self):
        hallados = T.buscar(self.lecturas, ["poison", "duration"], ruta=OFICIAL)
        self.assertGreater(len(hallados), 1)  # la búsqueda trae varias; la respuesta es una de ellas
        base = [t for _, t in hallados if "base duration" in t.texto]
        self.assertEqual(len(base), 1)
        self.assertRegex(base[0].clave, r"^[0-9a-f]{12}$")
        self.assertIn("4 seconds (previously 2)", base[0].texto)
        self.assertEqual(self.por_clave[base[0].padre].texto, "Player Changes")

    def fuente(self, ruta):
        f = next(f for f, _ in self.lecturas if f["ruta"] == ruta)
        texto = (T.RAIZ / ruta).read_text(encoding="utf-8")
        lector = T.cargar_json(T.RAIZ / "tools/info/lectores.json")[f["lector"]]
        return f, texto, lector, T.declaracion_de(T.RAIZ, ruta)

    def test_mover_secciones_reales_sin_saltarse_ninguna(self):
        f, texto, lector, decl = self.fuente(OFICIAL)
        copias = C.copias_movidas(texto, f["familia"], lector, decl)
        self.assertEqual(len(copias), 70 - 2 + 1)  # todos los títulos menos el primero de cada padre, más la copia invertida
        antes = C._firma(self.oficial)
        for que, copia in copias:
            self.assertNotEqual(copia, texto, que)
            self.assertEqual(sorted(copia.split("\n")), sorted(l for l in texto.split("\n") if l.strip()), que)
            self.assertEqual(C._firma(T.leer(copia, f["familia"], lector, decl)), antes, que)

    def test_el_añadido_del_final_es_un_bloque(self):
        ts = self.oficial.tramos
        abre = next(t for t in ts if t.texto == "Updates for 8th December:")
        notas = self.padre(abre)
        self.assertEqual(notas.texto, "Updated Patch Notes:")
        self.assertEqual(notas.padre, T.raiz_de("notas-de-parche-1.0.0"))
        despedida = ts[ts.index(notas) - 1]
        self.assertEqual(despedida.padre, notas.padre)  # ya no cuelga de la última sección de arreglos
        dentro = [t for t in ts if t.linea > abre.linea and t.papel == "titulo"]
        self.assertEqual(len(dentro), 5)
        self.assertTrue(all(t.padre == abre.clave for t in dentro))
        self.assertEqual(C.gemelos_con_descendencia(self.oficial), [])
        self.assertEqual(C.gemelos_con_descendencia(self.por_ruta[BORRADOR]), [])

    def test_sacar_del_añadido_una_seccion_repetida_no_pasa_callado(self):
        # Límite dicho: llevar las líneas 1800-1807 delante de la 100 las saca de su padre, y el padre es
        # parte de la clave. Las claves cambian, pero el comprobador lo rechaza en vez de darlo por bueno.
        f, texto, lector, decl = self.fuente(OFICIAL)
        l = texto.split("\n")
        self.assertEqual((l[99], l[1799]), ("Unique Items", "Unique Items"))
        movida = T.leer("\n".join(l[:99] + l[1799:1807] + l[99:1799] + l[1807:]), f["familia"], lector, decl)
        self.assertNotEqual(C._firma(movida), C._firma(self.oficial))
        self.assertEqual({t.texto for t in C.gemelos_con_descendencia(movida)}, {"Unique Items"})

    def test_cada_bloque_real_falla_con_una_hija_de_mas_de_menos_o_borrada(self):
        for ruta in (OFICIAL, BORRADOR):
            f, texto, lector, decl = self.fuente(ruta)
            self.assertEqual(T.leer(texto, f["familia"], lector, decl).problemas, [])
            roturas = C._roturas(texto, decl, lector)
            contados = sum(1 for b in decl["bloques"] if "ultima" in b)
            for clase in ("una hija más", "una hija menos", "quitar la declaración", "borrar la hija 1 "):
                self.assertEqual(sum(1 for que, _, _ in roturas if que.startswith(clase)), contados, clase)
            self.assertEqual(sum(1 for que, _, _ in roturas if que == "todos los bloques a cero hijas"), 1)
            for que, roto, decl_rota in roturas:
                self.assertTrue(T.leer(roto, f["familia"], lector, decl_rota).problemas, f"{ruta}: {que}")

    def test_borrar_una_hija_de_los_hazards_falla(self):
        f, texto, lector, decl = self.fuente(OFICIAL)
        l = texto.split("\n")
        self.assertTrue(l[568].startswith("Hazard duration now only ticks down"))
        problemas = T.leer("\n".join(l[:568] + l[569:]), f["familia"], lector, decl).problemas
        self.assertTrue(any("no cuadra" in p for p in problemas), problemas)

    def test_moldes_tramposos_y_nombres_en_el_codigo(self):
        _, texto, lector, _ = self.fuente(OFICIAL)
        self.assertEqual(C.moldes_tramposos(lector, [texto]), [])
        for molde in ("Now has 50% reduced Spirit. <resto>", "Grants Skill: Covenant of <x>. <resto>", "Rebalanced Unique item: Guiding Palm of the Eye."):
            trampa = dict(lector, formas=[{"papel": "ficha", "molde": molde}])
            self.assertEqual(len(C.moldes_tramposos(trampa, [texto])), 1, molde)
        nombres, pares = C.nombres_propios(texto, lector), C.pares_con_mayusculas(texto)
        self.assertTrue(C.nombrados('if "Guiding Palm" in t:', nombres, pares))
        self.assertTrue(C.nombrados('if t.startswith("Grants Skill: Covenant of"):', nombres, pares))
        self.assertTrue(C.nombrados('x = "Ashrend"', nombres, pares))
        self.assertEqual(C.nombrados('if papel == "titulo": padre = base  # Un título cuelga de la raíz', nombres, pares), [])


class SinCuentasDelRepo(unittest.TestCase):
    """Ninguna prueba lleva escrito a mano un total del repo de hoy: al entrar una fuente dejaría de cuadrar.

    Lo que caza: los totales de tramos (del repo, de las fuentes vigentes, de las que cuentan como texto y
    de cada carpeta con más de una fuente) y el número de entidades con algún tramo, escritos donde sea;
    y el número de fuentes o de tandas de cualquiera de esos grupos pegado a su palabra («N fuentes»,
    «N tandas», «assertEqual(len(lecturas), N)»). Lo que no caza: un total que ya no es el de hoy (esa prueba ya falla)
    y las cuentas de una sola entidad («sus 27 tramos»), que son números pequeños y corrientes: para
    esas vale la regla de la cabecera."""

    NUMERO = re.compile(r"(?<![\w.])\d+(?![\w.])")

    @classmethod
    def setUpClass(cls):
        lecturas = T.leer_repo()
        vigentes = {f["ruta"] for f, _ in C._vigentes(T.RAIZ)[0]}
        con_texto = E.menciones_del_repo()
        grupos = {
            "el repo": [l for _, l in lecturas],
            "las vigentes": [l for f, l in lecturas if f["ruta"] in vigentes],
            "las que cuentan como texto": [l for _, l, _ in con_texto],
            "las vigentes que cuentan como texto": [l for f, l, _ in con_texto if f["ruta"] in vigentes],
        }
        for f, l in lecturas:
            grupos.setdefault("la carpeta " + f["ruta"].rsplit("/", 1)[0], []).append(l)
        grupos = {nombre: ls for nombre, ls in grupos.items() if len(ls) > 1}
        cls.totales = {sum(len(l.tramos) for l in ls): f"los tramos de {nombre}" for nombre, ls in grupos.items()}
        cls.totales[len({i for f, _, ms in con_texto if f["ruta"] in vigentes for m in ms.values() for i in m})] = "las entidades con algún tramo"
        cls.fuentes = {len(ls): f"las fuentes de {nombre}" for nombre, ls in grupos.items()}
        cls.tandas = {sum(-(-len(l.tramos) // 80) for l in ls): nombre for nombre, ls in grupos.items()}

    def hallazgos(self, texto):
        """[(línea, número, qué total es)] de un archivo de pruebas."""
        salida = []
        for n, linea in enumerate(texto.split("\n"), 1):
            for m in self.NUMERO.finditer(linea):
                numero, antes, despues = int(m.group()), linea[:m.start()], linea[m.end():]
                if numero in self.totales and numero >= 100:
                    salida.append((n, numero, self.totales[numero]))
                elif numero in self.fuentes and (re.match(r"\s+(fuentes|lecturas)\b", despues) or re.search(r"assertEqual\(len\([^()]*(fuentes|lecturas|filas)[^()]*\),\s*$", antes)):
                    salida.append((n, numero, self.fuentes[numero]))
                elif re.match(r"\s+tandas\b", despues) and re.search(r"fuentes[^\n]*$", antes):
                    salida.append((n, numero, "las tandas de varias fuentes"))
        return salida

    def test_ninguna_prueba_lleva_un_total_del_repo_escrito_a_mano(self):
        for p in sorted(AQUI.glob("test_*.py")):
            self.assertEqual(self.hallazgos(p.read_text(encoding="utf-8")), [], f"{p.name}: (línea, número, qué es). Calcúlalo por otro camino o fija la prueba a una fuente concreta")

    def test_la_guarda_caza_lo_que_tiene_que_cazar(self):
        tramos, fuentes = max(self.totales), max(self.fuentes)
        self.assertEqual(len(self.hallazgos(f"self.assertEqual(total, {tramos})")), 1)
        self.assertEqual(len(self.hallazgos(f'self.assertIn("{fuentes} fuentes, y más", texto)')), 1)
        self.assertEqual(len(self.hallazgos(f"self.assertEqual(len(self.lecturas), {fuentes})")), 1)
        self.assertEqual(len(self.hallazgos("fuentes recorridas enteras, en {} tandas".format(7))), 1)  # las tandas de varias fuentes, valgan lo que valgan
        self.assertEqual(self.hallazgos(f"for n in range({fuentes}): x = 1816 + 28"), [])  # un número corriente, o el de una fuente concreta


class Comprobador(unittest.TestCase):
    def correr(self, raiz):
        salida = io.StringIO()
        return C.comprobar(raiz, lambda s: salida.write(s + "\n")), salida.getvalue()

    def copia_inventado(self):
        d = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, d)
        shutil.copytree(C.INVENTADO, d / "r")
        return d / "r"

    def test_repo_bien(self):
        codigo, salida = self.correr(T.RAIZ)
        self.assertEqual(codigo, 0, salida)

    def test_inventado_bien(self):
        codigo, salida = self.correr(C.INVENTADO)
        self.assertEqual(codigo, 0, salida)

    def test_falla_con_dos_puntos_sin_declarar(self):
        r = self.copia_inventado()
        decl = json.loads((r / "recetario.txt.lectura.json").read_text())
        decl["bloques"].pop(0)
        (r / "recetario.txt.lectura.json").write_text(json.dumps(decl))
        codigo, salida = self.correr(r)
        self.assertEqual(codigo, 1)
        self.assertIn("ROTO  bloques", salida)
        self.assertIn("acaba en dos puntos y no tiene bloque declarado", salida)

    def test_falla_si_una_fuente_cambia(self):
        r = self.copia_inventado()
        with open(r / "charla.md", "a") as f:
            f.write("\n[00:02:00] Otra.\n")
        codigo, salida = self.correr(r)
        self.assertEqual(codigo, 1)
        self.assertIn("ROTO  manifiesto", salida)

    def test_falla_si_un_molde_lleva_un_nombre_propio(self):
        r = self.copia_inventado()
        lectores = json.loads((r / "lectores.json").read_text())
        lectores["recetario"]["formas"].insert(0, {"papel": "ficha", "molde": "Receta: Flan de huevo."})
        (r / "lectores.json").write_text(json.dumps(lectores, ensure_ascii=False))
        fallos, _ = C.c_sin_nombres(r)
        self.assertTrue(any("nombra 'Flan de huevo'" in f for f in fallos), fallos)
        self.assertTrue(any("no tiene hueco" in f for f in fallos), fallos)

    def test_falla_con_todos_los_bloques_a_cero(self):
        r = self.copia_inventado()
        decl = json.loads((r / "recetario.txt.lectura.json").read_text())
        for b in decl["bloques"]:
            if "hijas" in b:
                b["hijas"] = 0
        (r / "recetario.txt.lectura.json").write_text(json.dumps(decl))
        codigo, salida = self.correr(r)
        self.assertEqual(codigo, 1)
        self.assertIn("ROTO  bloques", salida)

    def test_los_nombres_reales_se_buscan(self):
        lector = T.cargar_json(T.RAIZ / "tools/info/lectores.json")["notas-de-parche"]
        nombres = C.nombres_propios((T.RAIZ / OFICIAL).read_text(encoding="utf-8"), lector)
        for n in ("Ashrend", "Atziri's Contempt", "Arc", "Infernalist", "The Duelist", "Spirit Of The Owl"):
            self.assertIn(n, nombres)


if __name__ == "__main__":
    unittest.main()
