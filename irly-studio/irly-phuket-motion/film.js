// IRLY Phuket — motion design 33 s, 9:16. Voix : narrateur des IRLY Stories Phuket ; musique : l'instru choisie.
// Police : Manrope (celle des écrans de l'app). Aucun serif.
// L'écran « Phuket » est une illustration (contenus fictifs, étiquetée) : il n'existe pas encore de vrai écran Phuket.
// Les photos sont recadrées pour ne montrer aucun monument de Dubaï ; étiquetées « photos d'illustration ».
import * as M from './lib/motion.js';
import { CHUNKS } from './words.js';

const { W, H, E, TAU, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, cover, rrect, bump, hash01 } = M;
const C = { bg: '#07080B', white: '#FFFFFF', mute: 'rgba(255,255,255,0.62)', gold: '#F2C14E', coral: '#FF7A59', sea: '#2EC5CE', green: '#34C759', card: '#1A1C22', ink: '#0B0B0D' };
const F = (s, w = 800) => font(s, w, 'UI');
const SW = 1170, SH = 2532;
const sp = (t, t0, cfg = SPRING.snappy) => springU(M.U(t), M.U(t0), cfg);
const hexA = (hex, a) => { const [r, g, b] = M.hexRgb(hex); return `rgba(${r},${g},${b},${a})`; };
// temps de la voix (s)
const T = { hook: 0.07, sauf: 2.16, res: 5.18, jour: 6.11, contact: 7.36, mec: 9.04, irly: 10.87, deb: 12.16, app: 13.39, fr: 15.36, exc: 16.52, beach: 17.24, sort: 18.08, resto: 18.48, join: 19.16, prop: 20.28, later: 21.6, chat: 24.8, end: 28.6 };

// ---------------------------------------------------------------- décor : Phuket au coucher du soleil (dessiné)
function glow(ctx, x, y, r, color, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, hexA(color, a)); g.addColorStop(1, hexA(color, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function palm(ctx, x, y, s, t, ph) {
  const sw = 0.04 * Math.sin(t * 0.9 + ph);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#0B0A12'; ctx.strokeStyle = '#0B0A12';
  ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -300, 10 + 300 * sw, -620); ctx.stroke();
  ctx.translate(10 + 300 * sw, -620);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.55 + sw * 2; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(140, -50, 300, 40 + 20 * Math.sin(t + i)); ctx.quadraticCurveTo(150, 10, 0, 0); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function phuket(ctx, t, { zoom = 1, dim = 0 } = {}) {
  ctx.save(); M.zoomAbout(ctx, zoom, W / 2, H * 0.55);
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, '#1B1640'); g.addColorStop(0.45, '#6B2E5F'); g.addColorStop(0.8, '#E8705A'); g.addColorStop(1, '#FFB36B');
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H * 0.62 + 200);
  glow(ctx, W / 2, H * 0.6, 520, '#FFD38A', 0.75); ctx.fillStyle = '#FFE2A8'; ctx.beginPath(); ctx.arc(W / 2, H * 0.6, 150, 0, TAU); ctx.fill();
  // îles karstiques
  ctx.fillStyle = '#2A1B3A';
  [[-80, 300, 520], [760, 380, 470], [300, 180, 560]].forEach(([x, w, h], i) => { const y = H * 0.62; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + w * 0.1, y - h, x + w * 0.6, y - h * 1.05, x + w, y); ctx.fill(); });
  // mer
  const s = ctx.createLinearGradient(0, H * 0.62, 0, H); s.addColorStop(0, '#E07A63'); s.addColorStop(0.25, '#3B4E7A'); s.addColorStop(1, '#0C1426');
  ctx.fillStyle = s; ctx.fillRect(-200, H * 0.62, W + 400, H * 0.4 + 200);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) { const y = H * 0.625 + Math.pow(hash01(i, 4), 1.6) * H * 0.36, k = (y - H * 0.62) / (H * 0.38);
    const x = W / 2 + (hash01(i, 5) - 0.5) * (200 + 900 * k) + 30 * Math.sin(t * 1.2 + i), w = 30 + 120 * k * hash01(i, 6);
    ctx.globalAlpha = (0.25 + 0.5 * hash01(i, 7)) * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)) * (1 - k * 0.6); ctx.fillStyle = '#FFD9A0'; ctx.fillRect(x - w / 2, y, w, 4 + 4 * k); }
  ctx.restore();
  // bateau longue-queue
  const bx = (W * 0.15 + t * 22) % (W + 400) - 200, by = H * 0.665 + 6 * Math.sin(t * 1.4);
  ctx.fillStyle = '#0B0A12'; ctx.beginPath(); ctx.moveTo(bx - 120, by); ctx.quadraticCurveTo(bx, by + 34, bx + 150, by - 26); ctx.lineTo(bx + 120, by + 6); ctx.closePath(); ctx.fill(); ctx.fillRect(bx - 20, by - 46, 70, 30);
  palm(ctx, 60, H + 40, 1.25, t, 0); palm(ctx, W - 40, H + 80, 1.45, t, 2); palm(ctx, W - 230, H + 140, 0.9, t, 4);
  ctx.restore();
  if (dim) { ctx.fillStyle = `rgba(7,8,11,${dim})`; ctx.fillRect(0, 0, W, H); }
}
function bokeh(ctx, t, n = 16, a = 0.3, seed = 3, color = '#FFD9A0') {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = ((hash01(i, seed) + t * 0.008 * (0.5 + hash01(i, seed + 1))) % 1) * W, y = H * (0.08 + 0.85 * hash01(i, seed + 2)) + 20 * Math.sin(t * 0.5 + i);
    ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 1.3 + i)); glow(ctx, x, y, 30 + 80 * hash01(i, seed + 3), color, 0.5); }
  ctx.restore();
}
function vignette(ctx, k = 0.55) { const g = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.3, W / 2, H * 0.5, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function shade(ctx, top = 0.7, bottom = 0.5) {
  let g = ctx.createLinearGradient(0, 0, 0, H * 0.42); g.addColorStop(0, `rgba(7,8,11,${top})`); g.addColorStop(1, 'rgba(7,8,11,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.42);
  g = ctx.createLinearGradient(0, H * 0.55, 0, H); g.addColorStop(0, 'rgba(7,8,11,0)'); g.addColorStop(1, `rgba(7,8,11,${bottom})`); ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H * 0.45);
}
function lightSweep(ctx, t, t0, dur = 0.7) {
  const p = prog(t, t0, t0 + dur); if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(lerp(-W, W * 2, E.inOutCubic(p)), 0); ctx.rotate(0.35);
  const g = ctx.createLinearGradient(-260, 0, 260, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,236,210,${0.6 * Math.sin(p * Math.PI)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-260, -H, 520, H * 3); ctx.restore();
}
function flash(ctx, t, t0, a = 0.4) { const f = bump(t, t0, 0.1); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${a * f})`; ctx.fillRect(0, 0, W, H); } }

// ---------------------------------------------------------------- typo (Manrope, comme l'app)
function words(ctx, str, cx, y, size, color, t, t0, { weight = 800, step = 0.06, maxW = 940, out = null, align = 'center', track = -0.025 } = {}) {
  let f = F(size, weight); const w0 = layout(ctx, str, f, track * size).width; if (w0 > maxW) { size *= maxW / w0; f = F(size, weight); }
  const ok = out == null ? 1 : 1 - E.inCubic(prog(t, out, out + 0.3)); if (ok <= 0 || t < t0 - 0.05) return;
  const L = layout(ctx, str, f, track * size); let x = align === 'center' ? cx - L.width / 2 : cx; const spW = size * 0.27 + track * size;
  str.split(' ').forEach((w, k) => {
    const Lw = layout(ctx, w, f, track * size), p = sp(t, t0 + k * step);
    if (p > 0) { ctx.save(); ctx.globalAlpha = ok * clamp(p * 1.4);
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = size * 0.3; text(ctx, w, x, y + (1 - p) * size * 0.45 - (1 - ok) * size * 0.4, f, color, 'left', track * size); ctx.restore(); }
    x += Lw.width + spW;
  });
}
const big = (ctx, str, y, size, color, t, t0, o = {}) => words(ctx, str, W / 2, y, size, color, t, t0, o);
function pill(ctx, str, cx, cy, size, fg, bg, { a = 1, border = null, k = 1 } = {}) {
  if (a <= 0 || k <= 0) return; const f = F(size, 800), L = layout(ctx, str, f), w = L.width + size * 1.6, h = size * 2.1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(k, k); rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  if (border) { ctx.lineWidth = 2.5; ctx.strokeStyle = border; ctx.stroke(); } text(ctx, str, 0, size * 0.36, f, fg, 'center'); ctx.restore();
}
function tag(ctx, label, a, y = 150) {
  if (a <= 0) return; const f = F(24, 700), L = layout(ctx, label, f, 1.5);
  ctx.save(); ctx.globalAlpha = a; rrect(ctx, W / 2 - L.width / 2 - 20, y - 30, L.width + 40, 44, 22); ctx.fillStyle = 'rgba(7,8,11,0.6)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke(); text(ctx, label, W / 2, y, f, 'rgba(255,255,255,0.85)', 'center', 1.5); ctx.restore();
}
function glass(ctx, x, y, w, h, r, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(28,30,38,0.78)'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.stroke(); ctx.restore();
}
// sous-titres karaoké : mot en cours en or
function subtitles(ctx, t, cy = 1500) {
  const ch = CHUNKS.find((c) => t >= c[0][0] - 0.05 && t < c[c.length - 1][1] + 0.15); if (!ch) return;
  const f = F(58, 800), str = ch.map((w) => w[2]).join(' '), lw = layout(ctx, str, f).width, k = E.outCubic(prog(t, ch[0][0] - 0.05, ch[0][0] + 0.1));
  ctx.save(); ctx.globalAlpha = k; rrect(ctx, W / 2 - lw / 2 - 26, cy - 54, lw + 52, 76, 18); ctx.fillStyle = 'rgba(7,8,11,0.72)'; ctx.fill();
  let x = W / 2 - lw / 2; const spW = layout(ctx, ' ', f).width;
  ch.forEach(([a, , w]) => { const on = t >= a; text(ctx, w, x, cy + 4 + (1 - k) * 10, f, on && t < a + 0.6 ? C.gold : '#fff', 'left'); x += layout(ctx, w, f).width + spW; });
  ctx.restore();
}
// ---------------------------------------------------------------- éléments
function logo(ctx, IMG, cx, cy, w, k, a = 1) {
  if (!IMG.logo || k <= 0 || a <= 0) return; const h = w * IMG.logo.height / IMG.logo.width;
  ctx.save(); ctx.globalAlpha = a * clamp(k * 1.5); ctx.translate(cx, cy); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.shadowColor = 'rgba(255,220,170,0.5)'; ctx.shadowBlur = 50; ctx.drawImage(IMG.logo, -w / 2, -h / 2, w, h); ctx.restore();
}
function notif(ctx, who, msg, y, k, a = 1) {
  if (k <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha = a * clamp(k * 2); ctx.translate(0, (1 - k) * -80);
  glass(ctx, 60, y, W - 120, 160, 40); rrect(ctx, 92, y + 32, 96, 96, 24); ctx.fillStyle = C.green; ctx.fill();
  ctx.fillStyle = '#fff'; rrect(ctx, 115, y + 58, 50, 38, 12); ctx.fill(); ctx.beginPath(); ctx.moveTo(125, y + 92); ctx.lineTo(120, y + 106); ctx.lineTo(140, y + 94); ctx.fill();
  text(ctx, who, 218, y + 68, F(34, 800), '#fff', 'left'); text(ctx, msg, 218, y + 116, F(36, 700), 'rgba(255,255,255,0.82)', 'left');
  text(ctx, 'maint.', W - 96, y + 68, F(26, 700), 'rgba(255,255,255,0.5)', 'right'); ctx.restore();
}
const FACES = ['p-samuel', 'p-layla', 'p-nadia', 'p-omar', 'p-chloe', 'p-james', 'p-lea', 'p-noah', 'p-mia', 'p-jonas', 'p-sofia', 'p-elena'];
function face(ctx, IMG, i, x, y, r, a = 1, ring = 'rgba(255,255,255,0.95)') {
  if (r <= 0 || a <= 0) return; const img = IMG['face' + (i % FACES.length)];
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r + Math.max(2, r * 0.07), 0, TAU); ctx.fillStyle = ring; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); if (img) cover(ctx, img, x - r, y - r, 2 * r, 2 * r, { fy: 0.35 }); ctx.restore();
}
function photo(ctx, IMG, key, x, y, w, h, r = 0) { // photo recadrée sur sa zone sans monument
  if (key === 'sunset') { ctx.save(); if (r) { rrect(ctx, x, y, w, h, r); ctx.clip(); } ctx.translate(x, y); ctx.scale(w / W, h / H); phuket(ctx, M.TS ? 8 : 8, {}); ctx.restore(); return; }
  const img = IMG[SRC[key] || key], c = CROP[key]; if (!img) return;
  const [sx, sy, sw, sh] = [c[0] * img.width, c[1] * img.height, c[2] * img.width, c[3] * img.height], s = Math.max(w / sw, h / sh);
  ctx.save(); if (r) { rrect(ctx, x, y, w, h, r); ctx.clip(); }
  const dw = sw * s, dh = sh * s; ctx.drawImage(img, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
}
const SRC = { cartes: 'plan2', lanternes: 'plan4', repas: 'plan4', potes: 'plan4' };
const CROP = { plan1: [0, 0, 1, 1], plan2: [0, 0, 1, 1], plan3: [0, 0, 1, 1], plan4: [0, 0, 1, 1], cartes: [0.05, 0.66, 0.6, 0.32], lanternes: [0.3, 0, 0.7, 0.42], repas: [0.3, 0.55, 0.6, 0.4], potes: [0.25, 0.08, 0.75, 0.8] };
function photoCard(ctx, IMG, key, cx, cy, w, h, { rot = 0, k = 1, label = null } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; rrect(ctx, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 36); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  photo(ctx, IMG, key, -w / 2, -h / 2, w, h, 28); if (label) pill(ctx, label, 0, h / 2 - 60, 30, C.ink, '#fff'); ctx.restore();
}
function phone(ctx, cx, cy, w, drawScreen, { rotY = 0, tilt = 0, alpha = 1 } = {}) {
  const h = w * SH / SW, r = w * 0.13, sx = Math.cos(rotY); if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(sx, 1);
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 30; rrect(ctx, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, r + 14); ctx.fillStyle = '#111'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.stroke();
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, r); ctx.clip(); ctx.translate(-w / 2, -h / 2); ctx.scale(w / SW, w / SW); drawScreen(ctx); ctx.restore();
  // reflet
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, r); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const xx = -w + ((performance.now ? 0 : 0) + (cy * 0)) ; ctx.restore();
  ctx.restore();
}
function tap(s, t, t0, x, y) {
  const a = prog(t, t0 - 0.22, t0 - 0.06) * (1 - prog(t, t0 + 0.22, t0 + 0.38)); if (a <= 0) return; const press = bump(t, t0, 0.12);
  s.save(); s.globalAlpha = a; s.fillStyle = 'rgba(255,255,255,0.3)'; s.strokeStyle = 'rgba(255,255,255,0.95)'; s.lineWidth = 6; s.beginPath(); s.arc(x, y, 70 - 14 * press, 0, TAU); s.fill(); s.stroke();
  const rp = prog(t, t0, t0 + 0.32); if (rp > 0 && rp < 1) { s.globalAlpha = a * (1 - rp); s.beginPath(); s.arc(x, y, 70 + 160 * rp, 0, TAU); s.stroke(); } s.restore();
}
// ---------------------------------------------------------------- écran IRLY Phuket (illustration, coordonnées 1170x2532)
const ACTS = [['EXCURSION', 'Bateau · îles Phi Phi', 'Demain · 08:30', 'cartes'], ['BEACH CLUB', 'Après-midi à Kata', 'Samedi · 14:00', 'sunset'],
  ['SORTIE', 'Marché de nuit', 'Ce soir · 21:00', 'lanternes'], ['RESTO', 'Dîner thaï · Old Town', 'Ce soir · 20:00', 'repas'], ['SORTIE', 'Soirée à Patong', 'Samedi · 22:00', 'potes']];
function icon(s, x, y, kind) { s.save(); s.beginPath(); s.arc(x, y, 58, 0, TAU); s.fillStyle = 'rgba(255,255,255,0.1)'; s.fill(); s.lineWidth = 2; s.strokeStyle = 'rgba(255,255,255,0.18)'; s.stroke();
  s.strokeStyle = '#fff'; s.lineWidth = 6; s.lineCap = 'round'; s.lineJoin = 'round'; s.beginPath();
  if (kind === 'bell') { s.moveTo(x - 20, y + 14); s.quadraticCurveTo(x - 20, y - 26, x, y - 26); s.quadraticCurveTo(x + 20, y - 26, x + 20, y + 14); s.closePath(); s.moveTo(x - 6, y + 24); s.lineTo(x + 6, y + 24); }
  else if (kind === 'chat') { s.arc(x, y - 2, 24, 0.4, TAU - 0.1); s.lineTo(x - 22, y + 26); }
  else { s.rect(x - 22, y - 20, 44, 40); s.moveTo(x - 7, y - 20); s.lineTo(x - 7, y + 20); s.moveTo(x + 7, y - 20); s.lineTo(x + 7, y + 20); }
  s.stroke(); s.restore(); }
function irlyPhuket(s, t, IMG, t0, { joinAt = 99, propAt = 99 } = {}) {
  // fond : le décor Phuket flouté, comme la photo de ville de l'écran d'accueil réel
  s.fillStyle = '#05060A'; s.fillRect(0, 0, SW, SH);
  const g = s.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#2A1A44'); g.addColorStop(0.6, '#7A3558'); g.addColorStop(1, 'rgba(5,6,10,1)'); s.fillStyle = g; s.fillRect(0, 0, SW, 1300);
    const scroll = 980 * E.inOutCubic(prog(t, t0 + 2.6, t0 + 4.4));
  s.save(); s.translate(0, -scroll);
  // en-tête
  icon(s, 110, 170, 'map'); s.save(); text(s, 'I R L Y', 210, 192, F(44, 800), '#fff', 'left'); s.restore();
  rrect(s, 390, 120, 300, 100, 50); s.fillStyle = 'rgba(255,255,255,0.12)'; s.fill(); text(s, 'Communautés', 540, 186, F(38, 800), '#fff', 'center');
  icon(s, 810, 170, 'chat'); icon(s, 940, 170, 'bell'); icon(s, 1068, 170, 'map');
  rrect(s, 60, 290, 560, 100, 50); s.fillStyle = 'rgba(20,20,26,0.7)'; s.fill(); s.lineWidth = 2; s.strokeStyle = 'rgba(255,255,255,0.2)'; s.stroke();
  text(s, 'Phuket · 21:10 · 31°C', 110, 356, F(40, 800), '#fff', 'left');
  text(s, 'Qu’est-ce qui se', 60, 560, F(100, 800), '#fff', 'left', -2); text(s, 'passe autour de', 60, 680, F(100, 800), '#fff', 'left', -2); text(s, 'toi ?', 60, 800, F(100, 800), '#fff', 'left', -2);
  s.fillStyle = '#FF453A'; s.beginPath(); s.arc(78, 880, 10, 0, TAU); s.fill(); text(s, 'Des Français en live maintenant', 104, 894, F(40, 700), 'rgba(255,255,255,0.8)', 'left');
  rrect(s, 60, 960, SW - 120, 130, 65); s.fillStyle = 'rgba(20,20,26,0.75)'; s.fill(); s.strokeStyle = 'rgba(255,255,255,0.2)'; s.stroke();
  text(s, 'Chercher à Phuket : bateau, muay thaï…', 130, 1040, F(40, 700), 'rgba(255,255,255,0.55)', 'left');
  text(s, 'En live', 60, 1220, F(62, 800), '#fff', 'left');
  for (let i = 0; i < 5; i++) { const k = sp(t, t0 + 0.3 + i * 0.08, SPRING.bouncy); face(s, IMG, i, 140 + i * 230, 1350, 88 * k, 1, '#FF453A'); }
  text(s, 'Activités à Phuket', 60, 1560, F(62, 800), '#fff', 'left');
  ACTS.forEach(([tg, title, when, ph], i) => {
    const y = 1620 + i * 420, k = sp(t, t0 + 0.6 + i * 0.12, SPRING.snappy); if (k <= 0) return;
    s.save(); s.globalAlpha = clamp(k * 1.5); s.translate(0, (1 - k) * 80);
    rrect(s, 60, y, SW - 120, 390, 44); s.fillStyle = '#16181E'; s.fill(); s.lineWidth = 2; s.strokeStyle = 'rgba(255,255,255,0.12)'; s.stroke();
    photo(s, IMG, ph, 84, y + 24, 340, 342, 32);
    text(s, tg, 460, y + 82, F(30, 800), 'rgba(255,255,255,0.55)', 'left', 3); text(s, title, 460, y + 140, F(46, 800), '#fff', 'left'); text(s, when, 460, y + 196, F(38, 700), 'rgba(255,255,255,0.7)', 'left');
    for (let j = 0; j < 3; j++) face(s, IMG, (i * 3 + j + 5) % FACES.length, 490 + j * 62, y + 290, 34, 1, '#16181E');
    const joined = i === 0 && t >= joinAt + 0.1;
    rrect(s, 760, y + 250, 290, 92, 46); s.fillStyle = joined ? C.green : '#fff'; s.fill(); text(s, joined ? 'Inscrit ✓' : 'Rejoindre', 905, y + 310, F(38, 800), joined ? '#fff' : C.ink, 'center');
    s.restore();
  });
  if (joinAt < 99) tap(s, t, joinAt, 905, 1620 + 250 + 46);
  s.restore();
  // barre du bas fixe + bouton proposer
  s.fillStyle = 'rgba(8,9,12,0.92)'; s.fillRect(0, SH - 230, SW, 230);
  const pk = 1 + 0.06 * bump(t, propAt, 0.14);
  s.save(); s.translate(SW / 2, SH - 140); s.scale(pk, pk); rrect(s, -330, -62, 660, 124, 62); s.fillStyle = '#fff'; s.fill(); text(s, '+  Proposer une activité', 0, 16, F(42, 800), C.ink, 'center'); s.restore();
  if (propAt < 99) tap(s, t, propAt, SW / 2, SH - 140);
}
// une activité proposée (feuille qui monte)
// vraie capture de l'app (1170x2532), avec défilement doux
function real(s, IMG, key, scroll = 0) { const img = IMG[key]; s.fillStyle = '#000'; s.fillRect(0, 0, SW, SH); if (img) s.drawImage(img, 0, -scroll, SW, SW * img.height / img.width); }
function sheet(s, t, t0) {
  const p = E.outCubic(prog(t, t0, t0 + 0.45)); if (p <= 0) return;
  s.fillStyle = `rgba(0,0,0,${0.5 * p})`; s.fillRect(0, 0, SW, SH);
  s.save(); s.translate(0, SH * (1 - p) * 0.6); rrect(s, 0, 1200, SW, 1400, 60); s.fillStyle = '#16181E'; s.fill();
  text(s, 'Nouvelle activité', 70, 1320, F(64, 800), '#fff', 'left');
  [['Quoi ?', 'Coucher de soleil à Promthep'], ['Quand ?', 'Demain · 18:00'], ['Combien ?', '6 personnes']].forEach(([a, b], i) => {
    rrect(s, 70, 1400 + i * 200, SW - 140, 160, 36); s.fillStyle = 'rgba(255,255,255,0.08)'; s.fill();
    text(s, a, 110, 1460 + i * 200, F(32, 700), 'rgba(255,255,255,0.55)', 'left');
    const n = Math.floor(clamp((t - t0 - 0.3 - i * 0.2) / 0.5) * b.length); text(s, b.slice(0, n), 110, 1520 + i * 200, F(44, 800), '#fff', 'left');
  });
  rrect(s, 70, 2050, SW - 140, 130, 65); s.fillStyle = C.gold; s.fill(); text(s, 'Publier', SW / 2, 2132, F(46, 800), C.ink, 'center');
  s.restore();
}

// ---------------------------------------------------------------- plans Phuket (tes maquettes)
function plan(ctx, IMG, k, { fx = 0.5, fy = 0.5, zoom = 1, dim = 0 } = {}) {
  const img = IMG[k]; if (!img) return; cover(ctx, img, 0, 0, W, H, { fx, fy, zoom });
  if (dim) { ctx.fillStyle = `rgba(7,8,11,${dim})`; ctx.fillRect(0, 0, W, H); }
}
// plan 3 : le téléphone de Nino affiche IRLY. Coins de l'écran violet mesurés sur l'image (fractions).
const SCR = { tl: [0.437, 0.327], tr: [0.711, 0.338], bl: [0.418, 0.722] };
function planPhone(ctx, t, IMG, zoom, t0) {
  const img = IMG.plan3; if (!img) return;
  const iw = img.width, ih = img.height, sc = Math.max(W / iw, H / ih) * zoom, fx = 0.57, fy = 0.53;
  const ox = clamp(W / 2 - fx * iw * sc, W - iw * sc, 0), oy = clamp(H * 0.5 - fy * ih * sc, H - ih * sc, 0);
  ctx.drawImage(img, ox, oy, iw * sc, ih * sc);
  const P = (q) => [ox + q[0] * iw * sc, oy + q[1] * ih * sc], tl = P(SCR.tl), tr = P(SCR.tr), bl = P(SCR.bl);
  ctx.save(); ctx.transform((tr[0] - tl[0]) / SW, (tr[1] - tl[1]) / SW, (bl[0] - tl[0]) / SH, (bl[1] - tl[1]) / SH, tl[0], tl[1]);
  rrect(ctx, 0, 0, SW, SH, 150); ctx.clip(); real(ctx, IMG, 'rHome', 0);
  const gl = ctx.createLinearGradient(0, 0, SW, SH); gl.addColorStop(0, 'rgba(255,255,255,0.10)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, SW, SH); ctx.restore();
  // lueur de l'écran sur la main
  const cx = (tr[0] + bl[0]) / 2, cy = (tr[1] + bl[1]) / 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, cx, cy, (bl[1] - tl[1]) * 0.9, '#C9B8FF', 0.12); ctx.restore();
}

// ---------------------------------------------------------------- scènes
function s1(ctx, t, IMG) { // 0 – 5.1 accroche
  plan(ctx, IMG, 'plan1', { fx: 0.25, fy: 0.55, zoom: 1.14 - 0.1 * E.outCubic(prog(t, 0, 5.1)), dim: 0.15 + (t > T.sauf ? 0.35 * prog(t, T.sauf, T.sauf + 0.3) : 0) });
  bokeh(ctx, t, 10, 0.2, 2); shade(ctx, 0.75, 0.35);
  big(ctx, 'Toute la France', 520, 120, '#fff', t, T.hook, { out: T.sauf - 0.15 });
  big(ctx, 'est à Phuket.', 660, 120, C.gold, t, 0.88, { out: T.sauf - 0.15 });
  big(ctx, 'Sauf ses potes.', 420, 110, '#fff', t, T.sauf + 0.05, { out: 4.95 });
  [['Karim', 'Frérot finalement je viens pas.', 2.5], ['Hugo', 'J’ai plus de budget.', 3.15], ['Léo', 'Ma meuf veut pas.', 3.8]].forEach(([w, m, t0], i) => notif(ctx, w, m, 620 + i * 190, sp(t, t0, SPRING.bouncy), 1 - prog(t, 4.85, 5.1)));
  if (t > 2.4) tag(ctx, 'EXEMPLE FICTIF', prog(t, 2.4, 2.6) * (1 - prog(t, 4.85, 5.1)), 1300);
  vignette(ctx, 0.5); lightSweep(ctx, t, 4.8, 0.6);
}
function s2(ctx, t, IMG) { // 5.1 – 10.85 jour 3, un seul contact
  plan(ctx, IMG, 'plan2', { fx: 0.45, fy: 0.45, zoom: 1.06 + 0.02 * (t - 5), dim: 0.62 }); bokeh(ctx, t, 8, 0.18, 5);
  // compteur de jours
  const n = t < 5.6 ? 1 : t < 6.0 ? 2 : 3, kk = sp(t, n === 1 ? 5.15 : n === 2 ? 5.6 : 6.0, SPRING.bouncy);
  const up = E.inOutCubic(prog(t, T.contact - 0.3, T.contact + 0.2));
  ctx.save(); ctx.translate(W / 2, lerp(780, 380, up)); ctx.scale(lerp(1, 0.55, up), lerp(1, 0.55, up));
  text(ctx, 'JOUR', 0, -260, F(64, 800), 'rgba(255,255,255,0.7)', 'center', 18);
  ctx.save(); ctx.scale(kk, kk); ctx.shadowColor = 'rgba(255,190,110,0.6)'; ctx.shadowBlur = 60; text(ctx, String(n), 0, 150, F(520, 800), C.gold, 'center', -10); ctx.restore();
  text(ctx, 'en Thaïlande', 0, 300, F(70, 800), '#fff', 'center'); ctx.restore();
  // contacts
  const ck = sp(t, T.contact, SPRING.gentle); if (ck > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ck * 1.5); ctx.translate(0, (1 - ck) * 200);
    glass(ctx, 90, 720, W - 180, 640, 48); text(ctx, 'Contacts · Phuket', 150, 810, F(46, 800), '#fff', 'left');
    const rk = sp(t, 8.2, SPRING.bouncy);
    ctx.save(); ctx.globalAlpha *= clamp(rk * 1.5); rrect(ctx, 130, 860, W - 260, 150, 32); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill();
    ctx.beginPath(); ctx.arc(215, 935, 50, 0, TAU); ctx.fillStyle = '#3A3D48'; ctx.fill(); text(ctx, '🛵', 215, 955, F(50, 700), '#fff', 'center');
    text(ctx, 'Loueur de scooter', 290, 925, F(44, 800), '#fff', 'left'); text(ctx, 'Rends le scooter avant 18 h.', 290, 975, F(34, 700), 'rgba(255,255,255,0.6)', 'left'); ctx.restore();
    for (let i = 0; i < 2; i++) { rrect(ctx, 130, 1040 + i * 150, W - 260, 120, 30); ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fill(); rrect(ctx, 290, 1085 + i * 150, 260 - i * 80, 26, 13); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill(); }
    ctx.restore();
    pill(ctx, 'Son seul contact.', W / 2, 1460, 40, C.ink, '#fff', { k: sp(t, T.mec, SPRING.bouncy) });
    tag(ctx, 'EXEMPLE FICTIF', clamp(ck), 1580);
  }
  vignette(ctx, 0.5);
}
function s3(ctx, t, IMG) { // 10.85 – 13.39 IRLY débarque
  fill(ctx, C.bg); phuket(ctx, t, { zoom: 1.2, dim: 0.82 * (1 - 0.4 * prog(t, T.deb, T.app)) }); bokeh(ctx, t, 22, 0.4, 9);
  glow(ctx, W / 2, 760, 700, '#FFB36B', 0.3 * prog(t, T.irly, T.irly + 0.6));
  logo(ctx, IMG, W / 2, 760, 560, sp(t, 11.6, SPRING.bouncy));
  big(ctx, 'débarque en Thaïlande !', 1000, 82, '#fff', t, T.deb, { out: T.app - 0.2 });
  // le téléphone commence à monter

  lightSweep(ctx, t, 11.5, 0.7); flash(ctx, t, 11.62, 0.35); vignette(ctx, 0.45);
}
function s4(ctx, t, IMG) { // 13.39 – 21.6 l'app remplie
  const quick = t >= T.exc && t < T.join; // coupes photo plein écran sur les mots
  if (quick) {
    const cuts = [[T.exc, 'plan2', 'Excursions', 0.3, 0.85, 1.5], [T.beach, 'sunset', 'Beach clubs'], [T.sort, 'plan4', 'Sorties', 0.75, 0.15, 1.35], [T.resto, 'plan4', 'Restos', 0.55, 0.78, 1.45]];
    let i = 0; cuts.forEach((c, j) => { if (t >= c[0]) i = j; }); const [t0, ph, label, fx, fy, z] = cuts[i], local = t - t0;
    if (ph === 'sunset') phuket(ctx, t, { zoom: 1.1 - 0.05 * clamp(local / 0.8) }); else plan(ctx, IMG, ph, { fx, fy, zoom: z - 0.06 * clamp(local / 0.8) });
    ctx.fillStyle = 'rgba(7,8,11,0.3)'; ctx.fillRect(0, 0, W, H); flash(ctx, t, t0, 0.35); shade(ctx, 0.6, 0.5);
    const lk = sp(t, t0 + 0.02, SPRING.bouncy); ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(-0.03); ctx.scale(lk, lk); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40; text(ctx, label, 0, 0, F(150, 800), '#fff', 'center', -4); ctx.restore();
    tag(ctx, 'ILLUSTRATION', 0.85, 150); vignette(ctx, 0.45); return;
  }
  const after = t >= T.join;
  if (!after) {
    planPhone(ctx, t, IMG, 1.0 + 0.3 * E.inOutCubic(prog(t, T.app, T.exc)), T.app - 0.4); flash(ctx, t, T.app, 0.3); shade(ctx, 0.85, 0.25);
    pill(ctx, '100 % gratuit', W / 2, 200, 44, C.ink, C.gold, { k: sp(t, 13.8, SPRING.bouncy) });
    big(ctx, 'Rencontre des Français', 320, 80, '#fff', t, 14.72, { out: T.exc - 0.15 });
    big(ctx, 'autour de toi.', 410, 80, C.gold, t, 15.68, { out: T.exc - 0.15 });
    tag(ctx, 'VRAIE CAPTURE DE L’APP · CONTENU DE DÉMO', 0.85, 1840); vignette(ctx, 0.4); return;
  }
  phuket(ctx, t, { zoom: 1.15, dim: 0.78 }); bokeh(ctx, t, 16, 0.3, 4); const pw = 580;
  const k = sp(t, T.app - 0.1, SPRING.gentle), cy = lerp(H + 120, 1120, k);
  phone(ctx, W / 2, cy, pw, (s) => { real(s, IMG, 'rSocial', 0); tap(s, t, 19.45, 838, 1473); tap(s, t, 20.6, 580, 2142); }, { tilt: -0.02 + 0.015 * Math.sin(t), rotY: 0.06 * Math.sin(t * 0.8) });
  shade(ctx, 0.82, 0.2);
  if (!after) {
    pill(ctx, '100 % gratuit', W / 2, 230, 44, C.ink, C.gold, { k: sp(t, 13.8, SPRING.bouncy) });
    big(ctx, 'Rencontre des Français', 360, 80, '#fff', t, 14.72, { out: T.exc - 0.15 });
    big(ctx, 'autour de toi.', 455, 80, C.gold, t, 15.68, { out: T.exc - 0.15 });
  } else {
    big(ctx, 'Rejoins une activité…', 220, 74, '#fff', t, T.join, { out: T.later - 0.2 });
    big(ctx, '…ou propose la tienne.', 315, 74, C.gold, t, T.prop, { out: T.later - 0.2 });
  }
  tag(ctx, 'VRAIE CAPTURE DE L’APP · CONTENU DE DÉMO', 0.85, 1880 - 40);
  vignette(ctx, 0.4);
}
function s5(ctx, t, IMG) { // 21.6 – 24.8 trois jours plus tard : le dîner au marché de nuit
  plan(ctx, IMG, 'plan4', { fx: 0.4, fy: 0.45, zoom: 1.22 - 0.14 * E.outCubic(prog(t, 21.6, 24.8)), dim: 0.12 }); flash(ctx, t, 21.62, 0.3);
  bokeh(ctx, t, 14, 0.3, 6, '#FFC27A'); shade(ctx, 0.8, 0.3);
  big(ctx, 'Trois jours plus tard…', 330, 86, '#fff', t, 21.7, { out: 24.6 });
  pill(ctx, 'Nino a sa bande.', W / 2, 470, 44, C.ink, C.gold, { k: sp(t, 22.6, SPRING.bouncy), a: 1 - prog(t, 24.5, 24.8) });
  tag(ctx, 'ILLUSTRATION', 0.85, 1720); vignette(ctx, 0.45);
}
function s6(ctx, t, IMG) { // 24.8 – 28.6 les potes restés en France
  phuket(ctx, t, { zoom: 1.1, dim: 0.75 }); bokeh(ctx, t, 12, 0.25, 8);
  const k = sp(t, 24.8, SPRING.gentle);
  phone(ctx, W / 2, lerp(H + 600, 1040, k), 600, (s) => {
    s.fillStyle = '#0E0F13'; s.fillRect(0, 0, SW, SH); s.fillStyle = '#16181E'; s.fillRect(0, 0, SW, 330);
    s.beginPath(); s.arc(130, 210, 70, 0, TAU); s.fillStyle = '#3A3D48'; s.fill(); text(s, '👥', 130, 232, F(64, 700), '#fff', 'center');
    text(s, 'Les gars', 230, 205, F(58, 800), '#fff', 'left'); text(s, 'Karim, Hugo, Léo', 230, 265, F(38, 700), 'rgba(255,255,255,0.55)', 'left');
    text(s, 'Nino a publié une story', SW / 2, 420, F(34, 700), 'rgba(255,255,255,0.5)', 'center');
    s.save(); rrect(s, 285, 460, 600, 760, 40); s.clip(); photo(s, IMG, 'plan4', 285, 460, 600, 760); s.restore();
    [['Karim', 'Frérot c’est qui tous ces gens ?!', 25.3], ['Hugo', '???', 26.0], ['Léo', 'On peut encore venir ?', 26.7]].forEach(([w, m, t0], i) => {
      const mk = sp(t, t0, SPRING.bouncy); if (mk <= 0) return; const y = 1320 + i * 250; s.save(); s.globalAlpha = clamp(mk * 2); s.translate(60, y); s.scale(mk, mk);
      text(s, w, 20, 0, F(34, 800), C.gold, 'left'); const f = F(46, 700), lw = layout(s, m, f).width; rrect(s, 0, 24, lw + 80, 120, 50); s.fillStyle = '#23262E'; s.fill(); text(s, m, 40, 102, f, '#fff', 'left'); s.restore(); });
  }, { tilt: 0.02, rotY: 0.05 * Math.sin(t) });
  shade(ctx, 0.8, 0.2);
  big(ctx, 'Pendant ce temps,', 240, 72, '#fff', t, 24.95, { out: 28.4 }); big(ctx, 'en France…', 330, 72, C.gold, t, 25.3, { out: 28.4 });
  tag(ctx, 'EXEMPLE FICTIF', 0.85, 1880 - 40); vignette(ctx, 0.4);
}
function s7(ctx, t, IMG) { // 28.6 – 33 fin
  phuket(ctx, t, { zoom: 1.0 + 0.03 * prog(t, 28.6, 33), dim: 0.7 }); bokeh(ctx, t, 24, 0.4, 11);
  glow(ctx, W / 2, 620, 700, '#FFB36B', 0.3);
  ctx.save(); ctx.translate(W / 2, 640); ctx.rotate(t * 0.3); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = i % 5 ? '#fff' : C.gold; ctx.beginPath(); ctx.arc(Math.cos(a) * 330, Math.sin(a) * 330, 4, 0, TAU); ctx.fill(); } ctx.restore();
  logo(ctx, IMG, W / 2, 640, 520, sp(t, 28.7, SPRING.bouncy));
  big(ctx, 'Pars solo.', 1060, 110, '#fff', t, 29.1); big(ctx, 'Reviens avec des potes.', 1190, 82, C.gold, t, 29.6);
  pill(ctx, 'IRLY Thaïlande', W / 2, 1360, 44, C.ink, '#fff', { k: sp(t, 30.4, SPRING.bouncy) });
  words(ctx, '100 % gratuit · getirly.fr', W / 2, 1500, 46, 'rgba(255,255,255,0.85)', t, 30.9, { weight: 700 });
  lightSweep(ctx, t, 28.55, 0.7); flash(ctx, t, 28.62, 0.3); vignette(ctx, 0.4);
}

// ---------------------------------------------------------------- sons (repères visuels)
const B = (s) => s / 0.625;
const HITS = [[B(0.05), 'ouverture', 'whoosh', { len: 0.8, from: 300, to: 1800, gain: 0.45 }], [B(2.5), 'notif 1', 'blip', { pitch: 'A5' }], [B(3.15), 'notif 2', 'blip', { pitch: 'C#6' }], [B(3.8), 'notif 3', 'blip', { pitch: 'E6' }],
  [B(5.15), 'jour 1', 'tick'], [B(5.6), 'jour 2', 'tick'], [B(6.0), 'jour 3', 'thud'], [B(T.contact), 'contacts', 'whoosh', { len: 0.5, from: 500, to: 2400, gain: 0.5 }], [B(8.2), 'contact', 'pop', { pitch: 'A5' }],
  [B(11.62), 'logo', 'impact'], [B(11.65), 'logo cloche', 'bell', { pitch: 'D6' }], [B(13.3), 'téléphone', 'whoosh', { len: 0.5, from: 400, to: 2600 }], [B(13.8), 'gratuit', 'pop', { pitch: 'A5' }],
  [B(T.exc), 'excursions', 'impact'], [B(T.beach), 'beach', 'thud'], [B(T.sort), 'sorties', 'thud'], [B(T.resto), 'restos', 'thud'], [B(19.45), 'rejoindre', 'click'], [B(20.6), 'proposer', 'click'],
  [B(21.7), 'plus tard', 'whoosh', { len: 0.5, from: 600, to: 2600 }], [B(21.9), 'photo 1', 'pop', { pitch: 'A5' }], [B(22.3), 'photo 2', 'pop', { pitch: 'C#6' }], [B(22.7), 'photo 3', 'pop', { pitch: 'E6' }], [B(23.1), 'photo 4', 'pop', { pitch: 'A6' }],
  [B(25.3), 'msg 1', 'blip', { pitch: 'A5' }], [B(26.0), 'msg 2', 'blip', { pitch: 'C#6' }], [B(26.7), 'msg 3', 'blip', { pitch: 'E6' }], [B(28.62), 'fin', 'impact'], [B(30.4), 'pastille', 'pop', { pitch: 'D6' }]];

M.film({
  fonts: [F(100, 800), F(40, 700)],
  images: {
    ...Object.fromEntries([1, 2, 3, 4].map((i) => ['plan' + i, `plans/plan${i}.jpg`])),
    ...Object.fromEntries(FACES.map((n, i) => ['face' + i, `assets/faces/${n}.jpg`])), logo: 'assets/irly_wordmark_ivory.png', rHome: 'assets/real_fr/home_03.png', rSocial: 'assets/real_fr/social_01.png',
  },
  hits: HITS, samples: 4,
  draw(ctx, u, t, IMG) {
    if (t < 5.1) s1(ctx, t, IMG); else if (t < T.irly) s2(ctx, t, IMG); else if (t < T.app) s3(ctx, t, IMG); else if (t < T.later) s4(ctx, t, IMG);
    else if (t < T.chat) s5(ctx, t, IMG); else if (t < T.end) s6(ctx, t, IMG); else s7(ctx, t, IMG);
    if (!(t >= T.exc && t < T.later)) subtitles(ctx, t, t >= T.app && t < T.later && !(t >= T.exc && t < T.join) ? 1720 : 1580);
  },
  post(ctx, u) { ctx.save(); ctx.globalAlpha = 0.03; for (let i = 0; i < 200; i++) { const x = hash01(i + Math.floor(u * 96) * 997, 3) * W, y = hash01(i + Math.floor(u * 96) * 991, 7) * H; ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(x, y, 3, 3); } ctx.restore(); },
});
