// La vie d'expat avec IRLY — épisode 1 : « Le groupe fantôme » (28 s, 9:16, 30 i/s).
// Personnages et décors : ./cartoon.js (bibliothèque partagée de la série, dans irly-sami/).
// Messagerie générique (pas de logo ni de couleurs d'une appli existante).
import * as M from './lib/motion.js';
import * as C from './cartoon.js';
const { W, H, E, TAU, clamp, lerp, prog, font, rrect, hash01 } = M;
const { INK, YELLOW, RED, WHITE, PINK, SAMI, P1, P2, P3, G1, G2, G3, UI, person, path, circ, ell, limb, label, sp, shadow, racket, plate, beachBall, captions, blobUnion } = C;
function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); path(ctx, YELLOW, 4); }

const ENV = await fetch('audio/env.json').then((r) => r.json());
const talk = C.makeTalk(ENV);
const PURPLE = '#6c4ce0';

// ------------------------------------------------------------ chronologie
const T = { sent: 2.9, seen0: 3.0, seen1: 5.0, lapse0: 5.4, lapse1: 7.3, shout: 7.4, ping: 9.65, immo: 11.6, serious: 14.6, irly: 15.15, open: 15.7, act: 19.9, girl: 23.1, end: 25.2 };

const CAP = [
  [0.60, 3.00, 'Les gars, quelqu\'un est chaud pour sortir ce soir ?', ['chaud']],
  [7.40, 9.40, 'Vous êtes tous à Dubaï ou quoi ?!', ['Dubaï']],
  [9.95, 11.50, 'Enfin une réponse !', ['réponse']],
  [11.60, 14.40, 'Appartement dispo à JVC, contactez-moi en privé.', ['JVC,']],
  [14.60, 15.60, 'Sérieux ?', ['Sérieux']],
  [15.80, 17.95, 'Sur IRLY, rejoins directement', ['IRLY,']],
  [17.95, 19.80, 'des activités entre francophones à Dubaï.', ['francophones']],
  [19.85, 23.05, 'Padel, restos, plage, sorties…', (t) => (t < 20.75 ? ['Padel,'] : t < 21.45 ? ['restos,'] : t < 22.08 ? ['plage,'] : ['sorties…'])],
  [23.10, 25.25, 'et même un espace réservé aux filles.', ['filles.']],
  [25.35, 28.10, 'Bon. Ce soir, je sors.', ['sors.']],
];

// ------------------------------------------------------------ décor : chambre de nuit, Dubaï par la fenêtre
function roomBG(ctx, t) {
  // pendant le temps qui passe, le ciel alterne jour / nuit
  const lap = prog(t, T.lapse0, T.lapse1), day = lap > 0 && lap < 1 ? 0.5 + 0.5 * Math.sin(lap * TAU * 2.5 - Math.PI / 2) : 0;
  ctx.fillStyle = M.mix('#3a3272', '#8f86d8', day * 0.6); ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = M.mix('#332c66', '#8279cf', day * 0.6); for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 60, 1200);
  const sky = M.mix('#151a3d', '#7fd0ff', day);
    ctx.fillStyle = M.mix('#2a2458', '#6d63bf', day * 0.6); ctx.fillRect(0, 1200, W, H - 1200);
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 1200); ctx.lineTo(W, 1200); ctx.stroke();
  // fenêtre derrière le panneau de discussion : visible en bas
  ctx.save(); rrect(ctx, 80, 1030, 920, 160, 14); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(80, 1030, 920, 160);
  for (let i = 0; i < 12; i++) { const x = 90 + i * 78, h = 60 + hash01(i, 3) * 120; ctx.fillStyle = M.mix('#0c1030', '#5b8fc9', day); ctx.fillRect(x, 1190 - h, 62, h); ctx.fillStyle = `rgba(255,215,110,${0.9 * (1 - day)})`; for (let k = 0; k < 6; k++) if (hash01(i * 7 + k, 5) > 0.5) ctx.fillRect(x + 8 + (k % 3) * 18, 1190 - h + 14 + Math.floor(k / 3) * 26, 10, 14); }
  ctx.restore(); rrect(ctx, 80, 1030, 920, 160, 14); path(ctx, null, 10);
}

// ------------------------------------------------------------ messagerie générique
function chatPanel(ctx, t) {
  const shakeX = t > T.shout && t < T.shout + 1.8 ? Math.sin(t * 70) * 8 * (1 - prog(t, T.shout, T.shout + 1.8)) : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  rrect(ctx, 70, 230, 940, 780, 46); path(ctx, '#f4f1fb', 10);
  // en-tête
  ctx.save(); rrect(ctx, 70, 230, 940, 150, 46); ctx.clip(); ctx.fillStyle = PURPLE; ctx.fillRect(70, 230, 940, 150); ctx.restore();
  circ(ctx, 160, 305, 46); ctx.save(); ctx.clip(); ['#2a55d6', WHITE, '#e8364f'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(114 + i * 31, 259, 31, 92); }); ctx.restore(); circ(ctx, 160, 305, 46); path(ctx, null, 6);
  label(ctx, 'Français à Dubaï', 230, 285, 50, WHITE, { align: 'left', fam: UI, w: 700 });
  label(ctx, '847 membres', 230, 335, 34, 'rgba(255,255,255,0.8)', { align: 'left', weight: 700, fam: UI });
  // anciens messages
  bubble(ctx, 'Bienvenue aux nouveaux !', 110, 405, false, '#7a7390', 'Admin');
  // message de Sami : saisie puis envoi
  const msg = 'Les gars, quelqu\'un est chaud pour sortir ce soir ?';
  if (t > 0.6 && t < T.sent) { const n = Math.floor(msg.length * prog(t, 0.6, T.sent - 0.15)); inputBar(ctx, msg.slice(0, n)); }
  else inputBar(ctx, '');
  if (t >= T.sent) {
    const k = E.outBack(prog(t, T.sent, T.sent + 0.2), 2);
    ctx.save(); ctx.translate(990, 610); ctx.scale(k, k); ctx.translate(-990, -610);
    rrect(ctx, 400, 540, 590, 140, 32); path(ctx, PURPLE, 6);
    label(ctx, 'Les gars, quelqu\'un est chaud', 430, 580, 36, WHITE, { align: 'left', weight: 800, fam: UI, w: 540 });
    label(ctx, 'pour sortir ce soir ?', 430, 630, 36, WHITE, { align: 'left', weight: 800, fam: UI, w: 540 });
    ctx.restore();
    const seen = Math.round(126 * E.outCubic(prog(t, T.seen0, T.seen1)));
    if (t > T.seen0) label(ctx, `Vu par ${seen}`, 985, 706, 30, '#7a7390', { align: 'right', weight: 800, fam: UI });
  }
  // la réponse tant attendue
  if (t > T.ping) {
    if (t < T.immo) typing(ctx, 110, 740, t);
    else { const k = E.outBack(prog(t, T.immo, T.immo + 0.2), 2); ctx.save(); ctx.translate(110, 800); ctx.scale(k, k); ctx.translate(-110, -800); bubble(ctx, 'Appartement dispo à JVC,', 110, 735, false, '#e07a1f', 'Agent immo', 'contactez-moi en privé.'); ctx.restore(); }
  }
  // toiles d'araignée pendant que le temps passe
  const web = prog(t, T.lapse0 + 0.3, T.lapse1);
  if (web > 0 && t < T.ping) { spiderWeb(ctx, 1010, 380, 170 * web, 1); spiderWeb(ctx, 70, 1010, 140 * web, -1); }
  ctx.restore();
}
function bubble(ctx, txt, x, y, mine, nameC, name, txt2) {
  ctx.font = font(36, 800, UI); const w = Math.max(ctx.measureText(txt).width, txt2 ? ctx.measureText(txt2).width : 0) + 60, h = txt2 ? 160 : 110;
  rrect(ctx, x, y, w, h, 30); path(ctx, WHITE, 6);
  label(ctx, name, x + 30, y + 32, 28, nameC, { align: 'left', fam: UI });
  label(ctx, txt, x + 30, y + 76, 36, INK, { align: 'left', weight: 800, fam: UI });
  if (txt2) label(ctx, txt2, x + 30, y + 122, 36, INK, { align: 'left', weight: 800, fam: UI });
}
function typing(ctx, x, y, t) {
  rrect(ctx, x, y, 170, 90, 30); path(ctx, WHITE, 6);
  for (let i = 0; i < 3; i++) { circ(ctx, x + 50 + i * 36, y + 45 - Math.max(0, Math.sin(t * 10 - i)) * 10, 11); ctx.fillStyle = '#9a93b0'; ctx.fill(); }
}
function inputBar(ctx, str) {
  rrect(ctx, 100, 912, 760, 76, 38); path(ctx, WHITE, 5);
  ctx.save(); rrect(ctx, 100, 912, 760, 76, 38); ctx.clip();
  ctx.font = font(32, 700, UI); const w = ctx.measureText(str).width;
  label(ctx, str || 'Message', 130 - Math.max(0, w - 690), 951, 32, str ? INK : '#aaa', { align: 'left', weight: 700, fam: UI, w: 4000 });
  ctx.restore();
  circ(ctx, 920, 950, 38); path(ctx, PURPLE, 5);
  ctx.beginPath(); ctx.moveTo(904, 930); ctx.lineTo(944, 950); ctx.lineTo(904, 970); ctx.lineTo(912, 950); ctx.closePath(); ctx.fillStyle = WHITE; ctx.fill();
}
function spiderWeb(ctx, x, y, r, sgn) {
  if (r < 2) return;
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  const a0 = sgn > 0 ? Math.PI / 2 : -Math.PI / 2, n = 6;
  for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2) * sgn; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
  for (let k = 1; k <= 4; k++) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2) * sgn, rr = r * k / 4.5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.stroke(); }
  ctx.restore();
}
function cricket(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y + Math.max(0, Math.sin(t * 12)) * -6);
  limb(ctx, [-20, 0, -44, 26, -60, 20], 6, '#3c9a4a', 4); limb(ctx, [12, 0, 30, 28], 6, '#3c9a4a', 4);
  ell(ctx, 0, 0, 44, 20, -0.1); path(ctx, '#4cc25c', 5); circ(ctx, 40, -8, 16); path(ctx, '#4cc25c', 5); circ(ctx, 46, -12, 4); ctx.fillStyle = INK; ctx.fill();
  limb(ctx, [48, -20, 70, -60], 3, INK, 0); limb(ctx, [44, -22, 52, -66], 3, INK, 0);
  if (Math.sin(t * 14) > 0) { ctx.strokeStyle = WHITE; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(70, -40, 20 + i * 14, -1.1, -0.2); ctx.stroke(); } }
  ctx.restore();
}
function tumbleweed(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * (0.3 + hash01(i, 8) * 0.7), (i / 9) * Math.PI, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function sign(ctx, t, t0, t1, txt, y, rot = -0.05, bg = YELLOW, fg = INK, size = 92) {
  if (t < t0 || t > t1 + 0.25) return;
  const k = sp(t, t0, { stiffness: 240, damping: 12 }), out = E.inBack(prog(t, t1, t1 + 0.25));
  ctx.save(); ctx.translate(540, lerp(-300, y, k) - out * 900); ctx.rotate(rot + (1 - k) * 0.1);
  ctx.font = font(size, 900, UI); const w = ctx.measureText(txt).width + 90;
  rrect(ctx, -w / 2, -size * 0.85, w, size * 1.7, 26); path(ctx, bg, 9);
  label(ctx, txt, 0, 4, size, fg, { w: 980 });
  ctx.restore();
}
function irlyBanner(ctx, t) {
  if (t < T.irly || t > T.open + 0.3) return;
  const k = sp(t, T.irly, M.SPRING.snappy), out = E.inCubic(prog(t, T.open, T.open + 0.3));
  ctx.save(); ctx.translate(540, lerp(-200, 180, k) - out * 500);
  rrect(ctx, -440, -100, 880, 200, 36); path(ctx, WHITE, 8);
  ctx.save(); rrect(ctx, -410, -70, 120, 120, 28); ctx.clip(); ctx.drawImage(C.IMG.icon, -410, -70, 120, 120); ctx.restore();
  label(ctx, 'IRLY', -260, -44, 40, INK, { align: 'left', fam: UI });
  label(ctx, 'Padel ce soir à la Marina', -260, 6, 38, INK, { align: 'left', weight: 800, fam: UI, w: 660 });
  label(ctx, 'Il reste une place !', -260, 52, 34, PURPLE, { align: 'left', weight: 800, fam: UI, w: 660 });
  ctx.restore();
}

// ------------------------------------------------------------ Sami dans sa chambre
function samiRoom(ctx, t) {
  const lap = prog(t, T.lapse0, T.lapse1);
  const beardFall = prog(t, T.serious + 0.25, T.serious + 0.7);
  const beardLen = t < T.serious + 0.25 ? E.outCubic(lap) * 0.75 : 0;
  const shouting = t > T.shout && t < 9.4, happy = t > 9.95 && t < 11.7, deflate = t > T.immo + 0.4 && t < T.irly;
  const jump = happy ? Math.abs(Math.sin((t - 9.95) * 6)) * 60 * (1 - prog(t, 10.9, 11.5)) : 0;
  const slump = lap > 0 && t < T.shout ? 0.12 * Math.sin(lap * Math.PI) : 0;
  const p = {
    ...SAMI, x: 540, y: 1500 - jump, s: 1.05, seed: 2,
    armL: shouting ? [2.6 + Math.sin(t * 12) * 0.2, 0.3] : happy ? [2.7, 0.25] : [0.3, 0.1],
    armR: shouting ? [2.6 + Math.cos(t * 12) * 0.2, 0.3] : [0.9, 1.6], holdR: shouting ? null : 'phoneChat',
    mouth: talk('sami', t), look: shouting ? [0, -0.3] : happy ? [0, -0.3] : t > T.irly ? [0.4, -1] : [0.5, -0.6],
    smile: happy ? 1 : shouting ? -0.6 : deflate ? -0.5 : t < 2.9 ? 0.6 : lap > 0 ? -0.2 : 0.1,
    brow: shouting ? -1 : happy ? 0.6 : deflate ? -0.3 : t > T.irly ? 0.8 : lap > 0 ? -0.1 : 0.2,
    eyes: lap > 0 && t < T.shout ? 'half' : happy ? 'happy' : t > T.serious && t < T.irly ? 'half' : 'open',
    beard: beardLen > 0.05 || (beardFall > 0 && beardFall < 1), beardA: clamp(lap * 1.5) * (1 - beardFall), beardLen,
    lean: slump, tilt: shouting ? Math.sin(t * 9) * 0.05 : 0,
  };
  shadow(ctx, 540, 1505, 120);
  person(ctx, p, t);
  // la barbe tombe d'un coup sur « Sérieux ? »
  if (beardFall > 0 && beardFall < 1) { ctx.save(); ctx.translate(540, 1500 - 300 * 1.05 + 110 + E.inQuad(beardFall) * 500); ctx.rotate(beardFall * 0.8); ell(ctx, 0, 40, 85, 100); path(ctx, SAMI.hairC); ctx.restore(); }
}

// ------------------------------------------------------------ IRLY : la bande apparaît autour de lui
const CREW = [[P3, 330, 1230, 0.68, 0.2], [G2, 750, 1230, 0.68, 0.3], [P1, 170, 1400, 0.8, 0.0], [P2, 910, 1400, 0.8, 0.1]];
function sceneIrly(ctx, t, end = false) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd6ff'); g.addColorStop(1, '#c9b5f4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.3; ctx.beginPath(); ctx.moveTo(540, 1000); ctx.arc(540, 1000, 1600, a, a + 0.12); ctx.closePath(); ctx.fill(); }
  const girl = prog(t, T.girl, T.girl + 0.3);
  if (girl > 0) { ctx.fillStyle = `rgba(255,120,180,${0.85 * girl})`; ctx.fillRect(0, 0, W, H); }
  // cartes d'activité, une par mot
  const ACT = [[19.94, 'Padel', 170, 560, (c) => racket(c, -40, 30, 0.6, -0.8, YELLOW, 0.6)], [20.78, 'Restos', 910, 560, (c) => plate(c, 0, 10, 0.55)], [21.46, 'Plage', 170, 860, (c) => beachBall(c, 0, 0, 55, t * 2)], [22.1, 'Sorties', 910, 860, (c) => { for (let i = 0; i < 5; i++) star(c, Math.cos(i * 1.26) * 40, Math.sin(i * 1.26) * 40 - 8, 22); }]];
  for (const [t0, name, x, y, icon] of ACT) {
    if (t < t0) continue; const k = sp(t, t0, M.SPRING.bouncy) * (1 - E.inBack(girl));
    if (k <= 0.01) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2 + x) * 0.04);
    rrect(ctx, -130, -150, 260, 300, 36); path(ctx, WHITE, 8);
    ctx.save(); ctx.translate(0, -30); icon(ctx); ctx.restore();
    label(ctx, name, 0, 100, 48, INK, { fam: UI, w: 230 });
    ctx.restore();
  }
  // les potes surgissent
  for (const [who, x, y, s, d] of CREW) {
    const k = sp(t, T.open + 0.3 + d, M.SPRING.bouncy); if (k <= 0) continue;
    shadow(ctx, x, y + 5, 90 * k);
    person(ctx, { ...who, x, y, s: s * k, armL: [2.4 + Math.sin(t * 9 + x) * 0.25, 0.3], armR: [0.3, 0.1], eyes: 'happy', smile: 1, mouth: 0.3, seed: x }, t);
  }
  // espace filles : IRLY Girl
  if (t > T.girl && !end) {
    const k = sp(t, T.girl, { stiffness: 260, damping: 11 });
    ctx.save(); ctx.translate(540, lerp(-300, 520, k));
    ctx.font = font(160, 900, UI); const w1 = ctx.measureText('IRLY ').width, w2 = ctx.measureText('Girl').width, x0 = -(w1 + w2) / 2;
    label(ctx, 'IRLY', x0, 0, 160, WHITE, { align: 'left', stroke: 22 }); label(ctx, 'Girl', x0 + w1, 0, 160, PINK, { align: 'left', stroke: 22 });
    ctx.restore();
    [G1, G3].forEach((who, i) => { const kk = sp(t, T.girl + 0.15 + i * 0.1, M.SPRING.bouncy); if (kk > 0) person(ctx, { ...who, x: i ? 880 : 200, y: 1060, s: 0.7 * kk, armL: [2.5 + Math.sin(t * 10 + i) * 0.3, 0.3], armR: [2.5 + Math.cos(t * 10 + i) * 0.3, 0.3], eyes: 'happy', smile: 1, mouth: 0.3, seed: 40 + i }, t); });
  }
  // Sami au centre
  const k = sp(t, T.open, M.SPRING.bouncy);
  shadow(ctx, 540, 1505, 130);
  person(ctx, { ...SAMI, x: 540, y: 1500, s: 1.15 * lerp(0.7, 1, k), armL: [0.3, 0.1], armR: [0.9, 1.6], holdR: 'phoneChat', eyes: t > 17.5 ? 'happy' : 'wide', mouth: talk('sami', t), smile: 1, brow: 0.6, look: [0, -0.4], seed: 3 }, t);
}

function sceneEnd(ctx, t) {
  sceneIrly(ctx, t, true);
  const k = prog(t, T.end, T.end + 0.25);
  ctx.fillStyle = `rgba(40,25,90,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
  const e1 = E.outBack(prog(t, T.end, T.end + 0.25), 2), e2 = E.outBack(prog(t, T.end + 0.2, T.end + 0.45), 2), e3 = E.outBack(prog(t, T.end + 0.4, T.end + 0.65), 2);
  if (e1 > 0) { ctx.save(); ctx.translate(540, 360); ctx.scale(e1, e1); ctx.save(); rrect(ctx, -440, -70, 140, 140, 32); ctx.clip(); ctx.drawImage(C.IMG.icon, -440, -70, 140, 140); ctx.restore(); rrect(ctx, -440, -70, 140, 140, 32); path(ctx, null, 8); label(ctx, 'Rejoins IRLY', 70, 4, 120, WHITE, { stroke: 22, w: 700 }); ctx.restore(); }
  if (e2 > 0) { ctx.save(); ctx.translate(540, 530); ctx.scale(e2, e2); rrect(ctx, -250, -58, 500, 116, 58); path(ctx, YELLOW, 9); label(ctx, 'getirly.fr', 0, 4, 76, INK, { w: 440 }); ctx.restore(); }
  if (e3 > 0) { ctx.save(); ctx.translate(540, 660); ctx.scale(e3, e3); label(ctx, 'Gratuit sur l\'App Store • Lien en bio', 0, 0, 46, WHITE, { stroke: 12, fam: UI, w: 960 }); ctx.restore(); }
}

const B = (s) => s / 0.5;
const HITS = [
  [B(0.15), 'pancarte', 'boing', { gain: 0.35 }], [B(0.6), 'saisie', 'type', { len: 2.2, n: 18, gain: 0.25 }],
  [B(T.sent), 'envoyé', 'blip', { pitch: 'A5', gain: 0.35 }], [B(3.1), 'tumbleweed', 'whoosh', { gain: 0.12, len: 1.6 }],
  [B(T.lapse0), 'plus tard', 'boing', { gain: 0.3 }], [B(T.shout), 'cri', 'thud', { gain: 0.5 }],
  [B(T.ping + 0.05), 'réponse', 'blip+bell', { pitch: 'E6', gain: 0.4 }], [B(T.immo), 'bulle immo', 'pop', { gain: 0.35 }],
  [B(T.serious + 0.3), 'barbe tombe', 'boing', { pitch: 'C4', to: 'C3', gain: 0.3 }], [B(T.serious + 0.75), 'barbe au sol', 'thud', { gain: 0.4 }],
  [B(T.irly), 'notification IRLY', 'blip+bell', { pitch: 'E6', gain: 0.45 }], [B(T.open), 'ouverture', 'whoosh', { gain: 0.4 }],
  ...CREW.map(([, , , , d], i) => [B(T.open + 0.3 + d), 'pote ' + i, 'pop', { gain: 0.3 }]),
  [B(19.94), 'padel', 'pop', { gain: 0.35 }], [B(20.78), 'restos', 'pop', { gain: 0.35 }], [B(21.46), 'plage', 'pop', { gain: 0.35 }], [B(22.1), 'sorties', 'pop', { gain: 0.35 }],
  [B(T.girl), 'IRLY Girl', 'boing', { gain: 0.35 }], [B(T.end), 'fin', 'bell', { pitch: 'G5', gain: 0.35 }],
];

M.film({
  fonts: [font(100, 900, UI), font(40, 800, UI), font(40, 700, UI)],
  images: { icon: 'assets/app_icon.png' },
  hits: HITS,
  samples: (t) => (t > T.open - 0.05 && t < T.open + 0.4 ? 6 : 3),
  init(ctx, im) { C.setImages(im); },
  draw(ctx, u, t) {
    if (t < T.open) {
      roomBG(ctx, t);
      chatPanel(ctx, t);
      samiRoom(ctx, t);
      if (t > 3.2 && t < 5.5) cricket(ctx, 860, 1140, t);
      if (t > 3.1 && t < 5.0) { const x = lerp(-120, 1200, prog(t, 3.1, 5.0)); tumbleweed(ctx, x, 1560 - Math.abs(Math.sin(t * 6)) * 40, 46, t * 8); }
      sign(ctx, t, 0.0, 2.6, '847 membres, zéro réponse.', 640, -0.05, YELLOW, INK, 66);
      sign(ctx, t, T.lapse0, 6.25, '3 heures plus tard…', 150, 0.04, WHITE, INK, 80);
      sign(ctx, t, 6.35, T.lapse1, '2 jours plus tard…', 150, -0.05, WHITE, INK, 80);
      irlyBanner(ctx, t);
    } else if (t < T.end) sceneIrly(ctx, t);
    else sceneEnd(ctx, t);
    captions(ctx, t, CAP);
  },
});
