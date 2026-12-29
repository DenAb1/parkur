// Рисование боссов в броне, красных кнопок, бомб и волн, и цвета их уровней.
Object.assign(PAL, {
  forge: { sky: ['#1b1a2e', '#e2622b'], sun: ['#ffcf6b', 0.4, 0.5, 110], far: '#8a3b2c', mid: '#5a2a2e', near: '#352029', wall: ['#56606b', '#49525d', '#66717c'], shade: '#00000040', roof: '#ffb35c', win: '#23282f', lit: '#ff7b2e', block: '#8d4a34', fog: '#e2622b', stars: 1 },
  hive: { sky: ['#0f2f3f', '#58b39a'], sun: ['#e9ffd9', 0.68, 0.24, 50], far: '#2f7a78', mid: '#235d63', near: '#17424c', wall: ['#8a5a9e', '#74498a', '#9c6bae'], shade: '#00000038', roof: '#e6f7c8', win: '#33203f', lit: '#ffe27a', block: '#c98a2e', fog: '#58b39a', stars: 1 },
});

function drawBig(g, S, f, t) {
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
  g.save(); g.translate(B.x + (hurt || B.st === 'aim' ? Math.sin(t * 70) * 3 : 0), B.y); if (hurt && Math.sin(t * 45) > 0) g.globalAlpha = .5;
  (f.k === 'hammer' ? drawHammer : drawQueen)(g, f, B, t, hurt); g.globalAlpha = 1; g.restore();
  if (B.st !== 'wait') { // сколько ударов осталось
    const y = f.k === 'hammer' ? B.y - 34 : B.y - 66, w = big.hp * 22 + 6; g.fillStyle = INK; g.beginPath(); g.roundRect(B.x - w / 2, y, w, 16, 5); g.fill();
    for (let i = 0; i < big.hp; i++) { g.fillStyle = i < B.hp ? '#ff4a3d' : '#ffffff30'; g.fillRect(B.x - w / 2 + 5 + i * 22, y + 4, 18, 8); }
  }
  if (hurt) for (let i = 0; i < 3; i++) { // молния с потолка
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
function bigEye(g, x, y, r, mad, shut) {
  if (!shut) return eye(g, x, y, r, mad);
  g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; const q = r * .6; g.beginPath(); g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); g.stroke();
}
// Бомба, искра и волна. Возвращает false для обычной пули: её рисует draw-foes.js.
function drawShot(g, q, t) {
  if (q.wave) { const s = Math.sign(q.vx), y = q.y + 12; [['#ff8a1f', 1], ['#ffe14d', .62]].forEach(([c, k]) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q.x - s * 26 * k, y); g.quadraticCurveTo(q.x - s * 4, y - 8, q.x + s * 6 * k, y - (30 + Math.sin(t * 30) * 3) * k); g.quadraticCurveTo(q.x + s * 18 * k, y - 14 * k, q.x + s * 12 * k, y); g.closePath(); g.fill(); if (k === 1) g.stroke(); }); return true; }
  if (q.spark) { flame(g, q.x, q.y, 11, t, q.x); return true; }
  if (q.bomb) { g.fillStyle = INK; g.beginPath(); g.arc(q.x, q.y, 14, 0, 7); g.fill(); g.fillRect(q.x - 5, q.y - 20, 10, 8); g.fillStyle = Math.sin(t * 25) > 0 ? '#ff4a3d' : '#ffd23f'; g.beginPath(); g.arc(q.x, q.y, 6, 0, 7); g.fill(); return true; }
  return false;
}
