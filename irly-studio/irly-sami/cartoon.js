// Bibliothèque cartoon partagée par la série « La vie d'expat avec IRLY » : personnages, accessoires, décors, sous-titres.
import * as M from './lib/motion.js';
const { W, H, E, TAU, clamp, lerp, prog, font, rrect, spring, SPRING, hash01 } = M;
export const makeTalk = (ENV) => { const voice = (who, t) => { const a = ENV[who], i = t * 100, k = Math.floor(i); if (!a || k < 0 || k >= a.length - 1) return 0; return lerp(a[k], a[k + 1], i - k); }; return (who, t) => clamp(voice(who, t) * 1.15 * (0.85 + 0.15 * Math.sin(t * 47)), 0, 1); };
export let IMG = {}; export const setImages = (im) => { IMG = im; };
export const UI = 'UI', D = UI; // une seule famille, grasse et ronde, pour le style cartoon
export const INK = '#1d1530', YELLOW = '#ffd23f', RED = '#e8364f', WHITE = '#ffffff', PINK = '#ff4f9a';
export const LW = 7;
export const sp = (t, t0, cfg = SPRING.bouncy) => spring(t - t0, cfg);

// --------------------------------------------------------------- personnages
export const SAMI = { skin: '#b5774d', hair: 'curls', hairC: '#4a2a17', shirt: '#b99cf2', shorts: '#1f2a5c', shoe: WHITE };
export const F1 = { skin: '#f2c6a0', hair: 'beanie', hairC: '#d2642a', hat: '#3fb37f', shirt: '#3fb37f', shorts: '#334', shoe: WHITE, blush: true };
export const F2 = { skin: '#7b4b2f', hair: 'short', hairC: '#17110d', shirt: '#ff8a3d', shorts: '#334', shoe: WHITE, glasses: true };
export const P1 = { skin: '#c88a5e', hair: 'bun', hairC: '#2a1a12', shirt: '#ff7a59', shorts: '#1f2a5c', shoe: WHITE, skirt: true, earring: true };
export const P2 = { skin: '#f0c8a0', hair: 'short', hairC: '#6b4226', shirt: '#2fbf71', shorts: '#1f2a5c', shoe: WHITE, beard: true };
export const P3 = { skin: '#5c3a24', hair: 'short', hairC: '#111111', shirt: '#4d7cff', shorts: '#1f2a5c', shoe: WHITE };
export const G1 = { skin: '#f3c7a5', hair: 'bob', hairC: '#20140f', shirt: '#ff5d8f', shorts: '#ffffff', shoe: '#ff5d8f', skirt: true, earring: true, blush: true };
export const G2 = { skin: '#8d5a3b', hair: 'afro', hairC: '#2b1a10', shirt: YELLOW, shorts: '#7a4cff', shoe: WHITE, skirt: true, earring: true };
export const G3 = { skin: '#e9b48a', hair: 'ponytail', hairC: '#b5651d', shirt: '#45cbbf', shorts: '#1f2a5c', shoe: WHITE, skirt: true, blush: true };

export function path(ctx, fill, lw = LW) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
export const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); };
export const ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); };
export function limb(ctx, pts, w, color, lw = LW) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.strokeStyle = INK; ctx.lineWidth = w + lw * 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
export const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// bras : a = angle de l'épaule depuis la verticale (0 pendant, PI levé), b = pli du coude
export const SHX = 54, SHY = -190, L1 = 56, L2 = 54;
export function armPos(sgn, a, b) {
  const ex = sgn * SHX + sgn * Math.sin(a) * L1, ey = SHY + Math.cos(a) * L1;
  return [ex, ey, ex + sgn * Math.sin(a + b) * L2, ey + Math.cos(a + b) * L2, sgn * Math.sin(a + b), Math.cos(a + b)];
}
// position monde d'une main (sans inclinaison du corps)
export function handWorld(p, side) { const [, , hx, hy] = armPos(side === 'L' ? -1 : 1, ...(side === 'L' ? p.armL : p.armR)); const s = p.s ?? 1; return [p.x + hx * s, p.y + hy * s]; }

export function racket(ctx, x, y, dx, dy, color = '#ff5d5d', len = 1) {
  const a = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  limb(ctx, [0, 0, 62 * len, 0], 18, '#333');
  ell(ctx, 62 * len + 58, 0, 62, 52); path(ctx, color);
  ell(ctx, 62 * len + 58, 0, 44, 36); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
  ctx.fillStyle = INK;
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { circ(ctx, 62 * len + 58 + i * 15, j * 15, 3.4); ctx.fill(); }
  ctx.restore();
}
export function phoneProp(ctx, x, y, dx, dy, chat = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dx, -dy) * 0.5);
  rrect(ctx, -34, -128, 68, 128, 14); path(ctx, '#222');
  rrect(ctx, -26, -118, 52, 106, 8); ctx.fillStyle = '#6fd0ff'; ctx.fill();
  if (chat) { rrect(ctx, -26, -118, 52, 106, 8); ctx.fillStyle = '#f4f1fb'; ctx.fill(); ctx.fillStyle = '#6c4ce0'; ctx.fillRect(-26, -118, 52, 20); rrect(ctx, -2, -88, 24, 14, 5); ctx.fill(); ctx.fillStyle = '#c9c2e0'; rrect(ctx, -20, -66, 26, 14, 5); ctx.fill(); ctx.restore(); return; }
  ctx.fillStyle = WHITE; ctx.beginPath(); // petit avion
  ctx.moveTo(-14, -60); ctx.lineTo(16, -72); ctx.lineTo(18, -66); ctx.lineTo(-6, -52); ctx.closePath(); ctx.fill();
  ctx.font = font(18, 900, UI); ctx.textAlign = 'center'; ctx.fillText('DXB', 0, -30);
  ctx.restore();
}

export function person(ctx, p, t = 0) {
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
      if (hold === 'phone' || hold === 'phoneChat') phoneProp(ctx, hx, hy, dx, dy, hold === 'phoneChat');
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

export function clipHead(ctx) { ctx.beginPath(); ctx.ellipse(0, 0, 105, 103, 0, 0, TAU); ctx.clip(); }
export function hairBack(ctx, p) {
  const c = p.hairC;
  if (p.hair === 'afro') { const pts = []; for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; pts.push([Math.cos(a) * 128, -20 + Math.sin(a) * 118, 44]); } blobUnion(ctx, pts, c); circ(ctx, 0, -20, 130); ctx.fillStyle = c; ctx.fill(); }
  if (p.hair === 'bob') { rrect(ctx, -122, -96, 244, 196, 96); path(ctx, c); }
  if (p.hair === 'ponytail') { ell(ctx, 118, -10, 40, 82, -0.35); path(ctx, c); circ(ctx, 98, -66, 16); path(ctx, '#ff5d8f'); }
  if (p.hair === 'bun') { circ(ctx, 0, -112, 44); path(ctx, c); }
}
export function blobUnion(ctx, pts, c, lw = LW) {
  ctx.fillStyle = INK; for (const [x, y, r] of pts) { circ(ctx, x, y, r + lw); ctx.fill(); }
  ctx.fillStyle = c; for (const [x, y, r] of pts) { circ(ctx, x, y, r); ctx.fill(); }
}
export const CURLS = (() => {
  const a = [];
  for (let d = -182; d <= 2; d += 15) { const r = d * Math.PI / 180; a.push([Math.cos(r) * 90, Math.sin(r) * 88 - 10, 31]); }
  a.push([-44, -74, 34], [0, -88, 36], [44, -74, 34], [-74, -42, 28], [74, -42, 28], [-30, -64, 26], [12, -66, 26], [50, -58, 24]);
  return a;
})();
export function hairFront(ctx, p) {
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

export function eye(ctx, x, st, look, skin) {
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
export function brow(ctx, sgn, v) {
  const angry = Math.max(0, -v), raise = Math.max(0, v);
  const base = -44 - raise * 18, yi = base + angry * 16, yo = base - angry * 5 + raise * 4;
  ctx.beginPath(); ctx.moveTo(sgn * 16, yi); ctx.lineTo(sgn * 56, yo);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
}
export function head(ctx, p, t) {
  hairBack(ctx, p);
  for (const sx of [-1, 1]) { circ(ctx, sx * 99, 8, 20); path(ctx, p.skin); }
  if (p.earring) for (const sx of [-1, 1]) { circ(ctx, sx * 100, 34, 7); path(ctx, YELLOW, 4); }
  ell(ctx, 0, 0, 102, 99); path(ctx, p.skin);
  if (p.beard) { ctx.save(); clipHead(ctx); ctx.beginPath(); ctx.arc(0, 0, 104, 0.15, Math.PI - 0.15); ctx.lineTo(-70, 40); ctx.quadraticCurveTo(0, 120, 70, 40); ctx.closePath(); ctx.fillStyle = shade(p.hairC, 1.05); ctx.globalAlpha = 0.85 * clamp(p.beardA ?? 1); ctx.fill(); ctx.restore(); }
  if (p.beardLen > 0.01) { ell(ctx, 0, 92 + 40 * p.beardLen, 74, 30 + 70 * p.beardLen); path(ctx, shade(p.hairC, 1.05)); ctx.strokeStyle = shade(p.hairC, 1.5); ctx.lineWidth = 4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 22, 80 + 30 * p.beardLen); ctx.lineTo(i * 18, 100 + 90 * p.beardLen); ctx.stroke(); } }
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
export const CASE_ARM = [1.15, 0.1], CASE_S = 0.85;
export function suitcase(ctx, x, yb, s, hand) {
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
export function ball(ctx, x, y, r = 22, rot = 0) {
  circ(ctx, x, y, r); path(ctx, '#e2f24a', 6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.arc(-r * 1.1, 0, r * 0.8, -0.9, 0.9); ctx.arc(r * 1.1, 0, r * 0.8, Math.PI - 0.9, Math.PI + 0.9);
  ctx.strokeStyle = WHITE; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
}
export function shadow(ctx, x, y, w, a = 0.18) { ell(ctx, x, y, w, w * 0.2); ctx.fillStyle = `rgba(20,10,40,${a})`; ctx.fill(); }

// pancarte qui entre en léger dépassement puis rebondit
export function signDrop(ctx, t, t0, fn, fromY = -500) {
  if (t < t0) return;
  const k = sp(t, t0, { stiffness: 230, damping: 12 });
  ctx.save(); ctx.translate(0, lerp(fromY, 0, k)); ctx.rotate((1 - k) * 0.08); fn(); ctx.restore();
}

// --------------------------------------------------------------- texte
export function label(ctx, str, x, y, size, color, { w = 900, stroke = 0, sc = INK, align = 'center', weight = 900, fam = D } = {}) {
  ctx.font = font(size, weight, fam); ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = sc; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y, w); }
  ctx.fillStyle = color; ctx.fillText(str, x, y, w);
  ctx.textBaseline = 'alphabetic';
}

// Sous-titres : blanc gras sur cartouche noir, mot accentué en jaune, deux lignes au plus, au-dessus des commandes Instagram.
export function captions(ctx, t, CAP) {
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
export function salonBG(ctx, t) {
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
export function couch(ctx, t, back) {
  if (back) { rrect(ctx, 420, 880, 640, 300, 70); path(ctx, '#2ba69a'); return; }
  rrect(ctx, 400, 1120, 680, 190, 50); path(ctx, '#23948a');
  rrect(ctx, 380, 980, 110, 330, 50); path(ctx, '#2ba69a'); rrect(ctx, 990, 980, 110, 330, 50); path(ctx, '#2ba69a');
  rrect(ctx, 430, 1300, 40, 60, 10); path(ctx, '#5a3b2a'); rrect(ctx, 1010, 1300, 40, 60, 10); path(ctx, '#5a3b2a');
}
export function blanket(ctx, t) {
  ctx.beginPath(); ctx.moveTo(470, 1240);
  ctx.bezierCurveTo(470, 1050, 520, 1000, 620, 1010); ctx.bezierCurveTo(700, 1018, 740, 1060, 760, 1060);
  ctx.bezierCurveTo(780, 1060, 810, 1012, 880, 1012); ctx.bezierCurveTo(980, 1012, 1010, 1080, 1010, 1240);
  ctx.quadraticCurveTo(740, 1290, 470, 1240); ctx.closePath();
  path(ctx, '#ffcf4a');
  ctx.save(); ctx.clip(); ctx.fillStyle = '#f29e1f';
  for (let i = 0; i < 60; i++) { circ(ctx, 470 + (i % 10) * 58 + (Math.floor(i / 10) % 2) * 29, 1000 + Math.floor(i / 10) * 48, 9); ctx.fill(); }
  ctx.restore();
}
export function windowView(ctx, x, y, w, h, t) {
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
export function palm(ctx, x, y, s, t) {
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
export function airportBG(ctx, t) {
  ctx.fillStyle = '#8fd6ff'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) { const x = 40 + i * 340, y = 560, w = 320, h = 600; windowView(ctx, x, y, w, h, t); rrect(ctx, x, y, w, h, 18); path(ctx, null, 12); }
  ctx.fillStyle = '#eaf6ff'; ctx.fillRect(0, 1160, W, H - 1160);
  ctx.strokeStyle = '#c3dcef'; ctx.lineWidth = 4;
  for (let y = 1220; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let x = -400; x < W + 400; x += 160) { ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.55, 1160); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 1160); ctx.lineTo(W, 1160); ctx.stroke();
}
export function dxbSign(ctx) {
  limb(ctx, [300, -40, 300, 330], 6, '#666', 3); limb(ctx, [780, -40, 780, 330], 6, '#666', 3);
  rrect(ctx, 140, 320, 800, 180, 30); path(ctx, '#1f2a5c', 9);
  label(ctx, 'DUBAÏ • DXB', 540, 414, 112, YELLOW, { w: 740 });
}
export function courtBG(ctx, t) {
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
export function emptySpot(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 30; ell(ctx, 0, 0, 90, 26); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.stroke(); ctx.setLineDash([]);
  label(ctx, '?', 0, -110 - Math.sin(t * 5 + x) * 8, 120, WHITE, { stroke: 14 });
  ctx.restore();
}
export function restoBG(ctx) {
  ctx.fillStyle = '#ffb07c'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffc39a'; for (let x = 0; x < W; x += 140) ctx.fillRect(x, 0, 70, 1200);
  ctx.beginPath(); ctx.moveTo(300, 1000); ctx.lineTo(300, 520); ctx.arc(540, 520, 240, Math.PI, 0); ctx.lineTo(780, 1000); ctx.closePath(); path(ctx, '#3b2a6b', 10);
  ctx.save(); ctx.clip(); for (let i = 0; i < 20; i++) { circ(ctx, 320 + hash01(i, 5) * 440, 300 + hash01(i, 6) * 600, 3 + hash01(i, 7) * 4); ctx.fillStyle = '#ffe9a8'; ctx.fill(); } ctx.restore();
  ctx.fillStyle = '#b4583a'; ctx.fillRect(0, 1200, W, H - 1200);
}
export function restoTable(ctx) {
  rrect(ctx, 40, 1160, 1000, 120, 30); path(ctx, WHITE);
  ctx.fillStyle = '#ff6b5a'; for (let x = 70; x < 1020; x += 80) ctx.fillRect(x, 1170, 40, 100);
  rrect(ctx, 40, 1160, 1000, 120, 30); path(ctx, null);
  rrect(ctx, 80, 1270, 920, 260, 20); path(ctx, '#f4e7d6');
}
export function plate(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(ctx, 0, 0, 150, 58); path(ctx, WHITE); ell(ctx, 0, -4, 100, 36); path(ctx, '#f1f1f1', 4);
  blobUnion(ctx, [[-30, -16, 30], [10, -24, 32], [40, -10, 26], [0, -2, 30]], '#ffb347', 5);
  ell(ctx, -6, -34, 22, 10, -0.5); path(ctx, '#2fbf71', 4); circ(ctx, 34, -26, 10); path(ctx, RED, 4);
  ctx.restore();
}
export function beachBG(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#59c3ff'); g.addColorStop(1, '#bfeaff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 920);
  circ(ctx, 860, 330, 110); path(ctx, YELLOW);
  ctx.fillStyle = '#1e9bd7'; ctx.fillRect(0, 900, W, 220);
  ctx.strokeStyle = WHITE; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const x = ((i * 160 + t * 60) % 1300) - 100, y = 950 + (i % 3) * 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 14, x + 60, y); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 900); ctx.lineTo(W, 900); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 1120); for (let x = 0; x <= W; x += 60) ctx.quadraticCurveTo(x + 30, 1100 + Math.sin(t * 3 + x) * 8, x + 60, 1120); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); path(ctx, '#ffd98a');
  palm(ctx, 70, 1250, 1.2, t);
}
export function beachBall(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const cols = [RED, WHITE, '#3d7fff', YELLOW, WHITE, '#2fbf71'];
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (i / 6) * TAU, ((i + 1) / 6) * TAU); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); }
  circ(ctx, 0, 0, r); path(ctx, null); circ(ctx, 0, 0, r * 0.18); path(ctx, WHITE, 5);
  ctx.restore();
}
export function terraceBG(ctx, t) {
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
export function terraceTable(ctx) {
  rrect(ctx, 520, 1290, 40, 220, 10); path(ctx, '#ddd'); ell(ctx, 540, 1510, 120, 26); path(ctx, '#ddd');
  ell(ctx, 540, 1280, 270, 64); path(ctx, WHITE);
  const glass = (x, c, straw) => { rrect(ctx, x - 26, 1180, 52, 90, 12); path(ctx, 'rgba(255,255,255,0.8)'); rrect(ctx, x - 20, 1210, 40, 54, 8); ctx.fillStyle = c; ctx.fill(); limb(ctx, [x + 6, 1214, x + 22, 1150], 6, straw, 3); };
  glass(430, '#ff5d8f', YELLOW); glass(540, '#ff9f43', '#2fbf71'); glass(650, '#45cbbf', PINK);
}

