// Ideas de build: plano de derivación (lo que cambia → el razonamiento → la conclusión) y veredicto de Javier.
// Lee /data/ideas.json (build-ideas.mjs) y guarda cada veredicto con POST /data/veredictos.

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const status = $('#status');
const VEREDICTOS = [['interesante', 'Interesante', '1'], ['semilla', 'Semilla', '2'], ['descartada', 'Descartada', '3']];
const TIPO = { skill: 'skill', soporte: 'soporte', unico: 'único', regla: 'regla', arbol: 'árbol', ascendencia: 'ascendencia', runa: 'runa', base: 'base', mod: 'mod', moneda: 'moneda', agregado: 'recuento', 'calidad-gemling': 'calidad (Gemling)' };

let data, g, lista = [], idx = 0;
const redaccion = new Map(); // key de idea -> índice de versión
let fuenteSel = null;

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'data') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}

const sinEspacios = (s) => String(s).replace(/\s+/g, '');
const nombreCarta = (c) => c.nombre ?? `Línea ${c.lineas[0]}`;
const verDe = (idea) => data.veredictos[`${g.id}/${idea.key}`] ?? null;
const version = (idea) => idea.versiones[redaccion.get(idea.key) ?? 0];
const EFECTOS = [['buff', 'Buffs'], ['nerf', 'Nerfs'], ['mixto', 'Mixtas']];
// Las entregas viejas traían `signo`; se lee como efecto.
const efecto = (v) => v.efecto ?? { abre: 'buff', cierra: 'nerf', cambia: 'mixto' }[v.signo] ?? 'mixto';
const efectoIdea = (idea) => efecto(idea.versiones[0]);
const SENTIDO = { 'a favor': 'favor', 'en contra': 'contra', neutro: 'neutro' };
let fEfecto = '';

/** Parte el apoyo de un paso en fichas: carta, línea, llamada a una tool, deducción u otra cosa. */
function fichas(apoyo) {
  const out = [];
  for (const parte of String(apoyo ?? '').split(/;\s*/)) {
    if (/^(pob_|search_|list_|lua_)/.test(parte.trim())) { out.push({ t: 'tool', txt: parte.trim() }); continue; }
    for (let tok of parte.split(/,\s*|\s+y\s+/)) {
      tok = tok.trim();
      if (!tok) continue;
      const sinPar = tok.replace(/\s*\(.*\)\s*$/, '');
      const carta = g.cartas.find((c) => c.id === sinPar || c.id === tok);
      const linea = /^L(\d+)$/.exec(sinPar);
      if (carta) out.push({ t: 'carta', carta });
      else if (linea) out.push({ t: 'linea', n: +linea[1] });
      else if (/^deducci[oó]n/i.test(tok)) out.push({ t: 'ded', txt: tok });
      else out.push({ t: 'otro', txt: tok });
    }
  }
  return out;
}

function llamada(quien, txt) {
  const reg = g.llamadas[quien] ?? [];
  const k = sinEspacios(txt);
  const exacta = reg.find((r) => r.k === k);
  if (exacta) return exacta;
  const tool = /^[\w]+/.exec(txt)?.[0];
  const valor = /"([^"]{3,})"\s*}/.exec(txt)?.[1];
  return reg.find((r) => r.tool === tool && valor && r.k.includes(`"${sinEspacios(valor)}"`)) ?? null;
}

function conWas(texto) {
  return texto.split(/(\bwas [^.,;:)]+)/).map((t, i) => (i % 2 ? h('span', { class: 'was' }, t) : t));
}

function mostrarFuente(sel) {
  fuenteSel = sel;
  const caja = $('.fuente');
  if (!caja) return;
  const t = $('.fuente__t', caja), c = $('.fuente__c', caja);
  c.classList.remove('mono');
  if (!sel) { t.textContent = 'Fuente'; c.textContent = 'Pincha una línea, una carta o una consulta para ver aquí de dónde sale.'; return; }
  if (sel.t === 'linea') {
    t.textContent = `Línea ${sel.n} del parche`;
    c.replaceChildren(...conWas(data.notas[sel.n] ?? 'No tengo el texto de esa línea.'));
  } else if (sel.t === 'carta') {
    t.textContent = `${nombreCarta(sel.carta)} · ${sel.carta.seccion}`;
    c.replaceChildren(...sel.carta.cambios.flatMap((x) => [h('span', { class: 'linea__n' }, `L${x.linea} `), ...conWas(x.texto), '\n']),
      sel.carta.pob_antes ? h('span', { class: 'muted' }, `\nAntes, en Path of Building: ${sel.carta.pob_antes.desc}`) : '');
  } else if (sel.t === 'tool') {
    const r = llamada(sel.quien, sel.txt);
    t.textContent = `Consulta a Path of Building (${sel.quien.toUpperCase()})`;
    c.classList.add('mono');
    c.textContent = r ? `${sel.txt}\n\n${r.error ? 'DIO ERROR\n' : ''}${r.dice}${r.dice.length >= 1800 ? '\n… (recortado)' : ''}` : `${sel.txt}\n\nEsta llamada no está en el registro de ${sel.quien.toUpperCase()}: no hay prueba de que se hiciera así.`;
  }
}

/* ---------- piezas ---------- */

function tarjetaCarta(c, aporta, i, sentido) {
  const s = SENTIDO[sentido];
  return h('article', { class: `carta${s ? ` carta--${s}` : ''}`, id: `carta-${i}`, data: { cid: c.id } },
    h('div', { class: 'carta__h' }, h('span', { class: 'carta__n' }, nombreCarta(c)), h('span', { class: 'carta__tipo' }, TIPO[c.tipo] ?? c.tipo),
      s && s !== 'neutro' ? h('span', { class: `pill sentido--${s}` }, sentido) : null,
      c.contenido !== 'completo' ? h('span', { class: 'pill warn' }, c.contenido === 'solo-nombre' ? 'sin texto' : 'solo recuento') : null),
    h('p', { class: 'carta__ap' }, aporta),
    c.cambios.map((x) => h('p', { class: 'linea' }, h('span', { class: 'linea__n' }, `L${x.linea}`), h('span', {}, conWas(x.texto)))),
    c.pob_antes ? h('details', {}, h('summary', {}, 'Cómo era antes'), h('p', { class: 'carta__antes' }, c.pob_antes.desc)) : null);
}

function tarjetaPrevia(p, quien, i) {
  const calls = String(p.llamada ?? '').split(/;\s*/).filter(Boolean);
  return h('article', { class: 'carta carta--previa', id: `previa-${i}`, data: { llamada: sinEspacios(p.llamada ?? '') } },
    h('div', { class: 'carta__h' }, h('span', { class: 'carta__n' }, p.nombre), h('span', { class: 'carta__tipo' }, 'ya existía')),
    h('p', { class: 'carta__ap' }, p.aporta),
    h('div', { class: 'apoyos' }, calls.map((txt) => h('button', { type: 'button', class: 'apoyo apoyo--tool', on: { click: () => mostrarFuente({ t: 'tool', txt, quien }) } }, txt))));
}

function plano(idea) {
  const v = version(idea);
  const cartas = v.cartas.map((k) => ({ ...k, carta: g.cartas.find((c) => c.id === k.id) })).filter((k) => k.carta);
  const cartasFuera = v.cartas.filter((k) => !g.cartas.some((c) => c.id === k.id));
  const previas = v.piezas_previas ?? [];
  const ver = verDe(idea);

  const zCartas = h('section', { class: 'zona zona--cartas', 'aria-labelledby': 'z1' },
    h('h3', { class: 'zona__t', id: 'z1' }, h('span', { class: 'zona__n' }, '1'), `Lo que cambia en el parche · ${cartas.length}`),
    h('p', { class: 'zona__ay' }, 'Los cambios del parche de los que sale la idea, cada uno con lo que pone.'),
    cartas.map((k, i) => tarjetaCarta(k.carta, k.aporta, i, k.sentido)),
    cartasFuera.map((k) => h('article', { class: 'carta' }, h('div', { class: 'carta__h' }, h('span', { class: 'carta__n' }, k.id), h('span', { class: 'pill warn' }, 'fuera de su lista')), h('p', { class: 'carta__ap' }, k.aporta))),
    previas.length ? h('h3', { class: 'zona__t zona__t--sub' }, `Y lo que ya existía en el juego · ${previas.length}`) : null,
    previas.map((p, i) => tarjetaPrevia(p, v.quien, i)));

  const pasos = v.pasos.map((p, i) => {
    const fs = fichas(p.apoyo);
    const soloDed = fs.length > 0 && fs.every((f) => f.t === 'ded');
    const ids = new Set();
    for (const f of fs) {
      if (f.t === 'carta') ids.add(f.carta.id);
      if (f.t === 'linea') { const c = cartas.find((k) => k.carta.lineas.includes(f.n)); if (c) ids.add(c.carta.id); }
    }
    const tools = fs.filter((f) => f.t === 'tool').map((f) => sinEspacios(f.txt));
    const de = (Array.isArray(p.de) ? p.de : []).filter((n) => Number.isInteger(n) && n >= 1 && n <= i);
    return h('li', { class: `paso${soloDed ? ' paso--ded' : ''}${i === v.pasos.length - 1 ? ' paso--fin' : ''}`, data: { cids: [...ids].join('|'), tools: tools.join('|'), de: de.join('|') } },
      h('p', { class: 'paso__t' }, i === v.pasos.length - 1 ? h('strong', { class: 'paso__fin' }, 'Conclusión. ') : null, p.texto),
      h('div', { class: 'apoyos' }, fs.map((f) => {
        if (f.t === 'carta') return h('button', { type: 'button', class: 'apoyo apoyo--carta', on: { click: () => mostrarFuente(f) } }, nombreCarta(f.carta));
        if (f.t === 'linea') return h('button', { type: 'button', class: 'apoyo apoyo--linea', on: { click: () => mostrarFuente(f) } }, `L${f.n}`);
        if (f.t === 'tool') return h('button', { type: 'button', class: 'apoyo apoyo--tool', on: { click: () => mostrarFuente({ ...f, quien: v.quien }) } }, f.txt);
        if (f.t === 'ded') return h('span', { class: 'apoyo apoyo--ded' }, de.length ? `sale de ${de.length === 1 ? 'el paso' : 'los pasos'} ${de.join(de.length === 2 ? ' y ' : ', ')}` : 'deducción de los pasos de encima');
        return h('span', { class: `apoyo apoyo--${f.t}` }, f.txt);
      })));
  });
  const zPasos = h('section', { class: 'zona zona--pasos', 'aria-labelledby': 'z2' },
    h('h3', { class: 'zona__t', id: 'z2' }, h('span', { class: 'zona__n' }, '2'), `Cómo se llega · ${v.pasos.length} pasos`),
    h('p', { class: 'zona__ay' }, 'Se lee de arriba abajo: cada paso se apoya en los de encima. Con borde entero, un hecho con su fuente; con borde a rayas, una deducción. El último es la conclusión.'),
    h('ol', { class: 'pasos' }, pasos));

  const motivo = h('input', { type: 'text', id: 'motivo', value: ver?.motivo ?? '', maxlength: '500', placeholder: 'Por qué (opcional)' });
  const okMsg = h('p', { class: 'veredicto__ok', role: 'status' });
  const guardar = (veredicto) => guardarVeredicto(idea, veredicto, motivo.value);
  motivo.addEventListener('change', () => guardar(verDe(idea)?.veredicto ?? null));
  const otras = idea.versiones.length > 1;
  const zFin = h('section', { class: 'zona zona--fin fin', 'aria-labelledby': 'z3' },
    h('h3', { class: 'zona__t', id: 'z3' }, h('span', { class: 'zona__n' }, '3'), 'Qué falta saber y qué decides'),
    v.depende_de
      ? h('div', { class: 'depende' }, h('p', { class: 'depende__t' }, 'Se cae si esto es falso'), h('p', {}, v.depende_de))
      : h('div', { class: 'depende depende--no' }, h('p', { class: 'depende__t' }, 'No cuelga de ninguna duda'), h('p', {}, 'Quien la escribió no encontró nada sin comprobar que la tumbe entera.')),
    h('div', { class: 'veredicto' },
      h('div', { class: 'veredicto__b', role: 'group', 'aria-label': 'Veredicto' },
        VEREDICTOS.map(([val, txt, tecla]) => h('button', { type: 'button', data: { v: val }, 'aria-pressed': String(ver?.veredicto === val), 'aria-keyshortcuts': tecla, on: { click: () => guardar(ver?.veredicto === val ? null : val) } }, txt))),
      h('label', { for: 'motivo' }, 'Motivo'), motivo, okMsg),
    v.sin_comprobar?.length ? h('div', {}, h('h4', { class: 'zona__t zona__t--sub' }, `Otras dudas · ${v.sin_comprobar.length}`), h('ul', { class: 'dudas' }, v.sin_comprobar.map((d) => h('li', {}, d)))) : null,
    v.como_se_comprueba ? h('div', {}, h('h4', { class: 'zona__t zona__t--sub' }, 'Cómo se comprueba'), h('p', { class: 'comprueba' }, v.como_se_comprueba)) : null,
    otras ? h('div', { class: 'redaccion', role: 'group', 'aria-label': 'Redacción' }, 'Redacción de',
      idea.versiones.map((x, i) => h('button', { type: 'button', 'aria-pressed': String(x === v), on: { click: () => { redaccion.set(idea.key, i); pintar(); } } }, `${x.quien.toUpperCase()} (${x.id})`))) : null);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'hilos');
  svg.setAttribute('aria-hidden', 'true');
  return h('div', { class: 'plano' }, svg, zCartas, zPasos, zFin);
}

/** Dibuja un hilo de cada carta al paso que se apoya en ella, y del último paso a la conclusión. */
function hilos() {
  const pl = $('.plano');
  const svg = $('.hilos', pl ?? document);
  if (!pl || !svg) return;
  svg.replaceChildren();
  if (getComputedStyle(svg).display === 'none') return;
  const base = pl.getBoundingClientRect();
  const punto = (el, lado) => { const r = el.getBoundingClientRect(); return [(lado === 'der' ? r.right : r.left) - base.left, r.top + Math.min(r.height / 2, 22) - base.top]; };
  const traza = (a, b, datos) => {
    const [x1, y1] = punto(a, 'der'), [x2, y2] = punto(b, 'izq');
    const m = (x1 + x2) / 2;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`);
    Object.assign(p.dataset, datos);
    svg.append(p);
  };
  const pasos = [...pl.querySelectorAll('.paso')];
  pasos.forEach((paso, i) => {
    for (const cid of paso.dataset.cids.split('|').filter(Boolean)) {
      const c = [...pl.querySelectorAll('.carta[data-cid]')].find((el) => el.dataset.cid === cid);
      if (c) traza(c, paso, { paso: i, de: c.id });
    }
    for (const t of paso.dataset.tools.split('|').filter(Boolean)) {
      const c = [...pl.querySelectorAll('.carta--previa')].find((el) => el.dataset.llamada.includes(t));
      if (c) traza(c, paso, { paso: i, de: c.id });
    }
    // de qué pasos sale una deducción: un arco por la derecha, de cada paso de origen a este
    for (const n of paso.dataset.de.split('|').filter(Boolean)) {
      const o = pasos[+n - 1];
      if (!o) continue;
      const a = o.getBoundingClientRect(), b = paso.getBoundingClientRect();
      const x = a.right - base.left, y1 = a.top + a.height / 2 - base.top, y2 = b.top + b.height / 2 - base.top;
      const fuera = 14 + 9 * (i - (+n - 1));
      const pth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pth.setAttribute('d', `M${x},${y1} C${x + fuera},${y1} ${x + fuera},${y2} ${x + 5},${y2}`);
      pth.setAttribute('class', 'arco');
      Object.assign(pth.dataset, { paso: i, origen: +n - 1 });
      svg.append(pth);
    }
  });
}

function resaltar(el, on) {
  const pl = $('.plano');
  if (!pl) return;
  pl.querySelectorAll('.on').forEach((x) => x.classList.remove('on'));
  if (!on || !el) return;
  const pasos = [...pl.querySelectorAll('.paso')];
  if (el.classList.contains('paso')) {
    const i = pasos.indexOf(el);
    el.classList.add('on');
    pl.querySelectorAll(`.hilos path[data-paso="${i}"]`).forEach((p) => { p.classList.add('on'); if (p.dataset.origen != null) pasos[+p.dataset.origen]?.classList.add('on'); else document.getElementById(p.dataset.de)?.classList.add('on'); });
    pl.querySelectorAll(`.hilos path[data-origen="${i}"]`).forEach((p) => { p.classList.add('on'); pasos[+p.dataset.paso]?.classList.add('on'); });
  } else if (el.classList.contains('carta') && el.id) {
    el.classList.add('on');
    pl.querySelectorAll('.hilos path').forEach((p) => { if (p.dataset.de === el.id) { p.classList.add('on'); pasos[+p.dataset.paso]?.classList.add('on'); } });
  }
}

function numeros(idea) {
  const v = version(idea);
  const filas = (v.numeros ?? []).map((n) => h('tr', {},
    h('th', { scope: 'row' }, n.que), h('td', { class: 'antes' }, n.antes ?? 'no se sabe'), h('td', { class: 'flecha', 'aria-hidden': 'true' }, '→'), h('td', { class: 'ahora' }, n.ahora ?? 'no se sabe'),
    h('td', {}, fichas(n.fuente).map((f) => (f.t === 'linea' ? h('button', { type: 'button', class: 'apoyo apoyo--linea', on: { click: () => mostrarFuente(f) } }, `L${f.n}`)
      : f.t === 'carta' ? h('button', { type: 'button', class: 'apoyo apoyo--carta', on: { click: () => mostrarFuente(f) } }, nombreCarta(f.carta))
        : f.t === 'tool' ? h('button', { type: 'button', class: 'apoyo apoyo--tool', on: { click: () => mostrarFuente({ ...f, quien: v.quien }) } }, f.txt)
          : h('span', { class: 'apoyo apoyo--otro' }, f.txt))))));
  return h('div', { class: 'bajo' },
    h('section', { class: 'block', 'aria-labelledby': 'nums' }, h('h3', { class: 'block__t', id: 'nums' }, `Los números de esta idea · ${filas.length}`),
      filas.length ? h('div', { class: 'scroll-x' }, h('table', { class: 'tabla' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Qué'), h('th', { scope: 'col' }, 'Antes'), h('th', { 'aria-hidden': 'true' }), h('th', { scope: 'col' }, 'Ahora'), h('th', { scope: 'col' }, 'De dónde sale'))), h('tbody', {}, filas)))
        : h('p', { class: 'muted' }, 'Esta idea no trae cifras.')),
    h('aside', { class: 'fuente', 'aria-live': 'polite' }, h('p', { class: 'fuente__t' }), h('p', { class: 'fuente__c' })));
}

function cuentas() {
  const n = (f) => g.ideas.filter(f).length;
  const ver = (x) => n((i) => verDe(i)?.veredicto === x);
  const c = (num, txt) => h('p', { class: 'cuenta' }, h('strong', {}, String(num)), h('span', {}, txt));
  return h('div', { class: 'cuentas' },
    c(g.ideas.length, `ideas de ${g.participantes.length} agentes`), c(n((i) => i.versiones.length > 1), 'vistas por más de uno'),
    c(n((i) => !verDe(i)?.veredicto), 'sin mirar'), c(ver('interesante'), 'interesantes'), c(ver('semilla'), 'semillas'), c(ver('descartada'), 'descartadas'),
    c(n((i) => i.versiones[0].depende_de), 'cuelgan de una duda'), c(g.cartas.length, 'cartas en la lista'), c(g.libro.filter((l) => l.desacuerdo).length, 'cartas en desacuerdo'));
}

function cabecera(idea) {
  const v = version(idea), ver = verDe(idea)?.veredicto;
  return h('header', { class: 'idea__h' },
    h('nav', { class: 'pasador', 'aria-label': 'Cambiar de idea' },
      h('button', { type: 'button', on: { click: () => ir(idx - 1) }, 'aria-keyshortcuts': 'ArrowLeft' }, '← Anterior'),
      h('button', { type: 'button', on: { click: () => ir(idx + 1) }, 'aria-keyshortcuts': 'ArrowRight' }, 'Siguiente →'),
      h('a', { href: '#todas' }, 'Volver a la lista')),
    h('p', { class: 'idea__n' }, `Idea ${idx + 1} de ${lista.length}`,
      h('span', { class: `pill efecto--${efecto(v)}` }, efecto(v)),
      h('span', { class: 'pill' }, idea.versiones.length > 1 ? `la vieron ${idea.versiones.map((x) => x.quien.toUpperCase()).join(' y ')}` : `solo la vio ${v.quien.toUpperCase()}`),
      ver ? h('span', { class: `pill v-${ver}` }, ver) : h('span', { class: 'pill muted' }, 'sin mirar')),
    h('h2', { class: 'idea__t', id: 'idea', tabindex: '-1' }, v.titulo),
    h('p', { class: 'idea__que' }, v.que),
    v.efecto_por ? h('p', { class: `idea__ef efecto--${efecto(v)}` }, h('strong', {}, `${efecto(v)[0].toUpperCase()}${efecto(v).slice(1)}: `), h('span', {}, v.efecto_por)) : null);
}

function indice() {
  return h('section', { class: 'indice', 'aria-labelledby': 'todas' },
    h('h1', { class: 'pag__t', id: 'todas' }, 'Todas las ideas'),
    h('p', { class: 'pag__ay' }, `Lo que ${g.participantes.length} agentes han sacado del parche sobre ${g.nombre}. Pincha una para ver de dónde sale y decidir si te interesa.`),
    cuentas(),
    h('div', { class: 'filtro', role: 'group', 'aria-label': 'Filtrar por efecto' },
      [['', 'Todas'], ...EFECTOS].map(([val, txt]) => h('button', { type: 'button', class: val ? `efecto--${val}` : '', 'aria-pressed': String(fEfecto === val), on: { click: () => { fEfecto = val; idx = 0; pintar(); } } },
        `${txt} · ${val ? g.ideas.filter((i) => efectoIdea(i) === val).length : g.ideas.length}`))),
    h('div', { class: 'scroll-x' }, h('table', { class: 'tabla' },
      h('thead', {}, h('tr', {}, ['Nº', 'Idea', 'Qué se puede hacer', 'Efecto', 'Se cae si es falso…', 'Tu veredicto'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, lista.map((idea, i) => {
        const v = idea.versiones[0], ver = verDe(idea);
        return h('tr', { 'aria-current': String(i === idx) },
          h('td', { class: 'num' }, String(i + 1)),
          h('th', { scope: 'row' }, h('button', { type: 'button', class: 'lnk', on: { click: () => { ir(i); $('#idea')?.focus(); $('.idea')?.scrollIntoView(); } } }, v.titulo)),
          h('td', { class: 'dep' }, v.que),
          h('td', { class: `efecto--${efecto(v)}` }, efecto(v)),
          h('td', { class: 'dep' }, v.depende_de ?? 'Nada: no cuelga de ninguna duda'),
          h('td', { class: ver?.veredicto ? `v-${ver.veredicto}` : 'muted' }, ver?.veredicto ?? 'sin mirar', ver?.motivo ? h('span', { class: 'muted' }, ` · ${ver.motivo}`) : null));
      })))));
}

function libro() {
  const usa = (e) => (e?.estado === 'usa' ? `usa (${[].concat(e.detalle ?? []).join(', ')})` : e?.estado ?? 'sin contestar');
  return h('details', { class: 'more block libro' }, h('summary', {}, `El libro: las ${g.cartas.length} cartas de la lista y qué dijo cada agente`),
    h('div', { class: 'scroll-x' }, h('table', { class: 'tabla' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Carta'), h('th', { scope: 'col' }, 'Línea'), g.participantes.map((q) => h('th', { scope: 'col' }, q.toUpperCase())))),
      h('tbody', {}, g.libro.map((l) => {
        const c = g.cartas.find((x) => x.id === l.id);
        return h('tr', {}, h('th', { scope: 'row' }, h('button', { type: 'button', class: 'lnk', on: { click: () => { mostrarFuente({ t: 'carta', carta: c }); $('.fuente')?.scrollIntoView({ block: 'nearest' }); } } }, nombreCarta(c))),
          h('td', { class: 'mono' }, `L${c.lineas[0]}`), g.participantes.map((q) => h('td', { class: l.desacuerdo ? 'dif' : '' }, usa(l.estados[q]))));
      })))));
}

/* ---------- estado ---------- */

function filtrar() {
  const s = fEfecto, v = $('#f-ver').value;
  lista = g.ideas.filter((i) => (!s || efectoIdea(i) === s) && (!v || (v === 'sin' ? !verDe(i)?.veredicto : verDe(i)?.veredicto === v)));
  idx = Math.min(idx, Math.max(0, lista.length - 1));
}

function pintar() {
  filtrar();
  const idea = lista[idx];
  view.replaceChildren(indice(),
    idea ? h('section', { class: 'idea', 'aria-labelledby': 'idea' }, cabecera(idea), plano(idea), numeros(idea))
      : h('section', { class: 'empty' }, h('h2', {}, 'Ninguna idea con ese filtro'), h('p', {}, 'Cambia el filtro de efecto o el de veredicto.')),
    libro());
  mostrarFuente(null);
  requestAnimationFrame(hilos);
}

function ir(i) {
  if (!lista.length) return;
  idx = (i + lista.length) % lista.length;
  pintar();
}

async function guardarVeredicto(idea, veredicto, motivo) {
  const k = `${g.id}/${idea.key}`;
  try {
    const r = await fetch('/data/veredictos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ grupo: g.id, key: idea.key, veredicto, motivo }) });
    if (!r.ok) throw new Error(await r.text());
    data.veredictos = await r.json();
    status.textContent = '';
    pintar();
    const ok = $('.veredicto__ok');
    if (ok) ok.textContent = data.veredictos[k] ? 'Guardado en veredictos.json.' : 'Veredicto quitado.';
  } catch (err) {
    status.textContent = `No se ha podido guardar el veredicto: ${err.message}`;
  }
}

function elegirGrupo(id) {
  g = data.grupos.find((x) => x.id === id) ?? data.grupos[0];
  idx = 0;
  fEfecto = '';
  pintar();
}

document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, select, textarea') || e.metaKey || e.ctrlKey || e.altKey || !lista.length) return;
  const idea = lista[idx];
  const v = VEREDICTOS.find((x) => x[2] === e.key);
  if (e.key === 'ArrowLeft') ir(idx - 1);
  else if (e.key === 'ArrowRight') ir(idx + 1);
  else if (v) guardarVeredicto(idea, verDe(idea)?.veredicto === v[0] ? null : v[0], verDe(idea)?.motivo ?? '');
  else if (e.key === '0') guardarVeredicto(idea, null, '');
  else if (e.key === 'v' && idea.versiones.length > 1) { redaccion.set(idea.key, ((redaccion.get(idea.key) ?? 0) + 1) % idea.versiones.length); pintar(); }
  else return;
  e.preventDefault();
});

for (const ev of ['pointerover', 'focusin']) view.addEventListener(ev, (e) => { const el = e.target.closest('.paso, .carta'); if (el) resaltar(el, true); });
for (const ev of ['pointerout', 'focusout']) view.addEventListener(ev, (e) => { if (e.target.closest('.paso, .carta')) resaltar(null, false); });
view.addEventListener('toggle', () => requestAnimationFrame(hilos), true);
new ResizeObserver(() => requestAnimationFrame(hilos)).observe(view);
$('#f-ver').addEventListener('change', () => { idx = 0; pintar(); });
$('#grupo-select').addEventListener('change', (e) => elegirGrupo(e.target.value));

try {
  data = await (await fetch('/data/ideas.json')).json();
  const sel = $('#grupo-select');
  sel.replaceChildren(...data.grupos.map((x) => h('option', { value: x.id }, `${x.nombre} · ${x.id} · ${x.ideas.length} ideas`)));
  if (data.grupos.length) elegirGrupo(data.grupos[0].id);
  else view.replaceChildren(h('section', { class: 'empty' }, h('h1', {}, 'Todavía no hay ideas'), h('p', {}, 'No hay ninguna entrega con razonamiento en la carpeta de investigación.')));
} catch (err) {
  status.textContent = `No se han podido leer las ideas: ${err.message}. ¿Está arrancado el servidor (./serve.sh)?`;
}
