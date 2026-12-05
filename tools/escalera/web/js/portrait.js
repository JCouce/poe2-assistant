// Procedural portraits: the same seed always draws the same face. Original archetypes, built from
// pieces (silhouette, hair or hood, beard, helmet or hat, cloak colour, scar, weapon).
// Pose: 'idle' | 'victory' (weapon raised) | 'defeat' (head down) is applied by CSS on the parts.

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKIN = ['#f1d3b3', '#e6bc94', '#d29f76', '#b77d55', '#8d5a3b', '#6b4029'];
const HAIR = ['#2a1d15', '#4a2e1c', '#7a4a24', '#a86b32', '#c9a15a', '#8c8c8c', '#d9d4c7', '#6e2b1d'];
const DEFAULT_PALETTE = ['#4a4e57', '#c9a227', '#efe3c8'];

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v + amt * 255))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

let uid = 0;

export function portraitSVG(ch, role, { title = true } = {}) {
  const rnd = mulberry32((ch?.seed ?? 1) ^ (role === 'mago' ? 0x9e3779b9 : 0));
  const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
  const chance = (p) => rnd() < p;
  const female = ch?.gender === 'f';
  const arch = (ch?.archetype || '').toLowerCase();
  const pal = ch?.palette?.length >= 3 ? ch.palette : DEFAULT_PALETTE;
  const [cloak, accent, light] = pal;
  const skin = pick(SKIN);
  const old = role === 'mago' ? chance(0.7) : chance(0.2);
  const hair = old ? pick(['#9a9a9a', '#cfcac0', '#e8e4dc']) : pick(HAIR);
  const id = `p${++uid}`;
  const parts = [];
  const push = (s) => parts.push(s);

  // Frame background: a disc tinted with the accent.
  push(`<defs><radialGradient id="${id}bg" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="${shade(accent, 0.1)}" stop-opacity=".55"/><stop offset="1" stop-color="${shade(cloak, -0.25)}" stop-opacity=".9"/></radialGradient>
  <clipPath id="${id}clip"><rect x="0" y="0" width="120" height="140" rx="10"/></clipPath></defs>`);
  push(`<g clip-path="url(#${id}clip)"><rect width="120" height="140" fill="url(#${id}bg)"/>`);

  const faceW = female ? 21 : 23;
  const jaw = female ? 30 : 32;
  const headY = 62;

  // Weapon / staff behind the body (raised in victory pose by CSS on .weapon).
  let weapon = '';
  if (role === 'mago') {
    const orb = arch.includes('nigromante') ? `<circle cx="0" cy="-58" r="7" fill="${light}"/><circle cx="-2.5" cy="-59" r="1.6" fill="#1a1a1a"/><circle cx="2.5" cy="-59" r="1.6" fill="#1a1a1a"/>` : `<circle cx="0" cy="-58" r="6.5" fill="${accent}" class="orb"/><circle cx="-2" cy="-60" r="2" fill="#fff" opacity=".7"/>`;
    weapon = `<g class="weapon" transform="translate(98 132)"><rect x="-2" y="-52" width="4" height="60" rx="2" fill="#5b3a22"/><path d="M-6 -50 Q0 -66 6 -50" fill="none" stroke="#5b3a22" stroke-width="3"/>${orb}</g>`;
  } else if (/lanz|alance/.test(arch)) {
    weapon = `<g class="weapon" transform="translate(100 140)"><rect x="-1.8" y="-112" width="3.6" height="112" fill="#6b4a2a"/><path d="M0 -130 L6 -110 L0 -106 L-6 -110 Z" fill="#c8ccd2" stroke="#55595f"/><path d="M-6 -104 h12" stroke="${accent}" stroke-width="3"/></g>`;
  } else if (/puntería|cazador|cazadora|guardabosques/.test(arch)) {
    weapon = `<g class="weapon" transform="translate(98 128)"><path d="M0 -86 Q22 -44 0 0" fill="none" stroke="#6b4a2a" stroke-width="4"/><path d="M0 -86 L0 0" stroke="${light}" stroke-width="1"/></g>`;
  } else if (/herrer|armer/.test(arch)) {
    weapon = `<g class="weapon" transform="translate(98 132)"><rect x="-2" y="-64" width="4" height="64" fill="#6b4a2a"/><rect x="-11" y="-76" width="22" height="13" rx="2" fill="#8e949b" stroke="#55595f"/></g>`;
  } else {
    weapon = `<g class="weapon" transform="translate(99 134)"><path d="M-2.5 -96 L0 -104 L2.5 -96 L2.5 -24 L-2.5 -24 Z" fill="#cfd3d9" stroke="#6b7078" stroke-width=".8"/><rect x="-10" y="-25" width="20" height="4" rx="1.5" fill="${accent}"/><rect x="-2" y="-21" width="4" height="13" fill="#4a3020"/><circle cy="-6" r="3" fill="${accent}"/></g>`;
  }
  push(weapon);

  // Long hair behind the shoulders (most women, some men, mages without hoods).
  const longHair = female ? chance(0.85) : role === 'mago' ? chance(0.35) : chance(0.15);
  const hatKind = role === 'mago'
    ? pick(arch.includes('bruj') ? ['pointed_bent', 'pointed_bent', 'hood'] : arch.includes('vidente') || arch.includes('astr') || arch.includes('oráculo') ? ['circlet', 'hood', 'pointed'] : ['pointed', 'pointed_bent', 'hood', 'circlet', 'cap'])
    : pick(['helm_nasal', 'helm_closed', 'coif', 'none', 'hood', 'none']);
  const hooded = hatKind === 'hood' || hatKind === 'coif' || hatKind === 'helm_closed';

  if (longHair && !hooded) {
    push(`<path class="hair-back" d="M${60 - faceW - 5} ${headY - 8} Q${60 - faceW - 14} ${headY + 40} ${60 - faceW - 4} ${headY + 58} L${60 + faceW + 4} ${headY + 58} Q${60 + faceW + 14} ${headY + 40} ${60 + faceW + 5} ${headY - 8} Z" fill="${hair}"/>`);
  }

  // Body: cloak or robe, armour pieces for builders.
  const bodyTop = 100;
  push(`<g class="body"><path d="M10 140 Q14 ${bodyTop + 4} 40 ${bodyTop - 2} L80 ${bodyTop - 2} Q106 ${bodyTop + 4} 110 140 Z" fill="${cloak}"/>`);
  if (role === 'mago') {
    push(`<path d="M44 ${bodyTop - 2} L60 140 L76 ${bodyTop - 2}" fill="${shade(cloak, -0.12)}"/>`);
    push(`<path d="M42 ${bodyTop - 3} Q60 ${bodyTop + 10} 78 ${bodyTop - 3}" fill="none" stroke="${accent}" stroke-width="3"/>`);
    for (let i = 0; i < 6; i++) {
      const x = 20 + rnd() * 80; const y = bodyTop + 10 + rnd() * 26;
      push(`<path d="M${x} ${y - 2.5} L${x + .8} ${y - .8} L${x + 2.5} ${y} L${x + .8} ${y + .8} L${x} ${y + 2.5} L${x - .8} ${y + .8} L${x - 2.5} ${y} L${x - .8} ${y - .8} Z" fill="${light}" opacity=".7"/>`);
    }
  } else {
    push(`<rect x="38" y="${bodyTop - 2}" width="44" height="44" rx="6" fill="${light}" opacity=".92"/>`);
    const emblem = pick(['cross', 'chevron', 'bar', 'star', 'tower']);
    const ey = bodyTop + 18;
    if (emblem === 'cross') push(`<path d="M60 ${ey - 9} v18 M52 ${ey} h16" stroke="${cloak}" stroke-width="4"/>`);
    if (emblem === 'chevron') push(`<path d="M50 ${ey + 5} L60 ${ey - 5} L70 ${ey + 5}" fill="none" stroke="${cloak}" stroke-width="4"/>`);
    if (emblem === 'bar') push(`<path d="M50 ${ey - 9} L70 ${ey + 9}" stroke="${cloak}" stroke-width="5"/>`);
    if (emblem === 'star') push(`<circle cx="60" cy="${ey}" r="6" fill="${accent}"/>`);
    if (emblem === 'tower') push(`<path d="M54 ${ey + 8} v-12 h3 v3 h2 v-3 h2 v3 h2 v-3 h3 v12 Z" fill="${cloak}"/>`);
    const pauld = pick(['round', 'plate']);
    if (pauld === 'round') push(`<ellipse cx="30" cy="${bodyTop + 6}" rx="16" ry="11" fill="#8e949b" stroke="#55595f"/><ellipse cx="90" cy="${bodyTop + 6}" rx="16" ry="11" fill="#8e949b" stroke="#55595f"/>`);
    else push(`<path d="M14 ${bodyTop + 18} Q18 ${bodyTop - 2} 42 ${bodyTop - 2} L40 ${bodyTop + 12} Z M106 ${bodyTop + 18} Q102 ${bodyTop - 2} 78 ${bodyTop - 2} L80 ${bodyTop + 12} Z" fill="#9aa0a8" stroke="#55595f"/>`);
    push(`<path d="M44 ${bodyTop - 4} Q60 ${bodyTop + 4} 76 ${bodyTop - 4}" fill="none" stroke="${accent}" stroke-width="3"/>`);
  }
  push('</g>');

  // Head group (tilted down in defeat pose).
  push(`<g class="head">`);
  push(`<rect x="52" y="${headY + 18}" width="16" height="16" fill="${shade(skin, -0.08)}"/>`);
  push(`<path d="M${60 - faceW} ${headY - 6} Q${60 - faceW} ${headY + jaw} 60 ${headY + jaw + 2} Q${60 + faceW} ${headY + jaw} ${60 + faceW} ${headY - 6} Q${60 + faceW} ${headY - 30} 60 ${headY - 30} Q${60 - faceW} ${headY - 30} ${60 - faceW} ${headY - 6} Z" fill="${skin}"/>`);
  // Ears
  push(`<ellipse cx="${60 - faceW}" cy="${headY + 2}" rx="3" ry="5" fill="${shade(skin, -0.05)}"/><ellipse cx="${60 + faceW}" cy="${headY + 2}" rx="3" ry="5" fill="${shade(skin, -0.05)}"/>`);
  if (female && chance(0.5)) push(`<circle cx="${60 - faceW}" cy="${headY + 9}" r="1.8" fill="${accent}"/><circle cx="${60 + faceW}" cy="${headY + 9}" r="1.8" fill="${accent}"/>`);

  // Eyes, brows, nose, mouth
  const eyeY = headY - 2 + rnd() * 3;
  const eyeDx = 8 + rnd() * 2;
  const eyePatch = /tuert/i.test(ch?.epithet || '') || (role !== 'mago' && chance(0.08));
  push(`<g class="eyes">`);
  push(`<ellipse cx="${60 - eyeDx}" cy="${eyeY}" rx="2.4" ry="${female ? 2.6 : 2}" fill="#1f1a17"/>`);
  if (eyePatch) push(`<path d="M${60 + faceW} ${eyeY - 9} L${60 - faceW + 4} ${eyeY - 14}" stroke="#1f1a17" stroke-width="1.5"/><ellipse cx="${60 + eyeDx}" cy="${eyeY}" rx="5" ry="4" fill="#1f1a17"/>`);
  else push(`<ellipse cx="${60 + eyeDx}" cy="${eyeY}" rx="2.4" ry="${female ? 2.6 : 2}" fill="#1f1a17"/>`);
  if (female) push(`<path d="M${60 - eyeDx - 4} ${eyeY - 2} l-2 -1.5 M${60 + eyeDx + 4} ${eyeY - 2} l2 -1.5" stroke="#1f1a17" stroke-width="1"/>`);
  push(`</g>`);
  const browTilt = role === 'mago' ? 2.5 : rnd() * 3 - 1;
  push(`<path d="M${60 - eyeDx - 4} ${eyeY - 6 + browTilt} L${60 - eyeDx + 4} ${eyeY - 6 - browTilt}" stroke="${old ? '#d8d4cc' : shade(hair, -0.1)}" stroke-width="${female ? 1.4 : 2.4}" stroke-linecap="round"/>`);
  push(`<path d="M${60 + eyeDx - 4} ${eyeY - 6 - browTilt} L${60 + eyeDx + 4} ${eyeY - 6 + browTilt}" stroke="${old ? '#d8d4cc' : shade(hair, -0.1)}" stroke-width="${female ? 1.4 : 2.4}" stroke-linecap="round"/>`);
  push(`<path d="M60 ${eyeY + 2} Q${57 - rnd() * 2} ${eyeY + 10} 61 ${eyeY + 11}" fill="none" stroke="${shade(skin, -0.25)}" stroke-width="1.3"/>`);
  const mouthY = headY + 19;
  push(`<path class="mouth" d="M55 ${mouthY} Q60 ${mouthY + (female ? 2.5 : 1.5)} 65 ${mouthY}" fill="none" stroke="${female ? '#9b3b3b' : shade(skin, -0.35)}" stroke-width="${female ? 2 : 1.5}" stroke-linecap="round"/>`);
  if (old) push(`<path d="M${60 - eyeDx - 5} ${eyeY + 5} q3 2 6 0 M${60 + eyeDx - 1} ${eyeY + 5} q3 2 6 0" fill="none" stroke="${shade(skin, -0.2)}" stroke-width=".8"/>`);
  if (role !== 'mago' && chance(0.35)) push(`<path d="M${60 - eyeDx - 6} ${eyeY + 3} L${60 - eyeDx + 1} ${eyeY + 12}" stroke="#a0453a" stroke-width="1.4" stroke-linecap="round"/>`);

  // Beard (men only)
  if (!female) {
    const beard = role === 'mago' ? pick(['long', 'long', 'forked', 'none']) : pick(['full', 'short', 'stubble', 'none', 'mustache']);
    const bc = old ? '#e4e0d8' : hair;
    if (beard === 'long') push(`<path d="M${60 - faceW + 2} ${headY + 8} Q${60 - faceW + 4} ${headY + 62} 60 ${headY + 66} Q${60 + faceW - 4} ${headY + 62} ${60 + faceW - 2} ${headY + 8} Q60 ${headY + 26} ${60 - faceW + 2} ${headY + 8} Z" fill="${bc}"/><path d="M52 ${mouthY - 3} Q60 ${mouthY - 7} 68 ${mouthY - 3}" stroke="${bc}" stroke-width="4" fill="none"/>`);
    if (beard === 'forked') push(`<path d="M${60 - faceW + 2} ${headY + 8} Q${60 - 14} ${headY + 50} 52 ${headY + 58} L60 ${headY + 44} L68 ${headY + 58} Q${60 + 14} ${headY + 50} ${60 + faceW - 2} ${headY + 8} Q60 ${headY + 26} ${60 - faceW + 2} ${headY + 8} Z" fill="${bc}"/><path d="M52 ${mouthY - 3} Q60 ${mouthY - 7} 68 ${mouthY - 3}" stroke="${bc}" stroke-width="4" fill="none"/>`);
    if (beard === 'full') push(`<path d="M${60 - faceW} ${headY + 4} Q${60 - faceW + 2} ${headY + jaw + 8} 60 ${headY + jaw + 9} Q${60 + faceW - 2} ${headY + jaw + 8} ${60 + faceW} ${headY + 4} Q60 ${headY + 22} ${60 - faceW} ${headY + 4} Z" fill="${bc}"/><path d="M53 ${mouthY - 2} Q60 ${mouthY - 6} 67 ${mouthY - 2}" stroke="${bc}" stroke-width="3.5" fill="none"/>`);
    if (beard === 'short') push(`<path d="M${60 - faceW + 3} ${headY + 14} Q60 ${headY + jaw + 6} ${60 + faceW - 3} ${headY + 14} Q60 ${headY + 28} ${60 - faceW + 3} ${headY + 14} Z" fill="${bc}"/>`);
    if (beard === 'stubble') push(`<path d="M${60 - faceW + 3} ${headY + 10} Q60 ${headY + jaw + 4} ${60 + faceW - 3} ${headY + 10}" fill="none" stroke="${bc}" stroke-width="6" opacity=".35"/>`);
    if (beard === 'mustache') push(`<path d="M51 ${mouthY - 1} Q56 ${mouthY - 7} 60 ${mouthY - 3} Q64 ${mouthY - 7} 69 ${mouthY - 1}" stroke="${bc}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  }

  // Hair on top / fringe
  const hairTop = `M${60 - faceW - 1} ${headY - 4} Q${60 - faceW - 2} ${headY - 34} 60 ${headY - 34} Q${60 + faceW + 2} ${headY - 34} ${60 + faceW + 1} ${headY - 4} Q${60 + faceW - 6} ${headY - 22} 60 ${headY - 20} Q${60 - faceW + 6} ${headY - 22} ${60 - faceW - 1} ${headY - 4} Z`;
  const bald = !female && old && role !== 'mago' && chance(0.4);
  if (!hooded && !bald) push(`<path d="${hairTop}" fill="${hair}"/>`);
  if (female && hooded) {
    // braid visible outside helmet / hood, so women stay recognisable
    push(`<path d="M${60 + faceW + 2} ${headY + 6} q8 14 2 30 q-4 10 4 20" fill="none" stroke="${hair}" stroke-width="7" stroke-linecap="round"/><circle cx="${60 + faceW + 6}" cy="${headY + 58}" r="3" fill="${accent}"/>`);
  }

  // Headgear
  const metal = '#9aa0a8';
  if (hatKind === 'helm_nasal') push(`<path d="M${60 - faceW - 3} ${headY - 6} Q${60 - faceW} ${headY - 42} 60 ${headY - 44} Q${60 + faceW} ${headY - 42} ${60 + faceW + 3} ${headY - 6} Z" fill="${metal}" stroke="#55595f"/><rect x="58" y="${headY - 8}" width="4" height="16" fill="${metal}" stroke="#55595f" stroke-width=".6"/><path d="M${60 - faceW - 3} ${headY - 7} h${faceW * 2 + 6}" stroke="${accent}" stroke-width="3"/>`);
  if (hatKind === 'helm_closed') {
    push(`<path d="M${60 - faceW - 4} ${headY + jaw - 2} L${60 - faceW - 4} ${headY - 18} Q60 ${headY - 46} ${60 + faceW + 4} ${headY - 18} L${60 + faceW + 4} ${headY + jaw - 2} Q60 ${headY + jaw + 6} ${60 - faceW - 4} ${headY + jaw - 2} Z" fill="${metal}" stroke="#55595f"/>`);
    push(`<rect x="${60 - faceW + 2}" y="${headY - 3}" width="${faceW * 2 - 4}" height="4" rx="2" fill="#1f1a17"/><path d="M60 ${headY + 4} v${jaw - 6}" stroke="#55595f" stroke-width="1.5"/>`);
    for (let i = 0; i < 4; i++) push(`<circle cx="${52 + i * 5.3}" cy="${headY + 12}" r="1" fill="#1f1a17"/>`);
    push(`<path class="plume" d="M60 ${headY - 40} Q${70 + rnd() * 10} ${headY - 64} ${84 + rnd() * 8} ${headY - 50} Q74 ${headY - 50} 62 ${headY - 36}" fill="${accent}"/>`);
  }
  if (hatKind === 'coif') push(`<path d="M${60 - faceW - 6} ${headY + 30} L${60 - faceW - 6} ${headY - 10} Q60 ${headY - 44} ${60 + faceW + 6} ${headY - 10} L${60 + faceW + 6} ${headY + 30} L${60 + faceW - 2} ${headY + 30} L${60 + faceW - 2} ${headY - 8} Q60 ${headY - 26} ${60 - faceW + 2} ${headY - 8} L${60 - faceW + 2} ${headY + 30} Z" fill="#7d838b" stroke="#55595f"/><path d="M${60 - faceW - 4} ${headY - 6} Q60 ${headY - 40} ${60 + faceW + 4} ${headY - 6}" fill="none" stroke="#b9bec5" stroke-dasharray="2 2"/>`);
  if (hatKind === 'hood') push(`<path d="M${60 - faceW - 10} ${headY + 40} Q${60 - faceW - 12} ${headY - 30} 60 ${headY - 42} Q${60 + faceW + 12} ${headY - 30} ${60 + faceW + 10} ${headY + 40} L${60 + faceW + 1} ${headY + 34} Q${60 + faceW + 2} ${headY - 18} 60 ${headY - 22} Q${60 - faceW - 2} ${headY - 18} ${60 - faceW - 1} ${headY + 34} Z" fill="${shade(cloak, -0.08)}"/><path d="M${60 - faceW - 1} ${headY - 4} Q60 ${headY - 26} ${60 + faceW + 1} ${headY - 4}" fill="none" stroke="${shade(cloak, -0.3)}" stroke-width="3" opacity=".6"/>`);
  if (hatKind === 'pointed' || hatKind === 'pointed_bent') {
    const tipX = hatKind === 'pointed_bent' ? 60 + (chance(0.5) ? 1 : -1) * (18 + rnd() * 10) : 60 + rnd() * 6 - 3;
    const tipY = hatKind === 'pointed_bent' ? headY - 62 : headY - 74;
    const mid = hatKind === 'pointed_bent' ? `Q60 ${headY - 70} ${tipX} ${tipY} Q${(60 + tipX) / 2 + 6} ${headY - 48}` : `L${tipX} ${tipY} L`;
    push(`<path d="M${60 - faceW + 1} ${headY - 18} ${mid} ${60 + faceW - 1} ${headY - 18} Z" fill="${cloak}" stroke="${shade(cloak, -0.3)}"/>`);
    push(`<ellipse cx="60" cy="${headY - 17}" rx="${faceW + 16}" ry="6" fill="${shade(cloak, -0.1)}" stroke="${shade(cloak, -0.3)}"/><path d="M${60 - faceW} ${headY - 21} h${faceW * 2}" stroke="${accent}" stroke-width="3.5"/>`);
    if (chance(0.6)) push(`<circle cx="${60 - 6 + rnd() * 12}" cy="${headY - 36}" r="2" fill="${light}"/>`);
  }
  if (hatKind === 'circlet') push(`<path d="M${60 - faceW - 1} ${headY - 16} Q60 ${headY - 22} ${60 + faceW + 1} ${headY - 16}" fill="none" stroke="${accent}" stroke-width="2.5"/><path d="M60 ${headY - 25} l4 5 l-4 5 l-4 -5 Z" fill="${light}" stroke="${accent}"/>`);
  if (hatKind === 'cap') push(`<path d="M${60 - faceW - 1} ${headY - 16} L${60 - faceW + 3} ${headY - 44} L${60 + faceW - 3} ${headY - 44} L${60 + faceW + 1} ${headY - 16} Z" fill="${cloak}" stroke="${shade(cloak, -0.3)}"/><path d="M${60 - faceW} ${headY - 18} h${faceW * 2}" stroke="${accent}" stroke-width="3"/>`);
  if (hatKind === 'none' && !female && !bald && chance(0.3)) push(`<path d="M${60 - faceW - 1} ${headY - 18} Q60 ${headY - 24} ${60 + faceW + 1} ${headY - 18}" stroke="${accent}" stroke-width="3" fill="none"/>`);

  push('</g></g>');
  // Frame
  push(`<rect x="1.5" y="1.5" width="117" height="137" rx="9" fill="none" stroke="${accent}" stroke-width="3"/>`);

  const label = ch ? `Retrato de ${ch.name}${ch.epithet ? ' ' + ch.epithet : ''}` : 'Retrato';
  return `<svg class="portrait-svg" viewBox="0 0 120 140" ${title ? `role="img" aria-label="${escapeAttr(label)}"` : 'aria-hidden="true"'}>${parts.join('')}</svg>`;
}

function escapeAttr(s) {
  return String(s).replace(/[&"<>]/g, (c) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[c]);
}

/** Boss sigils, one per challenge. Decorative. */
export function bossSigil(n) {
  const paths = {
    1: '<path d="M14 44 Q8 30 20 26 Q32 22 28 34 Q24 44 36 42 Q48 40 44 26 Q42 16 52 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="14" r="5" fill="currentColor"/><path d="M55 12 l6 -3 M55 16 l6 2" stroke="currentColor" stroke-width="2"/>',
    2: '<rect x="20" y="10" width="24" height="18" rx="3" fill="currentColor"/><rect x="14" y="30" width="36" height="22" rx="4" fill="currentColor"/><rect x="4" y="30" width="9" height="20" rx="3" fill="currentColor"/><rect x="51" y="30" width="9" height="20" rx="3" fill="currentColor"/><rect x="26" y="17" width="4" height="3" fill="var(--ink, #15131b)"/><rect x="34" y="17" width="4" height="3" fill="var(--ink, #15131b)"/>',
    3: '<path d="M32 20 Q20 4 4 10 Q14 16 12 26 Q22 22 28 30 Z M32 20 Q44 4 60 10 Q50 16 52 26 Q42 22 36 30 Z" fill="currentColor"/><path d="M28 30 Q32 18 36 30 L34 52 Q32 56 30 52 Z" fill="currentColor"/><path d="M30 18 l-3 -6 M34 18 l3 -6" stroke="currentColor" stroke-width="2.5"/>',
    4: '<path d="M14 18 L20 6 L26 16 L32 4 L38 16 L44 6 L50 18 Z" fill="currentColor"/><ellipse cx="32" cy="36" rx="24" ry="14" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="36" r="8" fill="currentColor"/><circle cx="32" cy="36" r="3" fill="var(--ink, #15131b)"/>',
  };
  return `<svg viewBox="0 0 64 60" aria-hidden="true" class="sigil">${paths[n] || ''}</svg>`;
}
