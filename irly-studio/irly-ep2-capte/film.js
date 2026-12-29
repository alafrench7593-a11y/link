// La vie d'expat avec IRLY — épisode 2 : « On se capte » (27,5 s, 9:16, 30 i/s).
// Bibliothèque partagée : ./cartoon.js (dans irly-sami/).
import * as M from './lib/motion.js';
import * as C from './cartoon.js';
const { W, H, E, TAU, clamp, lerp, prog, font, rrect, hash01 } = M;
const { INK, YELLOW, WHITE, PINK, SAMI, P2, P1, P3, G2, UI, person, path, circ, ell, limb, label, sp, shadow, captions, handWorld, terraceBG, terraceTable } = C;

const ENV = await fetch('audio/env.json').then((r) => r.json());
const talk = C.makeTalk(ENV);
const PURPLE = '#6c4ce0';
const POTE = { ...P2, shirt: '#2fa5ff' };

const T = { meet: 0, lapse0: 4.6, lapse1: 9.3, old: 9.4, never: 14.05, notif: 14.85, irly: 15.45, act: 19.94, date: 20.82, lieu: 21.46, join: 22.42, end0: 23.95, end: 25.3, dur: 27.5 };

const CAP = [
  [0.50, 2.00, 'Ah, t\'es français aussi ?', ['français']],
  [2.10, 4.40, 'Ouais frérot ! On se capte cette semaine !', ['capte']],
  [9.80, 12.20, 'Toujours chaud pour le café, frérot ?', ['café,']],
  [12.40, 14.95, 'Grave… la semaine prochaine.', ['prochaine.']],
  [15.40, 18.40, 'Marre des « on se capte » qui n\'aboutissent jamais ?', ['jamais']],
  [18.45, 22.35, 'Sur IRLY, tu choisis une activité, une date, un lieu…', (t) => (t < T.act ? ['IRLY,'] : t < T.date ? ['activité,'] : t < T.lieu ? ['date,'] : ['lieu…'])],
  [22.40, 23.90, '…et tu rejoins les participants.', ['rejoins']],
  [24.05, 26.50, 'Moins de bientôt, plus de sorties !', ['sorties']],
];

// ------------------------------------------------------------ vieillissement
const GREY = '#e2e2e2';
function aged(p, a) {
  return { ...p, hairC: M.mix(p.hairC, GREY, clamp(a * 1.4)), glasses: p.glasses || a > 0.55, eyes: a > 0.75 ? 'half' : p.eyes };
}
function wrinkles(ctx, x, y, s, a) {
  if (a < 0.3) return;
  const hx = x, hy = y - 300 * s;
  ctx.save(); ctx.globalAlpha = clamp((a - 0.3) * 2); ctx.strokeStyle = 'rgba(29,21,48,0.55)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + sx * 62 * s, hy + 34 * s, 16 * s, sx > 0 ? -0.2 : Math.PI - 0.9, sx > 0 ? 0.9 : Math.PI + 0.2); ctx.stroke(); }
  ctx.restore();
}
function cane(ctx, p) {
  const [hx, hy] = handWorld(p, 'R');
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 22 * p.s; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 30 * p.s, p.y); ctx.stroke();
  ctx.strokeStyle = '#a0632e'; ctx.lineWidth = 12 * p.s; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 30 * p.s, p.y); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------ éléments
function sign(ctx, t, t0, t1, txt, y, rot = -0.05, bg = YELLOW, fg = INK, size = 80) {
  if (t < t0 || t > t1 + 0.25) return;
  const k = sp(t, t0, { stiffness: 240, damping: 12 }), out = E.inBack(prog(t, t1, t1 + 0.25));
  ctx.save(); ctx.translate(540, lerp(-300, y, k) - out * 900); ctx.rotate(rot + (1 - k) * 0.1);
  ctx.font = font(size, 900, UI); const w = Math.min(1000, ctx.measureText(txt).width + 90);
  rrect(ctx, -w / 2, -size * 0.85, w, size * 1.7, 26); path(ctx, bg, 9);
  label(ctx, txt, 0, 4, size, fg, { w: 940 });
  ctx.restore();
}
function bubble(ctx, x, y, txt, mine, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = font(34, 800, UI); const w = ctx.measureText(txt).width + 50;
  rrect(ctx, -w / 2, -36, w, 72, 30); path(ctx, mine ? PURPLE : WHITE, 6);
  label(ctx, txt, 0, 2, 34, mine ? WHITE : INK, { weight: 800, fam: UI, w: 420 });
  ctx.restore();
}

// ------------------------------------------------------------ scène 1 et 5 : terrasse
function sceneTerrace(ctx, t, final) {
  terraceBG(ctx, t);
  const lt = final ? t - T.end0 : t;
  const ki = E.outCubic(prog(lt, 0, 0.5));
  const hi5 = final ? lt > 0.35 && lt < 1.2 : t > 3.0 && t < 3.9;
  const leave = final ? 0 : E.inCubic(prog(t, 4.0, 4.6));
  const sx = lerp(-150, 330, ki) - leave * 600, px = lerp(1230, 750, ki) + leave * 600;
  if (final) terraceTable(ctx);
  shadow(ctx, sx, 1495, 110); shadow(ctx, px, 1495, 110);
  const raise = [2.75, 0.2];
  person(ctx, { ...SAMI, x: sx, y: 1490, s: 1.05, walk: ki < 0.98 || leave > 0, step: t * 15, armL: [0.3, 0.1], armR: hi5 ? raise : [0.5, 0.3], mouth: talk('sami', t), smile: 1, eyes: hi5 ? 'happy' : 'open', brow: 0.4, look: [1, -0.1], seed: 1 }, t);
  person(ctx, { ...POTE, x: px, y: 1490, s: 1.05, walk: ki < 0.98 || leave > 0, step: t * 15 + 1, armL: hi5 ? raise : [0.5, 0.3], armR: [0.3, 0.1], mouth: talk('pote', t), smile: 1, eyes: hi5 ? 'happy' : 'open', brow: t < 2 ? 0.8 : 0.3, look: [-1, -0.1], seed: 2 }, t);
  if (hi5) { const k = E.outBack(prog(final ? lt : t, final ? 0.35 : 3.0, (final ? 0.35 : 3.0) + 0.15), 3); ctx.save(); ctx.translate(540, 960); ctx.scale(k, k); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; limb(ctx, [Math.cos(a) * 60, Math.sin(a) * 60, Math.cos(a) * 110, Math.sin(a) * 110], 10, YELLOW, 5); } ctx.restore(); }
  if (!final) sign(ctx, t, 0.05, 2.0, 'Le « on se capte » à Dubaï', 300, -0.04, YELLOW, INK, 70);
}

// ------------------------------------------------------------ scènes 2 et 3 : écran partagé, ils vieillissent chacun chez soi
function ageAt(t) { return t < T.lapse0 ? 0 : t < 6.1 ? 0.12 * prog(t, T.lapse0, 6.1) : t < 7.4 ? lerp(0.12, 0.3, prog(t, 6.1, 7.4)) : lerp(0.3, 1, E.inOutCubic(prog(t, 7.4, 9.0))); }
function sceneSplit(ctx, t) {
  const a = ageAt(t);
  // deux appartements
  ctx.fillStyle = '#7c64e6'; ctx.fillRect(0, 0, W / 2, H); ctx.fillStyle = '#36b8a6'; ctx.fillRect(W / 2, 0, W / 2, H);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 45, 1200);
  ctx.fillStyle = '#4b3aa8'; ctx.fillRect(0, 1200, W / 2, H); ctx.fillStyle = '#23806f'; ctx.fillRect(W / 2, 1200, W / 2, H);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 1200); ctx.lineTo(W, 1200); ctx.stroke();
  // calendrier qui défile au centre
  const year = 2026 + Math.floor(40 * clamp((a - 0.3) / 0.7)) * (a > 0.3 ? 1 : 0);
  const month = a < 0.3 ? ['JAN', 'FÉV', 'MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'][Math.floor(prog(t, T.lapse0, 7.4) * 11.99)] : 'JAN';
  if (t > T.lapse0) {
    ctx.save(); ctx.translate(540, 850); ctx.rotate(Math.sin(t * 20) * 0.04 * (t < T.lapse1 ? 1 : 0));
    rrect(ctx, -130, -120, 260, 240, 26); path(ctx, WHITE, 8);
    ctx.save(); rrect(ctx, -130, -120, 260, 70, [26, 26, 0, 0]); ctx.clip(); ctx.fillStyle = '#e8364f'; ctx.fillRect(-130, -120, 260, 70); ctx.restore();
    label(ctx, month, 0, -84, 40, WHITE, { fam: UI });
    label(ctx, String(year), 0, 30, 76, INK, { fam: UI });
    ctx.restore();
  }
  // les deux potes, chacun sur son téléphone
  const sP = aged({ ...SAMI, x: 270, y: 1500, s: 0.95, seed: 5 }, a), pP = aged({ ...POTE, x: 810, y: 1500, s: 0.95, seed: 6 }, a);
  const oldPhase = t > T.old;
  shadow(ctx, 270, 1505, 100); shadow(ctx, 810, 1505, 100);
  person(ctx, { ...sP, armL: [0.9, 1.6], holdL: 'phoneChat', armR: a > 0.6 ? [0.25, 0.1] : [0.3, 0.1], mouth: talk('sami', t), smile: t > 12.4 && t < 14 ? 0.6 : 0.2, brow: 0.2, look: [-0.4, -0.6], lean: a * 0.06 }, t);
  person(ctx, { ...pP, armR: [0.9, 1.6], holdR: 'phoneChat', armL: [0.3, 0.1], mouth: talk('pote', t), smile: oldPhase ? 0.5 : 0.2, brow: oldPhase ? 0.6 : 0.2, look: [0.4, -0.6], lean: -a * 0.06 }, t);
  if (a > 0.6) { cane(ctx, { ...sP, armR: [0.25, 0.1] }); }
  wrinkles(ctx, 270, 1500, 0.95, a); wrinkles(ctx, 810, 1500, 0.95, a);
  // bulles qui s'empilent pendant le temps qui passe : toujours la même promesse
  const MSG = [[4.75, true, 'On se capte ?'], [5.15, false, 'Grave ! Semaine pro'], [5.9, true, 'Toujours chaud ?'], [6.3, false, 'Oui oui, bientôt !'], [7.0, true, 'Ce week-end ?'], [7.35, false, 'Ah j\'peux pas…'], [8.0, true, 'Et là ?'], [8.35, false, 'Bientôt frérot']];
  const shown = MSG.filter(([t0]) => t > t0 && t < T.lapse1 + 0.2);
  shown.slice(-4).forEach(([t0, mine, txt], i, arr) => {
    const y = 300 + (i - (arr.length - 4)) * 90 + (4 - arr.length) * 0;
    bubble(ctx, mine ? 270 : 810, 380 + i * 92, txt, mine, E.outBack(prog(t, t0, t0 + 0.18), 2) * (1 - prog(t, T.lapse1, T.lapse1 + 0.2)));
  });
  sign(ctx, t, T.lapse0, 6.0, '1 mois plus tard…', 150, 0.04, WHITE, INK, 70);
  sign(ctx, t, 6.1, 7.3, '1 an plus tard…', 150, -0.05, WHITE, INK, 70);
  sign(ctx, t, 7.4, 9.3, '40 ans plus tard…', 150, 0.04, YELLOW, INK, 74);
  // la conclusion
  sign(ctx, t, T.never, 14.6, 'Ils ne se sont jamais revus.', 420, -0.04, '#e8364f', WHITE, 60);
  // ligne de séparation
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, H); ctx.stroke();
  // notification IRLY
  if (t > T.notif) {
    const k = sp(t, T.notif, M.SPRING.snappy);
    ctx.save(); ctx.translate(540, lerp(-200, 170, k));
    rrect(ctx, -450, -95, 900, 190, 36); path(ctx, WHITE, 8);
    ctx.save(); rrect(ctx, -420, -65, 120, 120, 28); ctx.clip(); ctx.drawImage(C.IMG.icon, -420, -65, 120, 120); ctx.restore();
    label(ctx, 'IRLY', -270, -40, 40, INK, { align: 'left', fam: UI });
    label(ctx, 'Café samedi 10h à la Marina', -270, 8, 38, INK, { align: 'left', weight: 800, fam: UI, w: 690 });
    label(ctx, 'Rejoins le groupe !', -270, 52, 34, PURPLE, { align: 'left', weight: 800, fam: UI, w: 690 });
    ctx.restore();
  }
}

// ------------------------------------------------------------ scène 4 : l'activité se crée sur IRLY
function sceneIrly(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd6ff'); g.addColorStop(1, '#c9b5f4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.3; ctx.beginPath(); ctx.moveTo(540, 800); ctx.arc(540, 800, 1600, a, a + 0.12); ctx.closePath(); ctx.fill(); }
  const k = sp(t, T.irly, M.SPRING.bouncy);
  ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); ctx.rotate(Math.sin(t * 1.5) * 0.01);
  // téléphone stylisé (illustration, pas une capture d'écran)
  rrect(ctx, -330, -560, 660, 1120, 70); path(ctx, INK, 0);
  rrect(ctx, -305, -535, 610, 1070, 52); ctx.fillStyle = '#f4f1fb'; ctx.fill();
  ctx.save(); ctx.drawImage(C.IMG.icon, -270, -500, 90, 90); ctx.restore();
  label(ctx, 'Nouvelle sortie', -160, -455, 46, INK, { align: 'left', fam: UI, w: 440 });
  // 1. activité
  label(ctx, 'Activité', -270, -340, 34, '#7a7390', { align: 'left', weight: 800, fam: UI });
  const chips = [['Padel', -270], ['Café', -60], ['Brunch', 130]], pick = t > T.act;
  chips.forEach(([c, x], i) => { const on = pick && i === 1, kk = on ? 1 + 0.15 * Math.exp(-(t - T.act) * 6) * Math.sin((t - T.act) * 30) : 1;
    ctx.save(); ctx.translate(x + 85, -270); ctx.scale(kk, kk); rrect(ctx, -85, -38, 170, 76, 38); path(ctx, on ? PURPLE : WHITE, 6); label(ctx, c, 0, 2, 34, on ? WHITE : INK, { fam: UI, w: 150 }); ctx.restore(); });
  // 2. date et 3. lieu
  const row = (y, title, val, t0) => {
    label(ctx, title, -270, y - 60, 34, '#7a7390', { align: 'left', weight: 800, fam: UI });
    rrect(ctx, -270, y - 30, 540, 84, 24); path(ctx, WHITE, 6);
    if (t > t0) { const kk = E.outBack(prog(t, t0, t0 + 0.2), 2); ctx.save(); ctx.translate(-240, y + 12); ctx.scale(kk, kk); label(ctx, val, 0, 0, 38, INK, { align: 'left', fam: UI, w: 480 }); ctx.restore(); }
    else label(ctx, '…', -240, y + 12, 38, '#bbb', { align: 'left', fam: UI });
  };
  row(-90, 'Date', 'Samedi • 10h00', T.date);
  row(110, 'Lieu', 'Dubai Marina', T.lieu);
  // participants
  label(ctx, 'Participants', -270, 250, 34, '#7a7390', { align: 'left', weight: 800, fam: UI });
  const crew = [SAMI, POTE, P1, G2, P3];
  crew.forEach((who, i) => { const t0 = T.join + 0.12 * i, kk = sp(t, t0, M.SPRING.bouncy); if (t < t0) return;
    ctx.save(); ctx.translate(-220 + i * 110, 345); ctx.scale(kk, kk); circ(ctx, 0, 0, 50); ctx.save(); ctx.clip(); ctx.fillStyle = M.mix(who.shirt, '#ffffff', 0.5); ctx.fillRect(-50, -50, 100, 100);
    person(ctx, { ...who, x: 0, y: 300 * 0.36 + 18, s: 0.36, body: false, eyes: 'happy', smile: 1, mouth: 0.2, noBlink: true }, t); ctx.restore(); circ(ctx, 0, 0, 50); path(ctx, null, 6); ctx.restore(); });
  // bouton
  const done = t > T.join + 0.7, press = 1 - 0.08 * Math.exp(-Math.pow((t - T.join - 0.6) * 10, 2));
  ctx.save(); ctx.translate(0, 470); ctx.scale(press, press); rrect(ctx, -260, -55, 520, 110, 55); path(ctx, done ? '#2fbf71' : YELLOW, 7); label(ctx, done ? 'C\'est validé !' : 'Rejoindre', 0, 3, 50, done ? WHITE : INK, { fam: UI, w: 480 }); ctx.restore();
  ctx.restore();
}

function sceneEnd(ctx, t) {
  sceneTerrace(ctx, t, true);
  const k = prog(t, T.end, T.end + 0.25);
  ctx.fillStyle = `rgba(40,25,90,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
  const e1 = E.outBack(prog(t, T.end, T.end + 0.25), 2), e2 = E.outBack(prog(t, T.end + 0.2, T.end + 0.45), 2), e3 = E.outBack(prog(t, T.end + 0.4, T.end + 0.65), 2);
  if (e1 > 0) { ctx.save(); ctx.translate(540, 360); ctx.scale(e1, e1); ctx.save(); rrect(ctx, -440, -70, 140, 140, 32); ctx.clip(); ctx.drawImage(C.IMG.icon, -440, -70, 140, 140); ctx.restore(); rrect(ctx, -440, -70, 140, 140, 32); path(ctx, null, 8); label(ctx, 'Rejoins IRLY', 70, 4, 120, WHITE, { stroke: 22, w: 700 }); ctx.restore(); }
  if (e2 > 0) { ctx.save(); ctx.translate(540, 530); ctx.scale(e2, e2); rrect(ctx, -250, -58, 500, 116, 58); path(ctx, YELLOW, 9); label(ctx, 'getirly.fr', 0, 4, 76, INK, { w: 440 }); ctx.restore(); }
  if (e3 > 0) { ctx.save(); ctx.translate(540, 660); ctx.scale(e3, e3); label(ctx, 'Gratuit sur l\'App Store • Lien en bio', 0, 0, 46, WHITE, { stroke: 12, fam: UI, w: 960 }); ctx.restore(); }
}

const B = (s) => s / 0.5;
const HITS = [
  [B(0.1), 'pancarte', 'boing', { gain: 0.35 }], [B(3.0), 'check', 'impact', { gain: 0.4 }], [B(4.05), 'départ', 'whoosh', { gain: 0.3 }],
  [B(T.lapse0), '1 mois', 'boing', { gain: 0.3 }], [B(6.1), '1 an', 'boing', { gain: 0.3 }], [B(7.4), '40 ans', 'boing+riser', { gain: 0.35, len: 1.6 }],
  ...[4.75, 5.15, 5.9, 6.3, 7.0, 7.35, 8.0, 8.35].map((x, i) => [B(x), 'bulle ' + i, 'blip', { pitch: i % 2 ? 'E5' : 'A5', gain: 0.25 }]),
  [B(T.never), 'jamais revus', 'thud', { gain: 0.5 }], [B(T.notif), 'notification', 'blip+bell', { pitch: 'E6', gain: 0.45 }], [B(T.irly), 'ouverture', 'whoosh', { gain: 0.4 }],
  [B(T.act), 'café', 'pop', { gain: 0.35 }], [B(T.date), 'date', 'pop', { gain: 0.3 }], [B(T.lieu), 'lieu', 'pop', { gain: 0.3 }],
  ...[0, 1, 2, 3, 4].map((i) => [B(T.join + 0.12 * i), 'pote ' + i, 'pop', { gain: 0.25 }]), [B(T.join + 0.7), 'validé', 'coins', { gain: 0.35 }],
  [B(T.end0), 'terrasse', 'whoosh', { gain: 0.3 }], [B(T.end0 + 0.35), 'check final', 'impact', { gain: 0.4 }], [B(T.end), 'fin', 'bell', { pitch: 'G5', gain: 0.35 }],
];

M.film({
  fonts: [font(100, 900, UI), font(40, 800, UI), font(40, 700, UI)],
  images: { icon: 'assets/app_icon.png' },
  hits: HITS,
  samples: (t) => (t > T.irly - 0.05 && t < T.irly + 0.3 ? 6 : 3),
  init(ctx, im) { C.setImages(im); },
  draw(ctx, u, t) {
    if (t < T.lapse0) sceneTerrace(ctx, t, false);
    else if (t < T.irly) sceneSplit(ctx, t);
    else if (t < T.end0) sceneIrly(ctx, t);
    else sceneEnd(ctx, t);
    captions(ctx, t, CAP);
  },
});
