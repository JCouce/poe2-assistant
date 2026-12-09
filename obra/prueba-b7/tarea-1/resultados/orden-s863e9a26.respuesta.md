# Qué cambia en la 1.0.0 para una build de Poison con Pathfinder

Supuesto: la build no fija skill ni arma. Lo que solo toca si llevas una skill, un soporte o un objeto concreto va en su bloque, dicho así. Todas las citas son de las notas oficiales de la 1.0.0 (revisión del 2026-12-08).

## El Poison en sí (le toca a cualquier build de Poison)

Mejora:
- El Poison dura el doble de base: 4 segundos en vez de 2. tramo:63969f2695a9
- Nace el Necrotic Poison: un Poison que no cuenta para el máximo de Poisons sobre un objetivo. tramo:fb382c1df135
- Withered pasa a dar 5% increased Damage over Time Taken, hasta 10 veces (antes 5% increased Chaos Damage Taken). Al Poison, que es daño en el tiempo, le sigue sirviendo; lo que pierde es el golpe de Chaos. tramo:c6744c453f5d
- Swift Affliction I y II dan además 30% more Damaging Ailment magnitude. tramo:8fa3df4495ca

Empeora u obliga a cambiar (aplicar Poison es más difícil, lo dicen las notas tal cual):
- Se quitan del árbol las fuentes de Poison. Hay que sacar la probabilidad de envenenar de otro sitio. tramo:1782c502acf0
- Los soportes Poison I, II y III ya no se pueden conseguir. tramo:023ce795369e
- Poison Chance ya no sale en implícitos de corrupción ni en joyas. tramo:350474990b94
- El implícito del Toxic Quiver deja de ser 20-30% chance to Poison on Hit with Attacks y pasa a 15-25% increased Magnitude of Poisons. Pierdes aplicación, ganas magnitud. tramo:2a1080b9ac7f

## Pathfinder

- Running Assault: 40% less Movement Speed Penalty al usar skills en movimiento (antes 30%). tramo:62971c8dac65
- Sustainable Practices: el 60% del Evasion Rating cuenta también como reducción de daño elemental (antes 50%). tramo:aa78d77d19a2
- El resto de cambios de Pathfinder son de Shattering, Fulminating, Explosive y Bleeding Concoction; ninguno es de Poison. Solo te tocan si tiras esas. Ejemplo: tramo:84752640ee95
- Los nodos de ascendencia con elección múltiple hay que volver a elegirlos en personajes existentes. Sin comprobar: las notas no dicen si Pathfinder tiene alguno. tramo:d1bccaf02abc

## Propagar el Poison y skills de Spirit

- Herald of Plague: ahora propaga todos los Poison normales del muerto (antes solo el más fuerte), pero cada uno a un solo enemigo. Peor para limpiar packs con un Poison gordo. tramo:1342a543ab9f
- Contagion: igual, cada Poison del muerto va a un solo enemigo en vez de a todos. tramo:0b197270ee57
- Plague Bearer: acumula según la magnitud de los Poisons que tienes puestos, su daño pasa a ser no escalable, guarda 6% del daño esperado (antes 4%) con tope más alto, e inflige Necrotic Poison. tramo:ac33ef4a7315
- Plague Bearer y Poison Spores, como skills que se disparan solas, pasan a no tener coste (ya no les caen costes añadidos). tramo:645980d5b281
- Arreglado: Agonising Calamity no daba su increased Chaos Damage con Herald of Plague activo. tramo:6922894a9a51

## Soportes de Poison o Chaos

- Corrosion: rompe armadura por el 30% del daño de Poison (antes 80%). tramo:48b4b151af76
- Chaos Attunement: ya no quita 50% de daño no-Chaos; da 20% de daño extra como Chaos (antes 25%). tramo:d005ee9ee747
- Withering Touch: pierde el 25% less Damage. tramo:cd63b842c0b1
- Uul-Netol's Embrace: rompe armadura por el 5% del daño de Chaos (antes 20%). tramo:5c2afd09b031
- Arakaali's Lust: arreglado el tope, ahora son 40% more de verdad (antes se limitaba a 40 Poisons). tramo:bbd426e2831e
- Poison Spores: explosión de pústula 38-110% (antes 38-119%) y cooldown de 1 segundo (antes 0,1). tramo:5260eacd30bb

## Si es de arco (skills de Poison de bow)

- Las nubes de gas ponen un único Necrotic Poison mientras el enemigo esté dentro; ya no reenvenenan sin parar ni se acumulan varias nubes. tramo:45490975eb51
- Las nubes de veneno ya no detonan por tocar a un enemigo con Ignite. tramo:1d9eded702c8
- Gas Arrow: la nube aplica Necrotic Poison; explosión 307-876% (antes 147-281%) y nube 273-779% (antes 115-218%). tramo:3332444112e0
- Poisonburst Arrow: su Poison dura 4 segundos (antes 3). tramo:a5ad39789491
- Pústulas (Toxic Domain y Poison Spores): ya no predicen el daño del Poison al aplicarse; crecen con el daño que el objetivo va recibiendo, limitado por el máximo de Poisons, que antes se saltaban. tramo:ac23743a0e0f
- Toxic Growth: dispara 4 pústulas (antes 5) con límite 12 (antes 5), cuesta menos maná, explosión 45-93% (antes 46-100%) y la calidad da 0-20% more magnitude of Poisons. tramo:a3829e43cbb1
- Toxic Domain: explosión 89-138% (antes 84-119%) y más regeneración de vida dentro. tramo:25c23b410dc8
- Toxic Domain: las skills de planta salen Overgrown si se usan dentro de Toxic Bloom. tramo:551f97c9df79
- Vine Arrow: las lianas duran 12 segundos (antes 8) y el daño por envenenar la planta sube hasta 67% del Poison por segundo a nivel 20. tramo:bb5c5d2fb1d0
- Arreglado: nubes de gas solapadas que explotaban a la vez podían golpear varias veces al mismo objetivo. tramo:42d34be83791
- Quivers: increased Damage with Bow Skills baja a 41-45% en tier 1 (antes 51-58%). tramo:9c0f8b7e6e3c

## Si es de ballesta con granadas

- Gas Grenade: radio base fijo de 1,8 m, hasta 6 cargas de cooldown a nivel 20 (antes 3), nubes que crecen antes y más, explosión 261-735% y nube 232-779% (antes 218-612% las dos). tramo:89cbc8b1723e

## Objetos y engarces de Poison

- Idol of Thruldana en arma marcial: +1 Poison simultáneo por objetivo y los Poisons hacen su daño 10% más despacio (antes 25% reduced Poison Duration). tramo:7038a4a7c809
- Icefang's Orbit: pierde el 10-20% chance to Poison on Hit y gana 25-35% increased Magnitude of Poison; los existentes se actualizan con un Divine Orb. tramo:380bd5816a33
- Splinter of Lorrata: ya no deja acumular Poison sin límite; hace que tu Poison sea Necrotic. tramo:feca866899c5
- Quatl's Molt: da la skill Serpent Bearer (acumula veneno al esprintar y suelta Necrotic Poison alrededor al parar) y más Chaos Resistance; los existentes no reciben la skill. tramo:457a62f68fea
- Growing Peril (solo por anoint): 1% increased Chaos Damage over Time por Capped Chaos Resistance (antes por Volatility, que desaparece). tramo:7ae737195253
- Anillos: increased Chaos Damage sube a 35-40% en tier 1 (antes 27-30%). tramo:05144e0953d3
- Ancient Liquid Despair en Emeralds da increased Ailment Magnitude (antes crítico de ataques). tramo:bd04dda359a9

## Si mezclas Impale

- Extraer Impale de un objetivo envenenado provoca una explosión de daño físico no escalable igual al daño guardado, en 1,5 m. tramo:b570cfa991e9

## Flasks (solo si la build invierte en ellos, cosa habitual en Pathfinder)

- Los pasivos de flask que daban bonus "durante el efecto" ahora los dan durante un tiempo fijo. tramo:c3eebbe536a1
- Pasivos de Life Recovery from Flasks: el doble, 20% la mayoría (antes 10%). tramo:951c91b99701
- Pasivos de cargas de flask por segundo: 0,25 la mayoría (antes 0,1). tramo:78af8909e596
- 35 pasivos nuevos de flask en la zona de Huntress y Ranger. tramo:c552cc2fb4f7
- Cinturones: prefijos nuevos de +0,56-0,62 cargas de flask por segundo en el tier más alto. tramo:febbea93cf64
- Alchemist's Boon: pasa a tier 4 y da 0,40-0,67 cargas de flask por segundo (antes 0,22-0,23). tramo:ccc77cf5535d

## Comunes a todo personaje que obligan a rehacer algo

- Reembolso gratis del árbol para personajes existentes. tramo:b4f454567f9f
- Los engarces de joya salen de las autopistas de atributos y pasan a estar detrás de notables; las joyas que se queden sin sitio se recuperan con /reclaimjewels. tramo:8d02aefb503d
- El radio de las joyas que modifican pasivos en un radio baja un 30%, también en las que ya tienes. tramo:2b4d0b741024

## Sin detalle en las notas

- Skills nuevas con nombre de veneno (Poison Trap, Pestilent Volley, Viper Strike, Viper's Bite, Cobra Lash): las notas solo dan el nombre, no qué hacen ni con qué arma. No puedo decir si le sirven a la build. Ejemplo: tramo:e4e8ecbaa4c9

entidad:e01907 Poison -> uso tramo:63969f2695a9
entidad:e00014 Pathfinder -> uso tramo:62971c8dac65
entidad:e01899 Necrotic Poison -> uso tramo:fb382c1df135
entidad:e05132 Withered -> uso tramo:c6744c453f5d
entidad:e01829 Chaos -> uso tramo:05144e0953d3
entidad:e04529 Swift Affliction I -> uso tramo:8fa3df4495ca
entidad:e01809 Ailment -> uso tramo:8fa3df4495ca
entidad:e01891 Magnitude -> uso tramo:2a1080b9ac7f
entidad:e04392 Poison I -> uso tramo:023ce795369e
entidad:e01691 Toxic Quiver -> uso tramo:2a1080b9ac7f
entidad:e01871 Hit -> uso tramo:380bd5816a33
entidad:e01817 Attack -> uso tramo:3332444112e0
entidad:e02859 Running Assault -> uso tramo:62971c8dac65
entidad:e05125 Movement Speed -> uso tramo:62971c8dac65
entidad:e03013 Sustainable Practices -> uso tramo:aa78d77d19a2
entidad:e01859 Evaded -> no me sirve
entidad:e01950 Element -> uso tramo:aa78d77d19a2
entidad:e03524 Bleeding Concoction -> uso tramo:84752640ee95
entidad:e01933 Spirit -> no me sirve
entidad:e03683 Herald of Plague -> uso tramo:1342a543ab9f
entidad:e03564 Contagion -> uso tramo:0b197270ee57
entidad:e03764 Plague Bearer -> uso tramo:ac33ef4a7315
entidad:e04395 Poison Spores -> uso tramo:5260eacd30bb
entidad:e01981 Agonising Calamity -> uso tramo:6922894a9a51
entidad:e04046 Chaos Attunement -> uso tramo:d005ee9ee747
entidad:e04591 Withering Touch -> uso tramo:cd63b842c0b1
entidad:e04565 Uul Netol's Embrace -> uso tramo:5c2afd09b031
entidad:e03970 Arakaali's Lust -> uso tramo:bbd426e2831e
entidad:e05110 Cooldown -> uso tramo:5260eacd30bb
entidad:e01823 Bow -> uso tramo:9c0f8b7e6e3c
entidad:e01872 Ignite -> no me sirve
entidad:e03660 Gas Arrow -> uso tramo:3332444112e0
entidad:e03767 Poisonburst Arrow -> uso tramo:a5ad39789491
entidad:e03896 Toxic Domain -> uso tramo:25c23b410dc8
entidad:e03897 Toxic Growth -> uso tramo:a3829e43cbb1
entidad:e03908 Vine Arrow -> uso tramo:bb5c5d2fb1d0
entidad:e03661 Gas Grenade -> uso tramo:89cbc8b1723e
entidad:e03276 Idol of Thruldana -> uso tramo:7038a4a7c809
entidad:e01852 Duration -> no me sirve
entidad:e04807 Icefang's Orbit -> uso tramo:380bd5816a33
entidad:e04966 Splinter of Lorrata -> uso tramo:feca866899c5
entidad:e04897 Quatl's Molt -> uso tramo:457a62f68fea
entidad:e01918 Resistance -> uso tramo:7ae737195253
entidad:e02452 Growing Peril -> uso tramo:7ae737195253
entidad:e01954 Volatility -> uso tramo:7ae737195253
entidad:e03579 Despair -> no me sirve
entidad:e01875 Impale -> uso tramo:b570cfa991e9
entidad:e01863 Flask -> uso tramo:c3eebbe536a1
entidad:e05121 Life Recovery -> uso tramo:951c91b99701
entidad:e01798 Huntress -> uso tramo:c552cc2fb4f7
entidad:e01801 Ranger -> uso tramo:c552cc2fb4f7
entidad:e03491 Alchemist's Boon -> uso tramo:ccc77cf5535d
entidad:e03766 Poison Trap -> uso tramo:e4e8ecbaa4c9
entidad:e03761 Pestilent Volley -> uso tramo:990a16d63b8b
entidad:e03909 Viper Strike -> uso tramo:d4b1e23eacc8
entidad:e03910 Viper's Bite -> uso tramo:4c002fb4acb1
entidad:e03557 Cobra Lash -> uso tramo:d3170f915c94
