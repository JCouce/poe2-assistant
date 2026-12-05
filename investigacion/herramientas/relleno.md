# Set de relleno estándar para builds de prueba (PoB PoE2)

Piezas raras corrientes: vida, resistencias y una defensa local; velocidad de movimiento en las botas. Sin mods de daño, sin atributos, sin runas, sin calidad.
Todos los mods son tiers reales de `Data/ModItem.lua` con nivel de objeto <= 60 (vida T8 100-119 -> 110; resistencia T5 26-30 -> 28; % defensa T5 68-79 -> 74; defensa plana T7; velocidad T4 25%).
Bases: las de nivel 65 de cada defensa. Cinturón, amuleto y anillos son comunes a las tres variantes; cambian casco, pechera, guantes y botas.
Huecos para `pob_create`: `Helmet`, `Body Armour`, `Gloves`, `Boots`, `Belt`, `Amulet`, `Ring 1`, `Ring 2`.

## Medido (servidor MCP real, `pob_create`, nivel 90, sin árbol, sin ascendencia, sin gemas; config por defecto de PoB: enemyIsBoss=Pinnacle, enemigo nivel 82)

| Build | Vida | ES | EHP | Golpe máx. físico | Golpe máx. fuego/frío/rayo | Golpe máx. caos | Armadura / Evasión | Res. elem. | Caos |
|---|---|---|---|---|---|---|---|---|---|
| Warrior sin equipo | 1.203 | 0 | 884 | 1.203 | 802 | 1.203 | 0 / 7 | -50% | 0% |
| Warrior + armour | 2.122 | 0 | 5.099 | 2.451 | 7.579 | 3.479 | 3.813 / 7 | 75% (sobran 16) | 39% |
| Ranger + evasion | 2.105 | 0 | 6.022 | 2.105 | 7.518 | 3.451 | 0 / 3.342 | 75% (sobran 16) | 39% |
| Sorceress + es | 2.105 | 1.120 | 6.211 | 3.225 | 11.518 | 4.369 | 0 / 7 | 75% (sobran 16) | 39% |

Sobre Monk (clase ajena a las tres defensas) salen los mismos números (5.058 / 6.022 / 6.211 de EHP): PoB avisa del requisito sin cumplir pero NO desactiva la pieza.
Requisitos de atributo: 121 del atributo de la variante (pechera); casco 91, botas 86, guantes 80. Joyería: ninguno. Un personaje sin árbol tiene 7-15, así que `pob_create` devuelve el aviso "You do not meet the Strength requirement of Filler Body" (solo el mayor).
Margen de resistencias: +141% por elemento contra una penalización de -50%; quitando la pechera (28 fuego + 28 frío) fuego y frío bajan a 63%: quien sustituya la pechera tiene que reponer esas dos.

## Variante armour

### Helmet
```
Rarity: RARE
Filler Helmet
Guardian Greathelm
Item Level: 75
Implicits: 0
+110 to maximum Life
+175 to Armour
74% increased Armour
+28% to Fire Resistance
+28% to Lightning Resistance
```

### Body Armour
```
Rarity: RARE
Filler Body
Soldier Cuirass
Item Level: 75
Implicits: 0
+110 to maximum Life
+175 to Armour
74% increased Armour
+28% to Fire Resistance
+28% to Cold Resistance
```

### Gloves
```
Rarity: RARE
Filler Gloves
Grand Mitts
Item Level: 75
Implicits: 0
+110 to maximum Life
+175 to Armour
74% increased Armour
+28% to Fire Resistance
+28% to Lightning Resistance
```

### Boots
```
Rarity: RARE
Filler Boots
Bulwark Greaves
Item Level: 75
Implicits: 0
25% increased Movement Speed
+110 to maximum Life
74% increased Armour
+28% to Cold Resistance
+28% to Lightning Resistance
```

### Belt
```
Rarity: RARE
Filler Belt
Heavy Belt
Item Level: 75
Implicits: 2
25% increased Stun Threshold
Has 2 Charm Slots
+110 to maximum Life
+28% to Fire Resistance
+28% to Cold Resistance
```

### Amulet
```
Rarity: RARE
Filler Amulet
Bloodstone Amulet
Item Level: 75
Implicits: 1
+35 to maximum Life
+110 to maximum Life
+13% to all Elemental Resistances
+13% to Chaos Resistance
```

### Ring 1
```
Rarity: RARE
Filler Ring One
Prismatic Ring
Item Level: 75
Implicits: 1
+8% to all Elemental Resistances
+90 to maximum Life
+28% to Cold Resistance
+13% to Chaos Resistance
```

### Ring 2
```
Rarity: RARE
Filler Ring Two
Prismatic Ring
Item Level: 75
Implicits: 1
+8% to all Elemental Resistances
+90 to maximum Life
+28% to Lightning Resistance
+13% to Chaos Resistance
```

## Variante evasion

### Helmet
```
Rarity: RARE
Filler Helmet
Woven Cap
Item Level: 75
Implicits: 0
+110 to maximum Life
+160 to Evasion Rating
74% increased Evasion Rating
+28% to Fire Resistance
+28% to Lightning Resistance
```

### Body Armour
```
Rarity: RARE
Filler Body
Exquisite Vest
Item Level: 75
Implicits: 0
+110 to maximum Life
+160 to Evasion Rating
74% increased Evasion Rating
+28% to Fire Resistance
+28% to Cold Resistance
```

### Gloves
```
Rarity: RARE
Filler Gloves
Stalking Bracers
Item Level: 75
Implicits: 0
+110 to maximum Life
+160 to Evasion Rating
74% increased Evasion Rating
+28% to Fire Resistance
+28% to Lightning Resistance
```

### Boots
```
Rarity: RARE
Filler Boots
Cinched Boots
Item Level: 75
Implicits: 0
25% increased Movement Speed
+110 to maximum Life
74% increased Evasion Rating
+28% to Cold Resistance
+28% to Lightning Resistance
```

### Belt
```
Rarity: RARE
Filler Belt
Heavy Belt
Item Level: 75
Implicits: 2
25% increased Stun Threshold
Has 2 Charm Slots
+110 to maximum Life
+28% to Fire Resistance
+28% to Cold Resistance
```

### Amulet
```
Rarity: RARE
Filler Amulet
Bloodstone Amulet
Item Level: 75
Implicits: 1
+35 to maximum Life
+110 to maximum Life
+13% to all Elemental Resistances
+13% to Chaos Resistance
```

### Ring 1
```
Rarity: RARE
Filler Ring One
Prismatic Ring
Item Level: 75
Implicits: 1
+8% to all Elemental Resistances
+90 to maximum Life
+28% to Cold Resistance
+13% to Chaos Resistance
```

### Ring 2
```
Rarity: RARE
Filler Ring Two
Prismatic Ring
Item Level: 75
Implicits: 1
+8% to all Elemental Resistances
+90 to maximum Life
+28% to Lightning Resistance
+13% to Chaos Resistance
```

## Variante es

### Helmet
```
Rarity: RARE
Filler Helmet
Magus Tiara
Item Level: 75
Implicits: 0
+110 to maximum Life
+54 to maximum Energy Shield
74% increased Energy Shield
+28% to Fire Resistance
+28% to Lightning Resistance
```

### Body Armour
```
Rarity: RARE
Filler Body
Vile Robe
Item Level: 75
Implicits: 0
+110 to maximum Life
+54 to maximum Energy Shield
74% increased Energy Shield
+28% to Fire Resistance
+28% to Cold Resistance
```

### Gloves
```
Rarity: RARE
Filler Gloves
Adorned Gloves
Item Level: 75
Implicits: 0
+110 to maximum Life
+54 to maximum Energy Shield
74% increased Energy Shield
+28% to Fire Resistance
+28% to Lightning Resistance
```

### Boots
```
Rarity: RARE
Filler Boots
Bound Sandals
Item Level: 75
Implicits: 0
25% increased Movement Speed
+110 to maximum Life
74% increased Energy Shield
+28% to Cold Resistance
+28% to Lightning Resistance
```

### Belt
```
Rarity: RARE
Filler Belt
Heavy Belt
Item Level: 75
Implicits: 2
25% increased Stun Threshold
Has 2 Charm Slots
+110 to maximum Life
+28% to Fire Resistance
+28% to Cold Resistance
```

### Amulet
```
Rarity: RARE
Filler Amulet
Bloodstone Amulet
Item Level: 75
Implicits: 1
+35 to maximum Life
+110 to maximum Life
+13% to all Elemental Resistances
+13% to Chaos Resistance
```

### Ring 1
```
Rarity: RARE
Filler Ring One
Prismatic Ring
Item Level: 75
Implicits: 1
+8% to all Elemental Resistances
+90 to maximum Life
+28% to Cold Resistance
+13% to Chaos Resistance
```

### Ring 2
```
Rarity: RARE
Filler Ring Two
Prismatic Ring
Item Level: 75
Implicits: 1
+8% to all Elemental Resistances
+90 to maximum Life
+28% to Lightning Resistance
+13% to Chaos Resistance
```

