# PARCHE

## Cuándo
Salen unas notas de parche o una versión nueva del juego (por ejemplo, la 1.0). Javier dedica ese día a revisar el harness con el asistente.

## Entrada
- Las notas del parche (enlace o texto).

## Pasos

1. **Leer y clasificar.** Cada cambio de las notas se clasifica en:
   - **Toca el brain**: una entrada existente cambia de dato o, rara vez, de principio.
   - **Toca un verbo o herramienta**: cambia cómo se hace algo (una web cambia, una moneda cambia de papel, PoB necesita actualizarse).
   - **Toca la build de Javier**: afecta a su esqueleto o a piezas que lleva.
   - **No nos afecta.**
2. **Revisar el brain.** Para cada entrada afectada: actualizar el dato con la versión nueva. Si cambia el principio, se reescribe y se deja constancia de qué decía antes. Las entradas no afectadas no se tocan.
3. **Revisar herramientas.** Liga y versión en un solo sitio; actualizar PoB en `vendor/` del fork (antes, auditar los cambios del original); comprobar que poe.ninja y el trade siguen respondiendo igual.
4. **Revisar verbos.** Si algo de las notas pide cambiar un verbo, se cambia y se apunta por qué.
5. **Revisar la build de Javier.** Si el parche toca su esqueleto, se lanza [AJUSTAR](ajustar.md) o [PLANIFICAR](planificar.md).
6. **Revisar `fallos.md`.** Aprovechar para cerrar fallos abiertos.

## Saltos permitidos
- Parche pequeño (correcciones): solo los pasos 1 y 2.

## Salida
Resumen corto: qué cambia en el brain, en los verbos y en la build, cada cosa con su enlace a la nota del parche.

## Cierre
El del [README](../README.md#cierre-obligatorio-de-todo-verbo).
