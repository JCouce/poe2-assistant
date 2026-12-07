// Passive-tree drawing: our own SVG schema from arbol/<version>-pos.json (positions computed like PoB does).
// Every node is a faint dot, the build's nodes are lit, notables and keystones are bigger and named, nodes with a
// role carry data-needs so the page's need highlight reaches them. Zoom and drag with mouse, wheel or touch.
const NS = 'http://www.w3.org/2000/svg';
const R = { normal: 26, notable: 46, keystone: 64, jewel: 40, start: 50, ascStart: 40 };

function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) el.setAttribute(k, v);
  for (const k of kids.flat()) if (k != null) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return el;
}

/** Index the positions file once: id -> {x, y, kind, asc}. */
export function indexPositions(pos) {
  const byId = new Map();
  for (const [id, x, y, k, a] of pos.n) byId.set(id, { id, x, y, kind: pos.kinds[k], asc: a >= 0 ? pos.asc[a] : null, name: pos.names[id] ?? null });
  return byId;
}

function frame(points, padRatio = 0.08, minSize = 2500) {
  if (!points.length) return null;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of points) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  let w = Math.max(x1 - x0, minSize), hgt = Math.max(y1 - y0, minSize);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  w *= 1 + padRatio * 2; hgt *= 1 + padRatio * 2;
  return { x: cx - w / 2, y: cy - hgt / 2, w, h: hgt };
}

/**
 * One drawing. opts: { pos, byId, allocated: Set<id>, filter: (node) => bool, needsFor: (node) => 'a b'|null,
 *   hueFor: (needId) => css color, apFor: (node) => key|null (light modes), label: string, pan: bool }
 */
export function drawTree({ pos, byId, allocated, filter, needsFor, hueFor, apFor = () => null, label, pan = true }) {
  const nodes = [...byId.values()].filter(filter);
  const inBuild = nodes.filter((n) => allocated.has(n.id));
  const home = frame(inBuild.length ? inBuild : nodes);
  if (!home) return null;
  const svg = s('svg', { class: 'tree-svg', viewBox: `${home.x} ${home.y} ${home.w} ${home.h}`, role: 'img', 'aria-label': label, preserveAspectRatio: 'xMidYMid meet' });

  // Lines: one path for the whole tree, one for the build's own links.
  const keep = new Set(nodes.map((n) => n.id));
  let dAll = '', dOn = '';
  for (let i = 0; i < pos.e.length; i += 2) {
    const a = byId.get(pos.e[i]), b = byId.get(pos.e[i + 1]);
    if (!a || !b || !keep.has(a.id) || !keep.has(b.id)) continue;
    const seg = `M${a.x} ${a.y}L${b.x} ${b.y}`;
    if (allocated.has(a.id) && allocated.has(b.id)) dOn += seg; else dAll += seg;
  }
  // Faint dots: one path (a tiny circle per node) instead of thousands of elements.
  let dDots = '';
  for (const n of nodes) {
    if (allocated.has(n.id)) continue;
    const r = (R[n.kind] ?? R.normal) * 0.6;
    dDots += `M${n.x - r} ${n.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }
  const lit = s('g', { class: 't-lit' });
  const labels = s('g', { class: 't-labels' });
  for (const n of inBuild) {
    const r = R[n.kind] ?? R.normal;
    const needs = needsFor(n);
    const big = n.kind === 'notable' || n.kind === 'keystone' || n.kind === 'jewel';
    const g = s('g', { class: `t-node t-${n.kind}${needs ? ' t-role' : ''}`, 'data-needs': needs, 'data-ap': apFor(n), 'data-node': n.id },
      s('title', {}, n.name ?? ''),
      n.kind === 'jewel' ? s('rect', { x: n.x - r, y: n.y - r, width: 2 * r, height: 2 * r, transform: `rotate(45 ${n.x} ${n.y})` })
        : s('circle', { cx: n.x, cy: n.y, r }),
      needs ? s('circle', { class: 't-ring', cx: n.x, cy: n.y, r: r + 34, stroke: hueFor(needs.split(' ')[0]) }) : null);
    lit.append(g);
    if (big && n.name) labels.append(s('text', { x: n.x, y: n.y - r - 22, class: `t-label${needs ? ' t-label--role' : ''}`, 'data-needs': needs }, n.name));
  }
  svg.append(
    s('path', { class: 't-edges', d: dAll }),
    s('path', { class: 't-dots', d: dDots }),
    s('path', { class: 't-edges-on', d: dOn }),
    lit, labels);

  let vb = { ...home };
  const apply = () => {
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    // Labels keep about 12 px on screen whatever the zoom.
    const px = svg.clientWidth || 600;
    labels.setAttribute('font-size', String((vb.w / px) * 12));
    svg.style.setProperty('--stroke', String((vb.w / px) * 1.2));
  };
  const zoom = (factor, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2) => {
    const w = Math.min(Math.max(vb.w * factor, 600), 60000);
    const k = w / vb.w;
    vb = { x: cx - (cx - vb.x) * k, y: cy - (cy - vb.y) * k, w, h: vb.h * k };
    apply();
  };
  const toTree = (clientX, clientY) => {
    const r = svg.getBoundingClientRect();
    const scale = Math.max(vb.w / r.width, vb.h / r.height);
    const offX = (r.width * scale - vb.w) / 2, offY = (r.height * scale - vb.h) / 2;
    return { x: vb.x - offX + (clientX - r.left) * scale, y: vb.y - offY + (clientY - r.top) * scale, scale };
  };

  if (pan) {
    svg.addEventListener('wheel', (e) => { e.preventDefault(); const p = toTree(e.clientX, e.clientY); zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, p.x, p.y); }, { passive: false });
    const ptrs = new Map();
    let last = null;
    svg.addEventListener('pointerdown', (e) => { try { svg.setPointerCapture(e.pointerId); } catch { /* synthetic or already gone */ } ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = null; });
    svg.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId)) return;
      const prev = ptrs.get(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        const { scale } = toTree(e.clientX, e.clientY);
        vb.x -= (e.clientX - prev.x) * scale; vb.y -= (e.clientY - prev.y) * scale;
        apply();
      } else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (last) { const mid = toTree((a.x + b.x) / 2, (a.y + b.y) / 2); zoom(last / dist, mid.x, mid.y); }
        last = dist;
      }
    });
    const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) last = null; };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
  }
  // Font size needs the drawn width: once in the page and on resize.
  new ResizeObserver(() => apply()).observe(svg);

  const focusNode = (id) => {
    const n = byId.get(id);
    if (!n) return false;
    const w = Math.min(home.w, 4000), hh = (w * home.h) / home.w;
    vb = { x: n.x - w / 2, y: n.y - hh / 2, w, h: hh };
    apply();
    const g = lit.querySelector(`[data-node="${id}"]`);
    if (g) { g.setAttribute('data-flash', ''); setTimeout(() => g.removeAttribute('data-flash'), 1800); }
    return true;
  };
  return {
    svg,
    focusNode,
    reset: () => { vb = { ...home }; apply(); },
    zoomIn: () => zoom(1 / 1.4),
    zoomOut: () => zoom(1.4),
    missing: [...allocated].filter((id) => !byId.has(id)),
  };
}
