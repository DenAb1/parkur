// Рисование боссов в броне, красных кнопок, бомб и волн, и цвета их уровней.
Object.assign(PAL, {
  forge: { sky: ['#1b1a2e', '#e2622b'], sun: ['#ffcf6b', 0.4, 0.5, 110], far: '#8a3b2c', mid: '#5a2a2e', near: '#352029', wall: ['#56606b', '#49525d', '#66717c'], shade: '#00000040', roof: '#ffb35c', win: '#23282f', lit: '#ff7b2e', block: '#8d4a34', fog: '#e2622b', stars: 1 },
  hive: { sky: ['#0f2f3f', '#58b39a'], sun: ['#e9ffd9', 0.68, 0.24, 50], far: '#2f7a78', mid: '#235d63', near: '#17424c', wall: ['#8a5a9e', '#74498a', '#9c6bae'], shade: '#00000038', roof: '#e6f7c8', win: '#33203f', lit: '#ffe27a', block: '#c98a2e', fog: '#58b39a', stars: 1 },
  dust: { sky: ['#8fb8c9', '#f3d9a0'], sun: ['#fffbe6', 0.8, 0.26, 60], far: '#d3bd8d', mid: '#b3925f', near: '#80633f', wall: ['#3f7f7a', '#356d6b', '#4c918a'], shade: '#00000030', roof: '#fff3cf', win: '#1b4142', lit: '#ffe08a', block: '#b5533a', fog: '#f3d9a0' },
  arsenal: { sky: ['#26324a', '#c9826b'], sun: ['#ffe0c0', 0.3, 0.32, 64], far: '#8b6470', mid: '#5f4a60', near: '#3c3450', wall: ['#6b7a4b', '#5c6a40', '#7a8a57'], shade: '#00000038', roof: '#f1e6b8', win: '#2c3320', lit: '#ffcf6b', block: '#9a5a3c', fog: '#c9826b', stars: 1 },
  titan: { sky: ['#160f2b', '#6b3fa0'], sun: ['#f5d9ff', 0.72, 0.22, 60], far: '#4a2f7a', mid: '#35215c', near: '#221540', wall: ['#3d6f8f', '#335f7d', '#4a80a1'], shade: '#00000040', roof: '#d9f1ff', win: '#172f40', lit: '#ffd76e', block: '#a3486a', fog: '#6b3fa0', stars: 1 },
});

function drawBig(g, S, f, t) {
  if (f.k === 'eater') return drawEater(g, S, f, t);
  const B = S.boss, hurt = B.st === 'hurt', big = BIG[f.k];
  f.btns.forEach(([x, y], n) => drawButton(g, x, y, B.st !== 'wait' && n === B.btn, B, t));
  if (f.k === 'hammer') { // рельс и поршень
    g.fillStyle = INK; g.fillRect(f.x1, f.top - 12, f.x2 - f.x1, 12); g.fillStyle = '#ffd23f'; for (let x = f.x1 + 14; x < f.x2; x += 48) g.fillRect(x, f.top - 8, 20, 4);
    if (B.st === 'aim') { const y = groundUnder(S, B.x, B.y, 50, f.y); g.globalAlpha = .22 + Math.sin(t * 40) * .08; g.fillStyle = '#ff4a3d'; g.fillRect(B.x - 50, B.y, 100, y - B.y); g.globalAlpha = 1; }
  }
  if (f.k === 'queen' && (B.st === 'lock' || B.st === 'beam')) {
    const line = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(B.x, B.y); g.lineTo(B.beam, B.y); g.stroke(); }; g.lineCap = 'butt';
    if (B.st === 'lock') { g.setLineDash([12, 12]); line(4, '#ff2d2d'); g.setLineDash([]); } else { line(30 + Math.sin(t * 40) * 4, '#ff2d2d50'); line(14, '#ff2d2d'); line(5, '#fff'); }
  }
  if (f.k === 'colossus') drawColossusBody(g, f, B, t);
  g.save(); g.translate(B.x + (hurt || B.st === 'aim' ? Math.sin(t * 70) * 3 : 0), B.y); if (hurt && Math.sin(t * 45) > 0) g.globalAlpha = .5;
  ({ hammer: drawHammer, queen: drawQueen, cannon: drawCannon, colossus: drawColossusHead })[f.k](g, f, B, t, hurt); g.globalAlpha = 1; g.restore();
  if (B.st !== 'wait') { // сколько ударов осталось
    const y = B.y - { hammer: 34, queen: 66, cannon: 122, colossus: 22 }[f.k], w = big.hp * 22 + 6; g.fillStyle = INK; g.beginPath(); g.roundRect(B.x - w / 2, y, w, 16, 5); g.fill();
    for (let i = 0; i < big.hp; i++) { g.fillStyle = i < B.hp ? '#ff4a3d' : '#ffffff30'; g.fillRect(B.x - w / 2 + 5 + i * 22, y + 4, 18, 8); }
  }
  if (f.k === 'colossus') drawFist(g, S, f, B, t);
  if (hurt && f.btns.length) for (let i = 0; i < 3; i++) { // молния с потолка
    let x = B.x + (i - 1) * 26, y = f.top - 10; const end = B.y - 20, k = Math.floor(t * 24); g.strokeStyle = i % 2 ? '#fff' : '#ffe14d'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y);
    while (y < end) { y = Math.min(end, y + 18); x = B.x + (i - 1) * 26 + (rnd(k + i * 9 + y) - .5) * 34; g.lineTo(x, y); } g.stroke();
  }
}
function drawButton(g, x, y, mine, B, t) {
  const lit = mine && B.ch <= 0, k = mine ? Math.max(0, Math.min(1, 1 - B.ch / BUTTON.first)) : 0;
  if (lit) { g.globalAlpha = .3; g.fillStyle = '#ff4a3d'; g.beginPath(); g.arc(x, y - 8, 34 + Math.sin(t * 9) * 5, 0, 7); g.fill(); g.globalAlpha = 1; }
  shape(g, x - 17, y - 14, 34, 12, 5, lit ? '#ff3b30' : mine ? '#a8473f' : '#7f8c94'); shape(g, x - 25, y - 6, 50, 7, 3, '#dfe8ee');
  if (lit) { const a = y - 62 + Math.sin(t * 7) * 6; g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 7, a - 20); g.lineTo(x + 7, a - 20); g.lineTo(x + 7, a); g.lineTo(x + 17, a); g.lineTo(x, a + 18); g.lineTo(x - 17, a); g.lineTo(x - 7, a); g.closePath(); g.fill(); g.stroke(); }
  else if (mine) { g.fillStyle = INK; g.beginPath(); g.roundRect(x - 26, y - 38, 52, 12, 5); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(x - 23, y - 35, 46 * k, 6); } // заряжается
}
function drawHammer(g, f, B, t, hurt) { // ноль: середина низа головы
  const mad = B.st === 'aim' || B.st === 'slam', top = f.top - B.y;
  shape(g, -30, top - 20, 60, 26, 6, FOED); g.fillStyle = INK; g.fillRect(-13, top, 26, -96 - top); g.fillStyle = '#8fa3ad'; g.fillRect(-9, top, 18, -96 - top); g.fillStyle = '#5b6b75'; for (let y = -110; y > top + 8; y -= 22) g.fillRect(-9, y, 18, 5);
  shape(g, -38, -96, 76, 62, 14, FOEC); shape(g, -50, -38, 100, 37, 7, '#66737c'); g.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-42 + i * 23, -8); g.lineTo(-32 + i * 23, -30); g.lineTo(-22 + i * 23, -30); g.lineTo(-32 + i * 23, -8); g.fill(); }
  bigEye(g, 0, -66, 17, mad, hurt || B.st === 'stuck');
  g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; const b = mad ? 7 : 0; g.beginPath(); g.moveTo(-26, -90 - b / 2); g.lineTo(-7, -86 + b); g.moveTo(26, -90 - b / 2); g.lineTo(7, -86 + b); g.stroke();
}
function drawQueen(g, f, B, t, hurt) {
  const mad = ['lock', 'beam', 'aim'].includes(B.st), y = Math.sin(t * 3) * 3; g.translate(0, y);
  for (const x of [-46, 46]) { g.fillStyle = INK; g.fillRect(x - 3, -42, 6, 26); g.globalAlpha *= .5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, -43, 26 + Math.sin(t * 60 + x) * 8, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  shape(g, -54, -22, 108, 40, 20, FOEC); g.fillStyle = FOED; g.fillRect(-46, 2, 92, 7);
  shape(g, -14, 14, 28, 13, 4, B.st === 'bombs' ? '#ff8a1f' : FOED);
  g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-24, -20); g.lineTo(-28, -46); g.lineTo(-13, -33); g.lineTo(0, -51); g.lineTo(13, -33); g.lineTo(28, -46); g.lineTo(24, -20); g.closePath(); g.fill(); g.stroke();
  bigEye(g, B.face * 18, -3, 15, mad, hurt);
}
function saw(g, x, y, r, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#dfe8ee'; g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < 12; i++) { const b = i * Math.PI / 6; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); g.lineTo(Math.cos(b + .42) * r * .76, Math.sin(b + .42) * r * .76); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e5322d'; g.beginPath(); g.arc(0, 0, r * .36, 0, 7); g.fill(); g.stroke(); g.restore();
}
function drawEater(g, S, f, t) { // стена с пилами во всю высоту; передний край пил там, где уже нельзя стоять
  const B = S.boss; if (B.st === 'wait') return; const H = S.L.H * T, dy = B.y - f.y, x = B.x - 44, e = S.p.y + 10;
  g.save(); g.translate(Math.sin(t * 50) * 2, dy); if (B.st === 'fall') { g.translate(x, H / 2); g.rotate(Math.min(.35, B.k * .3)); g.translate(-x, -H / 2); }
  shape(g, x - 1500, -500, 1490, H + 1200, 20, FOED); g.fillStyle = FOEC; g.fillRect(x - 210, -500, 190, H + 1200);
  g.fillStyle = '#ffd23f'; for (let y = -480; y < H + 500; y += 80) { g.beginPath(); g.moveTo(x - 200, y + 40); g.lineTo(x - 176, y); g.lineTo(x - 176, y + 30); g.lineTo(x - 200, y + 70); g.fill(); }
  for (let y = -460; y < H + 500; y += 76) saw(g, x, y, 46, t * 9 + y);
  g.restore(); const y = Math.max(120, Math.min(H - 160, e)) + dy; eye(g, x - 100, y - 30, 32, true); g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 140, y - 84); g.lineTo(x - 66, y - 58); g.stroke();
}
function drawCannon(g, f, B, t, hurt) { // ноль: середина низа, смотрит влево
  const ball = B.st === 'ball', hot = ball || B.st === 'red' || B.st === 'roll'; g.fillStyle = INK; for (const x of [-28, 0, 28]) { g.beginPath(); g.arc(x, -10, 12, 0, 7); g.fill(); } g.fillStyle = '#8fa3ad'; for (const x of [-28, 0, 28]) { g.beginPath(); g.arc(x, -10, 5, 0, 7); g.fill(); }
  shape(g, -72, -62, 44, 32, 6, hot ? '#ff4a3d' : FOED); shape(g, -80, -66, 14, 40, 5, '#66737c'); shape(g, -42, -80, 84, 62, 16, FOEC); shape(g, -30, -98, 60, 24, 9, '#66737c'); g.fillStyle = '#ffd23f'; g.fillRect(-24, -86, 48, 5);
  bigEye(g, -12, -52, 14, hot, hurt); if (ball) drawBall(g, -84, -46, 6 + Math.min(1, B.k / .8) * 10, t);
}
function drawBall(g, x, y, r, t) { g.save(); g.translate(x, y); g.rotate(t * 5); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#19b35a'; g.fillRect(-r, -r * .75, r * 2, r * .5); g.fillRect(-r, r * .25, r * 2, r * .5); g.restore(); g.stroke(); g.restore(); }
function drawColossusBody(g, f, B, t) {
  const x = B.x, y = f.y; g.globalAlpha = .8; shape(g, x - 66, y - 40, 46, 40, 6, FOED); shape(g, x + 20, y - 40, 46, 40, 6, FOED); shape(g, x - 58, y - 84, 32, 50, 6, '#66737c'); shape(g, x + 26, y - 84, 32, 50, 6, '#66737c');
  shape(g, x - 92, y - 206, 184, 130, 26, FOED); g.fillStyle = '#ffd23f'; for (let i = 0; i < 3; i++) g.fillRect(x - 45 + i * 36, y - 110, 18, 8); g.globalAlpha = 1; // сквозь тело можно пройти, поэтому оно бледнее
}
function drawColossusHead(g, f, B, t, hurt) {
  const open = B.st === 'stuck'; shape(g, -62, -92, 124, 92, 22, FOEC); shape(g, -34, -98, 68, 14, 5, open ? '#ff3b30' : '#a8473f'); bigEye(g, B.face * 14, -46, 20, ['aim', 'slam', 'wind', 'sweep'].includes(B.st), hurt);
  if (open) { const a = -160 + Math.sin(t * 7) * 6; g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-17, a); g.lineTo(17, a); g.lineTo(0, a + 20); g.closePath(); g.fill(); g.stroke(); }
}
function drawFist(g, S, f, B, t) {
  const x = B.fx + (B.st === 'aim' ? Math.sin(t * 60) * 3 : 0), y = B.fy, s = x < B.x ? -1 : 1, w = FIST.w, h = FIST.h;
  if (B.st === 'aim') { g.globalAlpha = .22; g.fillStyle = '#ff4a3d'; g.fillRect(B.fx - w / 2, y, w, f.y - y); g.globalAlpha = 1; }
  if (B.st === 'wind') { g.globalAlpha = .18 + Math.sin(t * 20) * .06; g.fillStyle = '#ff4a3d'; g.fillRect(f.x1, f.y - h, f.x2 - f.x1, h); g.globalAlpha = 1; } // сейчас проедет по полу
  g.lineCap = g.lineJoin = 'round'; const arm = () => { g.beginPath(); g.moveTo(B.x + s * 84, f.y - 180); g.lineTo((B.x + s * 84 + x) / 2 + s * 30, Math.min(f.y - 210, y - 130)); g.lineTo(x, y - h + 8); g.stroke(); }; g.strokeStyle = INK; g.lineWidth = 24; arm(); g.strokeStyle = '#66737c'; g.lineWidth = 17; arm();
  shape(g, x - w / 2, y - h, w, h, 16, FOEC); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (const q of [-23, 0, 23]) { g.moveTo(x + q, y - 4); g.lineTo(x + q, y - 34); } g.stroke(); shape(g, x - w / 2 + 6, y - h, w - 12, 13, 5, B.st === 'stuck' ? '#ffd23f' : '#66737c');
}
function bigEye(g, x, y, r, mad, shut) {
  if (!shut) return eye(g, x, y, r, mad);
  g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; const q = r * .6; g.beginPath(); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); g.stroke();
}
// Бомба, искра и волна. Возвращает false для обычной пули: её рисует draw-foes.js.
function drawShot(g, q, t) {
  if (q.ball) { if (q.back) { g.globalAlpha = .35; g.fillStyle = '#7dffb0'; g.beginPath(); g.arc(q.x, q.y, 28, 0, 7); g.fill(); g.globalAlpha = 1; } drawBall(g, q.x, q.y, 16, t); return true; }
  if (q.wave) { const s = Math.sign(q.vx), y = q.y + 12; [['#ff8a1f', 1], ['#ffe14d', .62]].forEach(([c, k]) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q.x - s * 26 * k, y); g.quadraticCurveTo(q.x - s * 4, y - 8, q.x + s * 6 * k, y - (30 + Math.sin(t * 30) * 3) * k); g.quadraticCurveTo(q.x + s * 18 * k, y - 14 * k, q.x + s * 12 * k, y); g.closePath(); g.fill(); if (k === 1) g.stroke(); }); return true; }
  if (q.spark) { flame(g, q.x, q.y, 11, t, q.x); return true; }
  if (q.rock) { g.save(); g.translate(q.x, q.y); g.rotate(q.t * 4); shape(g, -15, -13, 30, 26, 4, '#b5533a'); g.fillStyle = '#ffffff40'; g.fillRect(-12, -10, 11, 8); g.fillRect(2, 1, 10, 8); g.restore(); return true; }
  if (q.bomb) { g.fillStyle = INK; g.beginPath(); g.arc(q.x, q.y, 14, 0, 7); g.fill(); g.fillRect(q.x - 5, q.y - 20, 10, 8); g.fillStyle = Math.sin(t * 25) > 0 ? '#ff4a3d' : '#ffd23f'; g.beginPath(); g.arc(q.x, q.y, 6, 0, 7); g.fill(); return true; }
  return false;
}
