# Rake

Estado: **para el planteamiento, sin receta medida** (2026-12-05). Sin poe.ninja: no se sabe cómo la juega la gente.

## Qué es
- Ataque de lanza. Etiquetas: AoE, Melee, Strike, Physical. Tipos en PoB: Area, Attack, Melee, MeleeSingleTarget, Movement, Physical, Spear.
- Nivel 20: 181% de daño de ataque, 40 de maná, +0,4 s al tiempo de ataque.
- "Inflicts Bleeding on Hit" y "100% more Magnitude of Bleeding inflicted" (PoB lo calcula).
- "Deals up to 100% more Damage, based on the distance travelled" (+30% con calidad 20): PoB lo enseña y no lo calcula.

## Cómo se juega (el tempo)
- Se lanza hacia el enemigo y corta. Con una lanza de 1,50 y 24% de velocidad sale un uso cada 0,93 s.
- Sin comprobar en el juego: cuánta distancia recorre pegado a un jefe y, por tanto, cuánto del 100% more se lleva.

## Qué hay que resolver
- **Agravar el sangrado contra un jefe quieto** (x2 en PoB). Formas que lo dan siempre: Crimson Assault (keystone; sangrado de 1 s base y 50% more) o Apron of Emiran (pechera; no acorta el sangrado). Lo demás agrava a ratos (Deep Wounds, Aggravation) o con condición (Rusted Pins, Rupture).
- **Maná**: con tres soportes, 47 por uso (unos 50/s).
- El sangrado no se acumula: queda el más fuerte. La velocidad no lo sube; solo sostiene el uptime cuando dura poco.

## Con Blood Hunt
- Blood Hunt consume el sangrado ("Consume Bleeding") y no puede sangrar. Su explosión (487%) y "Enemies lose Life equal to 25% of Consumed Blood Loss" no están en el cálculo de PoB, que mide solo el pinchazo (243%).
- Blood Loss es el daño de sangrado recibido por el enemigo (deducción del nombre de los stats en los datos de PoB; sin contrastar en poe2db). Blood Hunt pega 730% del arma en dos golpes frente al 181% de Rake: alternando, la mayor parte del daño son golpes de Blood Hunt, no el sangrado. Por eso el crítico pesa (poe.ninja: 86% con crítico).
- Bloodhound's Mark: el Blood Loss acumula Heavy Stun (300%) y al aturdir dispara una explosión (408%, hasta 100% more). PoB no lo calcula.

## Lo que PoB no mide
- La distancia de Rake, la explosión y el Blood Loss de Blood Hunt, quién abre y cuánto dura Open Weakness (Amazon). Apuntado en `harness/fallos.md`.
