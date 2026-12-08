#!/usr/bin/env python3
"""Consulta: una sola orden para preguntar a las fuentes. Enseña por niveles lo que hay y siempre
dice cuánto queda por ver y la orden que sigue.

    python3 tools/info/consulta.py                         la puerta: las carpetas de fuentes, la versión vigente y por dónde se empieza
    python3 tools/info/consulta.py cabeceras <carpeta/>    las fuentes de una carpeta
    python3 tools/info/consulta.py cabeceras <ruta>        títulos y fichas de una fuente, con sus tramos
    python3 tools/info/consulta.py tramos <clave|ruta>     el texto de una sección (un tramo y lo que cuelga de él)
    python3 tools/info/consulta.py entidad [nombre|id]     todo lo que menciona una cosa, en todas las fuentes, y sus vecinas; sin nombre, qué entidades hay
    python3 tools/info/consulta.py recorrer <ruta|clave> <tarea>   abre un recorrido: la fuente (o una sección), entera y en tandas, con la tarea en una frase
    python3 tools/info/consulta.py entregar                entrega los estados de la tanda pendiente; si se aceptan, sirve la siguiente
    python3 tools/info/consulta.py cerrar                  comprueba la respuesta escrita contra lo servido en la sesión

    --desde N[.P]   desde qué elemento de la lista (y qué parte de él) se sirve; lo pone la línea Sigue:
    --sesion ID     la sesión; sin ella se abre una nueva. Lo pone la línea Sigue:

Nada se guarda salvo el registro de sesiones: fuentes, tramos, menciones y cambios se calculan en
cada llamada (unos 0,8 s con 9.000 tramos).

Cada respuesta es una página de una lista y cabe en TOPE bytes. Acaba con «servidos N de M» y con
una línea «Sigue:» que es la orden literal siguiente. Hay dos clases de lista:
  - índices (carpetas, fuentes, cabeceras, entidades): no sirven tramos; N es hasta dónde llega la página.
  - de tramos (tramos, entidad <nombre>): N son los tramos de esa lista servidos en la sesión, los
    sirviera la orden que los sirviera.
Un tramo no se corta nunca en silencio: si no cabe entero en una página se sirve solo, por partes
numeradas, y no cuenta como servido hasta la última, y solo si las anteriores se pidieron en la sesión.

Una sola versión. De cada familia responde la revisión más nueva; donde cambios.py dice que un dato
cambió, el texto de la otra revisión sale debajo como «antes», sin clave: no se puede citar. Cada
tramo lleva delante la versión del juego de su fuente; la vigente es la más alta que declaran.

Qué cuenta en el M de una entidad: los tramos que la mencionan, directa o heredada (entidades.py),
en la revisión más nueva de cada familia cuyo texto cuenta (las listas de nombres no). Las vecinas
son las otras entidades que más salen en esos mismos tramos.

Sesión y registro. La sesión la emite la herramienta en la primera llamada y viaja en la línea
Sigue: como --sesion. Cada llamada que sirve una página apunta una línea en
<raíz>/sesiones/<sesión>.jsonl: su número, la hora, la orden y las claves servidas (no el texto).
Una orden mal escrita no sirve nada y no se apunta. El registro no se puede recalcular, pero es
desechable: un archivo por conversación de un agente, que no va a git y se borra solo a los
CADUCA_DIAS días al abrirse otra sesión.

cerrar lee la respuesta de <raíz>/sesiones/<sesión>.respuesta.md. Una entidad está nombrada si la
respuesta escribe un alias suyo (por palabra entera y sin mirar mayúsculas, con las reglas de la
mención en prosa), si le pone un veredicto, o si se pidió su lista en la sesión y se cita un tramo
de ella. Por cada entidad nombrada hace falta un veredicto, una línea con una de dos formas:

    entidad:<id> <nombre> -> uso tramo:<clave> [tramo:<clave>...]     con una cita, al menos, de su lista
    entidad:<id> <nombre> -> no me sirve

La rechaza si:
  - el registro no es el de la herramienta: falta una llamada, o las claves apuntadas no son las
    que esa orden sirve (se vuelve a calcular cada página);
  - cita (tramo:<clave>) una clave que no se sirvió en la sesión, o rota, caducada o movida;
  - a una entidad nombrada no se le sirvieron todos sus tramos, le falta el veredicto, tiene los dos,
    o su «uso» no cita ningún tramo de su lista;
  - no cita nada ni nombra nada.
Si las citas mencionan entidades que la respuesta no nombra, avisa de cuáles y con cuántos tramos,
sin rechazar. El veredicto no prueba que nadie haya leído nada: solo impide callarse.

Recorrer no es preguntar: aquí el agente no elige qué mira. Lo calcula recorrido.py; esto es la orden.
Una sesión lleva un recorrido como mucho. recorrer lo abre y sirve la tanda 1; sin argumentos sirve
otra vez la tanda pendiente o, si no queda ninguna, la lista cerrada (los tramos que tocan, con su
clave y su porqué). Cada línea de una tanda lleva un número corto y el agente escribe un estado por
línea en <raíz>/sesiones/<sesión>.tanda-<k>.md:

    t3-041 no toca
    t3-042 toca: <por qué, con una palabra o un número copiados de esa línea>

entregar juzga ese archivo. Si la forma falla (falta una línea, sobra otra, un estado que no es de
los dos, un rango, un «toca» sin porqué o con uno que no nombra nada de la línea) dice qué y la tanda
no cambia. Si falla un testigo no dice cuál, borra el archivo y entrega la tanda otra vez con otro
reparto. Si se acepta, dice qué líneas eran testigos puestos y sirve la tanda siguiente. Ninguna
orden recibe un número de tanda. En el registro, cada tanda servida apunta las claves de sus tramos
(los testigos puestos no) y cada entrega su veredicto. Qué tandas están aceptadas se calcula: las
que una entrega aceptó y cuyo archivo sigue pasando hoy.

cerrar, en una sesión con recorrido, además rechaza si queda una tanda sin aceptar, si se cita un
tramo marcado «no toca» o si un párrafo de la respuesta no cita ningún tramo.

Fontanería de pruebas, que ninguna respuesta enseña salvo que se use: --raiz CARPETA responde sobre
otra carpeta con manifiesto.json (relativa a la raíz del repo) y la variable INFO_SESIONES cambia
la carpeta del registro.
"""
import datetime
import functools
import itertools
import json
import os
import re
import secrets
import shlex
import sys
from collections import Counter, namedtuple
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cambios as K  # noqa: E402
import entidades as E  # noqa: E402
import recorrido as R  # noqa: E402
import tramos as T  # noqa: E402

TOPE = 16 * 1024  # bytes de una respuesta. Medido en pruebas/llamadas_por_tope.py: con 4 KB una pregunta que nombra tres entidades son 13-20 llamadas
RESERVA = 2048  # de ellos, lo que se guarda para la línea de sesión y el pie. Lo fijo (saludo, veredictos, dónde va la respuesta, servidos) ronda 1.000; el resto son filas de secciones, que se resumen si no caben
RESERVA_TANDA = 3584  # de una respuesta con una tanda, lo que se guarda para lo que no son sus líneas: saludo, veredicto de la entrega anterior, cabecera, cómo se contesta y Sigue:
RESERVA_PUESTOS = 1536  # y de lo que queda, lo que se guarda para los testigos puestos: los tramos de una tanda caben en el resto
CADUCA_DIAS = 7  # lo que dura el registro de una sesión
VECINAS = 6
ORDEN = ["python3", "tools/info/consulta.py"]
SESIONES = "sesiones"
CABECERAS = ("titulo", "ficha")
SESION = re.compile(r"s[0-9a-f]{8}")
DESDE = re.compile(r"(\d{1,9})(?:\.(\d{1,4}))?")
VEREDICTO = re.compile(r"\bentidad:(\w+)\b[^\n]*?->\s*(uso|no me sirve)\b", re.IGNORECASE)

Item = namedtuple("Item", "clave marca texto seccion contexto", defaults=(None, ("", "")))
Lista = namedtuple("Lista", "orden unidad cabeza portada items fin codigo entidad despedida", defaults=(0, None, ()))
Pagina = namedtuple("Pagina", "lineas claves hasta parte")
Arbol = namedtuple("Arbol", "tramos padre fin cabecera")


def _b(texto):
    return len(texto.encode("utf-8"))


def _version(juego):
    return tuple(int(n) for n in re.findall(r"\d+", juego))


# --- el índice: todo calculado ---

class Indice:
    def __init__(self, raiz):
        self.raiz = Path(raiz).resolve()
        self.fuentes = T.cargar_json(self.raiz / "manifiesto.json")["fuentes"]
        self.de_ruta = {f["ruta"]: f for f in self.fuentes}
        self.tramos = {f["ruta"]: l.tramos for f, l in T.leer_repo(self.raiz)}
        nuevas = {}
        for f in self.fuentes:  # la más nueva de cada familia, como en cambios.py
            if f["familia"] not in nuevas or (f["fecha"], f["ruta"]) > (nuevas[f["familia"]]["fecha"], nuevas[f["familia"]]["ruta"]):
                nuevas[f["familia"]] = f
        self.vigente = {fam: f["ruta"] for fam, f in nuevas.items()}
        self.donde = {t.clave: (r, n) for r in self.vigente.values() for n, t in enumerate(self.tramos[r])}
        juegos = [f["juego"] for f in self.fuentes if f["juego"]]
        self.juego = max(juegos, key=_version) if juegos else None

        self.tabla = E.cargar_tabla(self.raiz)
        self.por_id = {e["id"]: e for e in self.tabla["entidades"]}
        self.familias = K.vistas(self.raiz)
        self.menciones = {revs[-1].fuente["ruta"]: revs[-1].menciones for revs in self.familias.values()}
        self.de_entidad = {}  # id -> [(ruta, posición)] en el orden del manifiesto y del archivo
        for f in self.fuentes:
            for n, t in enumerate(self.tramos[f["ruta"]] if f["ruta"] in self.menciones else ()):
                for i in self.menciones[f["ruta"]][t.clave]:
                    self.de_entidad.setdefault(i, []).append((f["ruta"], n))
        self.hechas, self.antes = {}, {}  # las comparaciones, para el estado de una cita; clave nueva -> [(fuente vieja, texto viejo)]
        for fam, cs in K.comparaciones(self.raiz, self.familias).items():
            for c in cs:
                self.hechas[(fam, c.vieja.fuente["ruta"])] = (c, {p.vieja: p for p in c.pares})
                viejo = {t.clave: t.texto for t in c.vieja.tramos}
                for p in c.pares:
                    if c.clases[p.vieja][0] in K.CADUCAN:
                        self.antes.setdefault(p.nueva, []).append((c.vieja.fuente, viejo[p.vieja]))
        self._arboles, self.listas = {}, {}
        # Para ver qué entidades nombra una respuesta: el buscador de las menciones, con alias y texto en minúscula
        self._sin_mayusculas = E.buscador_de(self.raiz, dict(self.tabla, entidades=[dict(e, alias=list(dict.fromkeys(a.casefold() for a in e["alias"]))) for e in self.tabla["entidades"]]))

    def arbol(self, ruta):
        """De cada tramo de una fuente: su padre, dónde acaba lo que cuelga de él (va seguido) y su
        cabecera, que es el título o la ficha más cercano hacia arriba, él incluido."""
        if ruta not in self._arboles:
            ts = self.tramos[ruta]
            pos = {t.clave: n for n, t in enumerate(ts)}
            padre = [pos.get(t.padre) for t in ts]
            fin, cabecera = [n + 1 for n in range(len(ts))], []
            for n, t in enumerate(ts):
                cabecera.append(n if t.papel in CABECERAS else (None if padre[n] is None else cabecera[padre[n]]))
            for n in reversed(range(len(ts))):
                if padre[n] is not None:
                    fin[padre[n]] = max(fin[padre[n]], fin[n])
            self._arboles[ruta] = Arbol(ts, padre, fin, cabecera)
        return self._arboles[ruta]

    def subida(self, ruta, n):
        """Los antepasados del tramo n, del más alto al padre."""
        a, salida = self.arbol(ruta), []
        while a.padre[n] is not None:
            n = a.padre[n]
            salida.insert(0, n)
        return salida

    def etiqueta(self, f):
        """La versión del juego de una fuente, como va delante de cada tramo suyo."""
        if not f["juego"]:
            return "[juego ?]"
        return f"[{f['juego']}]" if _version(f["juego"]) == _version(self.juego) else f"[{f['juego']}: no es la vigente]"

    def ficha_de(self, f):
        return f"{f['ruta']} ({f['familia']}, revisión {f['revision']} de {f['fecha']}, juego {f['juego'] or '?'})"

    def item(self, ruta, n, sangria=0, seccion=None, contexto=("", "")):
        t = self.tramos[ruta][n]
        antes = "".join(f"\n    antes ({v['revision']} de {v['fecha']}): {texto}" for v, texto in self.antes.get(t.clave, ()))
        return Item(t.clave, f"{'  ' * sangria}tramo:{t.clave} {self.etiqueta(self.de_ruta[ruta])}", t.texto + antes, seccion, contexto)

    def nombradas(self, texto):
        """Las entidades que un texto nombra: como las menciona una fuente en prosa, sin mirar mayúsculas."""
        return list(dict.fromkeys(i for linea in texto.split("\n") for i, _, _ in E.directas(linea.casefold(), self._sin_mayusculas)))

    def nombre(self, i):
        e = self.por_id[i]
        return f"«{e['alias'][0]}» {i}"


@functools.lru_cache(maxsize=4)
def indice(raiz):
    return Indice(raiz)


# --- las listas ---

def _aviso(cabeza, fin=()):
    """Una respuesta que no sirve nada: dice por qué y qué orden toca. No se apunta en el registro."""
    return Lista([], "tramos", list(cabeza), [], [], list(fin), 2)


def _revision_vieja(ix, f, orden):
    nueva = ix.vigente[f["familia"]]
    return _aviso([
        f"{f['ruta']} es la revisión {f['revision']} de {f['familia']} y hay otra más nueva: {nueva}.",
        "La consulta responde solo con la más nueva; lo que cambió entre las dos sale debajo de cada tramo como «antes».",
    ], [orden, nueva])


def _carpeta(ruta):
    return ruta.rsplit("/", 1)[0] + "/" if "/" in ruta else "./"


def l_puerta(ix):
    aqui = " ".join(ORDEN)
    carpetas = {}
    for f in ix.fuentes:
        carpetas.setdefault(_carpeta(f["ruta"]), []).append(f)
    items = []
    for carpeta, suyas in carpetas.items():
        juegos = Counter(ix.etiqueta(f) for f in suyas)
        items.append(Item(None, "", f"{carpeta}  {len(suyas)} fuentes, {sum(len(ix.tramos[f['ruta']]) for f in suyas)} tramos, " + ", ".join(f"{n} de {j}" for j, n in juegos.most_common()) + f"  → cabeceras {carpeta}"))
    cabeza = [f"Lo que dicen las fuentes de este repo. Versión vigente del juego: {ix.juego or 'no declarada'} (la más alta que declaran; cada tramo lleva delante la de su fuente)."]
    portada = [
        "Un tramo es una línea o un párrafo de una fuente. Lo que afirmes se apoya en tramos, y cada uno se cita copiando su marca entera: tramo:<clave>.",
        "Por dónde se empieza:",
        f"  ¿Preguntas por una cosa con nombre?   {aqui} entidad <nombre>     todo lo que la menciona, en todas las fuentes ({len(ix.de_entidad)} entidades tienen algún tramo)",
        f"  ¿Quieres ver qué trae una fuente?     {aqui} cabeceras <carpeta/ o ruta>   sus fuentes, o sus títulos y fichas; y {aqui} tramos <clave|ruta> para leer una sección",
        f"  ¿Tienes que procesar una fuente entera? {aqui} recorrer <ruta> <tu tarea en una frase>   te la entrega en tandas y das un estado por tramo",
        f"  Antes de dar tu respuesta:            {aqui} cerrar     la comprueba contra lo que se te ha servido",
        "Cada respuesta acaba con cuánto llevas servido y con la orden que sigue, ya con tu sesión.",
        f"Carpetas de fuentes ({len(ix.fuentes)} fuentes):",
    ]
    return Lista([], "carpetas", cabeza, portada, items, ["entidad"])


def l_fuentes(ix, carpeta):
    suyas = [f for f in ix.fuentes if _carpeta(f["ruta"]) == carpeta]
    if not suyas:
        return _aviso([f"«{carpeta}» no es una carpeta de fuentes. Las carpetas las enseña la orden sin argumentos."])
    items = []
    for f in suyas:
        ts = ix.tramos[f["ruta"]]
        nota = ""
        if ix.vigente[f["familia"]] != f["ruta"]:
            nota = f" · revisión vieja: solo sale como «antes» de {ix.vigente[f['familia']]}"
        elif f["ruta"] not in ix.menciones:
            nota = " · lista de nombres: su texto no cuenta en entidad"
        empieza = f" «{T._corto(ts[0].texto, 60)}»" if ts else ""
        items.append(Item(None, "", f"{f['ruta']} {ix.etiqueta(f)} {f['familia']}, {f['revision']}, {f['fecha']}, {len(ts)} tramos{empieza}{nota}"))
    cabeza = [f"Fuentes de {carpeta} ({len(suyas)}): ruta [juego] familia, revisión, fecha, tramos «cómo empieza». Para ver una: " + _orden(["cabeceras"], "<ruta>", sesion=None, raiz=ix.raiz)]
    vigentes = [f["ruta"] for f in suyas if ix.vigente[f["familia"]] == f["ruta"]] or [ix.vigente[suyas[0]["familia"]]]
    return Lista(["cabeceras", carpeta], "fuentes", cabeza, [], items, ["cabeceras", max(vigentes, key=lambda r: (len(ix.tramos[r]), r))])


def l_cabeceras(ix, ruta):
    if ruta.endswith("/"):
        return l_fuentes(ix, ruta)
    f = ix.de_ruta.get(ruta)
    if f is None:
        return _aviso([f"«{T._corto(ruta, 80)}» no es una carpeta ni la ruta de una fuente. Las carpetas las enseña la orden sin argumentos."])
    if ix.vigente[f["familia"]] != ruta:
        return _revision_vieja(ix, f, "cabeceras")
    a = ix.arbol(ruta)
    propios = Counter(a.cabecera)
    items = []
    for n, t in enumerate(a.tramos):
        if a.cabecera[n] == n:
            nivel = sum(1 for p in ix.subida(ruta, n) if a.cabecera[p] == p)
            dentro = sum(1 for k in range(n + 1, a.fin[n]) if a.cabecera[k] == k)
            con = f"; {a.fin[n] - n} con sus {dentro} cabeceras" if dentro else ""
            items.append(Item(None, "", f"{'  ' * nivel}{t.texto}  ({propios[n]} tramos{con})  → tramos {t.clave}"))
        elif a.cabecera[n] is None and (n == 0 or a.cabecera[n - 1] is not None):
            seguidos = next((k for k in range(n, len(a.tramos)) if a.cabecera[k] is not None), len(a.tramos)) - n
            items.append(Item(None, "", f"(sin cabecera: {seguidos} tramos)  → tramos {ruta} --desde {n}"))
    cabeceras = sum(1 for n in range(len(a.tramos)) if a.cabecera[n] == n)
    cabeza = [
        f"Cabeceras de {ix.ficha_de(f)}: {len(a.tramos)} tramos bajo {cabeceras} cabeceras.",
        "Cada fila: cabecera (sus tramos) → cómo leerla. La orden entera es: " + _orden(["tramos"], "<clave>", sesion=None, raiz=ix.raiz),
    ]
    primera = next((["tramos", t.clave] for n, t in enumerate(a.tramos) if a.cabecera[n] == n), ["tramos", ruta])
    return Lista(["cabeceras", ruta], "cabeceras", cabeza, [], items, primera)


def l_tramos(ix, pedido):
    pedido = pedido.removeprefix("tramo:")
    if pedido in ix.de_ruta:
        f = ix.de_ruta[pedido]
        if ix.vigente[f["familia"]] != pedido:
            return _revision_vieja(ix, f, "tramos")
        ruta, desde, hasta, nodo = pedido, 0, len(ix.tramos[pedido]), None
    elif pedido in ix.donde:
        ruta, nodo = ix.donde[pedido]
        desde, hasta = nodo, ix.arbol(ruta).fin[nodo]
    else:
        estado, nueva, detalle = K.estado(pedido, ix.familias, ix.hechas)
        if nueva:
            return _aviso([f"tramo:{pedido} es de una revisión vieja ({estado}: {detalle}). El tramo vigente es tramo:{nueva}."], ["tramos", nueva])
        return _aviso([f"«{T._corto(pedido, 80)}» no es una fuente ni la clave de un tramo vigente ({estado}: {detalle}). Las claves se copian de las respuestas de esta herramienta."])
    a, f = ix.arbol(ruta), ix.de_ruta[ruta]
    arriba = ix.subida(ruta, nodo) if nodo is not None else []
    items = []
    for n in range(desde, hasta):
        c = a.cabecera[n]
        seccion = "(sin cabecera)" if c is None else T._corto(a.tramos[c].texto, 60)
        items.append(ix.item(ruta, n, min(len(ix.subida(ruta, n)) - len(arriba), 4), seccion))
    cabeza = [f"Tramos de {ix.ficha_de(f)}" + (":" if not arriba else ", bajo " + " › ".join(T._corto(a.tramos[p].texto, 60) for p in arriba) + ":")]
    return Lista(["tramos", pedido], "tramos", cabeza, [], items, ["cerrar"])


def _fila_de_entidad(ix, e):
    return f"{e['id']} {e['tipo']} «{'», «'.join(e['alias'][:4])}»: {len(ix.de_entidad.get(e['id'], ()))} tramos"


def l_entidades(ix):
    """El índice de entidades: las que tienen algún tramo, de más a menos."""
    suyas = sorted((e for e in ix.tabla["entidades"] if e["id"] in ix.de_entidad), key=lambda e: (-len(ix.de_entidad[e["id"]]), e["id"]))
    cabeza = [f"Entidades con algún tramo ({len(suyas)} de {len(ix.tabla['entidades'])}), de más a menos. Para ver todo lo que menciona a una: " + _orden(["entidad"], "<nombre o id>", sesion=None, raiz=ix.raiz)]
    return Lista(["entidad"], "entidades", cabeza, [], [Item(None, "", _fila_de_entidad(ix, e)) for e in suyas], [])


def _candidatas(ix, nombre, halladas):
    if halladas:
        cabeza = [f"«{nombre}» es el nombre de {len(halladas)} entidades. Pide una por su id:"]
    else:
        palabras = nombre.casefold().split()
        halladas = [e for e in ix.tabla["entidades"] if any(all(p in a.casefold() for p in palabras) for a in e["alias"])]
        nombre = T._corto(nombre, 80)
        cabeza = [f"Ninguna entidad se llama «{nombre}»." + (f" {len(halladas)} llevan esas palabras en algún nombre; las que más tramos tienen:" if halladas else " Tampoco hay ninguna con esas palabras en el nombre: prueba con una sola palabra, o mira qué entidades hay con la orden entidad sin nombre.")]
    halladas = sorted(halladas, key=lambda e: (-len(ix.de_entidad.get(e["id"], ())), e["id"]))[:12]
    return _aviso(cabeza + ["  " + _fila_de_entidad(ix, e) for e in halladas], ["entidad", halladas[0]["id"]] if halladas else ["entidad"])


def veredictos(ix, i):
    """Las dos líneas, y no hay más, con las que una respuesta se moja sobre una entidad que nombra."""
    nombre = ix.por_id[i]["alias"][0]
    return [f"entidad:{i} {nombre} -> uso tramo:<clave de su lista que apoya lo que afirmas>", f"entidad:{i} {nombre} -> no me sirve"]


def l_entidad(ix, palabras):
    nombre = " ".join(palabras)
    halladas = E.entidad_de(ix.tabla, nombre)
    if len(halladas) != 1:
        return _candidatas(ix, nombre, halladas)
    e = halladas[0]
    suyos = ix.de_entidad.get(e["id"], [])
    items, juntas = [], Counter()
    for ruta, n in suyos:
        a = ix.arbol(ruta)
        arriba = ix.subida(ruta, n)
        titulo = next((a.tramos[p].texto for p in reversed(arriba + [n]) if a.tramos[p].papel == "titulo"), None)
        camino = "   bajo " + " › ".join(T._corto(a.tramos[p].texto, 70) for p in arriba) if arriba else ""
        items.append(ix.item(ruta, n, 0, ruta + (f" › {T._corto(titulo, 50)}" if titulo else ""), ("== " + ix.ficha_de(ix.de_ruta[ruta]), camino)))
        juntas.update(i for i in ix.menciones[ruta][a.tramos[n].clave] if i != e["id"])
    alias = e["alias"][1:9] + ([f"y {len(e['alias']) - 9} más"] if len(e["alias"]) > 9 else [])
    cabeza = [
        f"{e['id']} {e['tipo']} «{e['alias'][0]}»" + (f" (también: {', '.join(alias)})" if alias else ""),
        f"Tramos que la mencionan: {len(suyos)}, en {len({r for r, _ in suyos})} fuentes (directas y heredadas de su ficha o título; la revisión más nueva de cada familia; las listas de nombres no cuentan).",
    ]
    vecinas = [f"Vecinas (las que más salen en esos mismos tramos): " + "; ".join(f"{ix.nombre(i)} ×{n}" for i, n in sorted(juntas.items(), key=lambda p: (-p[1], p[0]))[:VECINAS])] if juntas else []
    despedida = [f"Si tu respuesta nombra a «{e['alias'][0]}», cerrar exige estos {len(suyos)} tramos servidos y que te mojes con una de estas dos líneas, copiada y completada:"] + veredictos(ix, e["id"])
    return Lista(["entidad", e["id"]], "tramos", cabeza, vecinas, items, ["cerrar"], 0, e["id"], despedida)


def _lista(ix, args):
    if not args:
        return l_puerta(ix)
    if args[0] == "cabeceras" and len(args) == 2:
        return l_cabeceras(ix, args[1])
    if args[0] == "tramos" and len(args) == 2:
        return l_tramos(ix, args[1])
    if args == ["entidad"]:
        return l_entidades(ix)
    if args[0] == "entidad":
        return l_entidad(ix, args[1:])
    return _aviso([f"No entiendo «{T._corto(' '.join(args), 80)}». Las órdenes las enseña la orden sin argumentos."])


def lista_de(ix, args):
    """La lista que pide una orden. Solo depende del índice y de la orden: dentro de un proceso se hace una vez."""
    if tuple(args) not in ix.listas:
        ix.listas[tuple(args)] = _lista(ix, args)
    return ix.listas[tuple(args)]


# --- una página ---

def partir(texto, tope):
    """El texto en trozos de como mucho 'tope' bytes, cortados en un espacio si lo hay. Juntos dan el texto."""
    partes = []
    while _b(texto) > tope:
        corte = len(texto.encode("utf-8")[:tope].decode("utf-8", "ignore"))
        espacio = texto.rfind(" ", 0, corte)
        corte = espacio + 1 if espacio > 0 else corte
        partes.append(texto[:corte])
        texto = texto[corte:]
    return partes + [texto]


def _bloque(item, previo):
    """Las líneas de un elemento: lo que su contexto tiene de nuevo respecto del anterior y su texto."""
    iguales = 0 if previo is None else next((n for n, (a, b) in enumerate(itertools.zip_longest(item.contexto, previo.contexto)) if a != b), len(item.contexto))
    return [l for l in item.contexto[iguales:] if l] + [f"{item.marca} {item.texto}" if item.marca else item.texto]


def _parte(marca, parte, partes):
    return f"{marca} parte {parte} de {partes} (no cabe entero en una respuesta: va por partes y no cuenta como servido hasta la última)".strip()


def pagina(lista, desde, parte, hueco):
    """Los elementos enteros que caben en 'hueco' bytes desde 'desde'. Si el primero no cabe ni solo,
    una parte suya y nada más. None si se pide una parte que no hay. Solo depende de sus argumentos."""
    items, lineas, claves, n, previo = lista.items, [], [], desde, None
    while not parte and n < len(items):
        bloque = _bloque(items[n], previo)
        if _b("\n".join(lineas + bloque)) > hueco:
            break
        lineas += bloque
        claves += [items[n].clave] if items[n].clave else []
        previo, n = items[n], n + 1
    if n > desde or (desde >= len(items) and not parte):
        return Pagina(lineas, claves, n, 0)
    if desde >= len(items):
        return None
    item = items[desde]
    contexto = _bloque(item, None)[:-1]
    partes = partir(item.texto, hueco - _b("\n".join(contexto + [_parte(item.marca, 999, 999), ""])))
    if parte >= len(partes):
        return None
    ultima = parte + 1 == len(partes)
    return Pagina(contexto + [_parte(item.marca, parte + 1, len(partes)), partes[parte]], [item.clave] if ultima and item.clave else [], desde + ultima, 0 if ultima else parte + 1)


def servir(lista, desde, parte):
    cabeza = lista.cabeza + (lista.portada if not desde and not parte else [])
    return cabeza, pagina(lista, desde, parte, TOPE - RESERVA - _b("\n".join(cabeza)))


def claves_de(ix, lista, desde, parte, pag, previos):
    """Las claves que una página da por servidas. La última parte de un tramo solo cuenta si las
    partes anteriores se pidieron antes en la misma sesión ('previos' son sus registros)."""
    if not parte or not pag.claves:
        return pag.claves
    pedidas = set()
    for r in previos:
        args, d, p = _desde(r["orden"])
        if d == desde and lista_de(ix, args).orden == lista.orden:
            pedidas.add(p)
    return pag.claves if set(range(parte)) <= pedidas else []


def pie(lista, pag, vistas, libres, respuesta):
    """(líneas, N, M, orden que sigue). 'libres' son los bytes que quedan para el pie entero: las filas
    de secciones que no quepan se resumen en una. 'respuesta' es dónde se escribe la de esta sesión."""
    items, de_tramos = lista.items, lista.unidad == "tramos"
    faltan = [n for n, it in enumerate(items) if it.clave not in vistas] if de_tramos else list(range(pag.hasta, len(items)))
    servidos = len(items) - len(faltan)
    if pag.parte:
        sigue = lista.orden + ["--desde", f"{pag.hasta}.{pag.parte}"]
    elif faltan:
        sigue = lista.orden + ["--desde", str(faltan[0])]
    else:
        sigue = lista.fin
    fijas = []
    if de_tramos and items:
        fijas += lista.despedida
        fijas.append(f"Tu respuesta se escribe en {respuesta}. Cita solo los tramos que apoyen lo que afirmas, cada uno con su marca (tramo:<clave>), y compruébala con la orden cerrar.")
    fijas.append(f"servidos {servidos} de {len(items)} {lista.unidad}" + (" en esta sesión" if de_tramos else ""))
    grupos = []  # [sección, cuántos faltan, dónde empieza]
    for n in faltan:
        if grupos and grupos[-1][0] == items[n].seccion:
            grupos[-1][1] += 1
        else:
            grupos.append([items[n].seccion, 1, n])
    lineas = []
    if len(grupos) > 1:
        lineas.append(f"Quedan sin servir {len(faltan)} {lista.unidad} en {len(grupos)} secciones:")
        filas = [f"  {cuantos:4d}  {seccion}  (--desde {n})" for seccion, cuantos, n in grupos]
        resto = lambda k: [f"  … y {len(filas) - k} secciones más con {sum(g[1] for g in grupos[k:])} {lista.unidad}"] if k < len(filas) else []  # noqa: E731
        caben = len(filas)
        while caben and _b("\n".join(lineas + filas[:caben] + resto(caben) + fijas)) > libres:
            caben -= 1
        lineas += filas[:caben] + resto(caben)
    elif faltan:
        lineas.append(f"Quedan sin servir {len(faltan)} {lista.unidad}" + (f" de {grupos[0][0]}." if grupos[0][0] else "."))
    elif de_tramos and items:
        lineas.append("Lista entera: no queda nada suyo por servir.")
    return lineas + fijas, sigue


# --- la sesión y su registro ---

class Sesion:
    def __init__(self, carpeta, id=None):
        self.carpeta = Path(carpeta)
        if id is None and self.carpeta.is_dir():  # al abrir una sesión se tiran las que han caducado
            viejo = datetime.datetime.now().timestamp() - CADUCA_DIAS * 86400
            for p in self.carpeta.iterdir():
                if SESION.fullmatch(p.name.split(".")[0]) and p.stat().st_mtime < viejo:
                    p.unlink()
        self.id = id or "s" + secrets.token_hex(4)
        self.ruta = self.carpeta / f"{self.id}.jsonl"
        self.respuesta = self.carpeta / f"{self.id}.respuesta.md"

    def tanda(self, k):
        """Dónde escribe el agente los estados de la tanda k de su recorrido."""
        return self.carpeta / f"{self.id}.tanda-{k}.md"

    def registros(self):
        """Una fila por línea del registro. Una línea que no es de la herramienta sale sin número: cerrar la nota."""
        filas = []
        for linea in self.ruta.read_text(encoding="utf-8", errors="replace").split("\n") if self.ruta.exists() else ():
            if not linea:
                continue
            try:
                r = json.loads(linea)
                bien = isinstance(r, dict) and all(isinstance(r.get(c), list) and all(isinstance(x, str) for x in r[c]) for c in ("orden", "claves"))
            except ValueError:
                bien = False
            filas.append(r if bien else {"n": None, "orden": [], "claves": []})
        return filas

    def apuntar(self, orden, claves, **mas):
        """Una línea por llamada. Si no se puede escribir, la llamada falla: no se sirve nada sin apuntarlo."""
        self.carpeta.mkdir(parents=True, exist_ok=True)
        n = len(self.registros()) + 1
        with self.ruta.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"n": n, "hora": datetime.datetime.now().isoformat(timespec="seconds"), "orden": orden, "claves": claves, **mas}, ensure_ascii=False) + "\n")
        return n

    def claves(self):
        return {c for r in self.registros() for c in r["claves"]}


def _desde(orden):
    """(argumentos sin --desde, elemento, parte) de una orden; None, None si --desde no es N o N.P."""
    if "--desde" not in orden:
        return orden, 0, 0
    k = orden.index("--desde")
    m = DESDE.fullmatch(orden[k + 1]) if k + 1 < len(orden) else None
    return orden[:k] + orden[k + 2:], (int(m.group(1)) if m else None), (int(m.group(2) or 0) if m else None)


def _registro_roto(ix, registros):
    """Por qué el registro no es el que escribe la herramienta, o None. Cada página se vuelve a calcular."""
    consultadas = {}
    for n, r in enumerate(registros, 1):
        if r.get("n") != n:
            return f"al registro de la sesión le faltan llamadas o le sobran líneas (la línea {n} no es la llamada {n})", consultadas
        if r["orden"][:1] == ["cerrar"]:
            continue
        if r["orden"][:1] in (["recorrer"], ["entregar"]):
            rec = _recorrido_de(ix, registros)
            if not isinstance(rec, R.Rec) or R.apuntado(ix, rec, registros, n) != r["claves"]:
                return f"el registro de la sesión no cuadra: la llamada {n} ({T._corto(' '.join(r['orden']), 80)}) no entrega la tanda que tiene apuntada. O se ha tocado a mano o las fuentes han cambiado", consultadas
            continue
        args, desde, parte = _desde(r["orden"])
        lista = lista_de(ix, args) if desde is not None else None
        pag = servir(lista, desde, parte)[1] if lista is not None and not lista.codigo else None
        if pag is None or claves_de(ix, lista, desde, parte, pag, registros[:n - 1]) != r["claves"]:
            return f"el registro de la sesión no cuadra: la llamada {n} ({T._corto(' '.join(r['orden']), 80)}) no sirve las claves que tiene apuntadas. O se ha tocado a mano o las fuentes han cambiado", consultadas
        if lista.entidad:
            consultadas[lista.entidad] = lista
    return None, consultadas


def cerrar(ix, sesion, o):
    """(líneas, N, M, orden que sigue, veredicto). Lo exigido son las claves citadas y los tramos de las
    entidades nombradas; N, lo que de eso se sirvió en la sesión."""
    registros = sesion.registros()
    servidas = {c for r in registros for c in r["claves"]}
    donde = _donde(ix, sesion)
    roto, consultadas = _registro_roto(ix, registros)
    if roto:
        return [f"RECHAZADA: {roto}. Lo servido en esta sesión ya no vale: empieza otra."], 0, 0, None, "rechazada"
    est = _estado(ix, sesion, registros)
    if not sesion.respuesta.exists():
        lineas = [f"Aún no hay respuesta que comprobar. Llevas {len(registros)} llamadas y {len(servidas)} tramos servidos en esta sesión."]
        if est and est.pendiente:
            return lineas + [f"Tu recorrido de {est.rec.ruta} está sin acabar: {len(est.aceptadas)} tandas aceptadas de {len(est.rec.tandas)}. Acábalo antes de escribir la respuesta."], 0, 0, ["recorrer"], "sin respuesta"
        lineas += [f"  {ix.nombre(i)}: servidos {sum(1 for it in l.items if it.clave in servidas)} de {len(l.items)}" for i, l in consultadas.items()]
        lineas += [
            f"Escribe tu respuesta en {donde} y lanza otra vez esta orden. Lo que afirmes, apoyado en los tramos que lo dicen, cada uno citado con su marca entera (tramo:<clave>); no hace falta citar todo lo servido.",
            "Por cada entidad que nombres, una línea con tu veredicto, de una de estas dos formas (te las doy escritas al final de su lista y si falta alguna):",
            "  entidad:<id> <nombre> -> uso tramo:<clave de su lista>",
            "  entidad:<id> <nombre> -> no me sirve",
        ]
        return lineas, 0, 0, ["cerrar"], "sin respuesta"
    texto = sesion.respuesta.read_text(encoding="utf-8", errors="replace")
    problemas = []  # [(qué pasa, líneas para copiar, orden que lo arregla o None)]

    citadas = list(dict.fromkeys(c for _, _, c in K.citas_en(sesion.carpeta, [sesion.respuesta.name])))
    exigidas = {}
    for c in citadas:
        if c in ix.donde:
            exigidas[c] = None
            if c not in servidas:
                problemas.append((f"tramo:{c} no se te ha servido en esta sesión: no puedes citarlo sin haberlo visto", [], ["tramos", c]))
            continue
        estado, nueva, detalle = K.estado(c, ix.familias, ix.hechas)
        if nueva:
            problemas.append((f"tramo:{T._corto(c, 40)} está {estado} ({detalle}): es de una revisión vieja. El vigente es tramo:{nueva}", [], ["tramos", nueva]))
        else:
            problemas.append((f"tramo:{T._corto(c, 40)} está {estado} ({detalle}): quítala o copia la marca de una respuesta de la herramienta", [], None))

    if est:
        problemas += _del_recorrido(ix, sesion, est, texto, citadas)

    dichos = {}  # id -> {clase de veredicto: claves citadas en esa línea}
    for linea in texto.split("\n"):
        if "entidad:" not in linea:
            continue
        m = VEREDICTO.search(linea)
        if not m or m.group(1) not in ix.por_id:
            problemas.append((f"veredicto mal escrito o de una entidad que no existe: «{T._corto(linea.strip(), 100)}»", ["entidad:<id> <nombre> -> uso tramo:<clave de su lista>", "entidad:<id> <nombre> -> no me sirve"], None))
            continue
        dichos.setdefault(m.group(1), {}).setdefault(m.group(2).casefold(), set()).update(c.group(2) for c in K.CITA.finditer(linea))

    nombradas = dict.fromkeys(ix.nombradas(K.CITA.sub(" ", texto)), "nombras")
    nombradas.update(dict.fromkeys((i for i in dichos if i not in nombradas), "das veredicto de"))
    for i, lista in consultadas.items():  # quien abre la lista de una entidad y cita de ella responde de la lista
        if i not in nombradas and any(it.clave in exigidas for it in lista.items):
            nombradas[i] = "pediste la lista de"
    usadas, descartadas = [], []
    for i, como in nombradas.items():
        suyas = [it.clave for it in lista_de(ix, ["entidad", i]).items]
        exigidas.update(dict.fromkeys(suyas))
        faltan = [c for c in suyas if c not in servidas]
        if faltan:
            problemas.append((f"{como} {ix.nombre(i)} y no has visto todo lo que la menciona: servidos {len(suyas) - len(faltan)} de {len(suyas)}", [], ["entidad", i, "--desde", str(suyas.index(faltan[0]))]))
        suyo = dichos.get(i, {})
        if len(suyo) != 1:
            problemas.append((f"{como} {ix.nombre(i)} y " + ("le das dos veredictos distintos: deja uno" if suyo else "no dices si la usas: añade a tu respuesta una de estas dos líneas"), veredictos(ix, i), None))
        elif "uso" in suyo:
            citas = suyo["uso"] & set(suyas)
            usadas.append(f"{ix.nombre(i)}, {len(citas)} citas de sus {len(suyas)} tramos")
            if not citas:
                problemas.append((f"dices que usas {ix.nombre(i)} y esa línea no cita ningún tramo de su lista", veredictos(ix, i)[:1], None))
        else:
            descartadas.append(f"{ix.nombre(i)}, {len(suyas)} tramos")
    if not citadas and not nombradas and not problemas:
        problemas.append((f"la respuesta de {donde} no cita ningún tramo ni nombra ninguna entidad: no hay nada que comprobar", [], None))

    calladas = Counter(i for c in exigidas if c in ix.donde and c in citadas for i in ix.menciones.get(ix.donde[c][0], {}).get(c, ()) if i not in nombradas)
    aviso = []
    if calladas:
        filas = [f"{ix.nombre(i)} ({len(ix.de_entidad[i])} tramos)" for i, _ in calladas.most_common(10)]
        aviso = ["Aviso, no rechazo: tus citas mencionan también a " + ", ".join(filas) + (f" y {len(calladas) - 10} más" if len(calladas) > 10 else "") + ", que tu respuesta no nombra: no se te ha exigido ver sus listas."]

    servidos = sum(1 for c in exigidas if c in servidas)
    if not problemas:
        lineas = [
            f"ACEPTADA la respuesta de {donde}: {len(citadas)} citas, todas vigentes y servidas en esta sesión.",
            f"Entidades usadas ({len(usadas)}): " + ("; ".join(usadas) or "ninguna") + ".",
            f"Entidades nombradas y descartadas con «no me sirve» ({len(descartadas)}): " + ("; ".join(descartadas) or "ninguna") + ".",
        ]
        return _caben(lineas + (_resumen(ix, est, citadas) if est else []) + aviso), servidos, len(exigidas), None, "aceptada"
    lineas = [f"RECHAZADA la respuesta de {donde}: {len(problemas)} problemas. Arregla cada uno (con su orden, o copiando y completando su línea) y lanza cerrar otra vez."]
    for que, copiar, arreglo in problemas:
        lineas.append("\n".join([f"- {que}."] + [f"    {l}" for l in copiar] + ([f"    {o(arreglo)}"] if arreglo else [])))
    arreglo = next((a for _, _, a in problemas if a), ["cerrar"])
    return _caben(lineas + aviso), servidos, len(exigidas), arreglo, "rechazada"


def _caben(lineas):
    """Las líneas que caben en una respuesta; si no caben todas, lo dice."""
    for n in range(len(lineas), 0, -1):
        resto = [f"… y {len(lineas) - n} líneas más, que saldrán cuando arregles estas."] if n < len(lineas) else []
        if _b("\n".join(lineas[:n] + resto)) <= TOPE - RESERVA:
            return lineas[:n] + resto
    return [T._corto(lineas[0], 500)]


# --- el recorrido ---

def _rec(ix, pedido, tarea):
    """El recorrido de una fuente o de una sección con una tarea; o el aviso de por qué no lo hay."""
    lista = lista_de(ix, ["tramos", pedido])
    if lista.codigo or not lista.items:
        return lista if lista.codigo else _aviso([f"«{T._corto(pedido, 80)}» no tiene ningún tramo que recorrer."])
    ruta, desde = ix.donde[lista.items[0].clave]
    if ruta not in ix.menciones:
        return _aviso([f"{ruta} es una lista de nombres: su texto no cuenta y no hay nada que recorrer."])
    rec = R.abrir(ix, pedido, tarea, ruta, desde, desde + len(lista.items), TOPE - RESERVA_TANDA - RESERVA_PUESTOS)
    gordo = next((a for a, b in rec.tandas if b - a == 1 and R.peso(ix, ruta, desde, a) > TOPE - RESERVA_TANDA), None)
    if gordo is not None:
        return _aviso([f"tramo:{ix.tramos[ruta][gordo].clave} no cabe en una tanda ({R.peso(ix, ruta, desde, gordo)} bytes): este recorrido no se puede entregar. Ese tramo se lee por partes con la orden tramos."], ["tramos", ix.tramos[ruta][gordo].clave])
    return rec


def _recorrido_de(ix, registros):
    abierto = R.abierto(registros)
    return _rec(ix, *abierto) if abierto else None


def _estado(ix, sesion, registros):
    """Cómo va el recorrido de la sesión, o None si no tiene."""
    rec = _recorrido_de(ix, registros)
    return R.estado(ix, rec, sesion.id, sesion.tanda, registros, TOPE - RESERVA_TANDA) if isinstance(rec, R.Rec) else None


def _nombra(ix, rec):
    if not rec.nombra:
        return "Tu tarea no nombra ninguna cosa que la herramienta conozca: este recorrido va sin testigos de «toca» y nada comprobará tus «no toca». Si va de algo con nombre, empieza otra sesión y nómbralo en la tarea (qué nombres hay: " + _orden(["entidad"], "<palabra>", sesion=None, raiz=ix.raiz) + ")."
    ids = sorted(rec.nombra)
    filas = [ix.nombre(i) + (f" (también {', '.join(ix.por_id[i]['alias'][1:3])})" if ix.por_id[i]["alias"][1:] else "") for i in ids[:6]]
    return "Tu tarea nombra: " + "; ".join(filas) + (f" y {len(ids) - 6} más" if len(ids) > 6 else "") + ". Toca siempre lo que nombre algo de eso: la línea, o la ficha o el título del que cuelga."


def _tanda(ix, sesion, est, k, intento):
    """Las líneas de la respuesta que entrega la tanda k en ese intento."""
    rec = est.rec
    lineas = R.repartir(ix, rec, k, sesion.id, intento, TOPE - RESERVA_TANDA)
    total, tandas = rec.hasta - rec.desde, len(rec.tandas)
    entregados = rec.tandas[max(est.entregadas | {k}) - 1][1] - rec.desde
    try:
        archivo = sesion.tanda(k).relative_to(ix.raiz)
    except ValueError:
        archivo = sesion.tanda(k)
    return [
        f"Recorrido de {ix.ficha_de(ix.de_ruta[rec.ruta])}: {total} tramos en {tandas} tandas. Tarea: «{rec.tarea}».",
        _nombra(ix, rec),
        f"Tanda {k} de {tandas}: {len(lineas)} líneas, cada una con su número.",
    ] + R.pintar(ix, rec, lineas) + [
        f"Escribe en {archivo} un estado por cada línea de la tanda, con su número:",
        f"  {lineas[0].numero} no toca",
        f"  {lineas[-1].numero} toca: <por qué, con una palabra o un número copiados de esa línea>",
        "«toca» es lo que importa a tu tarea; «no toca» va sin texto. Un estado por línea: ni rangos ni líneas sin estado.",
        "Entre las líneas hay testigos: la herramienta sabe cómo tienen que salir. Si fallas uno, la tanda se rechaza sin decir cuál y se te entrega otra vez con otro reparto.",
        f"servidos {entregados} de {total} tramos del recorrido; tandas aceptadas: {len(est.aceptadas)} de {tandas}",
    ]


def _cuenta(est):
    """(tramos que tocan como [(línea, porqué)], cuántos no) de las tandas aceptadas, sin los testigos puestos."""
    suyas = [(l, estados[l.numero]) for lineas, estados in est.aceptadas for l in lineas if not l.puesto]
    return [(l, porque) for l, (estado, porque) in suyas if estado == "toca"], sum(1 for _, (estado, _) in suyas if estado == "no toca")


def _cerrada(ix, sesion, est):
    """La lista cerrada de un recorrido acabado: los tramos que tocan, con su clave y el porqué que se les dio."""
    rec = est.rec
    tocan, no = _cuenta(est)
    items = []
    for l, porque in tocan:
        t = ix.tramos[l.ruta][l.n]
        items.append(Item(None, "", f"tramo:{t.clave} {l.numero} toca: {porque}\n    «{T._corto(t.texto, 160)}»"))
    cabeza = [
        f"Recorrido completo de {ix.ficha_de(ix.de_ruta[rec.ruta])}: {len(rec.tandas)} tandas aceptadas, {rec.hasta - rec.desde} tramos. Tarea: «{rec.tarea}».",
        f"Tocan {len(tocan)} y no tocan {no}. Tandas rechazadas por un testigo: {sum(est.intentos.values())}.",
        f"Tu respuesta se escribe en {_donde(ix, sesion)} y sale de esta lista: cada párrafo con las citas tramo:<clave> que lo apoyan. La orden cerrar la rechaza si un párrafo no cita nada o si cita un tramo que marcaste «no toca».",
        "Los que tocan, con tu porqué y cómo empiezan (el texto entero de uno: " + _orden(["tramos"], "<clave>", sesion=None, raiz=ix.raiz) + "):",
    ]
    return Lista(["recorrer"], "tramos que tocan", cabeza, [], items, ["cerrar"])


def _recorrer(ix, sesion, args, con_desde, previos, o, saludo):
    """Las órdenes recorrer y entregar. Devuelve la lista que toca servir (un aviso, o la lista cerrada)
    o, si ha entregado o juzgado una tanda, la respuesta ya montada: (texto, código)."""
    abierto = R.abierto(previos)
    tarea = " ".join(" ".join(args[2:]).split())
    uso = "Un recorrido se abre con la ruta de una fuente (o la clave de una sección) y tu tarea en una frase: " + _orden(["recorrer"], "<ruta|clave> <tarea>", sesion=None, raiz=ix.raiz) + ". Cada tanda se contesta con la orden entregar, sin más argumentos."
    if len(args) == 2 or (args[0] == "entregar" and len(args) > 1):
        return _aviso([uso])
    if abierto is None:
        if len(args) < 3:
            return _aviso(["En esta sesión no hay ningún recorrido abierto. " + uso])
        if len(tarea) > R.TAREA_MAX:
            return _aviso([f"La tarea es una frase: {R.TAREA_MAX} caracteres como mucho, y la tuya tiene {len(tarea)}."])
        abierto = (args[1], tarea)
    elif len(args) >= 3 and (args[1], tarea) != abierto:
        return _aviso([f"Esta sesión ya tiene un recorrido ({T._corto(abierto[0], 80)}, «{abierto[1]}») y lleva uno solo. Sigue con él, o empieza otra sesión lanzando la orden sin --sesion."], ["recorrer"])
    rec = _rec(ix, *abierto)
    if not isinstance(rec, R.Rec):
        return rec
    est = R.estado(ix, rec, sesion.id, sesion.tanda, previos, TOPE - RESERVA_TANDA)
    k, tandas = est.pendiente, len(rec.tandas)
    if args[0] == "recorrer":
        if k is None:
            return _cerrada(ix, sesion, est)
        if con_desde:
            return _aviso(["--desde no elige tanda: las tandas se entregan en orden, y la siguiente solo cuando la anterior está aceptada."], ["recorrer"])
        sesion.apuntar(args, R.claves(ix, rec, k), tanda=k)
        return _montar([saludo] + _tanda(ix, sesion, est, k, est.intentos[k]), o(["entregar"])), 0

    if k is None:
        return _aviso(["El recorrido está completo: no queda ninguna tanda por entregar."], ["recorrer"])
    archivo = sesion.tanda(k)
    if not archivo.exists():
        return _aviso([f"No hay estados que entregar: los de la tanda {k} se escriben en {archivo}. Para verla otra vez, la orden recorrer."], ["recorrer"])
    lineas = R.repartir(ix, rec, k, sesion.id, est.intentos[k], TOPE - RESERVA_TANDA)
    estados, problemas, lados = R.juzgar(ix, lineas, archivo.read_text(encoding="utf-8", errors="replace"))
    hechos = f"servidos {rec.tandas[max(est.entregadas) - 1][1] - rec.desde} de {rec.hasta - rec.desde} tramos del recorrido; tandas aceptadas: {len(est.aceptadas)} de {tandas}"
    if problemas:
        sesion.apuntar(["entregar"], [], entrega=k, veredicto="rechazada")
        cabeza = f"RECHAZADA la tanda {k}: {len(problemas)} problemas en {archivo.name}. Corrígelo y lanza entregar otra vez. La tanda no cambia; para verla de nuevo: {o(['recorrer'])}"
        return _montar([saludo] + _caben([cabeza] + [f"- {p}." for p in problemas]) + [hechos], o(["entregar"])), 1
    if lados:
        sesion.apuntar(["entregar"], R.claves(ix, rec, k), entrega=k, veredicto="testigo", tanda=k)
        archivo.unlink()
        que = {"toca": "has dicho «no toca» de alguna línea que nombra una cosa de tu tarea (ella, o la ficha o el título del que cuelga)", "no toca": "has dicho «toca» de alguna línea que no tiene que ver con tu tarea"}
        rechazo = [
            f"RECHAZADA la tanda {k}: falla un testigo, una línea de la que la herramienta sabe la respuesta. No se dice cuál: " + "; y ".join(que[lado] for lado in lados) + ".",
            f"Tu archivo de estados se ha borrado y la tanda se te entrega otra vez con otro reparto: los números de línea han cambiado. Léela entera y escribe {archivo.name} de nuevo.",
        ]
        return _montar([saludo] + rechazo + _tanda(ix, sesion, est, k, est.intentos[k] + 1), o(["entregar"])), 1

    puestos = [l.numero for l in lineas if l.puesto]
    tocan = sum(1 for l in lineas if not l.puesto and estados[l.numero][0] == "toca")
    acepto = f"ACEPTADA la tanda {k}: de sus {sum(1 for l in lineas if not l.puesto)} tramos, {tocan} tocan."
    if puestos:
        acepto += f" Eran testigos puestos por la herramienta: {', '.join(puestos)}. No son de esta parte de la fuente: no cuentan, no se citan y lo que dicen no vale para tu respuesta."
    est = R.estado(ix, rec, sesion.id, sesion.tanda, previos + [{"entrega": k, "veredicto": "aceptada"}], TOPE - RESERVA_TANDA)
    juzgada, k = k, est.pendiente
    if k is None:
        sesion.apuntar(["entregar"], [], entrega=juzgada, veredicto="aceptada")
        fin = f"Recorrido completo: las {tandas} tandas están aceptadas. Tandas rechazadas por un testigo: {sum(est.intentos.values())}. Lo que sigue te da la lista cerrada: los tramos que tocan, con su clave para citarlos."
        return _montar([saludo, acepto, fin, f"servidos {rec.hasta - rec.desde} de {rec.hasta - rec.desde} tramos del recorrido; tandas aceptadas: {tandas} de {tandas}"], o(["recorrer"])), 0
    sesion.apuntar(["entregar"], R.claves(ix, rec, k), entrega=juzgada, veredicto="aceptada", tanda=k)
    return _montar([saludo, acepto] + _tanda(ix, sesion, est._replace(entregadas=est.entregadas | {k}), k, est.intentos[k]), o(["entregar"])), 0


def _del_recorrido(ix, sesion, est, texto, citadas):
    """Lo que una sesión con recorrido exige además a su respuesta: [(qué pasa, líneas, orden que lo arregla)]."""
    rec, problemas = est.rec, []
    if est.pendiente:
        problemas.append((f"esta sesión tiene un recorrido de {rec.ruta} sin acabar: {len(est.aceptadas)} tandas aceptadas de {len(rec.tandas)}. Su respuesta se basa en él: acábalo", [], ["recorrer"]))
    marcado = {ix.tramos[l.ruta][l.n].clave: (l.numero, estados[l.numero][0]) for lineas, estados in est.aceptadas for l in lineas if not l.puesto}
    for c in citadas:
        numero, estado = marcado.get(c, ("", ""))
        if estado == "no toca":
            problemas.append((f"tramo:{c} lo marcaste «no toca» en el recorrido ({numero}): no puedes apoyar nada en él. Si toca, cambia su línea en {sesion.tanda(int(numero[1:].split('-')[0])).name} por «{numero} toca: <porqué>»", [], None))
    if _cuenta(est)[0]:
        for parrafo in re.split(r"\n[ \t]*\n", texto):
            dice = [l.strip() for l in parrafo.split("\n") if l.strip() and not l.lstrip().startswith("#") and "entidad:" not in l]
            if dice and not any(K.CITA.search(l) for l in dice):
                problemas.append((f"este párrafo afirma algo sin citar ningún tramo: «{T._corto(dice[0], 80)}». En la respuesta de un recorrido cada párrafo lleva las citas tramo:<clave> que lo apoyan; los títulos (líneas que empiezan por #) y los veredictos, no", [], None))
    return problemas


def _resumen(ix, est, citadas):
    """Lo que el cierre aceptado enseña del recorrido: lo que se hizo y con cuántos testigos."""
    tocan, no = _cuenta(est)
    claves = {ix.tramos[l.ruta][l.n].clave for l, _ in tocan}
    testigos = Counter(l.esperado for lineas, _ in est.aceptadas for l in lineas if l.esperado)
    sin = sum(1 for lineas, _ in est.aceptadas if not any(l.esperado == "toca" for l in lineas))
    return [
        f"Recorrido de {est.rec.ruta}: {len(est.rec.tandas)} tandas aceptadas; tocan {len(tocan)} tramos y no tocan {no}; la respuesta cita {len(claves & set(citadas))} de los que tocan.",
        f"Testigos: {testigos['toca']} de «toca» y {testigos['no toca']} de «no toca»; tandas rechazadas por un testigo: {sum(est.intentos.values())}." + (f" OJO: {sin} tandas no llevaban ningún testigo de «toca»: en ellas nada comprobó los «no toca»." if sin else ""),
    ]


# --- la orden ---

def _orden(args, hueco=None, *, sesion, raiz):
    """La orden literal, lista para copiar."""
    orden = shlex.join(ORDEN + args) + (f" {hueco}" if hueco else "")
    if sesion:
        orden += f" --sesion {sesion}"
    if raiz != T.RAIZ:
        orden += " --raiz " + shlex.quote(os.path.relpath(raiz, T.RAIZ))
    return orden


def _montar(lineas, sigue):
    texto = "\n".join(lineas + [f"Sigue: {sigue}"]) + "\n"
    if _b(texto) > TOPE:  # no pasa: el cuerpo cabe en TOPE - RESERVA y el pie se recorta a lo que queda; lo vigila el comprobador
        raise RuntimeError(f"respuesta de {_b(texto)} bytes: pasa de {TOPE}")
    return texto


def responder(argv, sesiones=None):
    """(texto, código de salida) de una llamada. 'sesiones' es la carpeta del registro; si no se da,
    la de la variable INFO_SESIONES o <raíz>/sesiones."""
    args, opciones = [], {}
    argv = list(argv)
    while argv:
        a = argv.pop(0)
        if a in ("--desde", "--sesion", "--raiz") and argv:
            opciones[a[2:]] = argv.pop(0)
        else:
            args.append(a)
    raiz = (T.RAIZ / opciones["raiz"]).resolve() if "raiz" in opciones else T.RAIZ
    carpeta = Path(sesiones or os.environ.get("INFO_SESIONES") or raiz / SESIONES)

    def fallo(que, sesion=None, sigue=()):
        return _montar([que, "servidos 0 de 0 tramos"], _orden(list(sigue), sesion=sesion, raiz=raiz if (raiz / "manifiesto.json").is_file() else T.RAIZ)), 2

    if not (raiz / "manifiesto.json").is_file():
        return fallo(f"En «{T._corto(opciones['raiz'], 80)}» no hay manifiesto.json: no es una carpeta de fuentes.")
    pedida = opciones.get("sesion")
    if pedida is not None and not (SESION.fullmatch(pedida) and (carpeta / f"{pedida}.jsonl").exists()):
        return fallo(f"La sesión «{T._corto(pedida, 40)}» no tiene registro: o está mal copiada o se ha borrado, y lo que se sirviera en ella ya no cuenta. Empieza otra con la orden sin --sesion.")
    ix, sesion = indice(raiz), Sesion(carpeta, pedida)
    o = functools.partial(_orden, sesion=sesion.id, raiz=raiz)
    previos = sesion.registros()
    saludo = f"Sesión {sesion.id}, llamada {len(previos) + 1}: toda orden lleva --sesion {sesion.id} (las líneas Sigue: ya lo traen); sin él se abre otra y lo servido aquí no cuenta."

    if args[:1] == ["cerrar"]:
        lineas, servidos, total, sigue, veredicto = cerrar(ix, sesion, o)
        sesion.apuntar(["cerrar"], [], veredicto=veredicto)
        return _montar([saludo] + lineas + [f"servidos {servidos} de {total} tramos exigidos"], _orden([], sesion=None, raiz=raiz) if sigue is None else o(sigue)), int(veredicto != "aceptada")

    orden = args + (["--desde", opciones["desde"]] if "desde" in opciones else [])
    _, desde, parte = _desde(orden)
    if args[:1] in (["recorrer"], ["entregar"]):
        lista = _recorrer(ix, sesion, args, "desde" in opciones, previos, o, saludo)
        if not isinstance(lista, Lista):
            return lista
    else:
        lista = lista_de(ix, args)
    pag = servir(lista, desde, parte)[1] if desde is not None else None
    if lista.codigo or pag is None:  # una orden que no sirve nada no se apunta: la sesión sigue como estaba
        que = lista.cabeza if lista.codigo else [f"«--desde {T._corto(opciones['desde'], 40)}» no señala nada de esta lista: es un número de elemento y, si acaso, un punto y un número de parte."]
        return fallo("\n".join(que), pedida, lista.fin if lista.codigo else lista.orden)
    cabeza = servir(lista, desde, parte)[0]
    claves = claves_de(ix, lista, desde, parte, pag, previos)
    cuerpo = [saludo] + cabeza + pag.lineas
    if claves != pag.claves:
        cuerpo.append("Esta es la última parte y no has pedido antes las anteriores en esta sesión: el tramo no cuenta como servido. Empieza por la primera.")
    sesion.apuntar(orden, claves)
    sigue_mayor = max(_b(o(lista.orden + ["--desde", "999999999.9999"])), _b(o(lista.fin)))  # la línea Sigue: más larga que puede salir
    final, sigue = pie(lista, pag, sesion.claves(), TOPE - _b("\n".join(cuerpo)) - sigue_mayor - len("\nSigue: \n"), _donde(ix, sesion))
    return _montar(cuerpo + final, o(sigue)), 0


def _donde(ix, sesion):
    try:
        return sesion.respuesta.relative_to(ix.raiz)
    except ValueError:
        return sesion.respuesta


def main(argv):
    texto, codigo = responder(argv[1:])
    sys.stdout.write(texto)
    return codigo


if __name__ == "__main__":
    sys.exit(main(sys.argv))
