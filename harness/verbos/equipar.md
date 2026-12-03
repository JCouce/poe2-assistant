# EQUIPAR

## Cuándo
Javier quiere comprar una pieza: "búscame unas botas", "¿qué pechera me compro?", "¿hay algo mejor que X?".

## Entrada
- El hueco y, si los hay, los requisitos de Javier (mods, mínimos, presupuesto).
- La ficha del personaje (`state/personajes/`): esqueleto, equipo y decisiones cerradas.
- La build actual cargada en PoB (como en [AJUSTAR](ajustar.md), paso 1).
- Presupuesto. Si no lo da, se pregunta.

## Antes de buscar: qué hay en ese hueco
Se lee la pieza que Javier lleva ahora, entera, y se mide línea a línea (`pob_sources inventory`): qué aporta, de qué depende la build y qué líneas están muertas. Una pieza nueva tiene que conservar lo primero; solo se mejora sobre lo último. Si la pieza tiene algo especial (base rara, skill concedida, crafteo), se entiende antes de darla por sustituible.

## Paso 0: qué tipo de búsqueda toca
Decidirlo antes de buscar y decirlo:

1. **Cumplir un mínimo.** Javier da umbrales ("35% de velocidad y estas resistencias") o hay que tapar algo (resistencias). Vale lo más barato que cumple: mínimos y precio ascendente, sin PoB.
2. **Comparar opciones conocidas.** Únicos concretos o tiradas de un mismo único. Se meten en PoB y se comparan.
3. **Maximizar.** "La mejor X que pueda pagar". Es el caso caro y sigue los pasos de abajo.

Si una búsqueda de tipo 1 o 2 da algo que choca (con lo que espera Javier, o con precios que van de 1 ex a varios mirrors para "lo mismo"), o si el cambio quita algo que la build usa, o si Javier pregunta "por qué", pasa a tipo 3.

## Pasos (tipo 3)

1. **Pesos.** `pob_stat_weights`: cuánto suma cada mod posible del hueco a la build (EHP y daño), con valores de tier alto. Se incluyen las conversiones y los mods raros que puedan pesar.
2. **Únicos.** `pob_scan_uniques`: todos los únicos del hueco, medidos. Si alguno tiene una contrapartida que PoB no ve (por ejemplo, "You have no Spirit"), se vuelve a medir quitando lo que se pierde.
3. **Buscar raras por los mods que pesan.** Trade con un grupo `count` en todos los dominios y, si encaja, un grupo `weight`. Nunca "mínimo bruto + precio ascendente".
4. **Medir candidatas reales.** Las mejores raras y los mejores únicos, tal cual se venden. Calidad y huecos se suponen hechos (es chip currency). Las runas y los idols sí se cuentan, con su precio.
5. **Engarces.** Si la pieza tiene huecos, medir las runas, soul cores e idols posibles con su precio. Lo que vale más que la pieza se dice.

## Saltos permitidos
- Tipos 1 y 2 no hacen los pasos de tipo 3.
- Si el hueco solo admite un único concreto (por ejemplo, porque el esqueleto lo exige), solo se comparan sus tiradas.

## Salida
- Recomendación: una pieza, o dos si el precio las separa mucho. Tabla corta con EHP, daño, golpe máximo y precio frente a lo que lleva ahora.
- Enlace del trade que encuentre esa pieza (`?q=` o id de búsqueda).
- Si Javier ya pidió respuesta corta, solo la mejor y su comparativa.

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
