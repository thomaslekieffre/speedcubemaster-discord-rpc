#!/usr/bin/env node
'use strict';

const sharp = require('sharp');
const fs    = require('fs');
const path  = require('path');

const SIZE = 512;
const OUT  = path.join(__dirname, 'output');
const BG   = '#0B0F1A';

fs.mkdirSync(OUT, { recursive: true });

// ── helpers ────────────────────────────────────────────────────────────────

const v    = (x, y)    => ({ x, y });
const sub  = (a, b)    => v(a.x - b.x, a.y - b.y);
const add  = (a, b)    => v(a.x + b.x, a.y + b.y);
const mul  = (a, s)    => v(a.x * s, a.y * s);
const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
const str  = pts       => pts.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

const poly = (pts, fill, stroke = 'none', sw = 0) =>
  `<polygon points="${str(pts)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;

const ln = (a, b, color, sw) =>
  `<line x1="${a.x.toFixed(2)}" y1="${a.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;

const wrap = content =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <rect width="${SIZE}" height="${SIZE}" fill="${BG}" rx="32"/>
  ${content}
</svg>`;

// ── Isometric NxN cube (3 rhombes parfaits dans un hexagone) ──────────────
//
//  L'hexagone régulier se décompose en :
//    TOP   = V0-V1-M-V5   (rhombe supérieur, blanc)
//    RIGHT = V1-V2-V3-M   (rhombe inférieur-droit, rouge)
//    LEFT  = V5-M-V3-V4   (rhombe inférieur-gauche, vert)
//
//  Paramétrage de chaque face : fp(O, dr, dc, r, c, n)
//    O   = coin origine du rhombe
//    dr  = vecteur "rangée" (direction r)
//    dc  = vecteur "colonne" (direction c)
//    → fp = O + r*dr/n + c*dc/n

function isoN(n) {
  const cx = 256, cy = 258;
  const R  = 190;
  const S3 = Math.sqrt(3) / 2; // sin 60°

  // Sommets du hexagone (dans le sens horaire depuis le sommet du haut)
  const V = [
    v(cx,        cy - R),       // 0 top
    v(cx + R*S3, cy - R/2),     // 1 top-right
    v(cx + R*S3, cy + R/2),     // 2 bottom-right
    v(cx,        cy + R),       // 3 bottom
    v(cx - R*S3, cy + R/2),     // 4 bottom-left
    v(cx - R*S3, cy - R/2),     // 5 top-left
  ];
  const M = v(cx, cy); // centre du hexagone

  // Génère un point dans l'espace paramétrique d'une face
  function fp(O, dr, dc, r, c) {
    return v(
      O.x + r * dr.x / n + c * dc.x / n,
      O.y + r * dr.y / n + c * dc.y / n,
    );
  }

  const G = 0.08; // gap entre stickers (en coordonnées paramétriques)

  const FACES = [
    // LEFT face (vert, bas-gauche) — dessiné en premier
    { O: V[5], dr: sub(V[4], V[5]), dc: sub(M, V[5]), bg: '#004d22', fg: '#00A651' },
    // RIGHT face (rouge, bas-droit)
    { O: V[1], dr: sub(V[2], V[1]), dc: sub(M, V[1]), bg: '#720000', fg: '#C41E3A' },
    // TOP face (blanc, haut) — dessiné en dernier pour passer par-dessus
    { O: V[0], dr: sub(V[5], V[0]), dc: sub(V[1], V[0]), bg: '#888888', fg: '#FFFFFF' },
  ];

  const parts = [];

  for (const { O, dr, dc, bg, fg } of FACES) {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        // Fond de la cellule (couleur sombre de la face)
        parts.push(poly(
          [fp(O,dr,dc,r,c), fp(O,dr,dc,r,c+1), fp(O,dr,dc,r+1,c+1), fp(O,dr,dc,r+1,c)],
          bg,
        ));
        // Sticker inséré
        parts.push(poly(
          [fp(O,dr,dc,r+G,c+G), fp(O,dr,dc,r+G,c+1-G), fp(O,dr,dc,r+1-G,c+1-G), fp(O,dr,dc,r+1-G,c+G)],
          fg,
        ));
      }
    }
  }

  // Contours extérieurs + arêtes internes
  const EW = n <= 3 ? 2.5 : n <= 5 ? 2 : 1.5;
  parts.push(poly([V[0],V[1],V[2],V[3],V[4],V[5]], 'none', '#000', EW));
  parts.push(ln(V[0], M, '#000', EW));
  parts.push(ln(V[2], M, '#000', EW));
  parts.push(ln(V[4], M, '#000', EW));

  return wrap(parts.join('\n  '));
}

// ── Pyraminx ───────────────────────────────────────────────────────────────

function pyraminxIcon() {
  const cx = 256, cy = 272;
  const R  = 205;
  const h  = R * Math.sqrt(3) / 2;

  const T  = v(cx,         cy - h * 2/3);
  const BL = v(cx - R / 2, cy + h / 3);
  const BR = v(cx + R / 2, cy + h / 3);

  // Point dans la grille triangulaire (row: 0=sommet, 3=base ; col: 0=gauche)
  function gp(row, col) {
    const left  = lerp(T, BL, row / 3);
    const right = lerp(T, BR, row / 3);
    return col === 0 && row === 0 ? T : lerp(left, right, row === 0 ? 0 : col / row);
  }

  // Inset d'un triangle vers son centre
  function inset(a, b, c, g = 0.06) {
    const center = v((a.x+b.x+c.x)/3, (a.y+b.y+c.y)/3);
    return [a, b, c].map(p => lerp(p, center, g));
  }

  const parts = [];
  parts.push(poly([T, BL, BR], '#7a5e00')); // fond

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c <= r; c++) {
      // Triangle vers le haut
      parts.push(poly(inset(gp(r, c), gp(r+1, c), gp(r+1, c+1)), '#FFD500'));
      // Triangle vers le bas (entre deux triangles upward)
      if (c < r) parts.push(poly(inset(gp(r, c), gp(r, c+1), gp(r+1, c+1)), '#c9a800'));
    }
  }
  parts.push(poly([T, BL, BR], 'none', '#000', 2.5));
  return wrap(parts.join('\n  '));
}

// ── Megaminx ────────────────────────────────────────────────────────────────

function megaminxIcon() {
  const cx = 256, cy = 265;
  const R  = 182;

  function penta(r, offset = -Math.PI / 2) {
    return Array.from({ length: 5 }, (_, i) => {
      const a = offset + (2 * Math.PI * i) / 5;
      return v(cx + r * Math.cos(a), cy + r * Math.sin(a));
    });
  }

  const outer  = penta(R);
  const mid    = penta(R * 0.52);
  const inner  = penta(R * 0.20);

  const FG = '#FF5800';
  const BG2 = '#993500';

  const parts = [];
  parts.push(poly(outer, BG2));

  // 5 régions trapézoïdales extérieures
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    parts.push(poly([outer[i], outer[j], mid[j], mid[i]], FG, '#000', 1));
  }
  // 5 régions intermédiaires
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    parts.push(poly([mid[i], mid[j], inner[j], inner[i]], FG, '#000', 1));
  }
  // Centre
  parts.push(poly(inner, FG, '#000', 1));
  parts.push(poly(outer, 'none', '#000', 2.5));
  return wrap(parts.join('\n  '));
}

// ── Skewb ────────────────────────────────────────────────────────────────────

function skewbIcon() {
  const cx = 256, cy = 256;
  const S  = 166;
  const ins = 72;

  const TL = v(cx-S, cy-S), TR = v(cx+S, cy-S);
  const BR = v(cx+S, cy+S), BL = v(cx-S, cy+S);
  const CT = v(cx, cy-ins), CR = v(cx+ins, cy);
  const CB = v(cx, cy+ins), CL = v(cx-ins, cy);

  function shrink(pts, margin) {
    const c = v(pts.reduce((s,p)=>s+p.x,0)/pts.length, pts.reduce((s,p)=>s+p.y,0)/pts.length);
    return pts.map(p => {
      const d = Math.hypot(p.x-c.x, p.y-c.y);
      return d < 1 ? p : lerp(p, c, margin / d);
    });
  }

  const REGIONS = [
    { pts: [TL, TR, CT], fill: '#003BA6' },  // haut
    { pts: [TR, BR, CR], fill: '#C41E3A' },  // droite
    { pts: [BR, BL, CB], fill: '#00A651' },  // bas
    { pts: [BL, TL, CL], fill: '#FFD500' },  // gauche
    { pts: [CT, CR, CB, CL], fill: '#FFFFFF' }, // centre
  ];

  const parts = [];
  parts.push(poly([TL, TR, BR, BL], '#444'));
  for (const { pts, fill } of REGIONS) {
    parts.push(poly(shrink(pts, 6), fill, '#000', 1));
  }
  parts.push(poly([TL, TR, BR, BL], 'none', '#000', 2.5));
  return wrap(parts.join('\n  '));
}

// ── Square-1 ─────────────────────────────────────────────────────────────────

function sq1Icon() {
  const cx = 256, cy = 256;
  const R   = 185;
  const STEPS = 12;

  // Couche haute : 4 grandes tranches (60°) + 4 petites (30°)
  const ANGLES = [];
  let a = -Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    ANGLES.push(a);
    a += i % 2 === 0 ? Math.PI / 3 : Math.PI / 6;
  }
  ANGLES.push(a);

  const FG = ['#C41E3A','#FFD500','#C41E3A','#FFD500','#C41E3A','#FFD500','#C41E3A','#FFD500'];
  const BK = ['#720000','#9e7e00','#720000','#9e7e00','#720000','#9e7e00','#720000','#9e7e00'];

  function arc(r, a0, a1, steps = STEPS) {
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = a0 + (a1 - a0) * i / steps;
      return v(cx + r * Math.cos(t), cy + r * Math.sin(t));
    });
  }

  const CENTER = v(cx, cy);
  const parts  = [];

  for (let i = 0; i < 8; i++) {
    const a0 = ANGLES[i], a1 = ANGLES[i + 1];
    const gap = 0.06;

    // Fond : secteur plein depuis le centre
    parts.push(`<polygon points="${str([CENTER, ...arc(R, a0, a1)])}" fill="${BK[i]}"/>`);

    // Sticker : secteur annulaire (R_out → R_in) légèrement inséré
    const R_out = R * 0.91;
    const R_in  = 28;
    const outer = arc(R_out, a0 + gap, a1 - gap);
    const inner = arc(R_in,  a1 - gap, a0 + gap); // sens inverse pour fermer la forme
    parts.push(`<polygon points="${str([...outer, ...inner])}" fill="${FG[i]}"/>`);
  }

  parts.push(`<circle cx="${cx}" cy="${cy}" r="${R}"  fill="none" stroke="#000" stroke-width="2.5"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="26"   fill="${BG}" stroke="#000" stroke-width="1.5"/>`);
  return wrap(parts.join('\n  '));
}

// ── Clock ────────────────────────────────────────────────────────────────────

function clockIcon() {
  const cx = 256, cy = 256;
  const DIAL_R = 46;
  const GAP    = 110;

  const positions = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++)
      positions.push(v(cx - GAP + col * GAP, cy - GAP + row * GAP));

  const HAND_ANGLES = [
    -Math.PI/3, Math.PI/4, -2*Math.PI/3,
     Math.PI/6, Math.PI*3/4, -Math.PI/2,
     Math.PI/3, Math.PI*5/6,  Math.PI/2,
  ];

  const parts = [];
  parts.push(`<rect x="${cx-196}" y="${cy-196}" width="392" height="392" rx="20" fill="#888"/>`);
  parts.push(`<rect x="${cx-186}" y="${cy-186}" width="372" height="372" rx="16" fill="#AAAAAA"/>`);

  for (let i = 0; i < 9; i++) {
    const { x, y } = positions[i];
    const ang = HAND_ANGLES[i];
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${DIAL_R}" fill="#F5F0E8" stroke="#555" stroke-width="1.5"/>`);
    for (let m = 0; m < 12; m++) {
      const ma = (m / 12) * 2 * Math.PI - Math.PI / 2;
      parts.push(`<line x1="${(x+(DIAL_R-5)*Math.cos(ma)).toFixed(1)}" y1="${(y+(DIAL_R-5)*Math.sin(ma)).toFixed(1)}" x2="${(x+(DIAL_R-10)*Math.cos(ma)).toFixed(1)}" y2="${(y+(DIAL_R-10)*Math.sin(ma)).toFixed(1)}" stroke="#888" stroke-width="1.5"/>`);
    }
    const hx = x + 30 * Math.cos(ang - Math.PI/2);
    const hy = y + 30 * Math.sin(ang - Math.PI/2);
    parts.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#222" stroke-width="4" stroke-linecap="round"/>`);
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#333"/>`);
  }
  return wrap(parts.join('\n  '));
}

// ── FTO ──────────────────────────────────────────────────────────────────────

function ftoIcon() {
  const cx = 256, cy = 256;
  const R  = 185;
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    return v(cx + R * Math.cos(a), cy + R * Math.sin(a));
  });

  const CENTER = v(cx, cy);
  const COLORS = ['#FFFFFF','#FFD500','#C41E3A','#FFFFFF','#003BA6','#00A651'];
  const DARKS  = ['#999','#9e7e00','#720000','#999','#001d5c','#004d22'];

  const parts = [];
  parts.push(poly(hex, '#444'));

  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    const triangle = [hex[i], hex[j], CENTER];
    const cc = v((hex[i].x+hex[j].x+CENTER.x)/3, (hex[i].y+hex[j].y+CENTER.y)/3);
    const shrunk = triangle.map(p => lerp(p, cc, 0.05));
    parts.push(poly(triangle, DARKS[i]));
    parts.push(poly(shrunk, COLORS[i], '#000', 0.5));
  }
  parts.push(poly(hex, 'none', '#000', 2.5));
  return wrap(parts.join('\n  '));
}

// ── Génération ────────────────────────────────────────────────────────────────

const ICONS = [
  { key: 'puzzle_2x2',   svg: () => isoN(2) },
  { key: 'puzzle_3x3',   svg: () => isoN(3) },
  { key: 'puzzle_4x4',   svg: () => isoN(4) },
  { key: 'puzzle_5x5',   svg: () => isoN(5) },
  { key: 'puzzle_6x6',   svg: () => isoN(6) },
  { key: 'puzzle_7x7',   svg: () => isoN(7) },
  { key: 'puzzle_pyra',  svg: () => pyraminxIcon() },
  { key: 'puzzle_skewb', svg: () => skewbIcon() },
  { key: 'puzzle_sq1',   svg: () => sq1Icon() },
  { key: 'puzzle_minx',  svg: () => megaminxIcon() },
  { key: 'puzzle_clock', svg: () => clockIcon() },
  { key: 'puzzle_fto',   svg: () => ftoIcon() },
];

(async () => {
  for (const { key, svg } of ICONS) {
    const outPath = path.join(OUT, `${key}.png`);
    await sharp(Buffer.from(svg())).png().toFile(outPath);
    console.log(`  ✅ ${key}.png`);
  }
  console.log(`\nFait ! ${ICONS.length} images dans ${OUT}`);
})();
