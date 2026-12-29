// Рисование противников, босса и огня. Все противники фиолетовые с жёлтым глазом, чтобы читались на любом фоне.
const INK = '#1d2730', FOEC = '#7a45d6', FOED = '#54289f', EYE = '#ffe14d';
Object.assign(PAL, {
  park: { sky: ['#58b7e8', '#dff3c4'], sun: ['#fffbe0', 0.75, 0.24, 56], far: '#a9d6b0', mid: '#74b98a', near: '#418a66', wall: ['#f2c14e', '#e9804d', '#f4e3c1'], shade: '#00000024', roof: '#fffdf2', win: '#5a4a3a', lit: '#fff2b0', block: '#c9653c', fog: '#dff3c4' },
  snow: { sky: ['#7fa9d1', '#eaf3fa'], sun: ['#ffffff', 0.28, 0.26, 44], far: '#c2d6e6', mid: '#93b3cd', near: '#5f86a6', wall: ['#b5483f', '#8f3b3b', '#c96a4d'], shade: '#00000028', roof: '#ffffff', win: '#3b2430', lit: '#ffdc82', block: '#7d3a3d', fog: '#eaf3fa', snow: 1 },
  factory: { sky: ['#c9552e', '#f7c56b'], sun: ['#fff0b8', 0.62, 0.36, 80], far: '#dd8f55', mid: '#a95f45', near: '#6b3d3b', wall: ['#4d5b5e', '#3e4a4e', '#5d6b6a'], shade: '#00000038', roof: '#ffd9a0', win: '#272f33', lit: '#ff9d3c', block: '#8a3f2c', fog: '#f7c56b' },
  neon: { sky: ['#12123a', '#7a2f7d'], sun: ['#ffd3f0', 0.7, 0.2, 42], far: '#3c2467', mid: '#2a1b52', near: '#1a1238', wall: ['#2b4a8c', '#243c78', '#33579b'], shade: '#00000040', roof: '#6ef3e6', win: '#16234d', lit: '#ff7ad1', block: '#b03a7e', fog: '#7a2f7d', stars: 1 },
  storm: { sky: ['#33475a', '#9fb4b0'], sun: ['#e6efe6', 0.5, 0.18, 46], far: '#75898f', mid: '#566b75', near: '#3a4c58', wall: ['#2f6b6a', '#285c5f', '#37797a'], shade: '#00000035', roof: '#e4f1dc', win: '#143536', lit: '#ffe08a', block: '#c2683a', fog: '#9fb4b0' },
  boss: { sky: ['#2a0f1f', '#d1432f'], sun: ['#ffb35c', 0.6, 0.42, 120], far: '#92303a', mid: '#5f2030', near: '#3a1524', wall: ['#4b3a48', '#3f303e', '#594555'], shade: '#00000040', roof: '#ffcf9a', win: '#21161f', lit: '#ff8a3c', block: '#a8452f', fog: '#d1432f', stars: 1 },
});

function flame(g, x, y, r, t, seed = 0) { // язык пламени: три слоя, каждый меньше и светлее
  ['#e5322d', '#ff8a1f', '#ffe14d'].forEach((c, i) => {
    const q = r * (1 - i * .27), h = q * (2 + Math.sin(t * 17 + seed + i) * .3), s = Math.sin(t * 13 + seed * 2 + i) * q * .25;
    g.fillStyle = c; g.beginPath(); g.moveTo(x + s, y - h); g.quadraticCurveTo(x + q * 1.15, y - q * .5, x + q * .8, y + q * .3); g.arc(x, y + q * .2, q * .8, .1, Math.PI - .1); g.quadraticCurveTo(x - q * 1.15, y - q * .5, x + s, y - h); g.fill();
  });
}
function eye(g, x, y, r, mad) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.fill(); g.fillStyle = mad ? '#ff4a3d' : EYE; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x + r * .35, y, r * .42, 0, 7); g.fill(); }
function shape(g, x, y, w, h, r, c) { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); }

// Рисуем в координатах «ноги в нуле, смотрит вправо».
function drawFoe(g, f, b, t, S) {
  const walk = f.x2 > f.x ? Math.sin(t * 11) : 0;
  g.save(); g.translate(b.x + b.w / 2, b.y + b.h); if (f.k !== 'drone') g.scale(b.face, 1);
  if (f.k === 'bot' || f.k === 'shield') {
    const h = b.h; g.fillStyle = INK; g.fillRect(-10 + walk * 4, -9, 8, 9); g.fillRect(3 - walk * 4, -9, 8, 9);
    shape(g, -15, -h + 2, 30, h - 10, 8, FOEC); g.fillStyle = FOED; g.fillRect(-13, -16, 26, 5);
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-5, -h + 2); g.lineTo(-7, -h - 8); g.stroke(); g.fillStyle = '#ff4a3d'; g.beginPath(); g.arc(-7, -h - 9, 3.5, 0, 7); g.fill();
    eye(g, 5, -h + 14, 6);
    if (f.k === 'shield') { shape(g, 13, -h + 1, 9, h - 4, 4, '#dfe8ee'); g.fillStyle = '#e5322d'; g.fillRect(15.5, -h / 2 - 9, 4, 14); }
  } else if (f.k === 'hog') {
    g.fillStyle = '#e8eef0'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 5; i++) { const x = -20 + i * 8; g.moveTo(x, -12); g.lineTo(x + 4 + (i - 2) * 1.5, -34 + Math.abs(i - 2) * 4); g.lineTo(x + 8, -12); } g.fill(); g.stroke();
    shape(g, -19, -20, 38, 15, 7, FOEC); eye(g, 11, -12, 4.5); g.fillStyle = INK; for (const x of [-12, 0, 11]) { g.beginPath(); g.arc(x, -4, 4.5, 0, 7); g.fill(); }
  } else if (f.k === 'gun') {
    const left = f.per - (t + f.ph) % f.per, hot = left < .5; g.fillStyle = INK; g.fillRect(-4, -26, 8, 20); shape(g, -16, -8, 32, 8, 3, FOED);
    shape(g, 8, -47, 18, 14, 3, hot ? '#ff4a3d' : FOED); shape(g, -17, -54, 30, 30, 10, FOEC); eye(g, 0, -39, 6.5, hot);
    if (hot) { g.globalAlpha = .5; g.fillStyle = '#ffb03a'; g.beginPath(); g.arc(28, -40, 12 * (1 - left), 0, 7); g.fill(); g.globalAlpha = 1; }
  } else if (f.k === 'drone') {
    g.fillStyle = INK; g.fillRect(-19, -25, 38, 3); g.globalAlpha = .45; g.fillStyle = '#fff'; const s = 9 + Math.sin(t * 60) * 4; for (const x of [-17, 17]) { g.beginPath(); g.ellipse(x, -28, s, 2.6, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    shape(g, -15, -23, 30, 20, 9, FOEC); eye(g, b.face * 4, -13, 5.5);
  } else drawBoss(g, S.boss, t);
  g.restore();
}
function drawBoss(g, B, t) {
  const run = B.st === 'dash', w = B.st === 'walk' || run ? Math.sin(t * (run ? 26 : 9)) : 0, crouch = B.st === 'rev' ? 8 + Math.sin(t * 70) * 2 : B.st === 'rest' ? 5 : 0, mad = B.hp <= 2 || B.st === 'rev' || run;
  if (B.inv > 0 && Math.sin(t * 50) > 0) g.globalAlpha = .45;
  shape(g, -30 + w * 9, -16, 22, 16, 4, INK); shape(g, 8 - w * 9, -16, 22, 16, 4, INK); g.translate(0, crouch);
  shape(g, -42, -86, 84, 70, 16, FOEC); g.fillStyle = FOED; g.fillRect(-40, -34, 80, 9); g.fillStyle = EYE; for (let i = 0; i < 4; i++) g.fillRect(-32 + i * 18, -32, 9, 5);
  for (const x of [-26, 26]) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x, -86); g.lineTo(x * 1.2, -100); g.stroke(); g.fillStyle = '#ff4a3d'; g.beginPath(); g.arc(x * 1.2, -101, 5, 0, 7); g.fill(); }
  if (B.st === 'rest') { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(14, -62, 11, .2, Math.PI - .2); g.stroke(); } else eye(g, 14, -60, 14, mad);
  const aim = B.st === 'aim' || B.st === 'shoot'; shape(g, 24, -50, 26, 18, 5, aim ? '#ff4a3d' : FOED); g.globalAlpha = 1;
}
function drawFoes(g, S, t) {
  const L = S.L;
  L.rects.forEach(r => { if (r.kind !== 'gate' || S.bossDown) return; const x = r.x * T, y = r.y * T, w = r.w * T, h = r.h * T; g.fillStyle = INK; g.fillRect(x, y, w, h); g.fillStyle = '#ffd23f'; for (let a = 0; a < h; a += 40) { g.beginPath(); g.moveTo(x + 5, y + a + 22); g.lineTo(x + w - 5, y + a + 4); g.lineTo(x + w - 5, y + a + 18); g.lineTo(x + 5, y + a + 36); g.fill(); } });
  L.fires.forEach((q, n) => { if (S.fgot & (1 << n)) return; const y = q.y + Math.sin(t * 3) * 4; g.globalAlpha = .3; g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(q.x, y, 30 + Math.sin(t * 5) * 3, 0, 7); g.fill(); g.globalAlpha = 1; flame(g, q.x, y + 8, 15, t); });
  L.foes.forEach((f, n) => {
    if (S.fd[n] !== undefined) { const a = S.t - S.fd[n]; if (f.regen && a > 2.7) { g.globalAlpha = .35; drawFoe(g, f, foeAt(f, S.t), S.t, S); g.globalAlpha = 1; } return; }
    if (BIG[f.k]) { if (S.boss) drawBig(g, S, f, S.t); } else if (f.k !== 'boss') drawFoe(g, f, foeAt(f, S.t), S.t, S); else if (S.boss) {
      const B = S.boss, y = f.y - 126; drawFoe(g, f, { x: B.x - 42, y: f.y - 88, w: 84, h: 88, face: B.face }, S.t, S);
      if (B.st !== 'wait') { g.fillStyle = INK; g.beginPath(); g.roundRect(B.x - 55, y, 110, 14, 5); g.fill(); for (let i = 0; i < BOSS_HP; i++) { g.fillStyle = i < B.hp ? '#ff4a3d' : '#ffffff30'; g.fillRect(B.x - 51 + i * 17.2, y + 4, 15, 6); } }
    }
  });
  for (const q of S.sh) if (q.mine) {
    const a = Math.atan2(q.vy, q.vx); g.save(); g.translate(q.x, q.y); g.rotate(a - Math.PI / 2); g.globalAlpha = .3; g.fillStyle = '#ffb03a'; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fill(); g.globalAlpha = 1; flame(g, 0, 0, 10, S.t, q.x); g.restore();
  } else if (!drawShot(g, q, S.t)) { g.fillStyle = INK; g.beginPath(); g.arc(q.x, q.y, 9, 0, 7); g.fill(); g.fillStyle = '#ff4a3d'; g.beginPath(); g.arc(q.x, q.y, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x - 2, q.y - 2, 2, 0, 7); g.fill(); }
}
function drawSnow(g, vw, vh, cam, t) { g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const s = 1.5 + rnd(i) * 2.5, x = ((rnd(i + .3) * 2000 + Math.sin(t + i) * 20 - cam.x * (.3 + s * .12)) % vw + vw) % vw, y = ((rnd(i + .6) * 2000 + t * (30 + s * 22) - cam.y * .5) % vh + vh) % vh; g.globalAlpha = .75; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } g.globalAlpha = 1; }
