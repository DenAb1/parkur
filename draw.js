// Рисование: город, препятствия, человечек.
const DEVICE = { touch: false }; // true, когда играют пальцами
const PAL = {
  morning: { sky: ['#6fc3d6', '#ffe2b8'], sun: ['#fff4d6', 0.72, 0.34, 70], far: '#b9d3c9', mid: '#8fb7b5', near: '#5f929a', wall: ['#e0694a', '#efa04f', '#d9563f'], shade: '#00000026', roof: '#fff3dc', win: '#8a3527', lit: '#ffe9ae', block: '#c44a37', fog: '#ffe2b8' },
  court: { sky: ['#f7a58b', '#ffe0c2'], sun: ['#fff0dc', 0.2, 0.28, 54], far: '#eeb9a0', mid: '#d98f82', near: '#a9606a', wall: ['#2f8f8a', '#24777a', '#3aa394'], shade: '#00000030', roof: '#ffeeda', win: '#134a50', lit: '#ffd98a', block: '#1f6469', fog: '#ffd3b5' },
  site: { sky: ['#f2b22e', '#ffe695'], sun: ['#fffbe0', 0.5, 0.3, 90], far: '#eec764', mid: '#cf9a3f', near: '#96683a', wall: ['#3c4a5c', '#4a5a6d', '#33404f'], shade: '#00000038', roof: '#f6efe0', win: '#232d39', lit: '#ffcf4a', block: '#d8492f', fog: '#ffdf85' },
  port: { sky: ['#1f8a9c', '#a9e2d3'], sun: ['#f3fff2', 0.8, 0.22, 50], far: '#7cc3bd', mid: '#4a9ea2', near: '#256f7d', wall: ['#f06a4d', '#f4eee2', '#f2b544'], shade: '#00000028', roof: '#ffffff', win: '#1c4f5c', lit: '#fff0b8', block: '#f06a4d', fog: '#a9e2d3' },
  night: { sky: ['#0b1f24', '#2b6660'], sun: ['#eaf6dc', 0.74, 0.2, 38], far: '#1f4b4b', mid: '#173a3d', near: '#0f2a2f', wall: ['#3b6f6d', '#2f5f62', '#447a72'], shade: '#00000040', roof: '#cfeedd', win: '#17383c', lit: '#ffd66e', block: '#b3413a', fog: '#2b6660', stars: 1 },
  tower: { sky: ['#e0533f', '#ffc27a'], sun: ['#ffe9b5', 0.32, 0.4, 110], far: '#f0905c', mid: '#c65b48', near: '#8f3a3c', wall: ['#54323f', '#613a47', '#4a2b38'], shade: '#00000035', roof: '#ffe3c0', win: '#341d28', lit: '#ffc65c', block: '#7d4350', fog: '#ffb56f' },
};
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- фон ----------
let bgCache = {};
function skyline(pal, layer, color, s) {
  const key = [pal, layer, Math.round(s * 100)].join(); if (bgCache[key]) return bgCache[key];
  const W = 1600, H = 620, c = document.createElement('canvas'); c.width = Math.ceil(W * s); c.height = Math.ceil(H * s);
  const g = c.getContext('2d'); g.scale(s, s); g.fillStyle = color;
  let x = 0, n = layer * 100 + pal.length * 7;
  while (x < W) {
    const w = Math.min(W - x, 60 + rnd(n) * 90), h = 150 + rnd(n + .3) * [330, 260, 170][layer], y = H - h, k = rnd(n + .7);
    g.fillRect(x, y, w + 1, h);
    if (w > 50) {
      if (k < .25) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y - 34); g.lineTo(x + w, y); g.fill(); }
      else if (k < .5) { g.fillRect(x + w * .3, y - 26, w * .4, 28); g.fillRect(x + w * .48, y - 74, 4, 50); }
      else if (k < .7) { g.fillRect(x + 14, y - 14, 4, 16); g.fillRect(x + 38, y - 14, 4, 16); g.beginPath(); g.roundRect(x + 8, y - 48, 40, 36, 6); g.fill(); g.beginPath(); g.moveTo(x + 5, y - 47); g.lineTo(x + 28, y - 64); g.lineTo(x + 51, y - 47); g.fill(); }
      g.save(); g.globalAlpha = .13; g.fillStyle = '#000'; g.fillRect(x + w * .72, y, w * .28, h); g.restore();
      g.save(); g.globalAlpha = PAL[pal].stars ? .55 : .3; g.fillStyle = PAL[pal].stars ? '#ffd66e' : '#fff';
      for (let r = 0; r < h / 24; r++) for (let q = 0; q < w / 18 - 1.5; q++) if (rnd(n + r * 3.1 + q * 7.7) > .72) g.fillRect(x + 10 + q * 18, y + 14 + r * 24, 7, 11);
      g.restore();
    }
    x += w; n++;
  }
  return bgCache[key] = c;
}
function drawBack(g, vw, vh, s, L, cam, time) {
  const P = PAL[L.pal], gr = g.createLinearGradient(0, 0, 0, vh); gr.addColorStop(0, P.sky[0]); gr.addColorStop(.85, P.sky[1]);
  g.fillStyle = gr; g.fillRect(0, 0, vw, vh);
  if (P.stars) { g.fillStyle = '#e6f5e4'; for (let i = 0; i < 60; i++) { g.globalAlpha = .25 + .5 * rnd(i + .2); g.fillRect(rnd(i) * vw, rnd(i + .5) * vh * .6, 2, 2); } g.globalAlpha = 1; }
  const [sc, sx, sy, sr] = P.sun; g.fillStyle = sc; g.globalAlpha = .25; g.beginPath(); g.arc(sx * vw, sy * vh, sr * 1.45, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(sx * vw, sy * vh, sr, 0, 7); g.fill();
  if (!P.stars) { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const w = 90 + rnd(i) * 120, x = ((rnd(i + .4) * 1700 + time * (4 + i) - cam.x * .05) % (vw + 400) + vw + 400) % (vw + 400) - 200, y = vh * (.08 + rnd(i + .8) * .32); g.globalAlpha = .55; g.beginPath(); g.roundRect(x, y, w, 16, 8); g.roundRect(x + w * .2, y - 13, w * .45, 22, 11); g.fill(); } g.globalAlpha = 1; }
  const maxY = Math.max(1, L.H * T - vh), ky = Math.min(1, Math.max(0, cam.y / maxY));
  [[P.far, .12, 60], [P.mid, .25, 110], [P.near, .42, 170]].forEach(([col, k, dy], i) => {
    const im = skyline(L.pal, i, col, s), off = -((cam.x * k) % 1600 + 1600) % 1600, y = vh - 620 + dy + (1 - ky) * 90 * i;
    for (let x = off; x < vw; x += 1600) g.drawImage(im, x, y, 1600, 620);
    if (y + 620 < vh) { g.fillStyle = col; g.fillRect(0, y + 619, vw, vh); }
  });
}

// ---------- уровень ----------
function drawWorld(g, S, view, time) {
  const L = S.L, P = PAL[L.pal], vis = r => r.x * T < view.x + view.w + 60 && (r.x + r.w) * T > view.x - 60 && r.y * T < view.y + view.h + 60 && (r.y + r.h) * T > view.y - 60;
  L.rects.forEach((r, n) => { if (r.kind === 'mesh' && vis(r)) mesh(g, r); });
  L.bars.forEach(b => {
    g.strokeStyle = '#1d2730'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, view.y - 10); g.lineTo(b.x, b.y); g.stroke();
    g.fillStyle = '#1d2730'; g.beginPath(); g.arc(b.x, b.y, 11, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(b.x, b.y, 7.5, 0, 7); g.fill();
  });
  L.rects.forEach((r, n) => { if (r.kind === 'house' && vis(r)) house(g, r, n, P, view, L); });
  L.rects.forEach((r, n) => {
    if (!vis(r)) return; const x = r.x * T, y = r.y * T, w = r.w * T, h = r.h * T;
    if (r.kind === 'block') block(g, x, y, w, h, P);
    else if (r.kind === 'crate') for (let a = 0; a < r.w; a++) for (let b = 0; b < r.h; b++) crate(g, x + a * T, y + b * T);
    else if (r.kind === 'plank') plank(g, S, r, time);
    else if (r.kind === 'spike') { g.fillStyle = '#1d2730'; g.fillRect(x, y + 35, w, 5); for (let i = 0; i < r.w * 3; i++) { const a = x + i * T / 3; g.fillStyle = '#e8eef0'; g.beginPath(); g.moveTo(a + 1, y + 36); g.lineTo(a + 6.6, y + 8); g.lineTo(a + 12.3, y + 36); g.fill(); g.fillStyle = '#e5322d'; g.beginPath(); g.moveTo(a + 4.4, y + 19); g.lineTo(a + 6.6, y + 8); g.lineTo(a + 8.8, y + 19); g.fill(); } }
    else if (r.kind === 'spring') { g.fillStyle = '#1d2730'; g.fillRect(x + 4, y + 10, 5, 30); g.fillRect(x + w - 9, y + 10, 5, 30); g.fillStyle = '#e5322d'; g.beginPath(); g.roundRect(x, y, w, 12, 5); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 8, y + 3, w - 16, 3); g.strokeStyle = '#1d273088'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(x + 12 + (w - 24) * i / 6, y + (i % 2 ? 36 : 16)); g.stroke(); }
  });
  L.movers.forEach(m => {
    const a = moverAt(m, S.t);
    g.strokeStyle = '#1d273055'; g.lineWidth = 2; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(m.x + m.w / 2, m.y + 8); g.lineTo(m.x2 + m.w / 2, m.y2 + 8); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#1d2730'; g.beginPath(); g.moveTo(a.x + 8, a.y); g.lineTo(a.x + m.w / 2, a.y - 86); g.lineTo(a.x + m.w - 8, a.y); g.moveTo(a.x + m.w / 2, a.y - 86); g.lineTo(a.x + m.w / 2, view.y - 10); g.globalAlpha = .45; g.stroke(); g.globalAlpha = 1;
    g.fillStyle = '#1d2730'; g.beginPath(); g.roundRect(a.x, a.y, m.w, 18, 4); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(a.x + 3, a.y + 1, m.w - 6, 5);
    g.fillStyle = '#ffd23f'; for (let i = 0; i < 5; i++) g.fillRect(a.x + 10 + i * (m.w - 20) / 5, a.y + 10, 10, 4);
  });
  drawGadgets(g, S, view, time); L.signs.forEach(s => sign(g, s)); drawFoes(g, S, time);
  L.cps.forEach((c, n) => flag(g, c.x, c.y, n <= S.cp ? '#e5322d' : '#ffffff', 62, time, n <= S.cp));
  flag(g, L.goal.x, L.goal.y, '#e5322d', 108, time, true, true);
  L.stars.forEach((s, n) => { if (S.got & (1 << n)) return; const y = s.y + Math.sin(time * 3 + n) * 4; g.save(); g.translate(s.x, y); g.rotate(Math.sin(time * 1.6 + n) * .18); starPath(g, 17); g.fillStyle = '#1d2730'; g.fill(); starPath(g, 13); g.fillStyle = '#ffd23f'; g.fill(); g.restore(); });
}
function starPath(g, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }
function house(g, r, n, P, view, L) {
  const x = r.x * T, y = r.y * T, w = r.w * T, bot = Math.max(L.H * T, view.y + view.h) + 20, col = P.wall[n % P.wall.length];
  g.strokeStyle = '#1d2730'; g.lineWidth = 3;
  if (r.w > 5) { // антенна и вентиляция: украшение, сквозь них можно пройти
    const ax = x + w * (.25 + rnd(n) * .5); g.globalAlpha = .5; g.beginPath(); g.moveTo(ax, y); g.lineTo(ax, y - 88); for (let i = 0; i < 3; i++) { g.moveTo(ax - 14 + i * 3, y - 82 + i * 12); g.lineTo(ax + 14 - i * 3, y - 82 + i * 12); } g.stroke(); g.globalAlpha = 1;
  }
  g.fillStyle = col; g.fillRect(x, y, w, bot - y);
  const light = col === '#f4eee2';
  g.save(); g.beginPath(); g.rect(x, y, w, bot - y); g.clip();
  const cols = Math.max(1, Math.floor((w - 24) / 52)), gap = (w - cols * 30) / (cols + 1), r0 = Math.max(0, Math.floor((view.y - y - 60) / 74)), r1 = Math.ceil((view.y + view.h - y) / 74);
  for (let q = r0; q <= r1; q++) for (let c = 0; c < cols; c++) {
    const wx = x + gap + c * (30 + gap), wy = y + 46 + q * 74, k = rnd(n * 13 + q * 5.3 + c * 2.1);
    g.fillStyle = '#ffffff30'; g.fillRect(wx - 3, wy + 42, 36, 4); g.fillStyle = k > .66 ? P.lit : P.win; g.fillRect(wx, wy, 30, 42);
    g.fillStyle = k > .66 ? '#00000022' : '#ffffff1c'; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 18, wy); g.lineTo(wx, wy + 26); g.fill();
    g.fillStyle = light ? '#1c4f5c55' : col; g.fillRect(wx + 14, wy, 2, 42);
  }
  g.fillStyle = P.shade; g.fillRect(x + w - Math.min(26, w * .18), y, 40, bot - y); g.fillRect(x, y + 12, w, 9);
  g.restore();
  g.fillStyle = P.roof; g.fillRect(x, y, w, 12); g.fillStyle = '#00000018'; g.fillRect(x, y + 8, w, 4);
}
function block(g, x, y, w, h, P) {
  g.fillStyle = P.block; g.fillRect(x, y, w, h); g.strokeStyle = '#00000024'; g.lineWidth = 2; g.beginPath();
  for (let r = 1; r * 20 < h; r++) { g.moveTo(x, y + r * 20); g.lineTo(x + w, y + r * 20); }
  for (let r = 0; r * 20 < h; r++) for (let a = (r % 2 ? 20 : 40); a < w; a += 40) { g.moveTo(x + a, y + r * 20); g.lineTo(x + a, y + r * 20 + 20); }
  g.stroke(); g.fillStyle = P.shade; g.fillRect(x + w - 8, y, 8, h); g.fillStyle = P.roof; g.fillRect(x, y, w, 7);
}
function crate(g, x, y) {
  g.fillStyle = '#7a4a26'; g.fillRect(x, y, T, T); g.fillStyle = '#c98a4b'; g.fillRect(x + 3, y + 3, 34, 34); g.strokeStyle = '#7a4a26'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x + 5, y + 35); g.lineTo(x + 35, y + 5); g.stroke(); g.fillStyle = '#eab676'; g.fillRect(x + 3, y + 3, 34, 4);
}
function plank(g, S, r, time) {
  for (let i = 0; i < r.w; i++) {
    const t0 = S.cr[(r.x + i) + ',' + r.y], a = t0 === undefined ? -1 : S.t - t0; let x = (r.x + i) * T, y = r.y * T, al = 1;
    if (a >= 0 && a < .5) { x += Math.sin(time * 70 + i) * 1.6; y += 2; } else if (a >= .5) { const f = a - .5; y += f * f * 900 + i * f * 30; al = Math.max(0, 1 - f * 1.6); }
    g.globalAlpha = al; g.fillStyle = '#6b3f22'; g.fillRect(x, y, T, 14); g.fillStyle = '#d99a56'; g.fillRect(x + 1, y, T - 2, 9); g.fillStyle = '#1d2730'; g.fillRect(x + 6, y + 3, 3, 3); g.fillRect(x + T - 9, y + 3, 3, 3); g.globalAlpha = 1;
  }
}
function mesh(g, r) {
  const x = r.x * T, y = r.y * T, w = r.w * T, h = r.h * T; g.fillStyle = '#1d273022'; g.fillRect(x, y, w, h); g.strokeStyle = '#1d2730bb'; g.lineWidth = 2; g.beginPath();
  for (let a = 0; a <= w; a += 20) { g.moveTo(x + a, y); g.lineTo(x + a, y + h); } for (let a = 0; a <= h; a += 20) { g.moveTo(x, y + a); g.lineTo(x + w, y + a); } g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#1d2730'; g.strokeRect(x, y, w, h);
}
function sign(g, s) {
  if (DEVICE.touch) s = { x: s.x, y: s.y, text: s.text.replace('пробел: прыжок', 'кнопка «Прыжок»').replace('пробел', '«Прыжок»').replace('C: фаербол', 'кнопка «Огонь»: фаербол') };
  g.font = '600 15px Rubik, sans-serif'; const w = g.measureText(s.text).width + 22, x = s.x, y = s.y - 128;
  g.fillStyle = '#1d2730'; g.fillRect(x + w / 2 - 2, y + 20, 4, 108); g.beginPath(); g.roundRect(x, y, w, 32, 6); g.fill(); g.fillStyle = '#fff6e4'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s.text, x + 11, y + 17);
}
function flag(g, x, y, col, h, t, on, big) {
  g.fillStyle = '#1d2730'; g.fillRect(x - 2.5, y - h, 5, h); const w = big ? 58 : 32, q = big ? 36 : 20; g.beginPath(); g.moveTo(x + 2, y - h);
  for (let i = 0; i <= 8; i++) g.lineTo(x + 2 + w * i / 8, y - h + Math.sin(t * 6 - i * .7) * (on ? i * .5 : 0)); for (let i = 8; i >= 0; i--) g.lineTo(x + 2 + w * i / 8, y - h + q + Math.sin(t * 6 - i * .7) * (on ? i * .5 : 0)); g.closePath(); g.fillStyle = col; g.fill();
  if (big) { g.fillStyle = '#fff'; g.save(); g.translate(x + 30, y - h + 18); starPath(g, 11); g.fill(); g.restore(); }
}

// ---------- человечек ----------
// Поза: наклон корпуса, голова, плечо/локоть ×2, бедро/колено ×2, сдвиг таза. Углы от «вниз», плюс = вперёд; локоть гнётся вперёд, колено назад.
const POSE = {
  idle: [0.03, 0, 0.15, 0.25, -0.12, 0.3, 0.1, 0.06, -0.1, 0.06, 0],
  jump: [0.12, 0, 2.5, 0.3, -0.7, 0.5, 1.2, 1.5, -0.35, 0.5, 0],
  fall: [0.05, 0, 1.9, 0.5, -1.7, -0.3, 0.7, 0.9, -0.25, 0.8, 0],
  tuck: [0.75, 0.4, 1.0, 0.9, 0.9, 0.9, 2.1, 2.3, 1.9, 2.3, 2],
  twist: [0, 0, 1.75, 0, -1.75, 0, 0.75, 0.05, -0.75, 0.05, 0],
  hang: [-0.05, -0.2, 2.95, 0.1, 2.75, 0.2, 0.5, 0.9, 0.05, 0.5, 6],
  mantle: [0.7, 0.1, 0.9, -0.4, 0.6, -0.2, 1.7, 1.9, -0.2, 0.3, 0],
  vault: [0.75, 0, 0.5, 0, -1.6, -0.3, 1.8, 1.0, 1.4, 1.6, -4],
  wall: [-0.1, -0.2, 1.6, 0.7, 2.1, 0.5, 1.2, 1.9, 0.5, 1.2, 0],
  slide: [-1.05, 0.6, -0.9, 0.2, 1.1, 0.4, 1.5, 0.05, 1.75, 1.0, 14],
  crouch: [0.7, -0.4, 0.8, 0.8, 0.3, 1, 1.7, 2.3, 0.9, 2.1, 15],
  swing: [0.0, -0.1, 3.1, 0.05, 3.0, 0.08, 0.35, 0.5, 0.1, 0.6, 6],
  stun: [0.9, 0.4, 0.5, 0.3, 0.2, 0.4, 0.8, 1.1, -0.1, 0.7, 8],
  win: [-0.05, -0.1, 2.7, 0.3, -2.7, -0.3, 0.2, 0.05, -0.2, 0.05, 0],
};
const HERO = { pose: POSE.idle.slice(), phase: 0, rot: 0, sx: 1, sq: 0, tail: [] };
function runPose(ph, k) {
  const leg = a => [Math.sin(a) * .95 * k + .12, .25 + Math.max(0, Math.sin(a - 1.9)) * 1.75 * k], a = leg(ph), b = leg(ph + Math.PI);
  return [.1 + .24 * k, -.12, Math.sin(ph + Math.PI) * 1.05 * k + .1, .5 + .9 * k, Math.sin(ph) * 1.05 * k + .1, .5 + .9 * k, a[0], a[1], b[0], b[1], 1.5 - Math.abs(Math.cos(ph)) * 4 * k];
}
function updateHero(S, dt) {
  const p = S.p, H = HERO, sp = Math.abs(p.vx); let q, rate = 18, rot = 0;
  if (S.win) q = POSE.win;
  else if (p.st === 'hang') q = POSE.hang;
  else if (p.st === 'mantle') q = p.k / p.dur < .45 ? POSE.wall : POSE.mantle;
  else if (p.st === 'vault') { q = POSE.vault; rate = 30; }
  else if (p.st === 'swing') { q = POSE.swing; rot = -swingAngle(p) * p.face * 1; }
  else if (p.st === 'zip') { q = POSE.swing; rot = -.35; }
  else if (p.st === 'climb') { H.phase += (Math.abs(p.vy) + Math.abs(p.vx)) * dt * .06; const a = Math.sin(H.phase); q = [0, -.2, 2.5 + a * .4, .3 - a * .3, 2.5 - a * .4, .3 + a * .3, .8 - a * .5, 1.3 - a * .6, .8 + a * .5, 1.3 + a * .6, 2]; }
  else if (p.stun > 0) q = POSE.stun;
  else if (p.trick > 0) { q = POSE.twist; rot = (1 - p.trick / TUNE.trickTime) * Math.PI * 2; rate = 30; }
  else if (p.flipT > 0) { q = POSE.tuck; rot = p.flipDir * (1 - Math.pow(p.flipT / .5, 1.5)) * Math.PI * 2; rate = 26; if (p.flipT < .12) q = POSE.fall; }
  else if (p.low && p.roll) { q = POSE.tuck; rot = (1 - Math.max(0, p.slide) / .45) * Math.PI * 2; rate = 40; }
  else if (p.low) q = p.slide > 0 ? POSE.slide : POSE.crouch;
  else if (!p.gr) {
    if (p.running) { H.phase += dt * 24; q = runPose(H.phase, .9); q[0] = -.15; rot = -.35; }
    else if (p.wall && p.vy > 0) q = POSE.wall; else q = p.vy < 0 ? POSE.jump : POSE.fall;
  } else if (sp > 25) { H.phase += sp * dt * .043; q = runPose(H.phase, Math.min(1, .35 + sp / 420)); rate = 40; }
  else { q = POSE.idle.slice(); q[10] = Math.sin(S.t * 3) * .7; }
  const k = 1 - Math.exp(-rate * dt); H.pose = H.pose.map((v, i) => v + (q[i] - v) * k);
  const spinning = p.flipT > 0 || p.trick > 0 || p.roll; H.rot = spinning ? rot : rot + (0) * k;
  for (const e of S.ev) { if (e === 'land') H.sq = .16; if (e === 'jump' || e === 'spring') H.sq = -.14; if (e === 'respawn') H.tail = []; }
  H.sq *= Math.exp(-12 * dt); H.sx += (p.face - H.sx) * (1 - Math.exp(-30 * dt));
}
function drawHero(g, S, dt) {
  const p = S.p, H = HERO, [lean, neck, a1, e1, a2, e2, t1, k1, t2, k2, dy] = H.pose, end = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
  const cx = p.x + PW / 2, feet = p.y + p.h, center = -28, sc = 1.12, hip = [0, -24 + dy], body = Math.PI - lean, sh = end(hip[0], hip[1], body, 17), hd = end(sh[0], sh[1], body - neck, 11.5);
  const leg = (t, k) => { const a = end(hip[0], hip[1], t, 12.5), b = end(a[0], a[1], t - k, 12); return [hip, a, b, [b[0] + Math.cos(t - k) * 5, b[1] - Math.sin(t - k) * 5]]; };
  const arm = (a, e) => { const q = end(sh[0], sh[1], a, 10), b = end(q[0], q[1], a + e, 10); return [[sh[0], sh[1] + 1], q, b]; };
  const L1 = leg(t1, k1), L2 = leg(t2, k2), A1 = arm(a1, e1), A2 = arm(a2, e2);
  const path = pts => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
  const line = (pts, w, c) => { path(pts); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const face = Math.abs(H.sx) < .25 ? .25 * Math.sign(p.face) : H.sx;
  // повязка развевается за головой
  const wx = cx + (hd[0] - 6) * face, wy = feet + hd[1] * sc, tl = H.tail; if (!tl.length || Math.hypot(tl[0][0] - wx, tl[0][1] - wy) > 120) H.tail = Array.from({ length: 6 }, (_, i) => [wx - face * i * 5, wy]);
  H.tail[0] = [wx, wy]; for (let i = 1; i < 6; i++) { const a = H.tail[i - 1], b = H.tail[i]; b[1] += 60 * dt; b[0] -= p.face * 30 * dt; b[1] += Math.sin(S.t * 14 + i) * .25; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; b[0] = a[0] + (b[0] - a[0]) / d * 5.5; b[1] = a[1] + (b[1] - a[1]) / d * 5.5; }
  g.lineCap = g.lineJoin = 'round';
  if (Math.abs(H.rot) < .5) { const hot = S.fire > 0; line(H.tail, hot ? 9 : 7, hot ? '#e5322d' : '#fff8ea'); line(H.tail, hot ? 5 : 4, hot ? '#ffa31f' : '#ffd23f'); if (hot) flame(g, H.tail[4][0], H.tail[4][1], 5, S.t); }
  g.save(); g.translate(cx, feet + center * (p.low ? .55 : 1)); g.scale(face, 1); g.rotate(H.rot); g.scale(sc * (1 + H.sq), sc * (1 - H.sq)); g.translate(0, -center * (p.low ? .55 : 1));
  const C = '#fff8ea'; for (const q of [L1, L2]) line(q, 12, C); for (const q of [A1, A2]) line(q, 10, C); line([hip, sh], 17, C); g.fillStyle = C; g.beginPath(); g.arc(hd[0], hd[1], 11, 0, 7); g.fill();
  const limb = (q, c, shoe) => { line(q.slice(0, 3), 7.5, c); line([q[2], q[3]], 6.5, shoe); };
  line(A2, 6, '#a81f1f'); g.fillStyle = '#c98a60'; g.beginPath(); g.arc(A2[2][0], A2[2][1], 3.4, 0, 7); g.fill();
  limb(L2, '#141b24', '#c9d2d6'); limb(L1, '#26323f', '#ffffff');
  line([hip, sh], 12.5, '#e5322d'); line([[hip[0] - 3, hip[1]], [hip[0] + 3, hip[1]]], 7, '#e5322d'); line([[sh[0] - 3, sh[1] - 2], [sh[0] + 1, sh[1] - 3]], 8, '#b92624');
  g.fillStyle = '#eab086'; g.beginPath(); g.arc(hd[0], hd[1], 8.4, 0, 7); g.fill();
  g.save(); g.translate(hd[0], hd[1]); g.rotate(lean + neck); g.fillStyle = '#3a2219'; g.beginPath(); g.arc(-.5, -1, 9, Math.PI * .82, Math.PI * 1.93); g.quadraticCurveTo(4, -4, -2, -3); g.closePath(); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(-8.7, -4.6, 17, 3.6, 1.5); g.fill(); g.fillStyle = '#1d2730'; g.beginPath(); g.arc(4.6, 1.4, 1.5, 0, 7); g.fill(); g.restore();
  line(A1, 6.5, '#ff4a40'); g.fillStyle = '#eab086'; g.beginPath(); g.arc(A1[2][0], A1[2][1], 3.6, 0, 7); g.fill();
  g.restore();
}
