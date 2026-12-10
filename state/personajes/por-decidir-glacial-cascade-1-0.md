# Diseño: Glacial Cascade para la 1.0

Diseño en curso, capa 1 (planteamiento) entregada el 2026-12-09. El archivo se renombra a `<ascendencia>-glacial-cascade-<liga>.md` cuando Javier elija ascendencia y se sepa el nombre de la liga de la 1.0.

## 1. Identidad

- Sin personaje. Clase y ascendencia por decidir (ver Decisiones).
- Versión objetivo: 1.0.0, que sale el 2026-12-11. PoB y poe.ninja son de la 0.5 (Forbidden Rites).
- Builds en `pob2-mcp/builds/`, creadas a mano con equipo mínimo el 2026-12-09: `gc-min-invoker` (Monk, Invoker, nivel 92) y `gc-min-gemling` (Mercenary, Gemling Legionnaire, nivel 92).

### Encargo

| Campo | Valor |
|---|---|
| Skill | Glacial Cascade. Fija |
| Para qué | Mapas altos y jefes (supuesto) |
| Versión | 1.0.0 |
| Presupuesto | Ilimitado (supuesto) |
| Ascendencia | No fijada |
| Nivel | 90-95 (supuesto) |
| Lo que impone | Nada más |

## 2. Esqueleto

- Glacial Cascade, parte Final Burst. No congela (`never_freeze`): necesita otra cosa que congele. Ficha: `skills/glacial-cascade.md`.
- Nada más decidido.

## 3. Cómo escala

Sin hacer: es la capa 2. Lo único medido es que el número de golpes para congelar baja en proporción directa al daño del golpe que congela.

## 4. Números de referencia

PoB 0.5, equipo mínimo (quarterstaff raro de mods medios, relleno de evasión, sin joyas ni runas), jefe pinnacle de PoB, 2026-12-09.

| Qué | `gc-min-invoker` | `gc-min-gemling` |
|---|---|---|
| Final Burst sobre congelado, usado sin parar (techo, no se alcanza) | 271.572 | 256.942 |
| Final Burst sin congelar, sin parar | 37.675 | 35.820 |
| EHP | 6.852 | 6.574 |
| Vida | 2.130 | 2.139 |

Por uso en `gc-min-invoker`: Final Burst congelado 168.888 en 0,622 s; sin congelar 23.430; Wave of Frost 7.102 en 0,848 s; explosión de Frozen Locus 20.481 en 0,666 s.

Suelo de Monk sin los nodos de daño de Invoker (vale para Martial Artist y Acolyte of Chayula, cuyos nodos PoB no calcula): 244.048.

Ciclos contra el pinnacle de PoB, cuenta a mano (ver ficha de la skill para la fórmula):

| Ciclo | 0.5 | 1.0 (cálculo) | 1.0 con arma ×3 (cálculo) |
|---|---|---|---|
| A: Wave of Frost hasta congelar, luego Final Burst | 14.000 | 25.100 | 153.000 |
| B: Frozen Locus + Glacial Cascade alternados, luego Final Burst | 36.200 | 44.900 | 171.000 |

Qué cambia de 0.5 a 1.0 en la cuenta: «more» del Final Burst 4,45 ÷ 5,25; tres Final Burst por congelación; velocidad 80 ÷ 75; Striking Quarterstaff a 1,35 ataques por segundo; I am the Blizzard a 15% (medido como +3,55%); Wave of Frost +12%; calidad de Frozen Locus 20% more cold. Fuera de la cuenta: la calidad de Glacial Cascade a 20% (como mucho +4%), Unbound Avatar y la bajada de un 9% de los mods de daño añadido en armas a dos manos tramo:b020106ced6c.

## 5. Equipo

Mínimo, no elegido. Arma: Striking Quarterstaff raro, 110% increased Physical Damage, 22-40 físico, 60-95 frío, 14% de velocidad, +2,5% de crítico.

## 6. Decisiones

Abiertas, de Javier:
- **Qué congela**: Wave of Frost (forma A), Frozen Locus (forma B) o las dos. Con equipo mínimo ninguna llega a 100.000.
- **Ascendencia**: Invoker, Gemling Legionnaire, Acolyte of Chayula o Martial Artist. Las tres medibles quedan a menos de un 11% entre sí en PoB 0.5; lo que las separa PoB no lo mide.

Descartado, con su cuenta:
- Congelar con Tempest Flurry: es de rayo y solo el frío acumula congelación (`buildupTypes` de PoB).
- Rakiata's Flow en Glacial Cascade: en 1.0 solo soporta skills empowered. tramo:5178c20c1ba2
- Sunder my Enemies... de Invoker: mide +0,0% con Heavy Frost cogido, que ya ignora la resistencia de los congelados.
- Advanced Thaumaturgy de Gemling por el daño: en 1.0 da área, no velocidad. tramo:e0fc76d135e1

## 7. Siguiente

- Capa 1 sin cerrar: falta que Javier elija forma y ascendencia, y resolver el maná.
- Freezing Mark: +35% de buildup y +21,3% al Final Burst con su buff (medido, 0.5). Sin montar en el ciclo.

## 8. Pendiente en el juego

- Cuántos usos hacen falta para congelar a un jefe de mapa y a un pinnacle, y cuántos segundos pasan hasta poder volver a congelarlo.
- Si la congelación de un jefe dura los 1,8 s que piden tres Final Burst.
- Si el Final Burst que revienta el cristal de Frozen Locus ya cobra la congelación que pone esa explosión.
- Cuáles son los «methods available for increasing the number of times you can consume». tramo:3999a2595f74
- El árbol de la 1.0 no está publicado: los 166 nodos nuevos de la zona de Shadow y Monk tramo:782919109320 pueden cambiar el árbol entero.

## 9. Historial

- 2026-12-09 · Planteamiento hecho, builds de equipo mínimo creadas · Final Burst sobre congelado 271.572 (Invoker) y 256.942 (Gemling), EHP 6.852 y 6.574, PoB 0.5.
