#!/usr/bin/env python3
"""Cambios y citas: qué ha cambiado entre dos revisiones de una fuente y qué de lo escrito caduca.

    python3 tools/info/cambios.py cuenta                 la cuenta entera de cada familia con dos revisiones
    python3 tools/info/cambios.py cambios [familia]      los pares que caducan, con los números que salen y entran
    python3 tools/info/cambios.py par <clave>            la pareja de un tramo y por qué se emparejó
    python3 tools/info/cambios.py citas [ruta...]        cada cita de los archivos de juicio y su estado
    python3 tools/info/cambios.py muestra <n> <semilla> [caducan|sin-pareja|nuevos]   n casos al azar, en JSON, para mirarlos a ojo
    python3 tools/info/cambios.py umbral [<desde> <hasta> <n> <semilla>]   cuántos pares salen en cada tramo de parecido, o n de uno para mirarlos

Nada se guarda: todo se calcula desde las fuentes, la tabla de entidades y los archivos que citan.

Emparejar (dos revisiones de la misma familia; la más nueva es la de fecha mayor en el manifiesto):
  - Dos tramos con la misma clave son pareja sin más: mismo texto bajo el mismo padre.
  - Un tramo de la vieja y uno de la nueva son candidatos solo si mencionan una misma entidad (directa
    o heredada) o si sus padres ya son pareja (la raíz de la familia es pareja de sí misma).
  - Entre candidatos decide el parecido: coseno TF-IDF de lo que dice cada tramo, que son sus
    palabras, las entidades que menciona (el nombre cuenta como la cosa, se llame como se llame) y
    sus números. Por debajo del umbral no hay pareja.
  - Se toma siempre el par candidato más parecido cuyos dos tramos siguen libres: uno a uno por
    construcción. Al emparejar dos padres, sus hijas pasan a ser candidatas entre sí; así se baja.
    La posición en el archivo no entra: los empates se deshacen por clave.
  - Un tramo con hijas que se queda sin pareja (un título retocado) se empareja con el tramo libre
    del que cuelgan las parejas de más de la mitad de sus hijas: una sección es lo que contiene.

El umbral (0,40) sale de mirar pares a ojo por tramos de parecido, con el borrador y la oficial de las
notas: de 17 pares entre 0,20 y 0,25 eran buenos 2; de 19 entre 0,25 y 0,30, 5; de 14 entre 0,30 y
0,35, 7; de 17 entre 0,35 y 0,40, 11; de 17 entre 0,40 y 0,45, los 17; de 20 entre 0,45 y 0,50, los 20.
La orden «umbral» saca esos pares otra vez.

Clasificar un par, por los números que salen (la vieja los trae y la nueva no) y los que entran:
  - cambio: sale alguno y entra alguno. Un dato vale ahora otra cosa.
  - recortado: sale alguno y no entra ninguno. Suele ser formato («1 additional» frente a «an
    additional»), pero también un cambio cuyo valor nuevo ya estaba escrito en la línea: caduca.
  - ampliado: no sale ninguno y entra alguno (un «antes» que la vieja no daba, un dato añadido).
  - reescrito: los mismos números con otras palabras. identico: el mismo texto.
Los números se comparan como conjuntos y en una sola forma: 5,000 es 5000, «20–30» y «20 to 30» son 20
y 30, y las palabras declaradas en numeros.json (junto a los lectores) cuentan como su cifra. Un
número no ha salido si sigue en la unidad de la pareja: su ficha entera (dos revisiones reparten lo
mismo en líneas distintas) o, fuera de una ficha, el tramo y lo que cuelga de él.

Citas. En un archivo de juicio, una cita es «tramo:» seguido de la clave: tramo:0a8ed66bf865. Se
encuentran con una búsqueda (grep -rE 'tramo:[0-9a-f]{12}'); no hay lista de dependencias. La clave
ya lleva dentro la familia (la raíz entra en la huella), así que no hace falta nombrar la fuente.
  - vigente: la clave existe en la revisión más nueva de su familia.
  - movida: ya no existe, pero su tramo tiene pareja que no caduca; se da la clave nueva.
  - caducada: su pareja es un cambio o un recorte, o el tramo ya no tiene pareja.
  - rota: la clave no es de ningún tramo de ninguna fuente.
"""
import heapq
import json
import math
import random
import re
import sys
from collections import Counter, namedtuple
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import entidades as E  # noqa: E402
import tramos as T  # noqa: E402

UMBRAL = 0.4
JUICIO = ("brain.md", "catalogo", "skills", "state")  # dónde se buscan citas si no se dice otra cosa
CITA = re.compile(r"\btramo:([0-9a-f]{12})\b")
PALABRA = re.compile(r"[^\W\d_]+")
NUMERO = re.compile(r"\d+(?:[.,]\d+)*")
NUMEROS_ESCRITOS = "numeros.json"  # junto a los lectores: {"palabra": número}, en el idioma de las fuentes
CLASES = {(True, True): "cambio", (True, False): "recortado", (False, True): "ampliado"}  # (sale algo, entra algo)
CADUCAN = ("cambio", "recortado")

Vista = namedtuple("Vista", "fuente tramos menciones dice numeros")
Par = namedtuple("Par", "vieja nueva motivo parecido")
Comparacion = namedtuple("Comparacion", "vieja nueva pares clases sin_pareja nuevos")
Cita = namedtuple("Cita", "archivo linea clave estado nueva detalle")


# --- una revisión, lista para comparar ---

def numero(escrito):
    """Un número tal como está escrito, en una sola forma: sin separador de miles ni ceros de sobra."""
    if re.fullmatch(r"\d{1,3}(,\d{3})+(\.\d+)?", escrito):
        escrito = escrito.replace(",", "")
    try:
        return f"{float(escrito):g}"
    except ValueError:  # 1.0.0 o 6,8: no es un número, se compara tal cual
        return escrito


def numeros_escritos(raiz):
    """Las palabras que son un número, declaradas junto a los lectores; vacío si nadie las ha declarado."""
    ruta = (Path(raiz) / T.cargar_json(Path(raiz) / "manifiesto.json")["lectores"]).parent / NUMEROS_ESCRITOS
    return {k: f"{v:g}" for k, v in T.cargar_json(ruta).items() if k != "nota"} if ruta.exists() else {}


def vista(raiz, fuente, lectura, tabla=None, lectores=None):
    """Una revisión: de cada tramo, qué menciona, qué números trae y qué dice (palabras, entidades y
    números). Las palabras y las cifras de un nombre de entidad no cuentan: cuenta la entidad."""
    lectores = lectores or E.lectores_de(raiz)
    buscador = E.buscador_de(raiz, tabla, fuente["lector"])
    moldes = E.moldes_de(lectores[fuente["lector"]])
    escritos = numeros_escritos(raiz)
    menciones = E.menciones(lectura.tramos, buscador, moldes)
    dice, numeros = {}, {}
    for t in lectura.tramos:
        texto = E.plano(t.texto)
        resto = list(texto)
        for _, _, ini, fin in E.directas(texto, buscador, E.huecos_de_nombre(texto, t.papel, moldes), todo=True):
            resto[ini:fin] = " " * (fin - ini)
        resto = "".join(resto)
        palabras = {p.casefold() for p in PALABRA.findall(resto)}
        numeros[t.clave] = frozenset({numero(n) for n in NUMERO.findall(resto)} | {escritos[p] for p in palabras & set(escritos)})
        dice[t.clave] = frozenset(palabras | set(menciones[t.clave]) | {"#" + n for n in numeros[t.clave]})
    return Vista(fuente, lectura.tramos, menciones, dice, numeros)


def vista_de_texto(raiz, fuente, texto):
    """La vista que daría una fuente si su texto fuera otro: para probar con copias retocadas o movidas."""
    lectores = E.lectores_de(raiz)
    lectura = T.leer(texto, fuente["familia"], lectores[fuente["lector"]], T.declaracion_de(raiz, fuente["ruta"]))
    return vista(raiz, fuente, lectura, lectores=lectores)


def vistas(raiz=T.RAIZ):
    """{familia: [Vista]} de las fuentes cuyo texto cuenta, cada familia de la revisión más vieja a la más nueva."""
    tabla, lectores = E.cargar_tabla(raiz), E.lectores_de(raiz)
    familias = {}
    for f, l in E.fuentes_que_mencionan(raiz):
        familias.setdefault(f["familia"], []).append(vista(raiz, f, l, tabla, lectores))
    for revisiones in familias.values():
        revisiones.sort(key=lambda v: (v.fuente["fecha"], v.fuente["ruta"]))
    return familias


# --- emparejar ---

def pesos(vieja, nueva):
    """Lo que pesa cada palabra, entidad o número: menos cuantos más tramos lo traen (IDF al cuadrado,
    sobre las dos revisiones), y la norma de cada tramo con esos pesos."""
    en = Counter(x for v in (vieja, nueva) for d in v.dice.values() for x in d)
    total = len(vieja.dice) + len(nueva.dice)
    peso = {x: math.log(total / n) ** 2 for x, n in en.items()}
    return peso, [{c: math.sqrt(sum(peso[x] for x in d)) for c, d in v.dice.items()} for v in (vieja, nueva)]


def _parecido(a, b, peso, norma_a, norma_b):
    if a == b:
        return 1.0
    comun = sum(peso[x] for x in a & b)
    return comun / (norma_a * norma_b) if comun else 0.0


def emparejar(vieja, nueva, umbral=UMBRAL):
    """[Par] entre dos vistas de la misma familia, uno a uno. motivo: 'clave', 'entidad', 'padre',
    'entidad+padre' (por qué eran candidatos) o 'hijas' (un padre emparejado por lo que contiene)."""
    peso, (norma_v, norma_n) = pesos(vieja, nueva)
    raiz = T.raiz_de(vieja.fuente["familia"])
    de_nueva = {t.clave: t for t in nueva.tramos}
    pares = {t.clave: Par(t.clave, t.clave, "clave", 1.0) for t in vieja.tramos if t.clave in de_nueva}
    libres = set(de_nueva) - set(pares)
    por_entidad, hijas_v, hijas_n = {}, {}, {}
    for t in vieja.tramos:
        hijas_v.setdefault(t.padre, []).append(t.clave)
    for t in nueva.tramos:
        hijas_n.setdefault(t.padre, []).append(t.clave)
        for e in nueva.menciones[t.clave]:
            por_entidad.setdefault(e, set()).add(t.clave)
    monton = []

    def parecido(a, b):
        return _parecido(vieja.dice[a], nueva.dice[b], peso, norma_v[a], norma_n[b])

    def proponer(a, b, por_padre):
        if a not in pares and b in libres and (p := parecido(a, b)) >= umbral:
            comparten = not vieja.menciones[a].keys().isdisjoint(nueva.menciones[b])
            motivo = "+".join(m for m, vale in (("entidad", comparten), ("padre", por_padre)) if vale)
            heapq.heappush(monton, (-p, not por_padre, a, b, motivo))

    def abrir(padre_v, padre_n):  # las hijas de dos padres que ya son pareja pasan a ser candidatas
        for a in hijas_v.get(padre_v, ()):
            for b in hijas_n.get(padre_n, ()):
                proponer(a, b, True)

    def vaciar():
        while monton:
            menos_p, _, a, b, motivo = heapq.heappop(monton)
            if a not in pares and b in libres:
                pares[a] = Par(a, b, motivo, -menos_p)
                libres.discard(b)
                abrir(a, b)

    for t in vieja.tramos:
        for b in {c for e in vieja.menciones[t.clave] for c in por_entidad.get(e, ())} if t.clave not in pares else ():
            proponer(t.clave, b, False)
    abrir(raiz, raiz)
    for a in list(pares):
        abrir(a, a)
    vaciar()

    nuevos = True
    while nuevos:  # padres sin pareja: el tramo libre del que cuelgan las parejas de más de la mitad de sus hijas
        nuevos = False
        for a, hijas in hijas_v.items():
            if a in pares or a == raiz:
                continue
            votos = Counter(de_nueva[pares[h].nueva].padre for h in hijas if h in pares)
            (b, n), = votos.most_common(1) or [(None, 0)]
            if b in libres and 2 * n > len(hijas):
                pares[a] = Par(a, b, "hijas", parecido(a, b))
                libres.discard(b)
                abrir(a, b)
                vaciar()
                nuevos = True
    return [pares[t.clave] for t in vieja.tramos if t.clave in pares]


# --- clasificar ---

def numeros_de_la_unidad(v):
    """{clave: números de la unidad a la que pertenece el tramo}: su ficha entera (la cabecera y todo
    lo que cuelga de ella); fuera de una ficha, el tramo y lo que cuelga de él. Un título es solo él."""
    con_hijas, ficha = dict(v.numeros), {}
    for t in reversed(v.tramos):  # las hijas van después: al llegar a un tramo, lo que cuelga de él ya está sumado
        if t.padre in con_hijas and t.papel != "titulo":
            con_hijas[t.padre] = con_hijas[t.padre] | con_hijas[t.clave]
    for t in v.tramos:
        ficha[t.clave] = t.clave if t.papel == "ficha" else ficha.get(t.padre)
    return {t.clave: v.numeros[t.clave] if t.papel == "titulo" else con_hijas[ficha[t.clave] or t.clave] for t in v.tramos}


def comparar(vieja, nueva, umbral=UMBRAL):
    """Todo lo que se sabe de dos revisiones: los pares, la clase de cada uno ({clave vieja: (clase,
    sale, entra)}), los tramos de la vieja sin pareja y los de la nueva sin pareja (nuevos)."""
    pares = emparejar(vieja, nueva, umbral)
    texto_v, texto_n = {t.clave: t.texto for t in vieja.tramos}, {t.clave: t.texto for t in nueva.tramos}
    unidad_v, unidad_n = numeros_de_la_unidad(vieja), numeros_de_la_unidad(nueva)
    clases = {}
    for p in pares:
        sale = sorted(vieja.numeros[p.vieja] - unidad_n[p.nueva])
        entra = sorted(nueva.numeros[p.nueva] - unidad_v[p.vieja])
        clase = CLASES.get((bool(sale), bool(entra))) or ("identico" if texto_v[p.vieja] == texto_n[p.nueva] else "reescrito")
        clases[p.vieja] = (clase, sale, entra)
    con_pareja, tomados = {p.vieja for p in pares}, {p.nueva for p in pares}
    return Comparacion(
        vieja, nueva, pares, clases,
        [t for t in vieja.tramos if t.clave not in con_pareja],
        [t for t in nueva.tramos if t.clave not in tomados],
    )


def comparaciones(raiz=T.RAIZ, familias=None):
    """{familia: [Comparacion de cada revisión vieja contra la más nueva]} de las familias con dos revisiones o más."""
    familias = familias if familias is not None else vistas(raiz)
    return {fam: [comparar(v, revs[-1]) for v in revs[:-1]] for fam, revs in familias.items() if len(revs) > 1}


# --- citas ---

def archivos_de(raiz, rutas=JUICIO):
    """Los archivos que hay bajo las rutas dadas (archivo, carpeta o patrón), dentro de la raíz."""
    raiz, salida = Path(raiz).resolve(), set()
    for r in rutas:
        for p in ([raiz / r] if (raiz / r).exists() else raiz.glob(r)):
            salida |= {q for q in ([p] if p.is_file() else p.rglob("*")) if q.is_file()}
    return sorted(salida)


def citas_en(raiz, rutas=JUICIO):
    """[(archivo, línea, clave)] de cada cita escrita en los archivos de esas rutas."""
    raiz, salida = Path(raiz).resolve(), []
    for p in archivos_de(raiz, rutas):
        try:
            lineas = p.read_text(encoding="utf-8").split("\n")
        except UnicodeDecodeError:
            continue
        nombre = p.relative_to(raiz).as_posix() if p.is_relative_to(raiz) else p.as_posix()
        salida += [(nombre, n, m.group(1)) for n, l in enumerate(lineas, 1) for m in CITA.finditer(l)]
    return salida


def estado(clave, familias, hechas):
    """(estado, clave nueva o None, detalle) de una clave citada. 'hechas' guarda las comparaciones ya calculadas."""
    for fam, revs in familias.items():
        tienen = [v for v in revs if clave in v.dice]
        if not tienen:
            continue
        ultima = revs[-1].fuente["ruta"]
        if tienen[-1] is revs[-1]:
            return "vigente", clave, ultima
        vieja = tienen[-1]  # la revisión más reciente que todavía lo trae
        ruta = vieja.fuente["ruta"]
        if (fam, ruta) not in hechas:
            c = comparar(vieja, revs[-1])
            hechas[(fam, ruta)] = (c, {p.vieja: p for p in c.pares})
        c, de_vieja = hechas[(fam, ruta)]
        if clave not in de_vieja:
            return "caducada", None, f"estaba en {ruta} y no tiene pareja en {ultima}"
        clase, sale, entra = c.clases[clave]
        if clase in CADUCAN:
            return "caducada", de_vieja[clave].nueva, f"{clase} en {ultima}: sale {', '.join(sale)}; entra {', '.join(entra) or 'nada'}"
        return "movida", de_vieja[clave].nueva, f"{clase} en {ultima}"
    return "rota", None, "no es la clave de ningún tramo"


def citas(raiz=T.RAIZ, rutas=JUICIO, familias=None):
    """[Cita] de los archivos de esas rutas, cada una con su estado."""
    halladas = citas_en(raiz, rutas)
    if not halladas:
        return []
    familias, hechas = familias if familias is not None else vistas(raiz), {}
    return [Cita(a, n, c, *estado(c, familias, hechas)) for a, n, c in halladas]


# --- para mirar a ojo ---

def muestra(c, n, semilla, que="caducan", tabla=None):
    """n casos de una comparación sacados al azar con semilla fija, como lista de diccionarios: pares
    que caducan (con sus textos, lo que sale y entra y por qué se emparejaron), tramos de la vieja
    sin pareja o tramos nuevos."""
    de_vieja, de_nueva = {t.clave: t for t in c.vieja.tramos}, {t.clave: t for t in c.nueva.tramos}
    nombre = {e["id"]: e["alias"][0] for e in (tabla or {"entidades": []})["entidades"]}
    random.seed(semilla)
    if que != "caducan":
        sueltos = c.sin_pareja if que == "sin-pareja" else c.nuevos
        return [{"clave": t.clave, "linea": t.linea, "texto": t.texto} for t in random.sample(sueltos, min(n, len(sueltos)))]
    caducan = [p for p in c.pares if c.clases[p.vieja][0] in CADUCAN]
    return [
        {
            "clase": c.clases[p.vieja][0],
            "sale": c.clases[p.vieja][1], "entra": c.clases[p.vieja][2],
            "vieja": p.vieja, "texto_viejo": de_vieja[p.vieja].texto,
            "nueva": p.nueva, "texto_nuevo": de_nueva[p.nueva].texto,
            "motivo": p.motivo, "parecido": round(p.parecido, 2),
            "comparten": sorted(f"{i} «{nombre.get(i, '')}»" for i in set(c.vieja.menciones[p.vieja]) & set(c.nueva.menciones[p.nueva])),
            "padres": [de_vieja[p.vieja].padre, de_nueva[p.nueva].padre],
        }
        for p in random.sample(caducan, min(n, len(caducan)))
    ]


def cuenta(c):
    """La cuenta entera de una comparación, en líneas."""
    motivos = Counter(p.motivo for p in c.pares)
    clases = Counter(clase for clase, _, _ in c.clases.values())
    return [
        f"{c.vieja.fuente['ruta']} ({len(c.vieja.tramos)} tramos) contra {c.nueva.fuente['ruta']} ({len(c.nueva.tramos)} tramos)",
        f"  emparejados {len(c.pares)}: " + ", ".join(f"{n} por {m}" for m, n in sorted(motivos.items())),
        f"  sin pareja en la vieja {len(c.sin_pareja)}; sin pareja en la nueva (nuevos) {len(c.nuevos)}",
        "  de los pares: " + ", ".join(f"{clases[k]} {k}" for k in ("identico", "reescrito", "ampliado", "recortado", "cambio")),
    ]


def por_parecido(vieja, nueva, desde=0.2, ancho=0.05):
    """Los pares que saldrían con un umbral más bajo, agrupados por tramos de parecido: {desde: [Par]}.
    Es lo que hay que mirar a ojo para poner el umbral."""
    salida = {}
    for p in emparejar(vieja, nueva, desde):
        if p.motivo != "clave":
            salida.setdefault(round(min(int(p.parecido / ancho), int(1 / ancho) - 1) * ancho, 2), []).append(p)
    return dict(sorted(salida.items()))


def main(argv):
    orden = argv[1] if len(argv) > 1 else ""
    if orden == "citas":
        halladas = citas(rutas=argv[2:] or JUICIO)
        for x in halladas:
            print(f"{x.estado:9s} {x.archivo}:{x.linea}  tramo:{x.clave}" + (f" → tramo:{x.nueva}" if x.nueva and x.nueva != x.clave else "") + f"  ({x.detalle})")
        print(f"{len(halladas)} citas" + "".join(f", {n} {e}" for e, n in sorted(Counter(x.estado for x in halladas).items())))
        return 1 if any(x.estado in ("caducada", "rota") for x in halladas) else 0
    if orden not in ("cuenta", "cambios", "par", "muestra", "umbral"):
        print(__doc__)
        return 2
    familias = vistas()
    if orden == "umbral":
        for fam, revs in familias.items():
            for v in revs[:-1]:
                tramos = por_parecido(v, revs[-1])
                if len(argv) < 6:
                    print(f"{fam}: {v.fuente['ruta']} contra {revs[-1].fuente['ruta']}; pares por parecido (umbral {UMBRAL})")
                    for desde, pares in tramos.items():
                        print(f"  {desde:.2f}  {len(pares):5d}")
                    continue
                de_vieja, de_nueva = {t.clave: t.texto for t in v.tramos}, {t.clave: t.texto for t in revs[-1].tramos}
                elegidos = [p for d, pares in tramos.items() if float(argv[2]) <= d < float(argv[3]) for p in pares]
                random.seed(int(argv[5]))
                for p in random.sample(elegidos, min(int(argv[4]), len(elegidos))):
                    print(f"{p.parecido:.2f} {p.motivo}\n    antes: {T._corto(de_vieja[p.vieja], 200)}\n    ahora: {T._corto(de_nueva[p.nueva], 200)}")
        return 0
    todas = comparaciones(familias=familias)
    if orden == "cuenta":
        for cs in todas.values():
            for c in cs:
                print("\n".join(cuenta(c)))
        return 0
    if orden == "cambios":
        for fam, cs in todas.items():
            for c in cs if len(argv) < 3 or fam == argv[2] else ():
                de_vieja, de_nueva = {t.clave: t.texto for t in c.vieja.tramos}, {t.clave: t.texto for t in c.nueva.tramos}
                for p in c.pares:
                    clase, sale, entra = c.clases[p.vieja]
                    if clase in CADUCAN:
                        print(f"{clase}  tramo:{p.vieja} → tramo:{p.nueva}  sale {', '.join(sale)}; entra {', '.join(entra) or 'nada'}  ({p.motivo}, {p.parecido:.2f})")
                        print(f"    antes: {T._corto(de_vieja[p.vieja], 200)}\n    ahora: {T._corto(de_nueva[p.nueva], 200)}")
        return 0
    if orden == "par" and len(argv) == 3:
        for cs in todas.values():
            for c in cs:
                for p in c.pares:
                    if argv[2] in (p.vieja, p.nueva):
                        clase, sale, entra = c.clases[p.vieja]
                        print(json.dumps({**p._asdict(), "parecido": round(p.parecido, 2), "clase": clase, "sale": sale, "entra": entra}, ensure_ascii=False))
                        return 0
        print("sin pareja")
        return 1
    if orden == "muestra" and len(argv) >= 4:
        tabla = E.cargar_tabla()
        casos = [x for cs in todas.values() for c in cs for x in muestra(c, int(argv[2]), int(argv[3]), argv[4] if len(argv) > 4 else "caducan", tabla)]
        print(json.dumps(casos, ensure_ascii=False, indent=1))
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
