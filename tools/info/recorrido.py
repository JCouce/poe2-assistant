"""Recorrido: una fuente entregada en tandas, con un estado por tramo y testigos de respuesta conocida.

Aquí está lo que se calcula; la orden, sus textos y el registro viven en consulta.py (recorrer y
entregar). Nada se guarda: de un recorrido solo existen la línea con que se abrió, en el registro de
la sesión, y los archivos de estados que escribe el agente. Lo demás sale de ahí en cada llamada.

    tandas    = partir(los tramos pedidos)                    solo depende de la fuente
    reparto   = repartir(tanda, sesión, intento)              los tramos de la tanda y sus testigos puestos
    aceptada  = una entrega la aceptó y su archivo de estados sigue pasando juzgar() contra su reparto, hoy

Una tanda son como mucho TANDA tramos seguidos que caben en una página. Se corta donde empiece la
sección menos honda de su segunda mitad: en un título si lo hay, si no en una ficha.

Cada línea de una tanda lleva un número corto, t<tanda>-<posición>, que solo vale en esa tanda y en
ese reparto. Ninguna orden recibe un número de tanda: se entrega la primera que no esté aceptada.

Testigos: líneas cuyo estado se sabe sin que nadie lo prepare.
  - Naturales: un tramo de la tanda que menciona (directa o heredada, como las calcula entidades.py)
    una entidad que la tarea nombra tiene que salir «toca».
  - Puestos: tramos que no son de la tanda, metidos entre los suyos con su mismo aspecto. Salen de la
    cantera: los tramos sin hijos de las fuentes con el mismo lector (la propia incluida), más los de
    una revisión vieja que no tienen pareja en la nueva. Hasta dos que nombran directamente una
    entidad de la tarea («toca») y uno, de otra fuente, que nombra alguna entidad (habla de algo) y
    ninguna de la tarea (leído como se lee la tarea, sin mirar mayúsculas), puesto tras un tramo que no menciona nada de la tarea, para que tampoco le
    llegue por el sitio («no toca»).
  Cuáles y dónde lo decide una huella de (sesión, tanda, intento): otra sesión u otro intento dan
  otros. El puesto entra tras un tramo sin hijos, con su sangría, junto a los vecinos con los que
  más comienzo comparte (una racha de líneas con la misma forma). El de «no toca», además, si la
  tanda va ordenada por su texto (marcas de tiempo, una lista alfabética), solo entra entre dos
  tramos donde ese orden se mantiene: que no se le vea por el sitio. Al de «toca» no se le exige:
  ya se le ve por el nombre. Al aceptar la tanda se dice cuáles eran los puestos: no son de esa
  parte de la fuente y no cuentan.

Un testigo fallado rechaza la tanda sin decir cuál; el intento siguiente es otro reparto.

Lo que los testigos no prueban: que un «no toca» se haya leído. A quien busca en cada tanda solo los
nombres de la tarea, y mira de qué ficha cuelga cada línea, no lo atrapan; los de «toca» se ven por
el nombre. Atrapan a quien no mira la tanda, a quien contesta lo mismo a todo y a quien se salta
líneas (pruebas/cuenta_del_recorrido.py da los números). Y atrapar no es impedir: un rechazo se
reintenta, y a base de reintentos el vago acaba. Los testigos hacen que le cueste y que quede a la
vista: las tandas rechazadas por un testigo salen en la lista cerrada y en el resumen de cerrar. Y quien lea el registro de su sesión y lo
compare con la tanda sabe qué líneas son puestas: el recorrido frena la pereza, no la trampa.
"""
import functools
import re
from collections import Counter, namedtuple

import tramos as T

TANDA = 80  # tramos por tanda, como mucho
PUESTOS = (("toca", 2), ("no toca", 1))  # testigos que se meten en cada tanda, si la cantera da
TAREA_MAX = 200  # caracteres: la tarea es una frase
ANCHO = len("t00-000 ")
ESTADO = re.compile(r"(t\d+-\d{3})[ \t]+(no toca|toca)(?:[ \t]*:[ \t]*(.*))?")
PALABRA = re.compile(r"\w+")

Rec = namedtuple("Rec", "pedido tarea ruta desde hasta nombra tandas")
Linea = namedtuple("Linea", "numero ruta n esperado puesto sangria")
Piedra = namedtuple("Piedra", "ruta n clave texto directas")
Estado = namedtuple("Estado", "rec entregadas intentos aceptadas pendiente")


def _b(texto):
    return len(texto.encode("utf-8"))


def _hondo(ix, ruta, n):
    return len(ix.subida(ruta, n))


def _comun(a, b):
    """Cuántos caracteres del comienzo comparten dos textos."""
    return next((n for n, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))


def _pinta(ix, linea):
    return f"{linea.numero} {'  ' * linea.sangria}{ix.item(linea.ruta, linea.n).texto}"


def peso(ix, ruta, desde, n):
    """Los bytes de la línea del tramo n en una tanda de un recorrido que empieza en 'desde'."""
    return ANCHO + 2 * min(_hondo(ix, ruta, n) - _hondo(ix, ruta, desde), 4) + _b(ix.item(ruta, n).texto) + 1


def partir(coste, hondo, desde, hasta, hueco):
    """[(a, b)]: los tramos [desde, hasta) en tandas seguidas. Cada una, como mucho TANDA tramos que
    pesan 'hueco' bytes; si no llega al final, acaba donde empiece la sección menos honda de su
    segunda mitad (la última, si hay varias). Si tras ella quedara menos de media tanda, lo que
    queda se parte en dos mitades, con el corte en el último cuarto de la primera."""
    tandas, a = [], desde
    while a < hasta:
        b, peso = a, 0
        while b < hasta and b - a < TANDA and (b == a or peso + coste(b) <= hueco):
            peso += coste(b)
            b += 1
        if b < hasta:
            primero = (a + b) // 2 + 1
            if hasta - b < (b - a) // 2:  # la cola sería una tanda de nada: lo que queda se parte por la mitad
                b = a + (hasta - a + 1) // 2
                primero = b - (b - a) // 4
            b = min(range(primero, b + 1), key=lambda p: (hondo(p), -p))
        tandas.append((a, b))
        a = b
    return tandas


@functools.lru_cache(maxsize=64)
def abrir(ix, pedido, tarea, ruta, desde, hasta, hueco):
    """El recorrido de los tramos [desde, hasta) de una fuente con una tarea: qué entidades nombra y sus tandas."""
    tandas = partir(lambda n: peso(ix, ruta, desde, n), lambda n: _hondo(ix, ruta, n), desde, hasta, hueco)
    return Rec(pedido, tarea, ruta, desde, hasta, frozenset(ix.nombradas(tarea)), tuple(tandas))


def abierto(registros):
    """(pedido, tarea) del recorrido de una sesión: la primera orden recorrer con fuente y tarea. O None."""
    for r in registros:
        orden = [a for a in r["orden"]]
        if "--desde" in orden:
            orden = orden[:orden.index("--desde")]
        if orden[:1] == ["recorrer"] and len(orden) >= 3:
            return orden[1], " ".join(" ".join(orden[2:]).split())
    return None


@functools.lru_cache(maxsize=16)
def cantera(ix, lector):
    """De dónde salen los testigos puestos de un lector: los tramos sin hijos, salvo el primero de cada
    fuente (su arranque), de la revisión más nueva de cada familia con ese lector; y de las revisiones
    viejas, los que no tienen pareja en la nueva ni su mismo texto."""
    piedras = []
    for familia, revisiones in ix.familias.items():
        for v in revisiones:
            ruta = v.fuente["ruta"]
            if v.fuente["lector"] != lector:
                continue
            valen = None
            if v is not revisiones[-1]:
                nuevos = {t.texto for t in revisiones[-1].tramos}
                valen = {t.clave for t in ix.hechas[(familia, ruta)][0].sin_pareja if t.texto not in nuevos}
            a = ix.arbol(ruta)
            for n, t in enumerate(a.tramos):
                if n and a.fin[n] == n + 1 and (valen is None or t.clave in valen):
                    piedras.append(Piedra(ruta, n, t.clave, t.texto, frozenset(i for i, d in v.menciones[t.clave].items() if d == 0)))
    return piedras


def repartir(ix, rec, k, sesion, intento, hueco):
    """Las líneas de la tanda k tal como se entregan a una sesión en un intento: sus tramos, en su
    orden, y entre ellos los testigos puestos. Solo depende de sus argumentos."""
    a, b = rec.tandas[k - 1]
    arbol, suyas = ix.arbol(rec.ruta), ix.menciones[rec.ruta]
    ts, base = arbol.tramos, _hondo(ix, rec.ruta, rec.desde)
    reales = [Linea("", rec.ruta, n, "toca" if set(suyas[ts[n].clave]) & rec.nombra else None, False, min(_hondo(ix, rec.ruta, n) - base, 4)) for n in range(a, b)]
    textos = [ts[n].texto for n in range(a, b)]
    ordenada = all(x <= y for x, y in zip(textos, textos[1:]))
    de_la_fuente = {t.texto for t in ts}
    semilla = T.huella(sesion, str(k), str(intento))
    barajada = sorted(cantera(ix, ix.de_ruta[rec.ruta]["lector"]), key=lambda p: T.huella(semilla, p.clave))
    libres = hueco - sum(_b(_pinta(ix, l)) + ANCHO for l in reales)
    puestos, usados = {}, set(textos)  # hueco (tras qué línea) -> Linea
    for esperado, cuantos in PUESTOS:
        for p in barajada:
            if not cuantos:
                break
            if esperado == "toca":
                vale = p.directas & rec.nombra and not (p.ruta == rec.ruta and a <= p.n < b)
            else:
                # la tarea se lee sin mirar mayúsculas: el intruso tampoco puede nombrarla así, o un agente honrado lo marcaría «toca» con razón
                vale = p.directas and not p.directas & rec.nombra and p.ruta != rec.ruta and p.texto not in de_la_fuente and not rec.nombra & set(ix.nombradas(p.texto))
            if not vale or p.texto in usados:
                continue
            sitios = [
                j for j, l in enumerate(reales)
                if j not in puestos and arbol.fin[l.n] == l.n + 1
                and (esperado == "toca" or l.esperado is None)
                and (esperado == "toca" or not ordenada or (j + 1 < len(textos) and textos[j] <= p.texto <= textos[j + 1]))
            ]
            if not sitios:
                continue
            parecido = {j: _comun(p.texto, textos[j]) + (_comun(p.texto, textos[j + 1]) if j + 1 < len(textos) else 0) for j in sitios}
            sitios = [j for j in sitios if parecido[j] == max(parecido.values())]
            j = sitios[int(T.huella(semilla, p.clave, "sitio"), 16) % len(sitios)]
            linea = Linea("", p.ruta, p.n, esperado, True, reales[j].sangria)
            peso = _b(_pinta(ix, linea)) + ANCHO
            if peso > libres:
                continue
            puestos[j], libres, cuantos = linea, libres - peso, cuantos - 1
            usados.add(p.texto)
    lineas = [l for j, real in enumerate(reales) for l in [real] + ([puestos[j]] if j in puestos else [])]
    return [l._replace(numero=f"t{k}-{pos:03d}") for pos, l in enumerate(lineas, 1)]


def pintar(ix, rec, lineas):
    """El texto de una tanda: de qué cuelga su primer tramo, si cuelga de algo, y una línea numerada por tramo."""
    arriba = ix.subida(rec.ruta, lineas[0].n)
    ts = ix.tramos[rec.ruta]
    bajo = ["(sigue bajo " + " › ".join(T._corto(ts[p].texto, 60) for p in arriba) + ")"] if arriba else []
    return bajo + [_pinta(ix, l) for l in lineas]


def claves(ix, rec, k):
    """Las claves de los tramos de la tanda k, que son lo que se apunta como servido: los puestos no."""
    a, b = rec.tandas[k - 1]
    return [t.clave for t in ix.tramos[rec.ruta][a:b]]


def _anclas(texto):
    return {p for p in PALABRA.findall(texto.casefold()) if len(p) >= 4 or p.isdigit()}


def juzgar(ix, lineas, escrito):
    """({número: (estado, porqué)}, problemas de forma, lados por los que falla un testigo) de un
    archivo de estados contra su tanda. Los testigos solo se miran si la forma está bien: un archivo
    a medias no sirve para tantearlos."""
    de_numero = {l.numero: l for l in lineas}
    estados, problemas, repetidos, ajenos = {}, [], [], []
    for n, cruda in enumerate(escrito.split("\n"), 1):
        if not cruda.strip():
            continue
        m = ESTADO.fullmatch(cruda.strip())
        if not m:
            problemas.append(f"línea {n} «{T._corto(cruda.strip(), 70)}»: no la entiendo. Cada línea es «<número> no toca» o «<número> toca: <porqué>»; un estado por línea, sin rangos")
            continue
        numero, estado, porque = m.group(1), m.group(2), (m.group(3) or "").strip()
        if numero not in de_numero:
            ajenos.append(numero)
        elif numero in estados:
            repetidos.append(numero)
        elif estado == "no toca" and m.group(3) is not None:
            problemas.append(f"{numero}: «no toca» va sin texto")
        elif estado == "toca" and not porque:
            problemas.append(f"{numero} dice «toca» sin su porqué: «{numero} toca: <por qué, con una palabra o un número copiados de esa línea>»")
        elif estado == "toca" and (anclas := _anclas(ix.tramos[de_numero[numero].ruta][de_numero[numero].n].texto)) and not anclas & _anclas(porque):
            problemas.append(f"{numero}: su porqué no nombra nada de esa línea, ni una palabra ni un número suyos")
        else:
            estados[numero] = (estado, porque)
    if ajenos:
        problemas.append(f"sobran {len(ajenos)} estados de líneas que no son de esta tanda: {', '.join(ajenos[:8])}" + ("…" if len(ajenos) > 8 else ""))
    if repetidos:
        problemas.append(f"hay líneas con más de un estado: {', '.join(repetidos[:8])}" + ("…" if len(repetidos) > 8 else ""))
    faltan = [l.numero for l in lineas if l.numero not in estados and not any(p.startswith(l.numero) for p in problemas)]
    if faltan:
        problemas.append(f"faltan los estados de {len(faltan)} líneas: {', '.join(faltan[:8])}" + ("…" if len(faltan) > 8 else ""))
    lados = [] if problemas else sorted({l.esperado for l in lineas if l.esperado and estados[l.numero][0] != l.esperado})
    return estados, problemas, lados


def estado(ix, rec, sesion, archivo, registros, hueco):
    """Cómo va el recorrido de una sesión, calculado. Del registro: qué tandas se han entregado, cuántas
    veces se ha fallado un testigo en cada una y cuáles aceptó una entrega. De los archivos de estados,
    juzgados ahora: cuáles siguen aceptadas. La pendiente es la primera que no lo está. 'archivo' da
    el de cada tanda."""
    entregadas = {r["tanda"] for r in registros if isinstance(r.get("tanda"), int)}
    intentos = Counter(r.get("entrega") for r in registros if r.get("veredicto") == "testigo")
    dadas = {r.get("entrega") for r in registros if r.get("veredicto") == "aceptada"}
    aceptadas = []
    for k in range(1, len(rec.tandas) + 1):
        if k not in dadas or not archivo(k).exists():
            break
        lineas = repartir(ix, rec, k, sesion, intentos[k], hueco)
        estados, problemas, lados = juzgar(ix, lineas, archivo(k).read_text(encoding="utf-8", errors="replace"))
        if problemas or lados:
            break
        aceptadas.append((lineas, estados))
    return Estado(rec, entregadas, intentos, aceptadas, len(aceptadas) + 1 if len(aceptadas) < len(rec.tandas) else None)


def apuntado(ix, rec, registros, n):
    """Lo que la llamada n (desde 1) de una orden del recorrido tiene que tener apuntado como claves, o
    None si esa tanda no pudo entregarse ahí: la primera al abrir; cada una de las demás, por primera
    vez, en la entrega que aceptó la anterior."""
    r = registros[n - 1]
    k = r.get("tanda")
    if k is None:
        return []
    antes = {x.get("tanda") for x in registros[:n - 1]}
    if not isinstance(k, int) or not 1 <= k <= len(rec.tandas):
        return None
    if k > 1 and k not in antes and not (r["orden"][:1] == ["entregar"] and r.get("entrega") == k - 1 and r.get("veredicto") == "aceptada" and k - 1 in antes):
        return None
    return claves(ix, rec, k)
