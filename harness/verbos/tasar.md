# TASAR

## Cuándo
Javier pega un objeto copiado desde el juego (Ctrl+C) y quiere saber cuánto vale, quién lo usaría y cómo encaja en el meta.

## Entrada
- El texto del objeto tal cual sale del juego. PoB entiende ese formato.
- Para "¿me sirve a mí?", la ficha del personaje (`state/personajes/`).

## Pasos

1. **Leer el objeto.** Base, rareza, nivel de objeto, mods con su tier y su tirada, huecos y engarces, calidad, si está corrupto o fracturado. Marcar qué mods **dan valor** y cuáles son relleno.
2. **Quién lo usa.**
   - Único: en poe.ninja, qué clases, ascendencias y skills lo llevan y en qué proporción.
   - Raro: qué arquetipos valoran esa combinación de mods. Se razona con el brain y se contrasta en poe.ninja buscando builds que lleven piezas parecidas en ese hueco.
3. **Comparables.** Trade: misma base o familia, con los mods que dan valor algo por debajo de las tiradas del objeto. Se leen el rango de precios, cuántos anuncios hay y qué tan rápido se venden. Si hay pocos, se relajan los filtros de uno en uno y se dice cuál.
4. **Encaje en el meta.** Si lo que lo hace valioso lo pide mucha gente o es de nicho; si sube o baja (Time Machine de poe.ninja, si hace falta).
5. **¿Le sirve a Javier?** Si encaja en algún hueco de su build, se mide en PoB contra lo que lleva.

## Saltos permitidos
- Objeto claramente sin valor (ningún mod que dé valor): se dice tras el paso 1 y se para.
- Si Javier solo quiere precio, se salta el paso 5.

## Salida
- Rango de precio y precio al que lo pondría a la venta.
- Quién lo compraría (clases, arquetipos).
- Recomendación: vender, quedárselo (con su efecto medido) o mejorarlo antes de vender si compensa.

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
