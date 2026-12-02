// Librería para el trade oficial de PoE2. Se inyecta con Claude in Chrome
// (javascript_tool) en una pestaña de https://www.pathofexile.com/trade2/...
// con sesión iniciada por Javier. Define window.poeTrade.
//
// Uso típico (una llamada a javascript_tool):
//   const t = window.poeTrade;
//   const q = t.query({ category: 'armour.chest', stats: [t.any('Avoid Fire Damage', 25)], priceMax: [10, 'chaos'] });
//   const r = await t.search(q, { fetch: 10 });
//   JSON.stringify({ id: r.id, total: r.total, url: r.url, items: r.items.map(t.line) })
//
// Solo busca y lee. Nunca compra, oferta ni contacta.
(() => {
  const LEAGUE_DEFAULT = 'Forbidden Rites';
  const DOMAINS = ['explicit', 'implicit', 'fractured', 'desecrated', 'crafted', 'enchant', 'rune'];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clean = (x) => String(x ?? '').replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$2').replace(/\[([^\]]+)\]/g, '$1');
  let lastCall = 0;
  let statsCache = null;

  async function throttled(url, init) {
    // El trade corta tras 5-6 llamadas seguidas: separación mínima y un reintento tras la espera que pida.
    const gap = 2500 - (Date.now() - lastCall);
    if (gap > 0) await wait(gap);
    for (let attempt = 0; attempt < 2; attempt++) {
      lastCall = Date.now();
      const res = await fetch(url, init);
      if (res.status !== 429) {
        const body = await res.json();
        if (body?.error) throw new Error(`trade: ${JSON.stringify(body.error)}`);
        return body;
      }
      const retry = Number(res.headers.get('Retry-After') || 60);
      await wait(Math.min(retry, 90) * 1000);
    }
    throw new Error('trade: rate limit tras reintentar; espera un minuto');
  }

  const poeTrade = {
    league: LEAGUE_DEFAULT,
    clean,

    /** Todas las stats del trade (cacheadas en la pestaña). */
    async stats() {
      if (!statsCache) {
        const sj = await (await fetch('/api/trade2/data/stats')).json();
        statsCache = sj.result.flatMap((g) => g.entries.map((e) => ({ id: e.id, text: e.text, group: g.label })));
      }
      return statsCache;
    },

    /** Stats cuyo texto encaja con `re` (RegExp o texto), opcionalmente de un dominio. */
    async find(re, domain) {
      const rx = re instanceof RegExp ? re : new RegExp(re.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      // "Bonded: ..." es otra stat (la línea apagada de runas e idols): solo si se pide explícitamente.
      return (await poeTrade.stats()).filter((s) => rx.test(s.text) && (!domain || s.id.startsWith(`${domain}.`)) && (!/^Bonded:/.test(s.text) || /Bonded/i.test(String(re))));
    },

    /**
     * Grupo `count` que acepta el mod en cualquier dominio (explícito, fracturado, desecrated...).
     * `text` es un trozo del texto del mod; `min`/`max` opcionales. Se resuelve al buscar.
     */
    any(text, min, max) {
      return { __any: text, min, max };
    },

    /** Filtro de un id concreto (y min/max), para grupos `and`. */
    stat(id, min, max) {
      return { id, value: { ...(min !== undefined && { min }), ...(max !== undefined && { max }) } };
    },

    /**
     * Construye la query. opts: category ('armour.chest'...), rarity ('rare'|'unique'|...), name, type,
     * stats: [poeTrade.any(...) | poeTrade.stat(...)], weight: [{ id|text, weight }], weightMin,
     * armourMin, evasionMin, esMin, priceMax: [n, 'chaos'|'divine'|'exalted'], status (default securable).
     */
    query(opts = {}) {
      const filters = {};
      const type = {};
      if (opts.category) type.category = { option: opts.category };
      if (opts.rarity) type.rarity = { option: opts.rarity };
      if (Object.keys(type).length) filters.type_filters = { filters: type };
      const eq = {};
      if (opts.armourMin) eq.ar = { min: opts.armourMin };
      if (opts.evasionMin) eq.ev = { min: opts.evasionMin };
      if (opts.esMin) eq.es = { min: opts.esMin };
      if (Object.keys(eq).length) filters.equipment_filters = { filters: eq };
      if (opts.priceMax) filters.trade_filters = { filters: { price: { option: opts.priceMax[1], max: opts.priceMax[0] } } };
      const q = { query: { status: { option: opts.status || 'securable' }, stats: [], filters }, sort: opts.sort || (opts.weight ? { 'statgroup.0': 'desc' } : { price: 'asc' }) };
      if (opts.name) q.query.name = opts.name;
      if (opts.type) q.query.type = opts.type;
      q.__stats = opts.stats || [];
      q.__weight = opts.weight || null;
      q.__weightMin = opts.weightMin;
      return q;
    },

    async resolve(q) {
      const out = JSON.parse(JSON.stringify(q));
      const and = [];
      for (const s of q.__stats) {
        if (s.__any) {
          const ids = [...new Set((await poeTrade.find(s.__any)).filter((x) => DOMAINS.includes(x.id.split('.')[0])).map((x) => x.id))];
          if (!ids.length) throw new Error(`no hay stat que encaje con "${s.__any}"`);
          const value = { ...(s.min !== undefined && { min: s.min }), ...(s.max !== undefined && { max: s.max }) };
          out.query.stats.push({ type: 'count', value: { min: 1 }, filters: ids.map((id) => ({ id, value })) });
        } else and.push(s);
      }
      if (and.length) out.query.stats.push({ type: 'and', filters: and });
      if (q.__weight) {
        const wf = [];
        for (const w of q.__weight) {
          const ids = w.id ? [w.id] : (await poeTrade.find(w.text)).filter((x) => DOMAINS.includes(x.id.split('.')[0])).map((x) => x.id);
          for (const id of ids) wf.push({ id, value: { weight: w.weight } });
        }
        out.query.stats.push({ type: 'weight', value: { min: q.__weightMin ?? 1 }, filters: wf });
      }
      if (!out.query.stats.length) out.query.stats.push({ type: 'and', filters: [] });
      delete out.__stats; delete out.__weight; delete out.__weightMin;
      return out;
    },

    /** Busca y trae los primeros `fetch` anuncios (de 10 en 10). Devuelve { id, total, url, items }. */
    async search(q, { fetch: n = 10 } = {}) {
      const body = await poeTrade.resolve(q);
      const league = encodeURIComponent(poeTrade.league);
      const s = await throttled(`/api/trade2/search/poe2/${league}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const items = [];
      const ids = (s.result || []).slice(0, n);
      for (let i = 0; i < ids.length; i += 10) {
        const f = await throttled(`/api/trade2/fetch/${ids.slice(i, i + 10).join(',')}?query=${s.id}`);
        items.push(...(f.result || []).map(poeTrade.summarize));
      }
      return { id: s.id, total: s.total, url: `https://www.pathofexile.com/trade2/search/poe2/${league}/${s.id}`, items };
    },

    /** Resumen de un anuncio, con texto de objeto listo para pob_measure (op equip). */
    summarize(x) {
      const it = x.item;
      const mods = (k) => (it[k] || []).map((m) => clean(typeof m === 'string' ? m : m.description));
      const prop = (re) => (it.properties || []).find((p) => re.test(clean(p.name)))?.values?.[0]?.[0];
      const req = (it.requirements || []).find((r) => /Level/.test(clean(r.name)))?.values?.[0]?.[0];
      const runes = (it.socketedItems || []).map((s) => s.typeLine);
      const implicit = mods('implicitMods');
      const explicit = [...mods('explicitMods'), ...mods('fracturedMods'), ...mods('desecratedMods'), ...mods('craftedMods')];
      const quality = Number(String(prop(/^Quality/) || '0').replace(/[^\d]/g, '')) || 0;
      const sockets = (it.sockets || []).length;
      const pobText = [
        `Rarity: ${String(it.rarity || 'Rare').toUpperCase()}`,
        ...(it.name ? [clean(it.name)] : []),
        clean(it.typeLine),
        `Item Level: ${it.ilvl ?? 1}`,
        `Quality: ${quality}`,
        ...(sockets ? [`Sockets: ${Array(sockets).fill('S').join(' ')}`, ...runes.map((r) => `Rune: ${r}`)] : []),
        `Implicits: ${implicit.length}`, ...implicit, ...explicit,
        ...(it.corrupted ? ['Corrupted'] : []),
      ].join('\n');
      return {
        price: x.listing?.price ? `${x.listing.price.amount} ${x.listing.price.currency}` : '-',
        name: clean(it.name), base: clean(it.typeLine), rarity: it.rarity, ilvl: it.ilvl, levelReq: req,
        quality, sockets, runes, corrupted: !!it.corrupted,
        armour: prop(/^Armour/), evasion: prop(/^Evasion/), energyShield: prop(/^Energy Shield/),
        implicit, explicit, pobText,
      };
    },

    /** Una línea legible por anuncio. */
    line(s) {
      return `${s.price} | ${[s.name, s.base].filter(Boolean).join(' ')} | nivel ${s.levelReq ?? '?'} | Q${s.quality} | huecos ${s.sockets}${s.runes.length ? ` (${s.runes.join('+')})` : ''}${s.corrupted ? ' | CORRUPTO' : ''} | ${[...s.implicit, ...s.explicit].join(' ; ')}`;
    },
  };

  window.poeTrade = poeTrade;
  return 'poeTrade listo (liga: ' + poeTrade.league + ')';
})();
