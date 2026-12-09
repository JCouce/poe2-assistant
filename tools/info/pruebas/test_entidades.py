"""Pruebas de entidades y menciones.

    python3 -m unittest discover -s tools/info/pruebas
"""
import json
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
VACIA = {"siguiente": 1, "entidades": []}
CURADO = {"clases": {"plato": "plato", "cacharro": "cacharro"}, "sufijos": {"plato": [" I", " casero"]}}


def N(clase, nombre):
    return E.Nombre(clase, nombre, "lista.txt", None)


def R(viejo, nuevo, ruta="notas.txt"):
    return E.Renombre(viejo, nuevo, ruta, None)


def tabla_de(*filas):
    return {"siguiente": len(filas) + 1, "entidades": [{"id": f"e{n:05d}", "tipo": t, "alias": list(a)} for n, (t, a) in enumerate(filas, 1)]}


def ids(tabla):
    return {a: e["id"] for e in tabla["entidades"] for a in e["alias"]}


class Llave(unittest.TestCase):
    def test_variantes_triviales_dan_la_misma(self):
        iguales = ["Sopa de Ajo", "sopa de ajo", "Sopa  de ajo.", "Sopa-de-ajo", "Sopa de ajo I", "Sopa de ajo casero"]
        self.assertEqual(len({E.llave(n, [" I", " casero"]) for n in iguales}), 1)

    def test_el_segundo_no_es_el_primero(self):
        self.assertNotEqual(E.llave("Sopa de ajo II", [" I"]), E.llave("Sopa de ajo", [" I"]))

    def test_apostrofo_recto_o_curvo(self):
        self.assertEqual(E.llave("Olla d’Or"), E.llave("Olla d'Or"))

    def test_un_sufijo_no_se_come_el_nombre_entero(self):
        self.assertEqual(E.llave("I", [" I"]), "i")


class Proponer(unittest.TestCase):
    def test_id_opaco_y_del_contador(self):
        t, _ = E.proponer(VACIA, [N("plato", "Sopa de ajo"), N("plato", "Flan")], [], CURADO)
        self.assertEqual(sorted(e["id"] for e in t["entidades"]), ["e00001", "e00002"])
        self.assertEqual(t["siguiente"], 3)

    def test_el_id_no_sale_del_nombre(self):
        primero, _ = E.proponer(VACIA, [N("plato", "Flan")], [], CURADO)
        despues, _ = E.proponer(primero, [N("plato", "Flan"), N("plato", "Arroz")], [], CURADO)
        de_golpe, _ = E.proponer(VACIA, [N("plato", "Flan"), N("plato", "Arroz")], [], CURADO)
        self.assertEqual(ids(despues)["Flan"], "e00001")
        self.assertEqual(ids(de_golpe)["Flan"], "e00002")  # mismo nombre, otro id: depende de cuándo llegó

    def test_proponer_dos_veces_no_cambia_nada(self):
        listas = [N("plato", "Flan"), N("plato", "Sopa"), N("cacharro", "Olla")], [R("Sopa", "Caldo")]
        una, _ = E.proponer(VACIA, *listas, CURADO)
        dos, _ = E.proponer(una, *listas, CURADO)
        self.assertEqual(una, dos)

    def test_un_id_retirado_no_se_reutiliza(self):
        t = {"siguiente": 9, "entidades": [{"id": "e00002", "tipo": "plato", "alias": ["Flan"]}]}
        t, _ = E.proponer(t, [N("plato", "Arroz")], [], CURADO)
        self.assertEqual(ids(t)["Arroz"], "e00009")

    def test_variantes_triviales_son_una_entidad(self):
        t, _ = E.proponer(VACIA, [N("plato", "Sopa de ajo"), N("plato", "SOPA DE AJO."), N("plato", "Sopa de ajo I"), N("plato", "Sopa  de Ajo casero")], [], CURADO)
        self.assertEqual(len(t["entidades"]), 1)

    def test_el_segundo_es_otra_entidad(self):
        t, _ = E.proponer(VACIA, [N("plato", "Sopa de ajo"), N("plato", "Sopa de ajo II")], [], CURADO)
        self.assertEqual(len(t["entidades"]), 2)

    def test_el_mismo_nombre_en_dos_tipos_son_dos_entidades(self):
        t, _ = E.proponer(VACIA, [N("plato", "Olla"), N("cacharro", "Olla")], [], CURADO)
        self.assertEqual(len(t["entidades"]), 2)
        self.assertEqual(E.ambiguos(t), {})

    def test_renombre_une_y_el_nombre_de_hoy_va_primero(self):
        t, _ = E.proponer(VACIA, [N("plato", "Sopa de ajo")], [R("Sopa de ajo", "Sopa castellana")], CURADO)
        self.assertEqual(t["entidades"][0]["alias"], ["Sopa castellana", "Sopa de ajo"])

    def test_renombre_sobre_una_entidad_con_id_no_le_cambia_el_id(self):
        antes = tabla_de(("plato", ["Sopa de ajo"]), ("plato", ["Flan"]))
        t, _ = E.proponer(antes, [], [R("Flan", "Flan de la abuela")], CURADO)
        self.assertEqual(ids(t)["Flan de la abuela"], "e00002")
        self.assertEqual(ids(t)["Sopa de ajo"], "e00001")

    def test_renombres_encadenados(self):
        t, _ = E.proponer(VACIA, [N("plato", "A uno")], [R("B dos", "C tres"), R("A uno", "B dos")], CURADO)
        self.assertEqual(len(t["entidades"]), 1)
        self.assertEqual(set(t["entidades"][0]["alias"]), {"A uno", "B dos", "C tres"})

    def test_renombre_sin_entidad_conocida_avisa_y_no_crea(self):
        t, avisos = E.proponer(VACIA, [N("plato", "Flan")], [R("Banco", "Mesa")], CURADO)
        self.assertEqual(len(t["entidades"]), 1)
        self.assertTrue(any("sin entidad conocida" in a for a in avisos))

    def test_renombre_no_une_lo_que_otra_fuente_lista_como_dos(self):
        nombres = [N("plato", "Flan"), N("plato", "Natillas")]
        t, avisos = E.proponer(VACIA, nombres, [R("Flan", "Natillas", "borrador.txt")], CURADO)
        self.assertEqual(len(t["entidades"]), 2)
        self.assertTrue(any("no aplicado" in a for a in avisos))

    def test_dos_entidades_con_id_no_se_unen_solas(self):
        antes = tabla_de(("plato", ["Flan"]), ("plato", ["Natillas"]))
        t, avisos = E.proponer(antes, [], [R("Flan", "Natillas")], CURADO)
        self.assertEqual(ids(t), ids(antes))
        self.assertTrue(any("no se unen solas" in a for a in avisos))

    def test_nombre_sin_tipo_solo_es_alias_de_lo_que_existe(self):
        t, _ = E.proponer(VACIA, [N("plato", "Sopa de ajo"), N(None, "SOPA de Ajo"), N("otra cosa", "Gazpacho")], [], CURADO)
        self.assertEqual(len(t["entidades"]), 1)
        self.assertEqual(len(t["entidades"][0]["alias"]), 1)  # solo cambian las mayúsculas: no es otro alias

    def test_lo_curado_a_mano(self):
        curado = dict(CURADO, nuevas=[{"tipo": "plato", "alias": ["Pisto", "Pisto manchego"]}], no=[{"nombre": "Nota", "tipo": "plato", "motivo": "no es un plato"}])
        t, _ = E.proponer(VACIA, [N("plato", "Nota"), N("cacharro", "Nota"), N("plato", "Pisto manchego")], [], curado)
        self.assertEqual([e["alias"] for e in t["entidades"]], [["Nota"], ["Pisto", "Pisto manchego"]])  # el 'no' va por tipo

    def test_un_no_quita_el_alias_que_ya_estaba_y_no_toca_los_demas_ids(self):
        antes = tabla_de(("plato", ["Flan", "Cosa"]), ("plato", ["Extra"]), ("plato", ["Sopa"]))
        curado = dict(CURADO, no=[{"nombre": n, "tipo": "plato", "motivo": "ruido"} for n in ("Cosa", "Extra")])
        t, _ = E.proponer(antes, [N("plato", "Extra"), N("plato", "Arroz")], [], curado)
        self.assertEqual(ids(t), {"Flan": "e00001", "Sopa": "e00003", "Arroz": "e00004"})  # e00002 se retira y no se vuelve a dar

    def test_formas_de_un_grupo_son_una_entidad(self):
        G = lambda n, g: E.Nombre("plato", n, "glosario", None, g)  # noqa: E731
        t, _ = E.proponer(VACIA, [G("Hervir", "a"), G("Hervido", "a"), G("Freír", "b"), G("Frito", "b")], [], CURADO)
        self.assertEqual([e["alias"] for e in t["entidades"]], [["Freír", "Frito"], ["Hervir", "Hervido"]])

    def test_prefijo_repetido(self):
        self.assertEqual(E.prefijo_repetido("Baño María Baño maría es cocer dentro de agua"), ["Baño María"])
        self.assertEqual(E.prefijo_repetido("Sofrito Sofrito es la base"), ["Sofrito"])
        self.assertEqual(E.prefijo_repetido("Cocer algunas cosas lleva tiempo"), [])

    def test_cambiar_el_nombre_principal_a_mano_se_respeta(self):
        listas = [N("plato", "Sopa de ajo")], [R("Sopa de ajo", "Sopa castellana")]
        t, _ = E.proponer(VACIA, *listas, CURADO)
        t["entidades"][0]["alias"] = ["Sopa de la casa", "Sopa de ajo", "Sopa castellana"]
        otra, _ = E.proponer(t, *listas, CURADO)
        self.assertEqual(otra, t)


class Menciones(unittest.TestCase):
    def setUp(self):
        self.tabla = tabla_de(
            ("plato", ["Flan"]), ("plato", ["Flan de huevo", "Flan de la abuela"]), ("cacharro", ["Cazo"]),
            ("cacharro", ["El Cazo"]), ("tecnica", ["Remover"]), ("plato", ["...y a comer"]),
        )
        self.b = E.buscador(self.tabla, solo_en_nombre=["tecnica"], conectores={"de", "la", "el"})

    def ids(self, texto, en_nombre=()):
        return [i for i, _, _ in E.directas(texto, self.b, en_nombre)]

    def test_palabra_entera(self):
        self.assertEqual(self.ids("La Cazoleta y el Flanero"), [])
        self.assertEqual(self.ids("un Cazo, un Flan."), ["e00003", "e00001"])
        self.assertEqual(self.ids("el Cazo's y (Flan)"), ["e00003", "e00001"])

    def test_gana_el_mas_largo(self):
        self.assertEqual(self.ids("Receta: Flan de huevo."), ["e00002"])
        self.assertEqual(self.ids("Flan de huevazo"), ["e00001"])

    def test_plural_solo_en_los_de_varias_palabras(self):
        self.assertEqual(self.ids("dos Flan de huevos, tres Cazos"), ["e00002"])
        self.assertEqual([a for _, a, _ in E.directas("dos Flan de huevos.", self.b)], ["Flan de huevos"])
        b = E.buscador(tabla_de(("plato", ["Sopa I"]), ("plato", ["Sopa de la A"])))
        self.assertEqual(E.directas("la sopa is good y la sopa de la as", b), [])  # una cifra o una sigla no tiene plural

    def test_en_prosa_gana_un_tipo_y_el_otro_solo_en_nombre(self):
        tabla = tabla_de(("efecto", ["Hervor"]), ("plato", ["Hervor"]), ("efecto", ["Baño María"]), ("cacharro", ["Baño María"]))
        b = E.buscador(tabla, en_prosa_gana=["efecto"])
        ids = lambda texto, hueco=(): [i for i, _, _ in E.directas(texto, b, hueco)]  # noqa: E731
        self.assertEqual(ids("Al primer Hervor, al baño maría."), ["e00001", "e00003"])
        self.assertEqual(ids("Hervor: plato de cuchara.", [(0, 6)]), ["e00001", "e00002"])

    def test_una_palabra_con_sus_mayusculas_y_varias_sin_mirarlas(self):
        self.assertEqual(self.ids("un flan y un cazo"), [])
        self.assertEqual(self.ids("el flan de huevo y el FLAN DE LA ABUELA"), ["e00002", "e00002"])

    def test_un_articulo_no_hace_largo_un_nombre(self):
        self.assertEqual(self.ids("el cazo"), [])
        self.assertEqual(self.ids("El Cazo"), ["e00004"])

    def test_alias_que_empieza_por_signo(self):
        self.assertEqual(self.ids("Se llama ...y a comer, sin más"), ["e00006"])

    def test_solo_en_posicion_de_nombre(self):
        self.assertEqual(self.ids("Remover sin parar."), [])
        self.assertEqual(self.ids("Remover: sin parar.", en_nombre=[(0, 7)]), ["e00005"])

    def test_herencia_con_distancia(self):
        raiz = T.raiz_de("x")
        tramos = [
            T.Tramo("a", raiz, "Un Cazo", "titulo", 1),
            T.Tramo("b", "a", "Receta: Flan.", "ficha", 2),
            T.Tramo("c", "b", "Lleva leche.", "linea", 3),
            T.Tramo("d", "b", "Se hace en Cazo.", "linea", 4),
            T.Tramo("e", raiz, "Otra cosa", "titulo", 5),
        ]
        lector = {"nombres": [{"molde": "Receta: <nombre>"}, {"molde": "<nombre>", "casa": "entera", "papel": "titulo"}]}
        m = E.menciones(tramos, self.b, E.moldes_de(lector))
        self.assertEqual(m["b"], {"e00001": 0})  # «Un Cazo» nombra el cazo de pasada: no es su título
        self.assertEqual(m["c"], {"e00001": 1})
        self.assertEqual(m["d"], {"e00003": 0, "e00001": 1})
        self.assertEqual(m["e"], {})
        bloque = tramos[:4] + [T.Tramo("h", "d", "Con tapa.", "hija", 5)]
        self.assertEqual(E.menciones(bloque, self.b, E.moldes_de(lector))["h"], {"e00003": 1, "e00001": 2})  # la hija de un bloque hereda lo que nombra quien lo abre
        tramos[0] = T.Tramo("a", raiz, "Cazo", "titulo", 1)
        m = E.menciones(tramos, self.b, E.moldes_de(lector))
        self.assertEqual(m["c"], {"e00001": 1, "e00003": 2})  # ahora el cazo es el título y baja dos niveles
        self.assertEqual(m["d"], {"e00003": 0, "e00001": 1})  # la directa manda sobre la heredada


class FuentesReales(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tabla = E.cargar_tabla()
        cls.repo = E.menciones_del_repo(tabla=cls.tabla)
        cls.oficial = next((l, ms) for f, l, ms in cls.repo if f["ruta"] == OFICIAL)

    def una(self, alias, tipo=None):
        hallados = E.entidad_de(self.tabla, alias, tipo)
        self.assertEqual(len(hallados), 1, alias)
        return hallados[0]["id"]

    def tramos(self, contiene):
        l, ms = self.oficial
        return [(t, ms[t.clave]) for t in l.tramos if contiene in t.texto]

    def test_1_los_renombres_son_una_entidad(self):
        self.assertEqual(self.una("Jagged Ground II"), self.una("Tectonic Ground"))
        self.assertEqual(self.una("Benevolence"), self.una("Keeper's Oblation"))
        self.assertEqual(self.una("Fresh Clip I"), self.una("Fresh Clip"))
        self.assertNotEqual(self.una("Fresh Clip II"), self.una("Fresh Clip"))

    def test_1_un_renombre_de_un_borrador_no_une_dos_cosas_que_existen(self):
        self.assertNotEqual(self.una("Blind I"), self.una("Ambush"))

    def test_2_ningun_alias_y_tipo_con_dos_entidades(self):
        self.assertEqual(E.ambiguos(self.tabla), {})

    def test_3_palabra_entera_y_el_mas_largo(self):
        ((_, m),) = [x for x in self.tramos("Arcane Parry") if x[0].texto == "New Skill: Arcane Parry."]
        self.assertEqual([i for i, d in m.items() if d == 0], [self.una("Arcane Parry")])  # lo demás lo hereda de su sección
        self.assertNotIn(self.una("Arc"), m)
        ((_, m),) = self.tramos("Mark for Death II: Now grants")
        self.assertIn(self.una("Mark for Death II"), m)
        self.assertNotIn(self.una("Mark for Death"), m)
        self.assertNotEqual(self.una("Mark for Death II"), self.una("Mark for Death"))

    def test_4_una_linea_con_tres_entidades(self):
        ((_, m),) = self.tramos("The Beidat's Gaze, Beidat's Hand, and Beidat's Will Ascendancy Passive Skills each now reserve")
        directas = {i for i, d in m.items() if d == 0}
        self.assertEqual(directas, {self.una("Beidat's Gaze"), self.una("Beidat's Hand"), self.una("Beidat's Will")})

    def test_5_la_suya_y_la_de_la_seccion(self):
        hallados = self.tramos("Arc: Projectiles deal 2% more Damage with Hits for each remaining Chain (previously 3%).")
        self.assertEqual(len(hallados), 2)
        for _, m in hallados:
            self.assertEqual(m[self.una("Arc")], 0)
            self.assertGreater(m[self.una("Gemling Legionnaire")], 0)

    def test_6_cuatro_lineas_iguales_cada_una_con_su_unico(self):
        hallados = self.tramos("Now has 50% reduced Spirit. Existing items are not affected")
        self.assertEqual(len(hallados), 4)
        tipo = {e["id"]: e["tipo"] for e in self.tabla["entidades"]}
        suyos = [tuple(i for i, d in m.items() if d == 1 and tipo[i] == "unico") for _, m in hallados]
        self.assertTrue(all(len(s) == 1 for s in suyos))
        self.assertEqual(len(set(suyos)), 4)
        self.assertTrue(all(tipo[i] != "unico" for _, m in hallados for i, d in m.items() if d == 0))  # ninguna lo nombra: es herencia

    def test_7_informe(self):
        filas, top, distancias = E.informe(tabla=self.tabla, repo=self.repo)
        lectores = T.cargar_json(T.RAIZ / "tools/info/lectores.json")
        con_texto = [f["ruta"] for f in T.cargar_json(T.RAIZ / "manifiesto.json")["fuentes"] if lectores[f["lector"]].get("menciona", True)]
        self.assertEqual([ruta for ruta, _, _ in filas], con_texto)  # todas las del manifiesto menos las listas de nombres
        self.assertLess(len(con_texto), len(T.cargar_json(T.RAIZ / "manifiesto.json")["fuentes"]))
        self.assertTrue(all(0 <= sin <= total for _, total, sin in filas))
        self.assertEqual(len(top), 20)
        self.assertEqual(sorted(top, key=lambda x: -(x[1] + x[2])), top)
        self.assertGreater(distancias[0], distancias[1])

    def test_8_proponer_otra_vez_no_cambia_nada(self):
        otra, _ = E.proponer(self.tabla, *E.listas(), E.cargar_curado())
        self.assertEqual(otra, self.tabla)

    def test_8_renombrar_no_cambia_ids(self):
        tabla = json.loads(json.dumps(self.tabla))
        e = next(x for x in tabla["entidades"] if "Tectonic Ground" in x["alias"])
        e["alias"] = ["Otro Nombre Nuevo"] + e["alias"][::-1]
        otra, _ = E.proponer(tabla, *E.listas(), E.cargar_curado())
        self.assertEqual(otra, tabla)
        self.assertEqual(E.entidad_de(otra, "Otro Nombre Nuevo")[0]["id"], self.una("Jagged Ground II"))

    def test_los_ids_no_llevan_el_nombre(self):
        for e in self.tabla["entidades"]:
            self.assertRegex(e["id"], r"^e\d{5}$")

    def test_el_comprobador_pasa(self):
        for comprobacion in (C.c_entidades, C.c_menciones):
            fallos, _ = comprobacion(T.RAIZ)
            self.assertEqual(fallos, [])

    def test_las_menciones_no_se_guardan(self):
        ruta_tabla, ruta_curado = E.rutas(T.RAIZ)
        self.assertEqual(sorted(p.name for p in ruta_tabla.parent.iterdir()), sorted([ruta_tabla.name, ruta_curado.name, "propuestas.json"]))
        self.assertNotIn("menciones", self.tabla)

    def test_la_lista_de_pob_esta_en_el_manifiesto_con_su_commit(self):
        m = T.cargar_json(T.RAIZ / "manifiesto.json")
        (f,) = [f for f in m["fuentes"] if f["lector"] == "lista-de-nombres"]
        self.assertIn(f["revision"], f["ruta"])
        self.assertTrue(f["fecha"])

    # --- lo que devolvió el revisor ---

    def romper(self, cambio):
        tabla = json.loads(json.dumps(self.tabla))
        cambio(tabla)
        nombres, renombres = E.listas()
        curado = E.cargar_curado()
        return C.renombres_sueltos(tabla, renombres, curado) + C.uniones_sin_motivo(tabla, nombres, renombres, curado)

    def test_d1_un_renombre_detectado_y_sin_unir_falla(self):
        def partir(tabla):
            e = next(x for x in tabla["entidades"] if "Dead Ringer" in x["alias"])
            e["alias"].remove("Dead Ringer")
            tabla["entidades"].append({"id": f"e{tabla['siguiente']:05d}", "tipo": e["tipo"], "alias": ["Dead Ringer"]})
        fallos = self.romper(partir)
        self.assertEqual(len(fallos), 1)
        self.assertIn("sin unir", fallos[0])
        self.assertEqual(self.romper(lambda t: None), [])

    def test_d1_los_perdonados_llevan_motivo_y_no_sobra_ninguno(self):
        curado = E.cargar_curado()
        self.assertEqual(len(curado["renombres_sin_aplicar"]), 5)
        self.assertTrue(all(len(x["motivo"]) > 20 for x in curado["renombres_sin_aplicar"]))
        _, renombres = E.listas()
        sobra = dict(curado, renombres_sin_aplicar=curado["renombres_sin_aplicar"] + [{"viejo": "Jagged Ground II", "nuevo": "Tectonic Ground", "motivo": "porque sí"}])
        self.assertTrue(any("no hace falta" in f for f in C.renombres_sueltos(self.tabla, renombres, sobra)))

    def test_una_union_falsa_hecha_a_mano_falla(self):
        def unir(tabla):
            next(x for x in tabla["entidades"] if x["alias"] == ["Spark"] and x["tipo"] == "skill")["alias"].append("Cyclone")
        self.assertTrue(any("une sin motivo" in f for f in self.romper(unir)))

    def test_d2_la_pregunta_del_veneno_se_contesta_por_entidad(self):
        veneno = self.una("Poison", "mecanica")
        self.assertEqual(veneno, self.una("Poisoned", "mecanica"))
        l, ms = self.oficial
        suyos = [t for t in l.tramos if veneno in ms[t.clave]]
        self.assertIn("Poison now has a base duration of 4 seconds (previously 2).", [t.texto for t in suyos])
        self.assertIn("63969f2695a9", [t.clave for t in suyos])  # la misma clave que cita el testigo de B1
        self.assertGreater(len(suyos), 20)

    def test_d2_las_mecanicas_salen_del_glosario_y_no_se_teclean(self):
        nombres, _ = E.listas()
        curado = E.cargar_curado()
        aceptadas = [x for x in curado["nuevas"] if x["tipo"] == "mecanica"]
        dadas = {n.nombre for n in nombres if n.grupo} | {a for x in aceptadas for a in x["alias"]}
        for e in self.tabla["entidades"]:
            if e["tipo"] == "mecanica":
                self.assertTrue(set(e["alias"]) <= dadas, e)
        self.assertEqual(len(aceptadas), 34)
        self.assertTrue(all("dueño" in x["motivo"] for x in aceptadas))  # cada una, con quién la aceptó

    def test_la_decision_del_dueno_sobre_las_propuestas(self):
        filas, _, _ = E.ganancia(tabla=self.tabla)
        self.assertEqual(filas, [])  # no queda ninguna pendiente
        curado = E.cargar_curado()
        self.assertEqual(sorted(a for r in curado["rechazadas"] for a in r["alias"]), ["Life", "Mana", "Quality", "Tier"])
        for rechazada in ("Life", "Mana", "Quality", "Tier"):
            self.assertEqual(E.entidad_de(self.tabla, rechazada, "mecanica"), [])
        self.assertFalse({"Life", "Mana", "Quality", "Tier"} & {x[0] for x in E.candidatos(tabla=self.tabla)})
        for unas in (("Mark", "Marks", "Marked"), ("Chill", "Chilled"), ("Electrocution", "Electrocute"), ("Recoup", "Recouped"), ("Knockback", "Knock Back"), ("Hazards", "Hazard")):
            self.assertEqual(len({self.una(a, "mecanica") for a in unas}), 1, unas)  # sin duplicar las que ya daba el glosario

    def test_las_formas_de_ruido_del_glosario_estan_fuera_con_motivo(self):
        fuera = {x["nombre"]: x for x in E.cargar_curado()["no"] if x["tipo"] == "mecanica"}
        self.assertEqual(sorted(fuera), ["Extra", "Gain", "Gained", "Gaining", "Gains", "Power", "Travel", "Type", "Types"])
        self.assertTrue(all(x["motivo"] for x in fuera.values()))
        for forma in fuera:
            self.assertEqual(E.entidad_de(self.tabla, forma, "mecanica"), [])
        ((_, m),) = self.tramos("No longer grants 12% increased Critical Damage Bonus per Power Charge.")
        self.assertNotIn(self.una("Monster Power"), m)

    def test_h1_las_hijas_de_un_bloque_heredan_lo_que_nombra_quien_lo_abre(self):
        l, ms = self.oficial
        for nombre, minimo in (("Advanced Thaumaturgy", 78), ("The Natural Order", 5), ("Waking Dream", 3)):
            i = self.una(nombre)
            self.assertGreaterEqual(sum(1 for t in l.tramos if ms[t.clave].get(i, 0) > 0), minimo, nombre)
        soporte = self.una("Support", "mecanica")
        self.assertEqual([t.texto for t in l.tramos if ms[t.clave].get(soporte, 0) > 0], [])  # y un título no inunda

    def test_mark_en_los_videos_es_una_persona(self):
        marca = self.una("Mark", "mecanica")
        b = E.buscador_de(T.RAIZ, self.tabla, "transcripcion")
        for f, l, _ in self.repo:
            if f["lector"] == "transcripcion":
                escritos = {a for t in l.tramos for i, a, _ in E.directas(t.texto, b) if i == marca}
                self.assertNotIn("Mark", escritos, f["ruta"])
        l, ms = self.oficial
        self.assertGreaterEqual(sum(1 for t in l.tramos if ms[t.clave].get(marca) == 0), 3)  # en las notas sí cuenta

    def test_candidatos_lista_y_no_acepta(self):
        filas = E.candidatos(tabla=self.tabla)
        self.assertEqual(filas, sorted(filas, key=lambda x: (-x[1], x[0])))
        self.assertGreater(len(filas), 50)
        self.assertEqual(E.cargar_tabla(), self.tabla)


class Inventado(unittest.TestCase):
    def copia(self):
        d = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, d)
        shutil.copytree(C.INVENTADO, d / "r")
        return d / "r"

    def test_9_todo_pasa_sin_nada_del_juego(self):
        for comprobacion in (C.c_entidades, C.c_menciones, C.c_sin_nombres):
            fallos, _ = comprobacion(C.INVENTADO)
            self.assertEqual(fallos, [])

    def test_9_renombres_herencia_y_palabra_entera(self):
        tabla = E.cargar_tabla(C.INVENTADO)
        self.assertEqual(E.entidad_de(tabla, "Sopa de ajo"), E.entidad_de(tabla, "Sopa castellana"))
        repo = E.menciones_del_repo(C.INVENTADO, tabla)
        por_texto = {}
        for _, l, ms in repo:
            for t in l.tramos:
                por_texto.setdefault(t.texto, []).append(ms[t.clave])
        de = lambda a: E.entidad_de(tabla, a)[0]["id"]  # noqa: E731
        self.assertEqual(por_texto["La Cazoleta no es de cobre."][0], {})
        self.assertNotIn(de("Flan"), por_texto["Receta: Flan de huevo."][0])
        self.assertEqual(por_texto["Receta: Arroz con leche."][0], {de("Arroz con leche"): 0, de("Postres"): 1})
        dobles = por_texto["Ahora lleva el doble de leche."]
        self.assertEqual({tuple(m.items()) for m in dobles}, {((de("Flan de huevo"), 1),), ((de("Sopa de ajo"), 1),)})

    def test_desde_cero_sale_la_misma_tabla(self):
        r = self.copia()
        guardada = E.cargar_tabla(r)
        E.rutas(r)[0].unlink()
        nueva, _ = E.proponer(E.cargar_tabla(r), *E.listas(r), E.cargar_curado(r))
        self.assertEqual(nueva, guardada)

    def test_una_fuente_nueva_anade_sin_tocar_ids(self):
        r = self.copia()
        antes = E.cargar_tabla(r)
        with open(r / "despensa.txt", "a", encoding="utf-8") as f:
            f.write("receta: Aaa de primero\nutensilio: Olla Exprés Grande\n")
        despues, _ = E.proponer(antes, *E.listas(r), E.cargar_curado(r))
        self.assertEqual(C._conserva(antes, despues), [])
        self.assertEqual(len(despues["entidades"]), len(antes["entidades"]) + 1)
        self.assertEqual(E.entidad_de(despues, "Aaa de primero")[0]["id"], f"e{antes['siguiente']:05d}")
        self.assertEqual(E.entidad_de(despues, "Olla Exprés Grande"), E.entidad_de(despues, "Olla Exprés"))

    def romper_tabla(self, cambio):
        r = self.copia()
        tabla = E.cargar_tabla(r)
        cambio(tabla)
        E.guardar_tabla(tabla, r)
        return C.c_entidades(r)[0] + C.c_menciones(r)[0]

    def test_centinela_alias_ambiguo(self):
        self.assertTrue(any("ambiguo" in f for f in self.romper_tabla(lambda t: t["entidades"][-1]["alias"].append("Cazo"))))

    def test_centinela_duplicada_por_variante_trivial(self):
        def cambio(t):
            t["entidades"].append({"id": f"e{t['siguiente']:05d}", "tipo": "utensilio", "alias": ["OLLA  EXPRÉS grande."]})
            t["siguiente"] += 1
        self.assertTrue(any("variante trivial" in f for f in self.romper_tabla(cambio)))

    def test_centinela_id_repetido_o_inventado(self):
        self.assertTrue(any("repetido" in f for f in self.romper_tabla(lambda t: t["entidades"][1].update(id=t["entidades"][0]["id"]))))
        self.assertTrue(any("contador" in f for f in self.romper_tabla(lambda t: t["entidades"][1].update(id="flan"))))

    def test_centinela_tabla_sin_poner_al_dia(self):
        self.assertTrue(any("al día" in f for f in self.romper_tabla(lambda t: t["entidades"].pop())))

    def test_centinela_renombre_deshecho(self):
        def cambio(t):
            e = next(x for x in t["entidades"] if "Sopa de ajo" in x["alias"])
            e["alias"].remove("Sopa de ajo")
        self.assertTrue(self.romper_tabla(cambio))

    def test_centinela_molde_que_es_una_frase(self):
        r = self.copia()
        lectores = T.cargar_json(r / "lectores.json")
        lectores["novedades"]["renombres"].append({"molde": "<viejo>: Ahora se llama Sopa castellana"})
        (r / "lectores.json").write_text(json.dumps(lectores, ensure_ascii=False), encoding="utf-8")
        self.assertTrue(C.c_sin_nombres(r)[0])


if __name__ == "__main__":
    unittest.main()
