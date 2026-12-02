# VIGILAR

## Cuándo
Javier quiere que le avisen cuando aparezca algo en el trade: "avísame si sale una X por menos de Y".

## Entrada
- Qué se busca, precio máximo y, si hace falta, una condición medida (por ejemplo, "que suba el EHP al menos un 10%").

## Pasos

1. **Definir la búsqueda** con el criterio de [EQUIPAR](equipar.md) (tipo de búsqueda incluido) y comprobar que hoy devuelve resultados razonables o ninguno.
2. **Apuntarla** en `state/wishlist.yaml` *(pendiente)*: query del trade, precio máximo, condición, fecha y motivo.
3. **Comprobación periódica** *(pendiente; decisión abierta)*:
   - Con Claude in Chrome y `/loop`, mientras Javier tenga el navegador abierto. No guarda cookie.
   - O un script con la POESESSID en el Llavero. Funciona solo, pero cambia la decisión de no dar la cookie. Lo decide Javier.
4. **Avisar** solo cuando algo cumpla precio y condición, con el enlace.

## Salida
Entrada en la lista y, cuando toque, el aviso con el enlace y la comparativa medida.

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
