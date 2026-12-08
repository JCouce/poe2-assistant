"""Pruebas de B6: qué ha cambiado entre dos revisiones y qué citas caducan.

    python3 -m unittest discover -s tools/info/pruebas
"""
import contextlib
import io
import json
import shutil
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import cambios as K  # noqa: E402
import comprobar as C  # noqa: E402
import tramos as T  # noqa: E402

AQUI = Path(__file__).resolve().parent
NOTAS = "notas-de-parche-1.0.0"
LISTADO = AQUI / "cambios-para-revisar.txt"


def pares(c):
    return {(p.vieja, p.nueva) for p in c.pares}


class Numeros(unittest.TestCase):
    def test_un_numero_tiene_una_sola_forma(self):
        self.assertEqual(K.numero("5,000"), K.numero("5000"))
        self.assertEqual(K.numero("1.50"), K.numero("1.5"))
        self.assertEqual(K.numero("3"), K.numero("3.0"))
        self.assertNotEqual(K.numero("3"), K.numero("4"))
        self.assertEqual(K.numero("1.0.0"), "1.0.0")

    def test_un_rango_son_sus_dos_numeros_se_escriba_como_se_escriba(self):
        saca = lambda texto: sorted(K.numero(n) for n in K.NUMERO.findall(texto))  # noqa: E731
        self.assertEqual(saca("20–30% chance"), saca("20-30% chance"))
        self.assertEqual(saca("20–30% chance"), saca("20 to 30% chance"))
        self.assertEqual(saca("now 3 seconds was 2 seconds"), saca("2 seconds (previously 3)"))

    def test_las_palabras_declaradas_cuentan_como_su_cifra(self):
        escritos = K.numeros_escritos(T.RAIZ)
        self.assertEqual(escritos["three"], K.numero("3"))
        self.assertNotIn("one", escritos)
        self.assertEqual(K.numeros_escritos(C.INVENTADO)["cuarenta"], "40")


class Mecanica(unittest.TestCase):
    """Con textos pequeños escritos aquí, leídos con el lector del recetario inventado."""

    @classmethod
    def setUpClass(cls):
        cls.fuente = next(f for f in T.cargar_json(C.INVENTADO / "manifiesto.json")["fuentes"] if f["ruta"] == "recetario.txt")

    def comparar(self, viejo, nuevo):
        return K.comparar(*(K.vista_de_texto(C.INVENTADO, self.fuente, t) for t in (viejo, nuevo)))

    def clase(self, viejo, nuevo, contiene):
        c = self.comparar(viejo, nuevo)
        clave = next(t.clave for t in c.vieja.tramos if contiene in t.texto)
        self.assertIn(clave, c.clases, f"'{contiene}' se queda sin pareja")
        return c.clases[clave]

    def test_las_cuatro_clases_salen_de_lo_que_sale_y_lo_que_entra(self):
        base = "Postres\nReceta: Arroz con leche.\n"
        viejo = base + "Se remueve durante 40 minutos sin parar."
        self.assertEqual(self.clase(viejo, base + "Se remueve durante 50 minutos sin parar.", "40"), ("cambio", ["40"], ["50"]))
        self.assertEqual(self.clase(viejo, base + "Hay que remover durante 40 minutos sin parar.", "40"), ("reescrito", [], []))
        self.assertEqual(self.clase(viejo, base + "Se remueve durante 40 minutos sin parar (antes 30).", "40"), ("ampliado", [], ["30"]))
        self.assertEqual(self.clase(base + "Se remueve durante 40 minutos sin parar, no 30.", base + "Se remueve durante 40 minutos sin parar.", "40"), ("recortado", ["30"], []))
        self.assertEqual(self.clase(viejo, viejo, "40")[0], "identico")
        self.assertEqual(K.CADUCAN, ("cambio",))

    def test_un_numero_repetido_que_cambia_una_vez_es_un_cambio(self):
        base = "Postres\nReceta: Arroz con leche.\n"
        viejo = base + "Se remueve durante 40 minutos sin parar y reposa otros 40 minutos."
        self.assertEqual(self.clase(viejo, base + "Se remueve durante 45 minutos sin parar y reposa otros 40 minutos.", "40"), ("cambio", ["40"], ["45"]))
        self.assertEqual(self.clase(viejo, base + "Se remueve durante 40 minutos sin parar y reposa otros 40 minutos, sí.", "40")[0], "reescrito")

    def test_cuarenta_y_40_son_el_mismo_numero(self):
        base = "Postres\nReceta: Arroz con leche.\n"
        self.assertEqual(self.clase(base + "Se remueve durante cuarenta minutos sin parar.", base + "Se remueve durante 40 minutos sin parar.", "cuarenta"), ("reescrito", [], []))
        self.assertEqual(self.clase(base + "Se remueve durante cuarenta minutos sin parar.", base + "Se remueve durante 45 minutos sin parar.", "cuarenta"), ("cambio", ["40"], ["45"]))

    def test_gemelos_uno_a_uno(self):
        viejo = "Postres\nReceta: Arroz con leche.\nRemover.\nRemover.\nRemover."
        nuevo = "Postres\nReceta: Arroz con leche.\nRemover.\nRemover."
        c = self.comparar(viejo, nuevo)
        self.assertEqual(max(Counter(p.nueva for p in c.pares).values()), 1)
        self.assertEqual(len(c.sin_pareja), 1)
        self.assertEqual(C.pares_mal_hechos(c), [])

    def test_sin_entidad_ni_padre_solo_hay_pareja_si_se_parecen_mucho(self):
        # Sin nombre de nada y bajo dos títulos que no son pareja: solo el pase de sueltos, con su listón.
        viejo = "Guisos de Invierno\nSe sirve templado y con mucho cariño siempre.\nSe acompaña con pan tostado."
        nuevo = "Ensaladas de Verano\nSe sirve templado y con mucho cariño siempre.\nNunca se acompaña con vino tinto, eso jamás."
        c = self.comparar(viejo, nuevo)
        self.assertEqual([(p.motivo, p.parecido) for p in c.pares], [("texto", 1.0)])
        self.assertEqual(C.pares_mal_hechos(c), [])

    def test_dos_padres_que_optan_al_mismo_tramo_no_se_deciden_por_el_orden(self):
        # Dos secciones viejas cuyas hijas han ido a parar, mitad y mitad... a una sola sección nueva.
        a = "Guisos de Invierno\nReceta: Arroz con leche.\nReceta: Flan de huevo."
        b = "Sopas de Otoño\nReceta: Natillas.\nReceta: Caldo gallego."
        nuevo = "Cosas Varias\nReceta: Arroz con leche.\nReceta: Flan de huevo.\nReceta: Natillas.\nReceta: Caldo gallego."
        por_texto = lambda c: {(next(t.texto for t in c.vieja.tramos if t.clave == p.vieja), next(t.texto for t in c.nueva.tramos if t.clave == p.nueva)) for p in c.pares}  # noqa: E731
        self.assertEqual(por_texto(self.comparar(a + "\n" + b, nuevo)), por_texto(self.comparar(b + "\n" + a, nuevo)))

    def test_un_numero_que_sigue_en_la_ficha_no_ha_salido(self):
        viejo = "Postres\nReceta: Arroz con leche.\nRemover 40 minutos y dejar reposar 10 minutos."
        nuevo = "Postres\nReceta: Arroz con leche.\nRemover 40 minutos.\nDejar reposar 10 minutos."
        c = self.comparar(viejo, nuevo)
        self.assertEqual([x[0] for x in c.clases.values() if x[0] in K.CADUCAN], [])
        # y si de verdad cambia, sale
        c = self.comparar(viejo, nuevo.replace("10", "15"))
        # Límite conocido: el 15 entra en la otra línea, la que no es su pareja; el 10 sale, pero el par queda en recortado.
        self.assertEqual([x for x in c.clases.values() if x[1]], [("recortado", ["10"], [])])

    def test_dos_fichas_gemelas_no_se_cruzan(self):
        viejo = "Postres\nReceta: Arroz con leche.\nRemover durante 40 minutos.\nReceta: Flan de huevo.\nRemover durante 40 minutos."
        nuevo = "Postres\nReceta: Flan de huevo.\nRemover durante 40 minutos sin parar.\nReceta: Arroz con leche.\nRemover durante 45 minutos sin parar."
        c = self.comparar(viejo, nuevo)
        de_vieja, de_nueva = {t.clave: t for t in c.vieja.tramos}, {t.clave: t for t in c.nueva.tramos}
        padre = lambda de, k: de[de[k].padre].texto  # noqa: E731
        for p in c.pares:
            if de_vieja[p.vieja].papel == "linea":
                self.assertEqual(padre(de_vieja, p.vieja), padre(de_nueva, p.nueva))
        self.assertEqual(sorted(x[0] for x in c.clases.values()), ["cambio", "identico", "identico", "identico", "reescrito"])

    def test_el_orden_de_las_lineas_no_cambia_las_parejas(self):
        f = next(f for f in T.cargar_json(C.INVENTADO / "manifiesto.json")["fuentes"] if f["ruta"] == "recetario-tercera.txt")
        vieja = K.vista_de_texto(C.INVENTADO, self.fuente, (C.INVENTADO / "recetario.txt").read_text(encoding="utf-8"))
        texto = (C.INVENTADO / f["ruta"]).read_text(encoding="utf-8")
        lector = T.cargar_json(C.INVENTADO / "lectores.json")[f["lector"]]
        antes = pares(K.comparar(vieja, K.vista_de_texto(C.INVENTADO, f, texto)))
        movidas = C.copias_movidas(texto, f["familia"], lector, T.declaracion_de(C.INVENTADO, f["ruta"]))
        self.assertGreater(len(movidas), 1)
        for que, copia in movidas:
            self.assertNotEqual(copia, texto)
            self.assertEqual(pares(K.comparar(vieja, K.vista_de_texto(C.INVENTADO, f, copia))), antes, que)


class ParReal(unittest.TestCase):
    """El borrador contra la oficial."""

    @classmethod
    def setUpClass(cls):
        cls.familias = K.vistas(T.RAIZ)
        cls.vieja, cls.nueva = cls.familias[NOTAS]
        cls.c = K.comparar(cls.vieja, cls.nueva)
        cls.de_vieja = {t.clave: t for t in cls.vieja.tramos}
        cls.de_nueva = {t.clave: t for t in cls.nueva.tramos}

    def test_0_son_las_dos_revisiones_y_la_oficial_es_la_nueva(self):
        self.assertEqual((len(self.vieja.tramos), len(self.nueva.tramos)), (978, 1816))
        self.assertEqual(self.nueva.fuente["revision"], "oficial")

    def test_1_ningun_tramo_tiene_mas_de_una_pareja(self):
        self.assertEqual(max(Counter(p.vieja for p in self.c.pares).values()), 1)
        self.assertEqual(max(Counter(p.nueva for p in self.c.pares).values()), 1)
        self.assertEqual(len(self.c.pares) + len(self.c.sin_pareja), len(self.vieja.tramos))
        self.assertEqual(len(self.c.pares) + len(self.c.nuevos), len(self.nueva.tramos))
        self.assertEqual(C.pares_mal_hechos(self.c), [])

    def test_1_el_centinela_nota_un_tramo_con_dos_parejas_y_un_par_sin_motivo(self):
        a, b = self.c.pares[100], self.c.pares[200]
        doble = self.c._replace(pares=self.c.pares + [a._replace(vieja=b.vieja)])
        self.assertTrue(any("tiene 2 parejas" in f for f in C.pares_mal_hechos(doble)))
        suelto = next(t.clave for t in self.c.sin_pareja if not self.vieja.menciones[t.clave])
        libre = next(t.clave for t in self.c.nuevos if not self.nueva.menciones[t.clave] and (self.de_vieja[suelto].padre, t.padre) not in pares(self.c))
        inventado = self.c._replace(pares=self.c.pares + [K.Par(suelto, libre, "entidad", 0.9)])
        self.assertTrue(any("sin motivo" in f for f in C.pares_mal_hechos(inventado)))

    def test_2_lista_la_duracion_del_veneno(self):
        par = next(p for p in self.c.pares if p.vieja == "1b903a9d871b")
        self.assertEqual(par.nueva, "63969f2695a9")
        self.assertEqual(self.c.clases[par.vieja], ("cambio", ["3"], ["4"]))
        self.assertIn("3 seconds", self.de_vieja[par.vieja].texto)
        self.assertIn("4 seconds", self.de_nueva[par.nueva].texto)
        comunes = set(self.vieja.menciones[par.vieja]) & set(self.nueva.menciones[par.nueva])
        self.assertTrue(any(d == 0 for i, d in self.vieja.menciones[par.vieja].items() if i in comunes))

    def test_3_las_cuatro_lineas_gemelas_ni_cambian_ni_tienen_pareja(self):
        gemelas = [t.clave for t in self.nueva.tramos if t.texto.startswith("Now has 50% reduced Spirit")]
        self.assertEqual(len(gemelas), 4)
        self.assertEqual([p for p in self.c.pares if p.nueva in gemelas], [])
        self.assertLessEqual(set(gemelas), {t.clave for t in self.c.nuevos})

    def test_3_las_reescritas_no_salen_como_cambio(self):
        clases = Counter(x[0] for x in self.c.clases.values())
        self.assertGreater(clases["reescrito"], 600)
        self.assertLess(clases["cambio"], 25)
        par = next(p for p in self.c.pares if p.vieja == "3f0cc8d4749a")
        self.assertNotEqual(self.de_vieja[par.vieja].texto, self.de_nueva[par.nueva].texto)
        self.assertEqual(self.c.clases[par.vieja][0], "reescrito")

    def test_4_el_archivo_para_el_dueño_trae_todos_los_cambios_de_hoy(self):
        hoy = "\n".join(K.listado(self.c, K.E.cargar_tabla(T.RAIZ))) + "\n"
        self.assertEqual(LISTADO.read_text(encoding="utf-8"), hoy, "rehaz el archivo: python3 tools/info/cambios.py cambios notas-de-parche-1.0.0 > tools/info/pruebas/cambios-para-revisar.txt")
        cambian = [p for p in self.c.pares if self.c.clases[p.vieja][0] == "cambio"]
        self.assertEqual(hoy.count("   antes (línea "), len(cambian))
        for p in cambian:
            self.assertIn(self.de_vieja[p.vieja].texto, hoy)
            self.assertIn(self.de_nueva[p.nueva].texto, hoy)

    def test_4_cambiar_numeros_en_una_copia_se_detecta_y_no_sale_nada_mas(self):
        tocadas = detectadas = 0
        for semilla in (1, 2, 3, 4, 5):
            n, d, falsos = C.numeros_cambiados(T.RAIZ, self.nueva, semilla)
            self.assertEqual(falsos, [], semilla)
            tocadas, detectadas = tocadas + n, detectadas + d
        self.assertEqual(tocadas, 100)
        self.assertGreaterEqual(detectadas, 90)  # medido: 96 de 100 con estas semillas, 382 de 400 con veinte

    def test_4_los_dos_casos_que_el_conjunto_no_veia(self):
        for vieja, nueva, sale, entra in (("61f9a8218548", "5e43ed9ac94d", ["20"], ["25"]), ("494d472f6c44", "01321546d30e", ["100"], ["110"])):
            par = next(p for p in self.c.pares if p.vieja == vieja)
            self.assertEqual((par.nueva, self.c.clases[vieja]), (nueva, ("cambio", sale, entra)))

    def test_4_un_uno_escrito_con_articulo_no_caduca(self):
        par = next(p for p in self.c.pares if p.vieja == "e4019c0a0b55")
        self.assertIn("1 additional", self.de_vieja[par.vieja].texto)
        self.assertIn("an additional", self.de_nueva[par.nueva].texto)
        self.assertEqual(self.c.clases[par.vieja], ("recortado", ["1"], []))
        self.assertEqual(K.estado(par.vieja, self.familias, {})[:2], ("movida", par.nueva))

    def test_4_el_pase_de_sueltos_empareja_la_misma_frase_bajo_otro_titulo(self):
        sueltos = [p for p in self.c.pares if p.motivo == "texto"]
        self.assertEqual(len(sueltos), 12)
        self.assertTrue(all(p.parecido >= K.UMBRAL_SUELTOS for p in sueltos))
        par = next(p for p in sueltos if p.vieja == "c975433b6fa7")
        self.assertEqual(par.nueva, "00eb9a675e06")
        self.assertFalse(set(self.vieja.menciones[par.vieja]) & set(self.nueva.menciones[par.nueva]))

    def test_5_el_añadido_del_final_no_es_un_cambio(self):
        repetida = next(t for t in self.nueva.tramos if t.texto.startswith("(NEW) "))
        arriba = next(t for t in self.nueva.tramos if t.texto == repetida.texto[len("(NEW) "):])
        # Las dos son tramos de la misma revisión, con claves distintas y las mismas entidades directas...
        self.assertNotEqual(repetida.clave, arriba.clave)
        directas = lambda t: {i for i, d in self.nueva.menciones[t.clave].items() if d == 0}  # noqa: E731
        self.assertTrue(directas(arriba) and directas(arriba) <= directas(repetida) | set(self.nueva.menciones[repetida.clave]))
        # ...dicen los mismos números, y el borrador no trae ninguna: las dos son nuevas y ninguna es un cambio.
        self.assertEqual(self.nueva.numeros[repetida.clave], self.nueva.numeros[arriba.clave])
        self.assertLessEqual({repetida.clave, arriba.clave}, {t.clave for t in self.c.nuevos})

    def test_5_añadir_el_añadido_a_una_revision_no_toca_lo_de_arriba(self):
        f = self.nueva.fuente
        decl = T.declaracion_de(T.RAIZ, f["ruta"])
        abre = next(T.normalizar(b["abre"]) for b in decl["bloques"] if b.get("hasta") == "fin")
        corte = next(t for t in self.nueva.tramos if t.texto == abre)
        lineas = (T.RAIZ / f["ruta"]).read_text(encoding="utf-8").split("\n")
        sin_añadido = K.vista_de_texto(T.RAIZ, f, "\n".join(lineas[:corte.linea - 1]))
        c = K.comparar(sin_añadido, self.nueva)
        self.assertEqual({p.motivo for p in c.pares}, {"clave"})
        self.assertEqual(c.sin_pareja, [])
        self.assertEqual([t.clave for t in c.nuevos], [t.clave for t in self.nueva.tramos if t.linea >= corte.linea])
        self.assertEqual({x[0] for x in c.clases.values()}, {"identico"})

    def test_6_retocar_un_titulo_no_caduca_a_sus_hijas(self):
        fallos, nota = C.titulo_retocado(T.RAIZ, self.nueva)
        self.assertEqual(fallos, [])
        self.assertIn("la cita a una hija sale movida", nota)

    def test_6_tampoco_con_una_errata_ni_cambiando_el_titulo_entero(self):
        por_padre = Counter(t.padre for t in self.nueva.tramos)
        titulo = max((t for t in self.nueva.tramos if t.papel == "titulo"), key=lambda t: por_padre[t.clave])
        hijas = [t for t in self.nueva.tramos if t.padre == titulo.clave]
        lineas = (T.RAIZ / self.nueva.fuente["ruta"]).read_text(encoding="utf-8").split("\n")
        for retoque in (titulo.texto[:-1] + "z", "Otra Cosa Distinta"):
            copia = K.vista_de_texto(T.RAIZ, self.nueva.fuente, "\n".join(lineas[:titulo.linea - 1] + [retoque] + lineas[titulo.linea:]))
            c = K.comparar(self.nueva, copia)
            self.assertEqual((c.sin_pareja, c.nuevos), ([], []), retoque)
            self.assertEqual(Counter(x[0] for x in c.clases.values()), Counter(identico=len(self.nueva.tramos) - 1, reescrito=1), retoque)
            for hija in hijas[:5]:
                self.assertNotIn(hija.clave, copia.dice)
                estado, nueva, _ = K.estado(hija.clave, {NOTAS: [self.nueva, copia]}, {})
                self.assertEqual(estado, "movida", retoque)
                self.assertEqual(next(t.texto for t in copia.tramos if t.clave == nueva), hija.texto)

    def test_7_un_archivo_que_cita_una_clave_cambiada_sale_caducado(self):
        reescrita = next(p for p in self.c.pares if self.c.clases[p.vieja][0] == "reescrito" and p.motivo != "clave")
        sin_pareja = self.c.sin_pareja[0].clave
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            (d / "caduca.md").write_text("Dura tres segundos (tramo:1b903a9d871b).\n", encoding="utf-8")
            (d / "vale.md").write_text(f"Dura cuatro (tramo:63969f2695a9).\nY esto otro: tramo:{reescrita.vieja}, tramo:{reescrita.nueva}\n", encoding="utf-8")
            (d / "rota.md").write_text(f"Ni idea: tramo:0123456789ab\nSe fue: tramo:{sin_pareja}\nMal copiadas: tramo:1b903a9d871b0, tramo:1B903A9D871B, tramo:1b903a9d871 y tramo: 1b903a9d871b\nEsto no es una cita: cada tramo: una línea; ni esto: 1b903a9d871b\n", encoding="utf-8")
            por_archivo = {}
            for x in K.citas(T.RAIZ, [str(d)], self.familias):
                por_archivo.setdefault(Path(x.archivo).name, []).append((x.clave, x.estado, x.nueva))
        self.assertEqual(por_archivo["caduca.md"], [("1b903a9d871b", "caducada", "63969f2695a9")])
        self.assertEqual(por_archivo["vale.md"], [
            ("63969f2695a9", "vigente", "63969f2695a9"),
            (reescrita.vieja, "movida", reescrita.nueva),
            (reescrita.nueva, "vigente", reescrita.nueva),
        ])
        self.assertEqual(por_archivo["rota.md"], [("0123456789ab", "rota", None), (sin_pareja, "caducada", None)] + [(k, "rota", None) for k in ("1b903a9d871b0", "1B903A9D871B", "1b903a9d871", " 1b903a9d871b")])

    def test_7_las_citas_de_prueba_del_repo_salen_como_dicen_los_testigos(self):
        self.assertEqual(C.c_citas(T.RAIZ)[0], [])
        with contextlib.redirect_stdout(io.StringIO()) as salida:
            self.assertEqual(K.main(["cambios.py", "citas", "tools/info/pruebas/citas-del-par-real.md"]), 1)
        self.assertIn("10 citas, 2 caducada, 2 movida, 5 rota, 1 vigente", salida.getvalue())

    def test_9_el_comprobador_pasa_y_no_hay_nombres_en_el_codigo(self):
        self.assertEqual(C.c_cambios(T.RAIZ)[0], [])
        self.assertEqual([f for f in C.c_sin_nombres(T.RAIZ)[0] if f.startswith(("cambios.py", "numeros.json"))], [])


class Inventado(unittest.TestCase):
    def copia(self):
        d = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, d)
        shutil.copytree(C.INVENTADO, d / "r")
        return d / "r"

    def test_8_funciona_con_el_repo_inventado(self):
        self.assertEqual(C.c_cambios(C.INVENTADO)[0], [])
        self.assertEqual(C.c_citas(C.INVENTADO)[0], [])
        (c,) = K.comparaciones(C.INVENTADO)["recetario-casa"]
        self.assertEqual(c.nueva.fuente["revision"], "tercera-edicion")
        clases = Counter(x[0] for x in c.clases.values())
        self.assertEqual((clases["cambio"], clases["reescrito"], len(c.sin_pareja), len(c.nuevos)), (1, 3, 1, 1))
        estados = {x.clave: (x.estado, x.nueva) for x in K.citas(C.INVENTADO, ["brain.md", "apuntes-viejos.md"])}
        self.assertEqual(Counter(e for e, _ in estados.values()), Counter(vigente=1, movida=2, caducada=2, rota=1))

    def test_8_el_titulo_retocado_del_inventado_no_caduca_a_sus_hijas(self):
        (c,) = K.comparaciones(C.INVENTADO)["recetario-casa"]
        de_vieja, de_nueva = {t.clave: t for t in c.vieja.tramos}, {t.clave: t for t in c.nueva.tramos}
        titulo = next(p for p in c.pares if de_vieja[p.vieja].papel == "titulo" and de_vieja[p.vieja].texto != de_nueva[p.nueva].texto)
        bajo = [p for p in c.pares if de_vieja[p.vieja].padre == titulo.vieja]
        self.assertEqual(len(bajo), sum(1 for t in c.vieja.tramos if t.padre == titulo.vieja))
        self.assertGreater(len(bajo), 3)
        for p in bajo:
            self.assertNotEqual(p.vieja, p.nueva)
            self.assertEqual(de_nueva[p.nueva].padre, titulo.nueva)
            self.assertEqual(c.clases[p.vieja][0], "identico")

    def test_8_una_cita_caducada_o_rota_en_un_archivo_de_juicio_hace_fallar(self):
        for cita, falla in (("tramo:68189a0f403f", "cita caducada"), ("tramo:168e2903e4e0", "cita caducada"), ("tramo:0123456789ab", "cita rota")):
            r = self.copia()
            with (r / "brain.md").open("a", encoding="utf-8") as f:
                f.write(f"- Otra cosa ({cita}).\n")
            fallos, _ = C.c_citas(r)
            self.assertTrue(any(falla in x for x in fallos), fallos)

    def test_8_un_testigo_que_ya_no_se_cumple_hace_fallar(self):
        r = self.copia()
        p = r / "recetario-tercera.txt"
        p.write_text(p.read_text(encoding="utf-8").replace("durante 50 minutos", "durante cuarenta minutos"), encoding="utf-8")
        self.assertTrue(any("testigo" in x for x in C.c_cambios(r)[0]))
        self.assertTrue(any("testigo" in x for x in C.c_citas(r)[0]))


if __name__ == "__main__":
    unittest.main()
