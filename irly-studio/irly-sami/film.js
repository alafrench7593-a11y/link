// IRLY — « Dubaï, on réserve quand ? » : Reel cartoon 2D de 24 s (9:16, 30 i/s).
// Brief : IRLY-Dubai-Reel.pdf. Personnages et décors dessinés ici, en code (aucune image reprise de la référence).
// Voix : ElevenLabs (Sami = Hugo, pote 1 = Leon, pote 2 = Gaspard, narratrice = Agathe), placées par audio/build_audio.py,
// qui écrit aussi audio/env.json : l'enveloppe de chaque voix pilote l'ouverture des bouches.
import * as M from './lib/motion.js';
const { W, H, E, TAU, clamp, lerp, prog, font, rrect, spring, SPRING, hash01 } = M;

const ENV = await fetch('audio/env.json').then((r) => r.json());
const voice = (who, t) => { const a = ENV[who], i = t * 100, k = Math.floor(i); if (!a || k < 0 || k >= a.length - 1) return 0; return lerp(a[k], a[k + 1], i - k); };
const talk = (who, t) => clamp(voice(who, t) * 1.15 * (0.85 + 0.15 * Math.sin(t * 47)), 0, 1);

const UI = 'UI', D = UI; // une seule famille, grasse et ronde, pour le style cartoon
const INK = '#1d1530', YELLOW = '#ffd23f', RED = '#e8364f', WHITE = '#ffffff', PINK = '#ff4f9a';
const LW = 7;
const sp = (t, t0, cfg = SPRING.bouncy) => spring(t - t0, cfg);

// --------------------------------------------------------------- personnages
const SAMI = { skin: '#b5774d', hair: 'curls', hairC: '#4a2a17', shirt: '#b99cf2', shorts: '#1f2a5c', shoe: WHITE };
const F1 = { skin: '#f2c6a0', hair: 'beanie', hairC: '#d2642a', hat: '#3fb37f', shirt: '#3fb37f', shorts: '#334', shoe: WHITE, blush: true };
const F2 = { skin: '#7b4b2f', hair: 'short', hairC: '#17110d', shirt: '#ff8a3d', shorts: '#334', shoe: WHITE, glasses: true };
const P1 = { skin: '#c88a5e', hair: 'bun', hairC: '#2a1a12', shirt: '#ff7a59', shorts: '#1f2a5c', shoe: WHITE, skirt: true, earring: true };
const P2 = { skin: '#f0c8a0', hair: 'short', hairC: '#6b4226', shirt: '#2fbf71', shorts: '#1f2a5c', shoe: WHITE, beard: true };
const P3 = { skin: '#5c3a24', hair: 'short', hairC: '#111111', shirt: '#4d7cff', shorts: '#1f2a5c', shoe: WHITE };
const G1 = { skin: '#f3c7a5', hair: 'bob', hairC: '#20140f', shirt: '#ff5d8f', shorts: '#ffffff', shoe: '#ff5d8f', skirt: true, earring: true, blush: true };
const G2 = { skin: '#8d5a3b', hair: 'afro', hairC: '#2b1a10', shirt: YELLOW, shorts: '#7a4cff', shoe: WHITE, skirt: true, earring: true };
const G3 = { skin: '#e9b48a', hair: 'ponytail', hairC: '#b5651d', shirt: '#45cbbf', shorts: '#1f2a5c', shoe: WHITE, skirt: true, blush: true };

function path(ctx, fill, lw = LW) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); };
const ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); };
function limb(ctx, pts, w, color, lw = LW) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = INK; ctx.lineWidth = w + lw * 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// bras : a = angle de l'épaule depuis la verticale (0 pendant, PI levé), b = pli du coude
const SHX = 54, SHY = -190, L1 = 56, L2 = 54;
function armPos(sgn, a, b) {
  const ex = sgn * SHX + sgn * Math.sin(a) * L1, ey = SHY + Math.cos(a) * L1;
  return [ex, ey, ex + sgn * Math.sin(a + b) * L2, ey + Math.cos(a + b) * L2, sgn * Math.sin(a + b), Math.cos(a + b)];
}
// position monde d'une main (sans inclinaison du corps)
function handWorld(p, side) { const [, , hx, hy] = armPos(side === 'L' ? -1 : 1, ...(side === 'L' ? p.armL : p.armR)); const s = p.s ?? 1; return [p.x + hx * s, p.y + hy * s]; }

function racket(ctx, x, y, dx, dy, color = '#ff5d5d', len = 1) {
  const a = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  limb(ctx, [0, 0, 62 * len, 0], 18, '#333');
  ell(ctx, 62 * len + 58, 0, 62, 52); path(ctx, color);
  ell(ctx, 62 * len + 58, 0, 44, 36); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
  ctx.fillStyle = INK;
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { circ(ctx, 62 * len + 58 + i * 15, j * 15, 3.4); ctx.fill(); }
  ctx.restore();
}
function phoneProp(ctx, x, y, dx, dy) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dx, -dy) * 0.5);
  rrect(ctx, -34, -128, 68, 128, 14); path(ctx, '#222');
  rrect(ctx, -26, -118, 52, 106, 8); ctx.fillStyle = '#6fd0ff'; ctx.fill();
  ctx.fillStyle = WHITE; ctx.beginPath(); // petit avion
  ctx.moveTo(-14, -60); ctx.lineTo(16, -72); ctx.lineTo(18, -66); ctx.lineTo(-6, -52); ctx.closePath(); ctx.fill();
  ctx.font = font(18, 900, UI); ctx.textAlign = 'center'; ctx.fillText('DXB', 0, -30);
  ctx.restore();
}

function person(ctx, p, t = 0) {
  const s = p.s ?? 1;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
  if (p.squash) ctx.scale(1 + p.squash * 0.6, 1 - p.squash);
  if (p.lean) ctx.rotate(p.lean);
  if (p.body !== false) {
    const st = p.step || 0, sw = p.walk ? Math.sin(st) * 18 : 0;
    limb(ctx, [-26, -72, -28 + sw, -18], 26, p.skin);
    limb(ctx, [26, -72, 28 - sw, -18], 26, p.skin);
    ell(ctx, -36 + sw, -12, 32, 17); path(ctx, p.shoe);
    ell(ctx, 36 - sw, -12, 32, 17); path(ctx, p.shoe);
    if (p.skirt) { ctx.beginPath(); ctx.moveTo(-58, -124); ctx.lineTo(58, -124); ctx.lineTo(78, -60); ctx.quadraticCurveTo(0, -46, -78, -60); ctx.closePath(); path(ctx, p.shorts); }
    else { rrect(ctx, -60, -124, 120, 64, 18); path(ctx, p.shorts); ctx.beginPath(); ctx.moveTo(0, -100); ctx.lineTo(0, -62); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); }
    rrect(ctx, -66, -214, 132, 106, 38); path(ctx, p.shirt);
    for (const side of ['L', 'R']) {
      const sgn = side === 'L' ? -1 : 1;
      const [a, b] = (side === 'L' ? p.armL : p.armR) || [0.25, 0.1];
      const [ex, ey, hx, hy, dx, dy] = armPos(sgn, a, b);
      limb(ctx, [sgn * SHX, SHY, ex, ey, hx, hy], 24, p.skin);
      circ(ctx, sgn * (SHX - 4), SHY + 4, 25); path(ctx, p.shirt);
      const hold = side === 'L' ? p.holdL : p.holdR;
      if (hold === 'racket') racket(ctx, hx, hy, dx, dy, p.racketC);
      if (hold === 'phone') phoneProp(ctx, hx, hy, dx, dy);
      if (hold === 'glass') { rrect(ctx, hx - 16, hy - 62, 32, 56, 8); path(ctx, 'rgba(255,255,255,0.75)'); rrect(ctx, hx - 12, hy - 40, 24, 30, 5); ctx.fillStyle = '#ff9f43'; ctx.fill(); }
      circ(ctx, hx, hy, p.fist && side === 'R' ? 20 : 17); path(ctx, p.skin);
    }
  }
  // tête
  ctx.save(); ctx.translate(0, -300); if (p.tilt) ctx.rotate(p.tilt); if (p.headS) ctx.scale(p.headS, p.headS);
  head(ctx, p, t);
  ctx.restore();
  ctx.restore();
}

function clipHead(ctx) { ctx.beginPath(); ctx.ellipse(0, 0, 105, 103, 0, 0, TAU); ctx.clip(); }
function hairBack(ctx, p) {
  const c = p.hairC;
  if (p.hair === 'afro') { const pts = []; for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; pts.push([Math.cos(a) * 128, -20 + Math.sin(a) * 118, 44]); } blobUnion(ctx, pts, c); circ(ctx, 0, -20, 130); ctx.fillStyle = c; ctx.fill(); }
  if (p.hair === 'bob') { rrect(ctx, -122, -96, 244, 196, 96); path(ctx, c); }
  if (p.hair === 'ponytail') { ell(ctx, 118, -10, 40, 82, -0.35); path(ctx, c); circ(ctx, 98, -66, 16); path(ctx, '#ff5d8f'); }
  if (p.hair === 'bun') { circ(ctx, 0, -112, 44); path(ctx, c); }
}
function blobUnion(ctx, pts, c, lw = LW) {
  ctx.fillStyle = INK; for (const [x, y, r] of pts) { circ(ctx, x, y, r + lw); ctx.fill(); }
  ctx.fillStyle = c; for (const [x, y, r] of pts) { circ(ctx, x, y, r); ctx.fill(); }
}
const CURLS = (() => {
  const a = [];
  for (let d = -182; d <= 2; d += 15) { const r = d * Math.PI / 180; a.push([Math.cos(r) * 90, Math.sin(r) * 88 - 10, 31]); }
  a.push([-44, -74, 34], [0, -88, 36], [44, -74, 34], [-74, -42, 28], [74, -42, 28], [-30, -64, 26], [12, -66, 26], [50, -58, 24]);
  return a;
})();
function hairFront(ctx, p) {
  const c = p.hairC;
  if (p.hair === 'curls') {
    blobUnion(ctx, CURLS, c);
    ctx.strokeStyle = shade(c, 1.6); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const [x, y, r] of CURLS.filter((_, i) => i % 3 === 0)) { ctx.beginPath(); ctx.arc(x, y, r * 0.55, -2.4, -1.2); ctx.stroke(); }
    return;
  }
  ctx.save(); clipHead(ctx); ctx.beginPath();
  if (p.hair === 'short') {
    ctx.moveTo(-112, 4); ctx.lineTo(-112, -130); ctx.lineTo(112, -130); ctx.lineTo(112, 4); ctx.lineTo(98, -18);
    ctx.quadraticCurveTo(70, -64, 26, -54); ctx.quadraticCurveTo(-24, -72, -66, -46); ctx.lineTo(-98, -18); ctx.closePath();
  } else if (p.hair === 'bob') {
    ctx.moveTo(-112, 30); ctx.lineTo(-112, -130); ctx.lineTo(112, -130); ctx.lineTo(112, 30); ctx.lineTo(90, 30);
    ctx.lineTo(84, -46); ctx.quadraticCurveTo(0, -38, -84, -46); ctx.lineTo(-90, 30); ctx.closePath();
  } else if (p.hair === 'afro') {
    ctx.moveTo(-112, -10); ctx.lineTo(-112, -130); ctx.lineTo(112, -130); ctx.lineTo(112, -10);
    ctx.quadraticCurveTo(70, -70, 0, -60); ctx.quadraticCurveTo(-70, -70, -112, -10); ctx.closePath();
  } else if (p.hair === 'ponytail' || p.hair === 'bun') {
    ctx.moveTo(-112, 0); ctx.lineTo(-112, -130); ctx.lineTo(112, -130); ctx.lineTo(112, 0); ctx.lineTo(100, -10);
    ctx.quadraticCurveTo(40, -88, -20, -62); ctx.quadraticCurveTo(-70, -50, -100, -10); ctx.closePath();
  } else if (p.hair === 'beanie') {
    ctx.restore();
    for (const sx of [-1, 1]) { blobUnion(ctx, [[sx * 92, -18, 20], [sx * 84, -40, 18]], c); }
    ctx.beginPath(); ctx.moveTo(-108, -36); ctx.bezierCurveTo(-112, -160, 112, -160, 108, -36); ctx.closePath(); path(ctx, p.hat);
    rrect(ctx, -116, -56, 232, 40, 18); path(ctx, shade(p.hat, 0.78));
    circ(ctx, 0, -150, 24); path(ctx, shade(p.hat, 1.25));
    return;
  } else { ctx.restore(); return; }
  path(ctx, c); ctx.restore();
}

function eye(ctx, x, st, look, skin) {
  ctx.lineCap = 'round';
  if (st === 'closed') { ctx.beginPath(); ctx.moveTo(x - 19, -2); ctx.quadraticCurveTo(x, 10, x + 19, -2); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); return; }
  if (st === 'happy') { ctx.beginPath(); ctx.moveTo(x - 19, 6); ctx.quadraticCurveTo(x, -18, x + 19, 6); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); return; }
  const k = st === 'wide' ? 1.18 : 1;
  ell(ctx, x, -2, 19 * k, 24 * k); path(ctx, WHITE, 6);
  const px = x + look[0] * 7, py = -2 + look[1] * 8 + (st === 'half' ? 7 : 0);
  ctx.save(); ell(ctx, x, -2, 19 * k, 24 * k); ctx.clip();
  circ(ctx, px, py, 10.5 * k); ctx.fillStyle = INK; ctx.fill();
  circ(ctx, px + 4, py - 4, 3.4); ctx.fillStyle = WHITE; ctx.fill();
  if (st === 'half') { ctx.fillStyle = skin; ctx.fillRect(x - 26, -32, 52, 30); }
  ctx.restore();
  if (st === 'half') { ctx.beginPath(); ctx.moveTo(x - 20, -2); ctx.lineTo(x + 20, -2); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
}
function brow(ctx, sgn, v) {
  const angry = Math.max(0, -v), raise = Math.max(0, v);
  const base = -44 - raise * 18, yi = base + angry * 16, yo = base - angry * 5 + raise * 4;
  ctx.beginPath(); ctx.moveTo(sgn * 16, yi); ctx.lineTo(sgn * 56, yo);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
}
function head(ctx, p, t) {
  hairBack(ctx, p);
  for (const sx of [-1, 1]) { circ(ctx, sx * 99, 8, 20); path(ctx, p.skin); }
  if (p.earring) for (const sx of [-1, 1]) { circ(ctx, sx * 100, 34, 7); path(ctx, YELLOW, 4); }
  ell(ctx, 0, 0, 102, 99); path(ctx, p.skin);
  if (p.beard) { ctx.save(); clipHead(ctx); ctx.beginPath(); ctx.arc(0, 0, 104, 0.15, Math.PI - 0.15); ctx.lineTo(-70, 40); ctx.quadraticCurveTo(0, 120, 70, 40); ctx.closePath(); ctx.fillStyle = shade(p.hairC, 1.05); ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore(); }
  hairFront(ctx, p);
  if (p.blush || p.cheeks) for (const sx of [-1, 1]) { ell(ctx, sx * 62, 40, 16, 10); ctx.fillStyle = 'rgba(255,90,120,0.35)'; ctx.fill(); }
  // yeux (clignement automatique)
  let st = p.eyes || 'open';
  const ph = (t + (p.seed || 0) * 1.37) % 3.3;
  if (st === 'open' && ph < 0.1 && !p.noBlink) st = 'closed';
  const look = p.look || [0, 0];
  eye(ctx, -37, p.eyeL || st, look, p.skin); eye(ctx, 37, p.eyeR || st, look, p.skin);
  if (p.glasses) { ctx.strokeStyle = INK; ctx.lineWidth = 6; for (const sx of [-1, 1]) { rrect(ctx, sx * 37 - 32, -30, 64, 54, 16); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.stroke(); }
  const bv = p.brow || 0;
  brow(ctx, -1, p.browL ?? bv); brow(ctx, 1, p.browR ?? bv);
  // nez
  ctx.beginPath(); ctx.moveTo(-9, 26); ctx.quadraticCurveTo(0, 36, 9, 26); ctx.strokeStyle = shade(p.skin, 0.62); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
  // bouche
  const m = p.mouth || 0, sm = p.smile ?? 0.3;
  if (m > 0.07) {
    const w = 22 + 12 * m + Math.max(0, sm) * 8, h = 7 + 34 * m, cy = 56 + h * 0.2;
    ctx.save(); ell(ctx, 0, cy, w, h); ctx.fillStyle = '#5b1426'; ctx.fill(); ctx.clip();
    ell(ctx, 0, cy + h * 0.85, w * 0.8, h * 0.6); ctx.fillStyle = '#ff6f86'; ctx.fill();
    if (m > 0.3) { ctx.fillStyle = WHITE; ctx.fillRect(-w, cy - h, w * 2, h * 0.34); }
    ctx.restore(); ell(ctx, 0, cy, w, h); path(ctx, null, 6);
  } else {
    ctx.beginPath(); ctx.moveTo(-28, 54); ctx.quadraticCurveTo(0, 54 + sm * 26, 28, 54);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }
}

// --------------------------------------------------------------- accessoires
const CASE_ARM = [1.15, 0.1], CASE_S = 0.85;
function suitcase(ctx, x, yb, s, hand) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  if (hand) {
    const hx = (hand[0] - x) / s, hy = (hand[1] - yb) / s;
    limb(ctx, [-18, -176, hx - 18, hy + 6], 7, '#999', 4); limb(ctx, [18, -176, hx + 18, hy + 6], 7, '#999', 4);
    rrect(ctx, hx - 30, hy - 6, 60, 18, 8); path(ctx, '#555', 5);
  }
  circ(ctx, -40, -6, 13); path(ctx, '#333', 5); circ(ctx, 40, -6, 13); path(ctx, '#333', 5);
  rrect(ctx, -66, -186, 132, 172, 24); path(ctx, '#ff6b5a');
  ctx.strokeStyle = shade('#ff6b5a', 0.72); ctx.lineWidth = 6;
  for (const xx of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(xx, -170); ctx.lineTo(xx, -30); ctx.stroke(); }
  rrect(ctx, -46, -150, 46, 34, 8); path(ctx, YELLOW, 4); // étiquette
  ctx.restore();
}
function ball(ctx, x, y, r = 22, rot = 0) {
  circ(ctx, x, y, r); path(ctx, '#e2f24a', 6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.arc(-r * 1.1, 0, r * 0.8, -0.9, 0.9); ctx.arc(r * 1.1, 0, r * 0.8, Math.PI - 0.9, Math.PI + 0.9);
  ctx.strokeStyle = WHITE; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
}
function shadow(ctx, x, y, w, a = 0.18) { ell(ctx, x, y, w, w * 0.2); ctx.fillStyle = `rgba(20,10,40,${a})`; ctx.fill(); }

// pancarte qui entre en léger dépassement puis rebondit
function signDrop(ctx, t, t0, fn, fromY = -500) {
  if (t < t0) return;
  const k = sp(t, t0, { stiffness: 230, damping: 12 });
  ctx.save(); ctx.translate(0, lerp(fromY, 0, k)); ctx.rotate((1 - k) * 0.08); fn(); ctx.restore();
}

// --------------------------------------------------------------- texte
function label(ctx, str, x, y, size, color, { w = 900, stroke = 0, sc = INK, align = 'center', weight = 900, fam = D } = {}) {
  ctx.font = font(size, weight, fam); ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = sc; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y, w); }
  ctx.fillStyle = color; ctx.fillText(str, x, y, w);
  ctx.textBaseline = 'alphabetic';
}

// Sous-titres : blanc gras sur cartouche noir, mot accentué en jaune, deux lignes au plus, au-dessus des commandes Instagram.
const CAP = [
  [0.25, 2.05, 'Les gars, Dubaï, on réserve quand ?', ['Dubaï,']],
  [2.30, 3.80, 'Après la paie.', ['paie.']],
  [3.88, 4.50, 'Laquelle ?', ['Laquelle']],
  [4.56, 6.75, 'Ça fait trois ans que t\'attends ta paie !', ['trois', 'ans']],
  [6.82, 8.50, 'Bon, moi, j\'y vais.', ['j\'y', 'vais.']],
  [8.75, 10.30, 'Dubaï, enfin !', ['Dubaï,']],
  [10.50, 11.95, 'Je joue avec qui, là ?', ['qui,']],
  [12.40, 13.92, 'Attends… IRLY ?', ['IRLY']],
  [14.12, 16.45, 'Sur IRLY, rejoins des francophones', ['francophones']],
  [16.45, 19.15, 'pour un padel, un resto ou la plage.', (t) => (t < 17.42 ? ['padel,'] : t < 18.22 ? ['resto'] : ['plage.'])],
  [19.30, 22.25, 'Et pour sortir entre filles, y a IRLY Girl.', ['IRLY', 'Girl.']],
  [22.38, 24.10, 'On remet ça demain ?', ['demain']],
];
function captions(ctx, t) {
  const c = CAP.find(([a, b]) => t >= a && t < b); if (!c) return;
  const [a, , str, hiDef] = c; const hi = typeof hiDef === 'function' ? hiDef(t) : hiDef;
  const size = 58; ctx.font = font(size, 900, UI);
  const words = str.split(' '), sw = ctx.measureText(' ').width, maxW = 860;
  const lines = [[]]; let lw = 0;
  for (const w of words) { const ww = ctx.measureText(w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([w, ww]); lw += ww + sw; }
  const widths = lines.map((l) => l.reduce((s, [, ww]) => s + ww, 0) + sw * (l.length - 1));
  const lh = 74, bw = Math.max(...widths) + 56, bh = lines.length * lh + 26, cy = 1530;
  const k = E.outBack(prog(t, a, a + 0.12), 2.2);
  ctx.save(); ctx.translate(W / 2, cy); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.globalAlpha = clamp(k * 1.5);
  rrect(ctx, -bw / 2, -bh / 2, bw, bh, 22); ctx.fillStyle = 'rgba(12,8,20,0.92)'; ctx.fill();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((l, i) => {
    let x = -widths[i] / 2; const y = -bh / 2 + 13 + lh * (i + 0.5) + 2;
    for (const [w, ww] of l) { ctx.fillStyle = hi.includes(w) ? YELLOW : WHITE; ctx.fillText(w, x, y); x += ww + sw; }
  });
  ctx.restore(); ctx.textBaseline = 'alphabetic';
}

// --------------------------------------------------------------- décors
function salonBG(ctx, t) {
  ctx.fillStyle = '#c8b4f3'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#bba5ee'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 60, 1180);
  // fenêtre sous la pluie
  const wx = 560, wy = 420, ww = 420, wh = 400;
  rrect(ctx, wx, wy, ww, wh, 14); path(ctx, '#3a4777', 10);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 14); ctx.clip();
  ctx.fillStyle = '#2c365f'; for (let i = 0; i < 6; i++) { const bx = wx + 10 + i * 72, bh = 90 + hash01(i, 4) * 150; ctx.fillRect(bx, wy + wh - bh, 58, bh); }
  ctx.fillStyle = '#f7d774'; for (let i = 0; i < 14; i++) { if (hash01(i, 9) > 0.55) ctx.fillRect(wx + 22 + (i % 6) * 72, wy + wh - 60 - Math.floor(i / 6) * 40, 12, 16); }
  ctx.strokeStyle = 'rgba(210,225,255,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x0 = wx + hash01(i, 1) * ww, sp0 = 900 + hash01(i, 2) * 500, y0 = wy + ((hash01(i, 3) * wh + t * sp0) % (wh + 60)) - 30; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - 8, y0 + 34); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = INK; ctx.fillRect(wx + ww / 2 - 5, wy, 10, wh); ctx.fillRect(wx, wy + wh / 2 - 5, ww, 10);
  rrect(ctx, wx, wy, ww, wh, 14); path(ctx, null, 12);
  rrect(ctx, wx - 24, wy + wh - 6, ww + 48, 30, 10); path(ctx, WHITE);
  // lampe et plante
  limb(ctx, [130, 1180, 130, 700], 10, '#555', 5); ctx.beginPath(); ctx.moveTo(70, 700); ctx.lineTo(190, 700); ctx.lineTo(160, 600); ctx.lineTo(100, 600); ctx.closePath(); path(ctx, YELLOW);
  // sol
  ctx.fillStyle = '#9a80d8'; ctx.fillRect(0, 1180, W, H - 1180);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 1180); ctx.lineTo(W, 1180); ctx.stroke();
  ell(ctx, 560, 1440, 470, 90); path(ctx, '#f39cc3', 6);
}
function couch(ctx, t, back) {
  if (back) { rrect(ctx, 420, 880, 640, 300, 70); path(ctx, '#2ba69a'); return; }
  rrect(ctx, 400, 1120, 680, 190, 50); path(ctx, '#23948a');
  rrect(ctx, 380, 980, 110, 330, 50); path(ctx, '#2ba69a'); rrect(ctx, 990, 980, 110, 330, 50); path(ctx, '#2ba69a');
  rrect(ctx, 430, 1300, 40, 60, 10); path(ctx, '#5a3b2a'); rrect(ctx, 1010, 1300, 40, 60, 10); path(ctx, '#5a3b2a');
}
function blanket(ctx, t) {
  ctx.beginPath(); ctx.moveTo(470, 1240);
  ctx.bezierCurveTo(470, 1050, 520, 1000, 620, 1010); ctx.bezierCurveTo(700, 1018, 740, 1060, 760, 1060);
  ctx.bezierCurveTo(780, 1060, 810, 1012, 880, 1012); ctx.bezierCurveTo(980, 1012, 1010, 1080, 1010, 1240);
  ctx.quadraticCurveTo(740, 1290, 470, 1240); ctx.closePath();
  path(ctx, '#ffcf4a');
  ctx.save(); ctx.clip(); ctx.fillStyle = '#f29e1f';
  for (let i = 0; i < 60; i++) { circ(ctx, 470 + (i % 10) * 58 + (Math.floor(i / 10) % 2) * 29, 1000 + Math.floor(i / 10) * 48, 9); ctx.fill(); }
  ctx.restore();
}
function windowView(ctx, x, y, w, h, t) {
  ctx.save(); rrect(ctx, x, y, w, h, 18); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5cc6ff'); g.addColorStop(1, '#d8f4ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  circ(ctx, x + w * 0.78, y + h * 0.26, 70); path(ctx, '#ffd23f', 6);
  for (let i = 0; i < 7; i++) {
    const bx = x + 20 + i * (w / 7), bh = h * (0.25 + hash01(i, 21) * 0.4), bw = w / 9;
    rrect(ctx, bx, y + h - bh, bw, bh + 20, 6); path(ctx, ['#7fb2e5', '#9cc7ef', '#6aa3dc'][i % 3], 5);
  }
  // une tour très haute, effilée
  ctx.beginPath(); ctx.moveTo(x + w * 0.42, y + h); ctx.lineTo(x + w * 0.47, y + h * 0.12); ctx.lineTo(x + w * 0.48, y + 10); ctx.lineTo(x + w * 0.49, y + h * 0.12); ctx.lineTo(x + w * 0.54, y + h); ctx.closePath(); path(ctx, '#b7d6f3', 5);
  palm(ctx, x + 70, y + h + 10, 0.9, t); palm(ctx, x + w - 60, y + h + 10, 0.8, t + 1);
  ctx.restore();
}
function palm(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(10, -150, 0, -300); ctx.lineTo(18, -300); ctx.quadraticCurveTo(30, -150, 14, 0); ctx.closePath(); path(ctx, '#b8793d', 6);
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 2 + k) * 0.04;
    ctx.save(); ctx.translate(8, -300); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(70, -36, 150, 12); ctx.quadraticCurveTo(70, -6, 0, 0); path(ctx, '#2fbf71', 5);
    ctx.restore();
  }
  ctx.restore();
}
function airportBG(ctx, t) {
  ctx.fillStyle = '#8fd6ff'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) { const x = 40 + i * 340, y = 560, w = 320, h = 600; windowView(ctx, x, y, w, h, t); rrect(ctx, x, y, w, h, 18); path(ctx, null, 12); }
  ctx.fillStyle = '#eaf6ff'; ctx.fillRect(0, 1160, W, H - 1160);
  ctx.strokeStyle = '#c3dcef'; ctx.lineWidth = 4;
  for (let y = 1220; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let x = -400; x < W + 400; x += 160) { ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.55, 1160); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 1160); ctx.lineTo(W, 1160); ctx.stroke();
}
function dxbSign(ctx) {
  limb(ctx, [300, -40, 300, 330], 6, '#666', 3); limb(ctx, [780, -40, 780, 330], 6, '#666', 3);
  rrect(ctx, 140, 320, 800, 180, 30); path(ctx, '#1f2a5c', 9);
  label(ctx, 'DUBAÏ • DXB', 540, 414, 112, YELLOW, { w: 740 });
}
function courtBG(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 780); g.addColorStop(0, '#6fd0ff'); g.addColorStop(1, '#d6f4ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 800);
  // tours de la Marina
  const T = [[20, 330, 120, '#5aa9e6'], [150, 230, 110, '#8ac6f0'], [270, 380, 130, '#3d7fc4'], [610, 260, 120, '#6fb3ea'], [740, 420, 110, '#9fd0f5'], [860, 300, 130, '#4f93d6'], [990, 470, 100, '#7fbcee']];
  for (const [x, top, w, c] of T) {
    rrect(ctx, x, top, w, 820 - top, 10); path(ctx, c, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let yy = top + 30; yy < 760; yy += 44) for (let xx = x + 16; xx < x + w - 20; xx += 30) ctx.fillRect(xx, yy, 14, 22);
  }
  // tour torsadée
  ctx.save(); ctx.beginPath(); ctx.moveTo(430, 820); ctx.lineTo(420, 180); ctx.lineTo(560, 160); ctx.lineTo(570, 820); ctx.closePath(); path(ctx, '#2f6fb4', 6); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 10; for (let yy = 160; yy < 820; yy += 46) { ctx.beginPath(); ctx.moveTo(400, yy + 30); ctx.lineTo(600, yy - 10); ctx.stroke(); }
  ctx.restore();
  // vitres du court
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 700, W, 120);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; for (let x = 0; x <= W; x += 180) { ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x, 820); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 700); ctx.lineTo(W, 700); ctx.stroke();
  // sol turquoise
  ctx.fillStyle = '#1fb3a3'; ctx.fillRect(0, 820, W, H - 820);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(W, 820); ctx.stroke();
  ctx.strokeStyle = WHITE; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(200, 860); ctx.lineTo(880, 860); ctx.lineTo(1060, 1800); ctx.lineTo(20, 1800); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(540, 860); ctx.lineTo(540, 1800); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 1260); ctx.lineTo(930, 1260); ctx.stroke();
  // filet
  ctx.fillStyle = 'rgba(30,25,50,0.55)'; ctx.fillRect(100, 1010, 880, 70);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; for (let x = 100; x < 980; x += 22) { ctx.beginPath(); ctx.moveTo(x, 1010); ctx.lineTo(x, 1080); ctx.stroke(); }
  rrect(ctx, 96, 1000, 888, 18, 6); path(ctx, WHITE, 5);
  limb(ctx, [100, 1000, 100, 1090], 12, '#444', 4); limb(ctx, [980, 1000, 980, 1090], 12, '#444', 4);
}
function emptySpot(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 30; ell(ctx, 0, 0, 90, 26); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.stroke(); ctx.setLineDash([]);
  label(ctx, '?', 0, -110 - Math.sin(t * 5 + x) * 8, 120, WHITE, { stroke: 14 });
  ctx.restore();
}
function restoBG(ctx) {
  ctx.fillStyle = '#ffb07c'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffc39a'; for (let x = 0; x < W; x += 140) ctx.fillRect(x, 0, 70, 1200);
  ctx.beginPath(); ctx.moveTo(300, 1000); ctx.lineTo(300, 520); ctx.arc(540, 520, 240, Math.PI, 0); ctx.lineTo(780, 1000); ctx.closePath(); path(ctx, '#3b2a6b', 10);
  ctx.save(); ctx.clip(); for (let i = 0; i < 20; i++) { circ(ctx, 320 + hash01(i, 5) * 440, 300 + hash01(i, 6) * 600, 3 + hash01(i, 7) * 4); ctx.fillStyle = '#ffe9a8'; ctx.fill(); } ctx.restore();
  ctx.fillStyle = '#b4583a'; ctx.fillRect(0, 1200, W, H - 1200);
}
function restoTable(ctx) {
  rrect(ctx, 40, 1160, 1000, 120, 30); path(ctx, WHITE);
  ctx.fillStyle = '#ff6b5a'; for (let x = 70; x < 1020; x += 80) ctx.fillRect(x, 1170, 40, 100);
  rrect(ctx, 40, 1160, 1000, 120, 30); path(ctx, null);
  rrect(ctx, 80, 1270, 920, 260, 20); path(ctx, '#f4e7d6');
}
function plate(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(ctx, 0, 0, 150, 58); path(ctx, WHITE); ell(ctx, 0, -4, 100, 36); path(ctx, '#f1f1f1', 4);
  blobUnion(ctx, [[-30, -16, 30], [10, -24, 32], [40, -10, 26], [0, -2, 30]], '#ffb347', 5);
  ell(ctx, -6, -34, 22, 10, -0.5); path(ctx, '#2fbf71', 4); circ(ctx, 34, -26, 10); path(ctx, RED, 4);
  ctx.restore();
}
function beachBG(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#59c3ff'); g.addColorStop(1, '#bfeaff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 920);
  circ(ctx, 860, 330, 110); path(ctx, YELLOW);
  ctx.fillStyle = '#1e9bd7'; ctx.fillRect(0, 900, W, 220);
  ctx.strokeStyle = WHITE; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const x = ((i * 160 + t * 60) % 1300) - 100, y = 950 + (i % 3) * 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 14, x + 60, y); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 900); ctx.lineTo(W, 900); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 1120); for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, 1100 + Math.sin(t * 3 + x) * 8, x + 60, 1120); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); path(ctx, '#ffd98a');
  palm(ctx, 70, 1250, 1.2, t);
}
function beachBall(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const cols = [RED, WHITE, '#3d7fff', YELLOW, WHITE, '#2fbf71'];
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (i / 6) * TAU, ((i + 1) / 6) * TAU); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); }
  circ(ctx, 0, 0, r); path(ctx, null); circ(ctx, 0, 0, r * 0.18); path(ctx, WHITE, 5);
  ctx.restore();
}
function terraceBG(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1150); g.addColorStop(0, '#ff7eb6'); g.addColorStop(1, '#ffc1a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d65f9c';
  const sky = [[0, 860, 140], [130, 760, 110], [250, 900, 160], [420, 700, 90], [520, 820, 150], [680, 740, 120], [820, 880, 130], [950, 790, 130]];
  for (const [x, y, w] of sky) { rrect(ctx, x, y, w, 1200 - y, 8); ctx.fill(); }
  // guirlande
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, 330); ctx.quadraticCurveTo(540, 520, 1100, 330); ctx.stroke();
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = lerp(-20, 1100, u), y = 330 + 4 * u * (1 - u) * 95; const on = 0.6 + 0.4 * Math.sin(t * 6 + i * 1.7); circ(ctx, x, y + 22, 15); path(ctx, `rgba(255,${200 + 40 * on | 0},${90 + 60 * on | 0},1)`, 4); }
  // garde-corps
  ctx.fillStyle = '#ffe3ef'; ctx.fillRect(0, 1150, W, H - 1150);
  rrect(ctx, -20, 1040, W + 40, 26, 8); path(ctx, WHITE);
  for (let x = 30; x < W; x += 70) { rrect(ctx, x, 1066, 16, 90, 6); path(ctx, WHITE, 5); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 1150); ctx.lineTo(W, 1150); ctx.stroke();
}
function terraceTable(ctx) {
  rrect(ctx, 520, 1290, 40, 220, 10); path(ctx, '#ddd'); ell(ctx, 540, 1510, 120, 26); path(ctx, '#ddd');
  ell(ctx, 540, 1280, 270, 64); path(ctx, WHITE);
  const glass = (x, c, straw) => { rrect(ctx, x - 26, 1180, 52, 90, 12); path(ctx, 'rgba(255,255,255,0.8)'); rrect(ctx, x - 20, 1210, 40, 54, 8); ctx.fillStyle = c; ctx.fill(); limb(ctx, [x + 6, 1214, x + 22, 1150], 6, straw, 3); };
  glass(430, '#ff5d8f', YELLOW); glass(540, '#ff9f43', '#2fbf71'); glass(650, '#45cbbf', PINK);
}

// --------------------------------------------------------------- scènes
const T_WIPE0 = 7.22, T_WIPE1 = 7.72, T_COURT = 10.30, T_PHONE = 11.95, T_CARD = 14.0, T_POP = 16.5, T_RESTO = 17.42, T_BEACH = 18.22, T_GIRLS = 19.2, T_END = 22.3;

function sceneSalon(ctx, t) {
  const zIn = E.outExpo(prog(t, 4.45, 4.58)), zOut = E.inOutCubic(prog(t, 6.62, 6.86));
  const z = 1 + 0.85 * zIn - 0.85 * zOut;
  ctx.save(); M.zoomAbout(ctx, z, 300, 1010);
  salonBG(ctx, t);
  couch(ctx, t, true);
  // potes sous le plaid
  const f1yawn = t > 1.95 && t < 2.32 ? Math.sin(prog(t, 1.95, 2.32) * Math.PI) : 0;
  const after = t > 6.86;
  person(ctx, { ...F1, x: 625, y: 960 + 300 * 0.82, s: 0.82, body: false, eyes: after ? 'half' : f1yawn > 0.2 ? 'closed' : 'half', mouth: Math.max(f1yawn, talk('f1', t)), smile: -0.1, tilt: -0.12 + f1yawn * 0.1, look: after ? [-1, 0] : [-0.6, 0.3], seed: 1 }, t);
  const f2open = t > 3.76;
  person(ctx, { ...F2, x: 865, y: 955 + 300 * 0.82, s: 0.82, body: false, eyeL: after ? 'open' : 'closed', eyeR: f2open ? 'open' : 'closed', mouth: talk('f2', t), smile: -0.25, brow: f2open ? -0.25 : 0, tilt: 0.08, look: [-1, 0.1], noBlink: true, seed: 2 }, t);
  blanket(ctx, t);
  couch(ctx, t, false);
  // Sami
  const walk = prog(t, 7.0, 7.5);
  const sx = 300 + 950 * E.inCubic(walk);
  const showPhone = t < 2.1 ? E.outBack(prog(t, 0.25, 0.55)) * (1 - prog(t, 1.95, 2.15)) : 0;
  const angry = t > 4.45 && t < 6.85;
  const m = talk('sami', t);
  const gesture = angry ? Math.sin(t * 9) * 0.25 : 0;
  const p = {
    ...SAMI, x: sx, y: 1400, s: 1.2, seed: 0,
    armL: CASE_ARM, armR: showPhone > 0.01 ? [lerp(0.3, 2.0, showPhone), lerp(0.1, 0.55, showPhone)] : angry ? [1.15 + gesture, 0.9] : [0.28, 0.12],
    holdR: showPhone > 0.3 ? 'phone' : null,
    mouth: m, smile: t < 2.1 ? 0.8 : angry ? -0.5 : t > 7.0 ? 0.9 : t > 6.8 ? 0.4 : -0.1,
    brow: t < 2.1 ? 0.45 : angry ? -1 : t > 6.8 ? 0.3 : -0.15,
    look: t < 2.1 ? [0.7, 0] : angry ? [0.4, 0.1] : t > 6.8 ? [1, 0] : [1, 0.15],
    eyes: t > 7.0 ? 'open' : 'open', walk: walk > 0, step: t * 16,
    squash: t > 4.45 && t < 4.6 ? 0.06 * Math.sin(prog(t, 4.45, 4.6) * Math.PI) : 0,
    fist: angry,
  };
  // la poignée de la valise grince sous sa main
  const squeeze = t > 6.33 && t < 6.7 ? Math.sin(prog(t, 6.33, 6.7) * Math.PI * 4) * 5 : 0;
  const hand = handWorld(p, 'L');
  suitcase(ctx, hand[0], 1400, CASE_S, [hand[0], hand[1] + squeeze]);
  shadow(ctx, sx, 1405, 120);
  person(ctx, p, t);
  if (squeeze) { ctx.strokeStyle = INK; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = -2.6 + i * 0.5; ctx.beginPath(); ctx.moveTo(hand[0] + Math.cos(a) * 40, hand[1] + Math.sin(a) * 40); ctx.lineTo(hand[0] + Math.cos(a) * 62, hand[1] + Math.sin(a) * 62); ctx.stroke(); } }
  ctx.restore();

  // bandeau jaune « ON RÉSERVE ? »
  if (t < 4.45) signDrop(ctx, t, 0.3, () => {
    ctx.save(); ctx.translate(540, 300); ctx.rotate(-0.04);
    rrect(ctx, -380, -80, 760, 160, 24); path(ctx, YELLOW, 9);
    label(ctx, 'ON RÉSERVE ?', 0, 4, 116, INK, { w: 680 });
    ctx.restore();
  }, -420);
  // trois calendriers, trois tampons REPORTÉ
  [[4.9, '2024', -0.08, 0], [5.5, '2025', 0.06, 1], [6.1, '2026', -0.03, 2]].forEach(([t0, yr, rot, i]) => {
    if (t < t0 || t > 6.75) return;
    const k = E.outBack(prog(t, t0, t0 + 0.22), 1.4), ex = i < 2 ? E.inCubic(prog(t, t0 + 0.5, t0 + 0.68)) : E.inCubic(prog(t, 6.55, 6.75));
    if (ex >= 1) return;
    ctx.save(); ctx.translate(lerp(1400, 800, k) - ex * 200, 720 - ex * 1100); ctx.rotate(rot - ex * 0.5); ctx.scale(0.9, 0.9);
    rrect(ctx, -230, -200, 460, 400, 26); path(ctx, WHITE, 9);
    ctx.beginPath(); ctx.roundRect(-230, -200, 460, 110, [26, 26, 0, 0]); path(ctx, '#4d7cff', 9);
    for (const rx of [-120, 120]) { rrect(ctx, rx - 12, -230, 24, 60, 10); path(ctx, '#ccc', 6); }
    label(ctx, yr, 0, -142, 72, WHITE);
    ctx.fillStyle = '#d8d2ea'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { rrect(ctx, -190 + c * 64, -66 + r * 62, 44, 40, 8); ctx.fill(); }
    // tampon
    const ks = prog(t, t0 + 0.22, t0 + 0.32);
    if (ks > 0) {
      const sc = lerp(2.2, 1, E.outCubic(ks));
      ctx.save(); ctx.translate(0, 40); ctx.rotate(-0.22); ctx.scale(sc, sc); ctx.globalAlpha = clamp(ks * 2);
      rrect(ctx, -200, -64, 400, 128, 16); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.stroke();
      label(ctx, 'REPORTÉ', 0, 4, 92, RED, { w: 370 });
      ctx.restore();
    }
    ctx.restore();
  });
  // secousse au tampon
}

function sceneAirport(ctx, t) {
  airportBG(ctx, t);
  signDrop(ctx, t, 7.62, () => dxbSign(ctx), -560);
  const k = E.outCubic(prog(t, 7.5, 8.4));
  const sx = lerp(-180, 520, k);
  const cheer = prog(t, 8.68, 8.85) * (1 - prog(t, 10.05, 10.25));
  const jump = t > 8.68 ? Math.abs(Math.sin((t - 8.68) * 5.2)) * 70 * (1 - prog(t, 9.4, 10.0)) : 0;
  const p = {
    ...SAMI, x: sx, y: 1460 - jump, s: 1.2, seed: 3,
    armL: cheer > 0 ? [lerp(CASE_ARM[0], 2.75, cheer), lerp(CASE_ARM[1], 0.25, cheer)] : CASE_ARM,
    armR: cheer > 0 ? [lerp(0.3, 2.75, cheer), lerp(0.1, 0.25, cheer)] : [0.25 + Math.sin(t * 9) * 0.2, 0.15],
    mouth: talk('sami', t), smile: 1, brow: 0.5, eyes: t > 8.7 && t < 9.6 ? 'happy' : 'open', look: [0.3, -0.2],
    walk: k < 0.98, step: t * 15,
  };
  const frozen = handWorld({ ...p, x: 520, y: 1460 }, 'L');
  const hand = t > 8.68 ? frozen : handWorld(p, 'L');
  suitcase(ctx, hand[0] - 130, 1460, CASE_S, hand);
  shadow(ctx, sx, 1465, 120 - jump * 0.4);
  person(ctx, p, t);
}

// rebonds de la balle sur le court vide
const BOUNCE = [[10.32, 0], [10.84, 270], [11.26, 180], [11.58, 120], [11.82, 75], [12.0, 45], [12.14, 25]];
function ballY(t) {
  for (let i = 0; i < BOUNCE.length - 1; i++) {
    const [a] = BOUNCE[i], [b, h] = BOUNCE[i + 1];
    if (t >= a && t < b) { const u = (t - a) / (b - a); return 4 * u * (1 - u) * h; }
  }
  return 0;
}

function courtSami(t, extra = {}) {
  return { ...SAMI, x: 290, y: 1440, s: 1.15, seed: 4, armL: [0.3, 0.1], armR: [0.6, 1.9], holdR: 'racket', racketC: '#ffd23f', mouth: talk('sami', t), ...extra };
}

function sceneCourtEmpty(ctx, t) {
  courtBG(ctx, t);
  emptySpot(ctx, 790, 1430, 1, t); emptySpot(ctx, 380, 930, 0.72, t + 0.4); emptySpot(ctx, 720, 930, 0.72, t + 0.8);
  const bx = 560 + (t - T_COURT) * 30;
  shadow(ctx, bx, 1312, 26 - ballY(t) * 0.05, 0.25);
  ball(ctx, bx, 1290 - ballY(t), 22, t * 6);
  const lk = Math.sin((t - 10.5) * 2.4);
  shadow(ctx, 290, 1445, 115);
  person(ctx, courtSami(t, { smile: -0.35, brow: 0.25, look: [lk, lk > 0 ? -0.6 : -0.2] }), t);
}

function scenePhone(ctx, t) {
  courtBG(ctx, t);
  emptySpot(ctx, 380, 930, 0.72, t + 0.4); emptySpot(ctx, 720, 930, 0.72, t + 0.8);
  ball(ctx, 560 + (t - T_COURT) * 30, 1290 - ballY(t), 22, 0);
  shadow(ctx, 290, 1445, 115);
  const raise = prog(t, 12.2, 12.35);
  person(ctx, courtSami(t, { smile: 0.1, browR: lerp(0.1, 1, raise), browL: lerp(0.1, -0.15, raise), look: [1, 0.1], tilt: 0.06 * raise }), t);
  // le téléphone remonte dans le cadre
  const k = sp(t, 11.98, { stiffness: 210, damping: 17 });
  const buzz = (t > 12.0 && t < 12.22) || (t > 12.32 && t < 12.54) ? Math.sin(t * 160) * 9 : 0;
  const zoom = E.inOutCubic(prog(t, 13.8, 14.0));
  ctx.save(); ctx.translate(730 + buzz, lerp(2500, 1030, k)); ctx.rotate(-0.07 * (1 - zoom));
  ctx.scale(lerp(1, 2.4, zoom), lerp(1, 2.4, zoom));
  phoneScreen(ctx, t);
  ctx.restore();
  if (zoom > 0) { ctx.fillStyle = `rgba(255,255,255,${zoom})`; ctx.fillRect(0, 0, W, H); }
}
function phoneScreen(ctx, t) {
  rrect(ctx, -250, -480, 500, 960, 70); path(ctx, '#15121f', 10);
  const g = ctx.createLinearGradient(0, -450, 0, 450); g.addColorStop(0, '#3b2a8f'); g.addColorStop(1, '#ff6fae');
  rrect(ctx, -228, -458, 456, 916, 54); ctx.fillStyle = g; ctx.fill();
  rrect(ctx, -70, -440, 140, 38, 19); ctx.fillStyle = '#000'; ctx.fill();
  label(ctx, '18:30', 0, -300, 130, WHITE, { fam: D });
  label(ctx, 'Dubai Marina', 0, -205, 34, 'rgba(255,255,255,0.85)', { weight: 700, fam: UI });
  const k = E.outBack(prog(t, 12.4, 12.62), 2);
  if (k <= 0) return;
  ctx.save(); ctx.translate(0, -60); ctx.scale(lerp(0.7, 1, k), lerp(0.7, 1, k)); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, -222, -100, 444, 210, 32); ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.fill();
  ctx.save(); rrect(ctx, -186, -66, 72, 72, 18); ctx.clip(); ctx.drawImage(IMG.icon, -186, -66, 72, 72); ctx.restore();
  label(ctx, 'IRLY', -100, -50, 34, INK, { align: 'left', fam: UI });
  label(ctx, 'maintenant', 200, -50, 24, '#888', { align: 'right', weight: 700, fam: UI });
  label(ctx, 'Padel à la Marina •', -200, 22, 34, INK, { align: 'left', weight: 800, fam: UI, w: 400 });
  label(ctx, 'On cherche un quatrième !', -200, 66, 34, INK, { align: 'left', weight: 800, fam: UI, w: 400 });
  ctx.restore();
}

function avatar(ctx, who, x, y, r, t, extra = {}) {
  ctx.save(); circ(ctx, x, y, r); ctx.fillStyle = '#efe9ff'; ctx.fill(); ctx.clip();
  person(ctx, { ...who, x, y: y + 0.12 * r + 300 * (r / 125), s: r / 125, body: false, smile: 0.8, ...extra }, t);
  ctx.restore(); circ(ctx, x, y, r); path(ctx, null, 7);
}
function sceneCard(ctx, t) {
  courtBG(ctx, t); ctx.fillStyle = 'rgba(25,15,50,0.55)'; ctx.fillRect(0, 0, W, H);
  const k = sp(t, T_CARD, SPRING.snappy);
  ctx.save(); ctx.translate(540, 880); ctx.scale(lerp(0.6, 1, k), lerp(0.6, 1, k));
  rrect(ctx, -440, -520, 880, 1040, 48); path(ctx, WHITE, 10);
  ctx.save(); rrect(ctx, -390, -470, 110, 110, 26); ctx.clip(); ctx.drawImage(IMG.icon, -390, -470, 110, 110); ctx.restore();
  label(ctx, 'Padel à la Marina', -250, -440, 58, INK, { align: 'left', w: 640 });
  label(ctx, 'Dubai Marina • Francophones', -250, -382, 32, '#7a7390', { align: 'left', weight: 700, fam: UI, w: 620 });
  ctx.strokeStyle = '#eee8f7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-390, -320); ctx.lineTo(390, -320); ctx.stroke();
  // trois joueurs et une place libre
  const xs = [-300, -100, 100, 300];
  [P1, P2, P3].forEach((who, i) => avatar(ctx, who, xs[i], -150, 88, t, { seed: i + 5, look: [0, 0.2] }));
  const joined = t > 15.85;
  if (joined) { const kj = E.outBack(prog(t, 15.85, 16.05), 2.4); ctx.save(); ctx.translate(xs[3], -150); ctx.scale(kj, kj); avatar(ctx, SAMI, 0, 0, 88, t, { eyes: 'happy', mouth: 0.4 }); ctx.restore(); }
  else {
    ctx.setLineDash([16, 12]); circ(ctx, xs[3], -150, 88); ctx.strokeStyle = '#a99fd0'; ctx.lineWidth = 7; ctx.stroke(); ctx.setLineDash([]);
    label(ctx, '+', xs[3], -154, 110, '#a99fd0');
  }
  label(ctx, 'Il manque un joueur !', 0, 70, 50, INK, { w: 780 });
  ['Padel', 'Francophones', 'Dubai Marina'].forEach((c, i, a) => { ctx.font = font(32, 800, UI); const w = ctx.measureText(c).width + 48; const ws = a.map((x) => { ctx.font = font(32, 800, UI); return ctx.measureText(x).width + 48; }); const x0 = -(ws.reduce((p, q) => p + q, 0) + 20 * 2) / 2 + ws.slice(0, i).reduce((p, q) => p + q + 20, 0); rrect(ctx, x0, 130, w, 64, 32); ctx.fillStyle = '#f1ecff'; ctx.fill(); label(ctx, c, x0 + w / 2, 163, 32, '#5b4bb7', { weight: 800, fam: UI }); });
  label(ctx, joined ? 'Complet !' : 'Place libre', xs[3], -24, 30, joined ? '#2fbf71' : '#7a7390', { weight: 800, fam: UI, w: 200 });
  // bouton
  const press = t > 15.62 && t < 15.82 ? Math.sin(prog(t, 15.62, 15.82) * Math.PI) : 0;
  ctx.save(); ctx.translate(0, 330); ctx.scale(1 - press * 0.08, 1 - press * 0.12);
  rrect(ctx, -300, -80, 600, 160, 80); path(ctx, joined ? '#2fbf71' : YELLOW, 9);
  label(ctx, joined ? 'C\'est validé !' : 'Rejoindre', 0, 4, 72, joined ? WHITE : INK, { w: 520 });
  ctx.restore();
  ctx.restore();
  // le pouce de Sami
  const tk = E.inOutCubic(prog(t, 15.1, 15.62)) - E.inOutCubic(prog(t, 15.85, 16.25));
  if (tk > 0.001) {
    const tx = lerp(1080, 560, tk), ty = lerp(2100, 1230 + press * 18, tk);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.42);
    rrect(ctx, -70, 0, 140, 520, 70); path(ctx, SAMI.skin, 9);
    rrect(ctx, -46, 18, 92, 90, 36); path(ctx, shade(SAMI.skin, 1.25), 6);
    ctx.restore();
  }
}

function scenePop(ctx, t) {
  courtBG(ctx, t);
  const pops = [[P3, 380, 975, 0.72, T_POP, '#4d7cff'], [P1, 720, 975, 0.72, T_POP + 0.12, '#ff7a59'], [P2, 830, 1440, 1.08, T_POP + 0.24, '#2fbf71']];
  ctx.save(); ctx.translate(540, 760); const kb = 1 + 0.12 * Math.sin((t - T_POP) * 14) * Math.exp(-(t - T_POP) * 3); ctx.scale(kb, kb); ball(ctx, 0, 0, 34, t * 4); ctx.restore();
  for (const [who, x, y, s, t0, rc] of pops) {
    const k = sp(t, t0, SPRING.bouncy); if (k <= 0) continue;
    shadow(ctx, x, y + 5, 110 * s * k);
    person(ctx, { ...who, x, y, s: s * k, armL: [0.3, 0.1], armR: [0.6, 1.9], holdR: 'racket', racketC: rc, eyes: 'happy', smile: 1, mouth: 0.25 + 0.2 * Math.sin(t * 12 + x), seed: x }, t);
  }
  shadow(ctx, 290, 1445, 115);
  const fp = prog(t, 16.6, 16.8);
  person(ctx, courtSami(t, { smile: 1, brow: 0.4, eyes: 'happy', armL: [lerp(0.3, 2.6, fp), lerp(0.1, 0.4, fp)], fist: true, mouth: 0.4 }), t);
}

function cast4(t, x0, y, s, extra = {}) {
  return [[P1, '#ff7a59'], [SAMI, YELLOW], [P2, '#2fbf71'], [P3, '#4d7cff']].map(([who, rc], i) => ({ ...who, x: x0 + i * ((W - 2 * x0) / 3), y, s, seed: i + 11, racketC: rc, ...extra }));
}
function sceneResto(ctx, t) {
  restoBG(ctx);
  cast4(t, 190, 1320, 0.92).forEach((p, i) => {
    const raise = prog(t, T_RESTO + 0.15 + i * 0.05, T_RESTO + 0.35 + i * 0.05);
    person(ctx, { ...p, armL: [0.3, 0.1], armR: [lerp(0.3, 2.2, raise), lerp(0.1, 0.9, raise)], holdR: 'glass', eyes: 'happy', smile: 1, mouth: Math.max(0, Math.sin(t * 9 + i * 2)) * 0.35 }, t);
  });
  restoTable(ctx);
  // la balle devient une assiette, qui se pose sur la table
  const k = E.outBack(prog(t, T_RESTO, T_RESTO + 0.28), 1.6);
  plate(ctx, 540, lerp(760, 1200, k), lerp(0.4, 1.15, clamp(k * 1.4)));
}
function sceneBeach(ctx, t) {
  beachBG(ctx, t);
  const lt = t - T_BEACH;
  cast4(t, 170, 1460, 0.9).forEach((p, i) => {
    const j = Math.abs(Math.sin(lt * 6 + i * 0.9)) * 50;
    shadow(ctx, p.x, 1465, 95 - j * 0.3);
    person(ctx, { ...p, y: 1460 - j, armL: [2.5 + Math.sin(lt * 8 + i) * 0.2, 0.3], armR: [2.5 + Math.cos(lt * 8 + i) * 0.2, 0.3], eyes: 'happy', smile: 1, mouth: 0.35 }, t);
  });
  const k = E.outBack(prog(t, T_BEACH, T_BEACH + 0.25), 2);
  beachBall(ctx, 540, 760 - Math.sin(clamp(lt / 0.9) * Math.PI) * 140, lerp(30, 95, clamp(k)), lt * 5);
}
function sceneGirls(ctx, t) {
  terraceBG(ctx, t);
  const lt = t - T_GIRLS;
  const wave = (i) => [2.6 + Math.sin(lt * 11 + i) * 0.35, 0.35 + Math.sin(lt * 11 + i) * 0.25];
  person(ctx, { ...G2, x: 540, y: 1250, s: 0.86, armL: [0.4, 0.2], armR: wave(1), eyes: lt > 0.4 && lt < 1.4 ? 'happy' : 'open', smile: 1, mouth: Math.max(0, Math.sin(t * 8)) * 0.3, look: [0, 0.2], seed: 21 }, t);
  terraceTable(ctx);
  const in1 = E.outCubic(prog(t, T_GIRLS, T_GIRLS + 0.45)), in3 = E.outCubic(prog(t, T_GIRLS + 0.15, T_GIRLS + 0.6));
  shadow(ctx, lerp(-150, 210, in1), 1495, 100); shadow(ctx, lerp(1230, 870, in3), 1495, 100);
  person(ctx, { ...G1, x: lerp(-150, 210, in1), y: 1490, s: 1.0, armL: [0.3, 0.1], armR: lt > 0.5 ? wave(0) : [0.4, 0.2], walk: in1 < 0.98, step: t * 15, eyes: 'happy', smile: 1, mouth: Math.max(0, Math.sin(t * 7 + 1)) * 0.35, look: [1, 0], seed: 22 }, t);
  person(ctx, { ...G3, x: lerp(1230, 870, in3), y: 1490, s: 1.0, armL: lt > 0.65 ? [wave(2)[0], wave(2)[1]] : [0.4, 0.2], armR: [0.3, 0.1], walk: in3 < 0.98, step: t * 15, eyes: 'open', smile: 1, mouth: Math.max(0, Math.sin(t * 6 + 2)) * 0.35, look: [-1, 0], seed: 23 }, t);
  // le titre IRLY Girl rebondit au-dessus de la table
  if (t > 20.95) {
    const k = sp(t, 20.95, { stiffness: 260, damping: 11 });
    ctx.save(); ctx.translate(540, lerp(-200, 640, k)); ctx.rotate(Math.sin((t - 20.95) * 9) * 0.04 * Math.exp(-(t - 20.95) * 2));
    ctx.font = font(170, 900, D); const w1 = ctx.measureText('IRLY ').width, w2 = ctx.measureText('Girl').width, x0 = -(w1 + w2) / 2;
    label(ctx, 'IRLY', x0, 0, 170, WHITE, { align: 'left', stroke: 22, sc: INK });
    label(ctx, 'Girl', x0 + w1, 0, 170, PINK, { align: 'left', stroke: 22, sc: INK });
    ctx.fillStyle = YELLOW; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + t * 2; star(ctx, Math.cos(a) * 380, Math.sin(a) * 130 - 10, 16 + 6 * Math.sin(t * 8 + i)); }
    ctx.restore();
  }
}
function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); path(ctx, YELLOW, 4); }

function sceneEnd(ctx, t) {
  courtBG(ctx, t);
  const k = E.inOutCubic(prog(t, 22.32, 22.62));
  const meet = [540, 960];
  // deux joueurs derrière, Sami et un partenaire devant
  const players = [[P1, '#ff7a59', 320, 1370, 0.88], [P3, '#4d7cff', 760, 1370, 0.88], [SAMI, YELLOW, 420, 1490, 1.0], [P2, '#2fbf71', 660, 1490, 1.0]].map(([who, rc, x, y, s], i) => ({ ...who, x, y, s, seed: i + 11, racketC: rc, eyes: 'happy', smile: 1 }));
  players.forEach((p, i) => {
    const sgn = p.x < 540 ? 1 : -1, side = sgn > 0 ? 'R' : 'L';
    const shx = p.x + sgn * SHX * p.s, shy = p.y + SHY * p.s;
    const aim = Math.atan2(sgn * (meet[0] - shx), meet[1] - shy);
    const arm = [lerp(0.35, aim, k), lerp(0.6, 0, k)];
    const q = { ...p, armL: side === 'L' ? arm : [0.3, 0.1], armR: side === 'R' ? arm : [0.3, 0.1], mouth: i === 2 ? talk('sami', t) : 0.15 + 0.1 * Math.sin(t * 9 + i), look: [sgn * 0.6, -0.6] };
    shadow(ctx, p.x, p.y + 5, 100 * p.s);
    person(ctx, q, t);
    const [, , , , fdx, fdy] = armPos(sgn, ...arm);
    const h = handWorld(q, side);
    const tx = meet[0] - h[0], ty = meet[1] - h[1], d = Math.hypot(tx, ty);
    const dx = lerp(fdx, tx / d, k), dy = lerp(fdy, ty / d, k), n = Math.hypot(dx, dy);
    racket(ctx, h[0], h[1], dx / n, dy / n, p.racketC, lerp(1, Math.max(0.3, (d - 96) / 62), k));
    circ(ctx, h[0], h[1], 17 * p.s); path(ctx, p.skin);
  });
  // étincelle au contact des raquettes
  const sk = prog(t, 22.62, 22.95);
  if (sk > 0 && sk < 1) { ctx.save(); ctx.translate(meet[0], meet[1]); ctx.globalAlpha = 1 - sk; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; star(ctx, Math.cos(a) * (40 + sk * 140), Math.sin(a) * (40 + sk * 140), 18); } ctx.restore(); }
  // Rejoins IRLY / getirly.fr pendant deux secondes
  const e1 = E.outBack(prog(t, 22.05, 22.3), 2), e2 = E.outBack(prog(t, 22.25, 22.5), 2);
  if (e1 > 0) { ctx.save(); ctx.translate(540, 330); ctx.scale(e1, e1); label(ctx, 'Rejoins IRLY', 0, 0, 132, WHITE, { stroke: 24, w: 940 }); ctx.restore(); }
  if (e2 > 0) { ctx.save(); ctx.translate(540, 480); ctx.scale(e2, e2); rrect(ctx, -250, -58, 500, 116, 58); path(ctx, YELLOW, 9); label(ctx, 'getirly.fr', 0, 4, 76, INK, { w: 440 }); ctx.restore(); }
}

// --------------------------------------------------------------- valise qui balaie le cadre
function wipeCase(ctx, xl) {
  ctx.save(); ctx.translate(xl, 0);
  rrect(ctx, 0, 380, 760, 1260, 90); path(ctx, '#ff6b5a', 14);
  ctx.strokeStyle = shade('#ff6b5a', 0.72); ctx.lineWidth = 26; for (const x of [190, 380, 570]) { ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x, 1560); ctx.stroke(); }
  rrect(ctx, 120, 560, 260, 170, 30); path(ctx, YELLOW, 10);
  label(ctx, 'DXB', 250, 650, 96, INK);
  circ(ctx, 170, 1690, 80); path(ctx, '#333', 12); circ(ctx, 590, 1690, 80); path(ctx, '#333', 12);
  circ(ctx, 170, 1690, 26); path(ctx, '#888', 8); circ(ctx, 590, 1690, 26); path(ctx, '#888', 8);
  ctx.restore();
}

let IMG = {};
const B = (s) => s / 0.5;
const HITS = [
  [B(0.32), 'bandeau', 'boing', { gain: 0.35 }], [B(0.5), 'téléphone', 'pop', { gain: 0.3 }],
  [B(4.45), 'zoom sec', 'whoosh', { gain: 0.35 }],
  [B(4.9), 'calendrier 1', 'whoosh', { gain: 0.2 }], [B(5.12), 'REPORTÉ 1', 'thud', { gain: 0.6 }],
  [B(5.5), 'calendrier 2', 'whoosh', { gain: 0.2 }], [B(5.72), 'REPORTÉ 2', 'thud', { gain: 0.65 }],
  [B(6.1), 'calendrier 3', 'whoosh', { gain: 0.2 }], [B(6.32), 'REPORTÉ 3', 'thud', { gain: 0.7 }],
  [B(7.45), 'valise', 'whoosh', { gain: 0.55 }], [B(7.66), 'pancarte', 'boing', { gain: 0.3 }],
  [B(8.05), 'carillon 1', 'bell', { pitch: 'E5', gain: 0.22 }], [B(8.3), 'carillon 2', 'bell', { pitch: 'C5', gain: 0.22 }],
  ...BOUNCE.slice(0, -1).map(([b], i) => [B(b), 'balle ' + i, 'tok', { pitch: 'C6', gain: 0.5 - i * 0.06 }]),
  [B(12.42), 'notification', 'blip+bell', { pitch: 'E6', gain: 0.35 }],
  [B(13.92), 'zoom carte', 'whoosh', { gain: 0.3 }],
  [B(15.68), 'tap', 'click', { gain: 0.5 }], [B(15.86), 'place prise', 'pop+bell', { pitch: 'A5', gain: 0.4 }],
  [B(16.5), 'joueur 1', 'pop', { gain: 0.35 }], [B(16.62), 'joueur 2', 'pop', { gain: 0.35 }], [B(16.74), 'joueur 3', 'pop', { gain: 0.35 }],
  [B(17.42), 'assiette', 'whoosh', { gain: 0.3 }], [B(17.7), 'assiette posée', 'tok', { pitch: 'G5', gain: 0.35 }],
  [B(18.22), 'ballon', 'whoosh', { gain: 0.3 }], [B(18.32), 'ballon pop', 'boing', { gain: 0.25 }],
  [B(19.2), 'terrasse', 'whoosh', { gain: 0.3 }], [B(20.95), 'IRLY Girl', 'boing', { gain: 0.35 }],
  [B(22.05), 'fin', 'pop', { gain: 0.3 }], [B(22.3), 'retour court', 'whoosh', { gain: 0.25 }], [B(22.62), 'raquettes', 'tok+bell', { pitch: 'E6', gain: 0.45 }],
];

M.film({
  fonts: [font(100, 900, D), font(40, 900, UI), font(40, 800, UI), font(40, 700, UI)],
  images: { icon: 'assets/app_icon.png' },
  hits: HITS,
  samples: (t) => (t > 7.2 && t < 7.75 ? 12 : t > 4.42 && t < 4.6 ? 6 : 3),
  init(ctx, im) { IMG = im; },
  draw(ctx, u, t) {
    if (t < T_WIPE0) sceneSalon(ctx, t);
    else if (t < T_WIPE1) {
      const xl = lerp(-780, 1120, E.inOutCubic(prog(t, T_WIPE0, T_WIPE1)));
      sceneSalon(ctx, t);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, xl + 380), H); ctx.clip(); sceneAirport(ctx, t); ctx.restore();
      wipeCase(ctx, xl);
    }
    else if (t < T_COURT) sceneAirport(ctx, t);
    else if (t < T_PHONE) sceneCourtEmpty(ctx, t);
    else if (t < T_CARD) scenePhone(ctx, t);
    else if (t < T_POP) sceneCard(ctx, t);
    else if (t < T_RESTO) scenePop(ctx, t);
    else if (t < T_BEACH) sceneResto(ctx, t);
    else if (t < T_GIRLS) sceneBeach(ctx, t);
    else if (t < T_END) sceneGirls(ctx, t);
    else sceneEnd(ctx, t);
    captions(ctx, t);
  },
});
