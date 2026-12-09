# Qué cambia en 1.0.0 para una build de Poison con Pathfinder

Fuente: notas oficiales 1.0.0 (revisión del 2026-12-08). No conozco la skill ni el equipo concretos de la build, así que lo que depende de la skill o de una pieza va aparte y marcado.

## La obliga a cambiar algo

- El árbol ya no da Poison: se han quitado sus fuentes de las pasivas, para que cueste más aplicarlo y pegue más. tramo:1782c502acf0
- Los soportes Poison I, II y III ya no se pueden conseguir. tramo:023ce795369e
- La probabilidad de Poison tampoco sale ya en joyas ni en implícitos de corrupción. tramo:350474990b94
- El implícito del Toxic Quiver pasa de 20-30% de probabilidad de Poison con ataques a 15-25% más de magnitud de Poison. tramo:2a1080b9ac7f
- Icefang's Orbit pierde su 10-20% de probabilidad de Poison y gana 25-35% de magnitud (los que ya existen se actualizan con Divine Orb). tramo:380bd5816a33
- Todos los personajes reciben un reembolso gratis del árbol, por la cantidad de cambios. tramo:b4f454567f9f
- Los engarces de joya salen de las autopistas de atributos y pasan a estar detrás de notables; las joyas que se queden sin sitio se recuperan con /reclaimjewels. tramo:8d02aefb503d
- Las joyas que modifican pasivas en un radio tienen un 30% menos de radio, también las que ya existen. tramo:2b4d0b741024
- Los nodos de ascendencia de elección múltiple hay que volver a elegirlos (si la build lleva alguno). tramo:d1bccaf02abc

Deducción mía, no lo dicen las notas así: con esas cinco primeras líneas, la probabilidad de envenenar tiene que salir de la propia skill, del arma o de otra pieza; hay que revisar de dónde la sacaba la build.

## La mejora

- Poison dura 4 segundos de base (antes 2). El borrador de poe2db del día 7 decía 3; vale la oficial. tramo:63969f2695a9
- Nuevo Necrotic Poison: un Poison que no cuenta para el máximo de Poisons que puede tener a la vez un objetivo. tramo:fb382c1df135
- Swift Affliction I y II dan además 30% more de magnitud de ailments de daño. tramo:8fa3df4495ca
- Idol of Thruldana en arma marcial: +1 Poison simultáneo por objetivo y los Poisons hacen su daño un 10% más lento (antes 25% menos de duración de Poison). tramo:7038a4a7c809
- Withered pasa a dar 5% más de daño over time recibido, hasta 10 veces (antes 5% más de Chaos Damage recibido). tramo:c6744c453f5d
- Withering Touch ya no quita un 25% de daño a la skill soportada. tramo:cd63b842c0b1
- Chaos Attunement ya no quita un 50% del daño que no es Chaos; da 20% del daño como Chaos extra (antes 25%). tramo:d005ee9ee747
- Ancient Liquid Despair en Emeralds da ahora magnitud de ailments (antes crítico con ataques). tramo:bd04dda359a9
- Arreglado Agonising Calamity, que no daba su Chaos Damage estando bajo Herald of Plague. tramo:6922894a9a51
- Plague Bearer, Plague Burst y Poison Spores pasan a no tener coste, así que ya no les caen costes añadidos. tramo:645980d5b281

## La empeora

- Herald of Plague: ahora propaga todos los Poison normales del muerto en vez de solo el más fuerte, pero cada uno a un único enemigo. tramo:1342a543ab9f
- Corrosion rompe armadura por el 30% del daño de Poison (antes 80%). tramo:48b4b151af76
- Arakaali's Lust: arreglado el tope, que era de 40 Poisons y debía ser de 40% more damage. tramo:bbd426e2831e
- Nuevo keystone Withering Disintegration: hace que no hagas daño over time; no vale para esta build. tramo:09c5a1a20b27

## Cambia cómo funciona (ni mejor ni peor a priori)

- Plague Bearer: guarda Poison según la magnitud de los Poisons que tienes puestos, su daño ya no escala, guarda el 6% del daño de Poison esperado (antes 4%) con tope más alto, y ahora aplica Necrotic Poison. tramo:ac33ef4a7315
- La anoint Growing Peril da 1% de Chaos Damage over Time por Capped Chaos Resistance (antes por Volatility, que desaparece). tramo:7ae737195253

## Pathfinder

- Running Assault: 40% menos de penalización de velocidad de movimiento al usar skills moviéndose (antes 30%). tramo:62971c8dac65
- Sustainable Practices: el 60% del Evasion Rating da también reducción de daño elemental (antes 50%). tramo:aa78d77d19a2
- Las Concoction que cambian en las notas son Shattering, Fulminating, Explosive y Bleeding; no hay línea para una Concoction de Poison. tramo:7e1a0fe8daa5

## Si la build invierte en frascos

- Los frascos se rehacen para que invertir en ellos sostenga de verdad en jefes. tramo:153e759d88a4
- 35 pasivas nuevas de frascos en la zona de Huntress y Ranger. tramo:c552cc2fb4f7
- Las pasivas que daban bonos durante el efecto del frasco los dan ahora durante un tiempo fijo. tramo:c3eebbe536a1
- Pasivas de recuperación de vida de frascos, al doble (20% la mayoría). tramo:951c91b99701
- Pasivas de cargas de frasco por segundo, x2,5 (0,25 la mayoría). tramo:78af8909e596
- Pasivas de velocidad de recuperación de frasco de maná, x2,5 (25% la mayoría). tramo:684c9f72eb25
- Alchemist's Boon baja a Tier 4 y da 0,40-0,67 cargas por segundo (antes 0,22-0,23). tramo:ccc77cf5535d
- Cinturones: prefijos nuevos de hasta +0,56-0,62 cargas por segundo; el implícito del Fine Belt sube a 0,25-0,33; el Swift Alloy ya no da cargas por segundo en cinturón. tramo:febbea93cf64 tramo:d01b9cd8fdec tramo:5e830a74767c

## Según la skill o la pieza que lleve

- Gas Clouds (Gas Arrow, Gas Grenade): aplican un único Necrotic Poison mientras el objetivo esté dentro, ya no meten Poisons nuevos una y otra vez, y un objetivo no puede llevar más de uno de nubes. tramo:45490975eb51
- Las nubes de Poison ya no detonan por tocar a un enemigo con Ignite. tramo:1d9eded702c8
- Arreglado que nubes solapadas que explotaban a la vez pegaran varias veces al mismo objetivo. tramo:42d34be83791
- Gas Arrow: la nube aplica Necrotic Poison; explosión 307-876% (antes 147-281%) y nube 273-779% (antes 115-218%). tramo:3332444112e0
- Gas Grenade: radio fijo de 1,8 m, hasta 6 cargas de cooldown a nivel 20, nubes que se expanden más rápido, explosión 261-735% y nube 232-779% (antes 218-612% ambas). tramo:89cbc8b1723e
- Poisonburst Arrow: su Poison dura 4 segundos (antes 3). tramo:a5ad39789491
- Pustules de Toxic Domain y Poison Spores: ya no predicen el daño del Poison al aplicarse, crecen según el daño que el objetivo va recibiendo, y quedan sujetas al máximo de Poisons que antes se saltaban. tramo:ac23743a0e0f
- Poison Spores: explosión 38-110% (antes 38-119%) y cooldown de 1 segundo (antes 0,1). tramo:5260eacd30bb
- Toxic Growth: dispara 4 Pustules (antes 5) con límite de 12 (antes 5), cuesta menos maná, explosión 45-93% (antes 46-100%); la calidad da 0-20% more de magnitud de Poison. tramo:a3829e43cbb1
- Toxic Domain: explosión de Pustule 89-138% (antes 84-119%), más regeneración de vida dentro, y las skills de planta salen Overgrown desde Toxic Bloom. tramo:25c23b410dc8 tramo:551f97c9df79
- Vine Arrow: las vides duran 12 segundos (antes 8) y el daño extra por envenenar la planta sube del 50% hasta el 67% del Poison por segundo a nivel 20. tramo:bb5c5d2fb1d0
- Contagion: cada Poison del muerto pasa a un solo enemigo, no a todos. tramo:0b197270ee57
- Splinter of Lorrata: hace que tu Poison sea Necrotic, en vez de dejarlo acumular sin límite. tramo:feca866899c5
- Quatl's Molt: da la skill Serpent Bearer, que guarda Venom al esprintar y al parar aplica Necrotic Poison alrededor (las piezas que ya existen no reciben la skill). tramo:457a62f68fea
- Si lleva Impale: extraer un Impale de un objetivo envenenado causa una explosión física no escalable en 1,5 m. tramo:b570cfa991e9
- Si está poseído por Spirit of the Serpent: 20% del daño como Chaos extra, 50% de magnitud de Poison y 30% de daño. tramo:0153d90daf31

## Sin comprobar

- Las notas dicen que el JSON del árbol con todos los cambios sale poco antes del lanzamiento; qué nodos concretos de Poison, Chaos o frascos quedan no se puede saber todavía por ellas. tramo:04ce728e5e5f

## Entidades nombradas

entidad:e01907 Poison -> uso tramo:63969f2695a9
entidad:e00014 Pathfinder -> uso tramo:62971c8dac65
entidad:e04392 Poison I -> uso tramo:023ce795369e
entidad:e01691 Toxic Quiver -> uso tramo:2a1080b9ac7f
entidad:e04807 Icefang's Orbit -> uso tramo:380bd5816a33
entidad:e01899 Necrotic Poison -> uso tramo:fb382c1df135
entidad:e04529 Swift Affliction I -> uso tramo:8fa3df4495ca
entidad:e01809 Ailment -> uso tramo:8fa3df4495ca
entidad:e03276 Idol of Thruldana -> uso tramo:7038a4a7c809
entidad:e05132 Withered -> uso tramo:c6744c453f5d
entidad:e01829 Chaos -> uso tramo:c6744c453f5d
entidad:e04591 Withering Touch -> uso tramo:cd63b842c0b1
entidad:e04046 Chaos Attunement -> uso tramo:d005ee9ee747
entidad:e03579 Despair -> uso tramo:bd04dda359a9
entidad:e01981 Agonising Calamity -> uso tramo:6922894a9a51
entidad:e03683 Herald of Plague -> uso tramo:1342a543ab9f
entidad:e03764 Plague Bearer -> uso tramo:ac33ef4a7315
entidad:e04395 Poison Spores -> uso tramo:5260eacd30bb
entidad:e03970 Arakaali's Lust -> uso tramo:bbd426e2831e
entidad:e02452 Growing Peril -> uso tramo:7ae737195253
entidad:e01918 Resistance -> uso tramo:7ae737195253
entidad:e01954 Volatility -> uso tramo:7ae737195253
entidad:e02859 Running Assault -> uso tramo:62971c8dac65
entidad:e03013 Sustainable Practices -> uso tramo:aa78d77d19a2
entidad:e01859 Evaded -> uso tramo:aa78d77d19a2
entidad:e01950 Element -> uso tramo:aa78d77d19a2
entidad:e05105 Bleeding -> uso tramo:1782c502acf0
entidad:e01798 Huntress -> uso tramo:c552cc2fb4f7
entidad:e01801 Ranger -> uso tramo:c552cc2fb4f7
entidad:e03491 Alchemist's Boon -> uso tramo:ccc77cf5535d
entidad:e00361 Fine Belt -> uso tramo:d01b9cd8fdec
entidad:e03660 Gas Arrow -> uso tramo:3332444112e0
entidad:e03661 Gas Grenade -> uso tramo:89cbc8b1723e
entidad:e01872 Ignite -> no me sirve
entidad:e05110 Cooldown -> uso tramo:5260eacd30bb
entidad:e03767 Poisonburst Arrow -> uso tramo:a5ad39789491
entidad:e03896 Toxic Domain -> uso tramo:25c23b410dc8
entidad:e03897 Toxic Growth -> uso tramo:a3829e43cbb1
entidad:e03908 Vine Arrow -> uso tramo:bb5c5d2fb1d0
entidad:e03564 Contagion -> uso tramo:0b197270ee57
entidad:e04966 Splinter of Lorrata -> uso tramo:feca866899c5
entidad:e04897 Quatl's Molt -> uso tramo:457a62f68fea
entidad:e01875 Impale -> uso tramo:b570cfa991e9
entidad:e01933 Spirit -> no me sirve
entidad:e01863 Flask -> uso tramo:153e759d88a4
