# Qué cambia en la 1.0.0 para una build de Poison con Pathfinder

Fuente: notas oficiales de la 1.0.0 (revisión del 2026-12-08). Cada línea lleva el tramo de las notas que lo dice.

## Te obliga a cambiar algo

- El árbol ya no da fuentes de Poison: la probabilidad de envenenar hay que sacarla de otro lado. tramo:1782c502acf0
- Los soportes Poison I, II y III ya no se pueden conseguir. tramo:023ce795369e
- Poison Chance deja de salir en implícitos de corrupción y en joyas. tramo:350474990b94
- Toxic Quiver: el implícito pasa de 20-30% chance to Poison on Hit a 15-25% increased Magnitude of Poisons. Pierdes probabilidad, ganas magnitud. tramo:2a1080b9ac7f
- Icefang's Orbit: pierde el 10-20% chance to Poison on Hit y gana 25-35% increased Magnitude of Poison (los viejos se actualizan con Divine Orb). tramo:380bd5816a33
- Árbol rehecho: reset gratis de pasivas para los personajes existentes. tramo:b4f454567f9f
- Los Jewel Sockets salen de las autopistas de atributos y se recolocan detrás de Notables; las joyas que se queden sin hueco se recuperan con /reclaimjewels. tramo:8d02aefb503d

## Te mejora

- Poison dura 4 segundos de base (antes 2). tramo:63969f2695a9
- Nuevo Necrotic Poison: un Poison que no cuenta para el máximo de Poisons sobre el objetivo. tramo:fb382c1df135
- Withered pasa a dar 5% increased Damage over Time Taken, hasta 10 veces (antes 5% increased Chaos Damage Taken). tramo:c6744c453f5d
- Withering Touch ya no quita 25% de daño a la skill soportada. tramo:cd63b842c0b1
- Swift Affliction I y II dan además 30% more Damaging Ailment magnitude. tramo:8fa3df4495ca
- Chaos Attunement ya no mete 50% less non-Chaos Damage; da 20% of Damage as extra Chaos (antes 25%). tramo:d005ee9ee747
- Idol of Thruldana en arma marcial: +1 Poison simultáneo sobre el objetivo y los Poisons hacen daño un 10% más lento (antes 25% reduced Poison Duration). tramo:7038a4a7c809
- Plague Bearer: almacena el 6% del Expected Poison Damage (antes 4%), tope más alto (296-22886 frente a 197-15257) y ahora inflige Necrotic Poison; a cambio su daño ya no escala. tramo:ac33ef4a7315
- Chaos Damage en anillos sube a 35-40% en T1 (antes 27-30%). tramo:05144e0953d3
- Ancient Liquid Despair en Emeralds da increased Ailment Magnitude (antes Critical Hit Chance for Attacks). tramo:bd04dda359a9
- Growing Peril (solo por unción): 1% increased Chaos Damage over Time por Capped Chaos Resistance (antes por Volatility, que desaparece). tramo:7ae737195253
- Arreglado: Agonising Calamity no daba su increased Chaos Damage con Herald of Plague activo. tramo:6922894a9a51
- Quatl's Molt gana la skill Serpent Bearer, que al acabar el sprint suelta Venom y aplica Necrotic Poison alrededor (las piezas viejas no reciben la skill). tramo:457a62f68fea

### Pathfinder (ascendencia)

- Running Assault: 40% less Movement Speed Penalty al usar skills en movimiento (antes 30%). tramo:62971c8dac65
- Sustainable Practices: el 60% del Evasion Rating cuenta como Elemental Damage reduction (antes 50%). tramo:aa78d77d19a2

### Flasks y Charms (lo que vive Pathfinder)

- Intención declarada: que invertir en Flasks sostenga de verdad en jefes. tramo:153e759d88a4
- 35 pasivas nuevas de Flask en la zona de Huntress y Ranger. tramo:c552cc2fb4f7
- Las pasivas de Flask que daban bonus "durante el efecto" los dan ahora durante un tiempo fijo, así que ya no se pierden al llenarte. tramo:c3eebbe536a1
- Pasivas de Life Recovery from Flasks: x2 aprox. (20%, antes 10%). tramo:951c91b99701
- Pasivas de Mana Flask Recovery Rate: x2,5 aprox. (25%, antes 10%). tramo:684c9f72eb25
- Pasivas de Flask charges por segundo: x2,5 aprox. (0,25, antes 0,1). tramo:78af8909e596
- Alchemist's Boon: baja a Tier 4 (antes 14) y da 0,40-0,67 Flask Charges por segundo (antes 0,22-0,23). tramo:ccc77cf5535d
- Cinturones: nuevo prefijo de hasta +0,56-0,62 Flask Charges por segundo. tramo:febbea93cf64
- Fine Belt: implícito de 0,25-0,33 Flask Charges por segundo (antes 0,17). tramo:d01b9cd8fdec
- Rawhide Belt: 30-40% increased Life recovery from Flasks (antes 20-30%). tramo:2f7f1de9bc18
- Linen Belt: 30-40% increased Mana recovery from Flasks (antes 20-30%). tramo:034aa0544b4c
- Máximo de 6 Charm Slots (antes 3). tramo:a678bcc67135

## Te empeora

- Herald of Plague: propaga todos los Poisons normales del muerto (antes solo el más fuerte), pero cada uno a un único enemigo. Menos limpieza en área. tramo:1342a543ab9f
- Contagion: cada Poison del muerto pasa a un solo enemigo en rango, no a todos. tramo:0b197270ee57
- Corrosion: rompe Armour por el 30% del Poison Damage (antes 80%). tramo:48b4b151af76
- Arakaali's Lust: arreglado el tope; ahora es 40% more de verdad y no 40 Poisons. tramo:bbd426e2831e
- Swift Alloy ya no da Flask Charges por segundo en cinturón. tramo:5e830a74767c
- Implícitos de cinturón: +1-2 Charm Slots (antes +1-3). tramo:a74b7e4c6c68

## Según la skill con la que envenenes

- Poisonburst Arrow: Poison de 4 segundos (antes 3). tramo:a5ad39789491
- Gas Arrow: la nube aplica Necrotic Poison; explosión 307-876% (antes 147-281%) y nube 273-779% (antes 115-218%). tramo:3332444112e0
- Gas Clouds en general: un solo Necrotic Poison mientras el objetivo esté dentro; ya no apilan Poisons nuevos ni se suman varias nubes. tramo:45490975eb51
- Las nubes de Poison ya no detonan al tocar un enemigo Ignited. tramo:1d9eded702c8
- Arreglado: nubes de gas solapadas que explotaban a la vez podían golpear varias veces al mismo objetivo. tramo:42d34be83791
- Gas Grenade: radio fijo de 1,8 m, hasta 6 cargas de cooldown a nivel 20 (antes 3), explosión 261-735% y nube 232-779% (antes 218-612% ambas). tramo:89cbc8b1723e
- Pustules (Toxic Domain y Poison Spores): ya no predicen el daño del Poison al aplicarlo; crecen con el daño que el Poison hace de verdad y quedan sujetas al máximo de Poisons, que antes se saltaban. tramo:ac23743a0e0f
- Toxic Growth: 4 Pustules (antes 5) con límite 12 (antes 5), maná 16-64 (antes 24-98), explosión 45-93% (antes 46-100%), calidad 0-20% more magnitude of Poisons. tramo:a3829e43cbb1
- Toxic Domain: explosión de Pustule 89-138% (antes 84-119%) y más regeneración dentro del dominio. tramo:25c23b410dc8
- Toxic Domain: las skills de Plant salen overgrown si se usan dentro de Toxic Bloom. tramo:551f97c9df79
- Poison Spores: explosión 38-110% (antes 38-119%) y cooldown de 1 segundo (antes 0,1). tramo:5260eacd30bb
- Vine Arrow: las vines duran 12 segundos (antes 8) y el daño extra por envenenar la planta sube del 50% al 67% del Poison DPS a nivel 20. tramo:bb5c5d2fb1d0
- Si llevas Impale: extraerlo de un objetivo Poisoned provoca una explosión de daño físico no escalable igual al daño guardado, en 1,5 m. tramo:b570cfa991e9
- Si vas con lanza: Splinter of Lorrata hace tu Poison Necrotic en vez de dejarlo apilar sin límite. tramo:feca866899c5
- Si vas con arco: Damage with Bow Skills en quivers baja a 41-45% en T1 (antes 51-58%). tramo:9c0f8b7e6e3c

## Fuera, y por qué

- Las Concoctions que tocan las notas son Shattering, Fulminating, Explosive y Bleeding; ninguna es de Poison, así que no entran.
- First Sting es de Oracle, no de Pathfinder.
- Spirit Of The Serpent (50% increased Magnitude of Poison) sale de Rite of the Passage; no lo cuento porque no es de esta ascendencia.

## Entidades nombradas

entidad:e00014 Pathfinder -> uso tramo:62971c8dac65
entidad:e00361 Fine Belt -> uso tramo:d01b9cd8fdec
entidad:e00572 Linen Belt -> uso tramo:034aa0544b4c
entidad:e00718 Rawhide Belt -> uso tramo:2f7f1de9bc18
entidad:e01691 Toxic Quiver -> uso tramo:2a1080b9ac7f
entidad:e01798 Huntress -> uso tramo:c552cc2fb4f7
entidad:e01801 Ranger -> uso tramo:c552cc2fb4f7
entidad:e01809 Ailment -> uso tramo:8fa3df4495ca
entidad:e01816 Armour -> uso tramo:48b4b151af76
entidad:e01817 Attack -> uso tramo:3332444112e0
entidad:e01829 Chaos -> uso tramo:05144e0953d3
entidad:e01830 Charges -> uso tramo:5e830a74767c
entidad:e01831 Charm -> uso tramo:a678bcc67135
entidad:e01844 Critical Hit -> no me sirve
entidad:e01852 Duration -> uso tramo:7038a4a7c809
entidad:e01859 Evaded -> uso tramo:aa78d77d19a2
entidad:e01863 Flask -> uso tramo:034aa0544b4c
entidad:e01871 Hit -> uso tramo:2a1080b9ac7f
entidad:e01891 Magnitude -> uso tramo:2a1080b9ac7f
entidad:e01899 Necrotic Poison -> uso tramo:3332444112e0
entidad:e01907 Poison -> uso tramo:0b197270ee57
entidad:e01918 Resistance -> uso tramo:7ae737195253
entidad:e01950 Element -> uso tramo:aa78d77d19a2
entidad:e01954 Volatility -> uso tramo:7ae737195253
entidad:e01981 Agonising Calamity -> uso tramo:6922894a9a51
entidad:e02452 Growing Peril -> uso tramo:7ae737195253
entidad:e02859 Running Assault -> uso tramo:62971c8dac65
entidad:e03013 Sustainable Practices -> uso tramo:aa78d77d19a2
entidad:e03276 Idol of Thruldana -> uso tramo:7038a4a7c809
entidad:e03491 Alchemist's Boon -> uso tramo:ccc77cf5535d
entidad:e03564 Contagion -> uso tramo:0b197270ee57
entidad:e03579 Despair -> uso tramo:bd04dda359a9
entidad:e03660 Gas Arrow -> uso tramo:3332444112e0
entidad:e03683 Herald of Plague -> uso tramo:1342a543ab9f
entidad:e03764 Plague Bearer -> uso tramo:ac33ef4a7315
entidad:e03767 Poisonburst Arrow -> uso tramo:a5ad39789491
entidad:e03970 Arakaali's Lust -> uso tramo:bbd426e2831e
entidad:e04046 Chaos Attunement -> uso tramo:d005ee9ee747
entidad:e04392 Poison I -> uso tramo:023ce795369e
entidad:e04529 Swift Affliction I -> uso tramo:8fa3df4495ca
entidad:e04591 Withering Touch -> uso tramo:cd63b842c0b1
entidad:e04807 Icefang's Orbit -> uso tramo:380bd5816a33
entidad:e04897 Quatl's Molt -> uso tramo:457a62f68fea
entidad:e05121 Life Recovery -> uso tramo:2f7f1de9bc18
entidad:e05125 Movement Speed -> uso tramo:62971c8dac65
entidad:e05128 Sprinting -> uso tramo:457a62f68fea
entidad:e05132 Withered -> uso tramo:c6744c453f5d
entidad:e00013 Oracle -> no me sirve
entidad:e01823 Bow -> uso tramo:9c0f8b7e6e3c
entidad:e01872 Ignite -> no me sirve
entidad:e01875 Impale -> uso tramo:b570cfa991e9
entidad:e01933 Spirit -> no me sirve
entidad:e02380 First Sting -> no me sirve
entidad:e03661 Gas Grenade -> uso tramo:89cbc8b1723e
entidad:e03896 Toxic Domain -> uso tramo:25c23b410dc8
entidad:e03897 Toxic Growth -> uso tramo:a3829e43cbb1
entidad:e03908 Vine Arrow -> uso tramo:bb5c5d2fb1d0
entidad:e04395 Poison Spores -> uso tramo:5260eacd30bb
entidad:e04966 Splinter of Lorrata -> uso tramo:feca866899c5
entidad:e05105 Bleeding -> uso tramo:1782c502acf0
entidad:e05110 Cooldown -> uso tramo:5260eacd30bb
entidad:e04089 Corrosion -> uso tramo:48b4b151af76

Sesión: sea697ef1
