// Our own pictograms for item types: simple strokes on a 24×24 grid, drawn for this page (no game or third-party
// art). They take the card's rarity colour through currentColor and are decorative: the card names the piece.
const NS = 'http://www.w3.org/2000/svg';

const PATHS = {
  helmet: 'M5 16a7 7 0 0 1 14 0v3H5z M12 6v4 M8.5 14.5h7',
  body: 'M8 3.5 4 6l1.8 4.2L8 9.4V20h8V9.4l2.2.8L20 6l-4-2.5-1.6 2.1h-4.8z M10 12h4',
  gloves: 'M8.5 20.5h7v-4.6l2.6-4.4-1.3-.8-1.8 2.3V5.2a.9.9 0 0 0-1.8 0v5.3h-.8V3.9a.9.9 0 0 0-1.8 0v6.6h-.8V5a.9.9 0 0 0-1.8 0v8.6L6.6 12a.9.9 0 0 0-1.4 1.1z',
  boots: 'M8 3h5v9.5l5.5 2.6a2 2 0 0 1 1.1 1.8V19H8z M8 15.5h5 M8 19h11.6',
  belt: 'M2.5 9.5h19v5h-19z M9.5 8h5v8h-5z M12 10.5v3',
  amulet: 'M6 3.5l6 8 6-8 M12 11.5v1 M12 13a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z',
  ring: 'M12 9a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z M10 6.5 12 4l2 2.5-2 2z',
  jewel: 'M8 4h8l4 5-8 11L4 9z M4 9h16 M9.5 4 8 9l4 11 4-11-1.5-5',
  flaskLife: 'M10 3h4v4.2l3.5 4.3V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7.5L10 7.2z M6.5 14h11 M12 15.5v3.5 M10.2 17.2h3.6',
  flaskMana: 'M10 3h4v5l4.5 6.5a4 4 0 0 1-3.3 6.5H8.8a4 4 0 0 1-3.3-6.5L10 8z M6.6 15h10.8 M12 16.2l1.4 2-1.4 1.6-1.4-1.6z',
  charm: 'M12 3v4 M12 7a6 6 0 1 1 0 12 6 6 0 0 1 0-12z M12 10l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z',
  bow: 'M7 3c7.5 3 7.5 15 0 18 M7 3v18 M4 12h14 M15.5 10l2.5 2-2.5 2',
  crossbow: 'M3 9c6-3 12-3 18 0 M3 9l9 2 9-2 M12 6v15 M10 19h4',
  quiver: 'M8 8h7l-1.2 13H9.2z M9.5 8 8 3 M11.5 8V2.5 M13.5 8 15 3 M8.6 12h6.1',
  shield: 'M12 3l7.5 3v5.5c0 4.7-3.2 7.8-7.5 9.5-4.3-1.7-7.5-4.8-7.5-9.5V6z M12 7v10 M8 11h8',
  focus: 'M12 5.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z M7 15.5 12 21l5-5.5 M12 2v1.5 M5 9.5H3.5 M20.5 9.5H19',
  wand: 'M5 20 15 10 M15 10l1.2-3.6L18 5l.8 2.8 2.7 1-2.7 1.1L18 12.6l-1.4-1.5z',
  sceptre: 'M6 21 15 12 M14 7l1.5-3 1.5 2 2-1-.5 3 2.5 1-3 1.5.2 2.5-2.2-1-2 2-.6-2.7-2.4-.8 2.3-1.6z',
  staff: 'M5.5 21.5 16.5 8 M18 3.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z',
  quarterstaff: 'M4 21 20 3 M6.5 16l1.5 1.5 M16 6.5l1.5 1.5',
  spear: 'M4 20 16 8 M16 8l1-4.5L21 3l-.5 4L16 8z M7 15l2 2',
  mace1h: 'M5 20l7.5-7.5 M15 5.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z M15 3.5v2 M15 12.5v2 M19 9h2',
  mace2h: 'M3.5 21 13 11.5 M12 7.5l4.5-4.5 4.5 4.5-4.5 4.5z M10.5 9l4.5 4.5',
  sword: 'M5 19l1.5-1.5 M3.8 16.7l3.5 3.5 M6.5 15.5 17 5V3h2v2L8.5 17.5',
  dagger: 'M6 18l1.5-1.5 M4.8 15.7l3.5 3.5 M8 14 15.5 6.5 17 5.5 16 7 9.8 15.8',
  axe: 'M5 21 15 11 M13 9.5c1-3.5 3.5-5.5 7-6-.5 3.5-2.5 6-6 7z',
  flail: 'M4 20l5-5 M9 15l2-2 M13.5 9.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  claw: 'M6 20c1-6 4-11 9-15 M9 20c1-5 3.5-9 8-12 M12 20c1-4 3-6.5 6.5-8.5',
  piece: 'M5 5h14v14H5z M12 8l4 4-4 4-4-4z',
};

const WEAPONS = [
  [/crossbow/i, 'crossbow'], [/\bbow\b/i, 'bow'], [/quiver/i, 'quiver'], [/shield|buckler/i, 'shield'],
  [/focus/i, 'focus'], [/wand/i, 'wand'], [/sceptre/i, 'sceptre'], [/quarterstaff/i, 'quarterstaff'], [/staff/i, 'staff'],
  [/spear/i, 'spear'], [/maul|greathammer|great mallet/i, 'mace2h'], [/club|mace|hammer|mallet|morning star/i, 'mace1h'],
  [/sword|blade|sabre|rapier/i, 'sword'], [/dagger|knife|kris|dirk|stiletto/i, 'dagger'], [/axe|hatchet|cleaver/i, 'axe'],
  [/flail/i, 'flail'], [/claw/i, 'claw'],
];

/** Which pictogram for a piece: by slot, and for weapons by the words of its base. */
export function iconKind(item) {
  const slot = item.slot ?? '';
  if (slot === 'Helmet') return 'helmet';
  if (slot === 'Body Armour') return 'body';
  if (slot === 'Gloves') return 'gloves';
  if (slot === 'Boots') return 'boots';
  if (slot === 'Belt') return 'belt';
  if (slot === 'Amulet') return 'amulet';
  if (/^Ring/.test(slot)) return 'ring';
  if (/^Jewel/.test(slot)) return 'jewel';
  if (/^Charm/.test(slot)) return 'charm';
  if (/^Flask/.test(slot)) return /mana/i.test(item.base) ? 'flaskMana' : 'flaskLife';
  if (/^Weapon/.test(slot)) for (const [re, k] of WEAPONS) if (re.test(item.base ?? '')) return k;
  return 'piece';
}

export function icon(kind) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `ico ico--${kind}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', PATHS[kind] ?? PATHS.piece);
  svg.append(p);
  return svg;
}
