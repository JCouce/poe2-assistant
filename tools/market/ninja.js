// Precios de poe.ninja (PoE2). Se inyecta con Claude in Chrome (javascript_tool) en una
// pestaña de https://poe.ninja/poe2/... (Cloudflare bloquea otros clientes). Define window.poeNinja.
//
// Uso:
//   const n = window.poeNinja;
//   JSON.stringify(await n.prices(['Perfidy', 'Perfect Iron Rune', 'Idol of Greust']))
(() => {
  const EXCHANGE = ['Currency', 'Runes', 'SoulCores', 'Idols', 'Essences', 'Omens', 'Fragments', 'LineageSupportGems', 'Expedition', 'Ritual', 'Delirium', 'Breach', 'Abyss', 'UncutGems'];
  const UNIQUES = ['UniqueArmours', 'UniqueWeapons', 'UniqueAccessories', 'UniqueFlasks', 'UniqueCharms', 'UniqueJewels'];
  const cache = {};

  const poeNinja = {
    league: 'Forbidden Rites',

    async exchange(type) {
      const key = `x:${type}`;
      if (!cache[key]) {
        const r = await (await fetch(`/poe2/api/economy/exchange/current/overview?league=${encodeURIComponent(poeNinja.league)}&type=${type}`)).json();
        const byId = Object.fromEntries((r.lines || []).map((l) => [l.id, l]));
        cache[key] = (r.items || []).map((i) => ({ name: i.name, type, div: byId[i.id]?.primaryValue ?? null }));
      }
      return cache[key];
    },

    async uniques(type) {
      const key = `u:${type}`;
      if (!cache[key]) {
        const r = await (await fetch(`/poe2/api/economy/stash/current/item/overview?league=${encodeURIComponent(poeNinja.league)}&type=${type}`)).json();
        cache[key] = (r.lines || []).map((l) => ({ name: l.name, base: l.baseType, type, div: l.primaryValue, listings: l.listingCount }));
      }
      return cache[key];
    },

    /** Exalts por divine. */
    async exaltsPerDivine() {
      const ex = (await poeNinja.exchange('Currency')).find((c) => c.name === 'Exalted Orb');
      return ex?.div ? Math.round(1 / ex.div) : null;
    },

    /**
     * Precio en div de cada nombre (únicos y cosas de intercambio). Para únicos con varias
     * líneas (bases Runemastered, etc.) devuelve todas, ordenadas por número de anuncios.
     * Ignora lo que no encuentra y lo dice en `missing`.
     */
    async prices(names) {
      const want = new Set(names);
      const found = [];
      for (const t of EXCHANGE) { try { found.push(...(await poeNinja.exchange(t)).filter((x) => want.has(x.name))); } catch { /* tipo inexistente en esta liga */ } }
      for (const t of UNIQUES) { try { found.push(...(await poeNinja.uniques(t)).filter((x) => want.has(x.name))); } catch { /* idem */ } }
      found.sort((a, b) => (b.listings ?? 0) - (a.listings ?? 0));
      return { exaltsPerDivine: await poeNinja.exaltsPerDivine(), items: found, missing: names.filter((n) => !found.some((f) => f.name === n)) };
    },
  };

  window.poeNinja = poeNinja;
  return 'poeNinja listo (liga: ' + poeNinja.league + ')';
})();
