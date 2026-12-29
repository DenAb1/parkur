// Рисование тросов, потоков воздуха, стекла и лазеров, и цвета новых уровней.
Object.assign(PAL, {
  alps: { sky: ['#3f86c9', '#ffd9c9'], sun: ['#fff6df', 0.24, 0.3, 60], far: '#b9c6e0', mid: '#8c9cc6', near: '#5d6da0', wall: ['#a85a3c', '#8f4a35', '#c27348'], shade: '#00000028', roof: '#ffffff', win: '#3d231d', lit: '#ffe08a', block: '#6f7c93', fog: '#ffd9c9', snow: 1 },
  museum: { sky: ['#141a33', '#4a4f86'], sun: ['#f6efd0', 0.8, 0.18, 44], far: '#2c3260', mid: '#212650', near: '#171b3c', wall: ['#5b5f8c', '#4d517c', '#6a6e9b'], shade: '#00000040', roof: '#e8dcb5', win: '#20244a', lit: '#ffdf8a', block: '#7b6a94', fog: '#4a4f86', stars: 1 },
  vents: { sky: ['#2f9e8f', '#e3f2b8'], sun: ['#fffde0', 0.6, 0.26, 70], far: '#9fd3a8', mid: '#63aa92', near: '#38786f', wall: ['#e2a93b', '#cc8f2f', '#efbd58'], shade: '#00000028', roof: '#fffbe6', win: '#5c421c', lit: '#fff3b0', block: '#4f7480', fog: '#e3f2b8' },
  escape: { sky: ['#3a1747', '#ff8f5a'], sun: ['#ffe3a3', 0.55, 0.44, 100], far: '#a04a6a', mid: '#6f2f5c', near: '#451d44', wall: ['#2f5f7a', '#274f68', '#3a708d'], shade: '#00000038', roof: '#ffe0b8', win: '#152b3a', lit: '#ffc65c', block: '#a34a58', fog: '#ff8f5a' },
});
function drawGadgets(g, S, view, time) {
  const L = S.L, near = (x, y, x2, y2) => x < view.x + view.w + 60 && x2 > view.x - 60 && y < view.y + view.h + 60 && y2 > view.y - 60;
  for (const v of L.vents) {
    if (!near(v.x, v.y, v.x + v.w, v.y + v.h)) continue;
    const gr = g.createLinearGradient(0, v.y, 0, v.y + v.h); gr.addColorStop(0, '#ffffff00'); gr.addColorStop(1, '#ffffff66'); g.fillStyle = gr; g.fillRect(v.x, v.y, v.w, v.h);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; // струйки поднимаются снизу вверх и тают
    for (let i = 0; i < v.w / 40 * 3; i++) { const k = (time * (.35 + rnd(i) * .3) * 420 / v.h + rnd(i + .5)) % 1, x = v.x + 8 + rnd(i + .2) * (v.w - 16), y = v.y + v.h * (1 - k); g.globalAlpha = .75 * Math.sin(k * Math.PI); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(time * 4 + i) * 6, y + 14, x, y + 28); g.stroke(); }
    g.globalAlpha = 1; const y = v.y + v.h; g.fillStyle = '#1d2730'; g.fillRect(v.x, y - 5, v.w, 12); g.fillStyle = '#8fa3ad'; for (let x = v.x + 5; x < v.x + v.w - 6; x += 12) g.fillRect(x, y - 2, 7, 6);
  }
  for (const z of L.zips) {
    if (!near(Math.min(z.x, z.x2), z.y - 20, Math.max(z.x, z.x2), z.y2 + 20)) continue;
    g.strokeStyle = '#1d2730'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x2, z.y2); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.stroke();
    for (const [x, y] of [[z.x, z.y], [z.x2, z.y2]]) { g.strokeStyle = '#1d2730'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, view.y - 10); g.stroke(); g.fillStyle = '#1d2730'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    if (S.p.st === 'zip' && L.zips[S.p.bar] === z) { const x = S.p.x + PW / 2; g.fillStyle = '#1d2730'; g.beginPath(); g.arc(x, zipY(z, x), 8, 0, 7); g.fill(); g.fillStyle = '#e5322d'; g.beginPath(); g.arc(x, zipY(z, x), 5, 0, 7); g.fill(); }
  }
  L.rects.forEach(r => {
    if (r.kind !== 'glass' || S.gl[r.x + ',' + r.y] !== undefined || !near(r.x * T, r.y * T, (r.x + r.w) * T, (r.y + r.h) * T)) return;
    const x = r.x * T, y = r.y * T, w = r.w * T, h = r.h * T; g.fillStyle = '#c9f2ffb0'; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#ffffff90'; for (let a = -h; a < w; a += 70) { g.beginPath(); g.moveTo(x + a, y + h); g.lineTo(x + a + h, y); g.lineTo(x + a + h + 14, y); g.lineTo(x + a + 14, y + h); g.fill(); } g.restore();
    g.strokeStyle = '#1d2730'; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
  });
  for (const l of L.lasers) {
    if (!near(l.x, l.y, l.x2, l.y2)) continue;
    const now = laserState(S, l), on = now === 'on', cx = (l.x + l.x2) / 2, cy = (l.y + l.y2) / 2, ends = l.vertical ? [[cx, l.y], [cx, l.y2]] : [[l.x, cy], [l.x2, cy]], beam = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...ends[0]); g.lineTo(...ends[1]); g.stroke(); };
    g.lineCap = 'butt'; if (on) { beam(15 + Math.sin(time * 30) * 2, '#ff2d2d50'); beam(6, '#ff2d2d'); beam(2, '#fff'); } else if (now === 'warn') { g.setLineDash([5, 9]); beam(2, '#ff2d2d'); g.setLineDash([]); } // пунктир: сейчас загорится
    for (const [x, y] of ends) { g.fillStyle = '#1d2730'; g.beginPath(); g.roundRect(x - 9, y - 9, 18, 18, 4); g.fill(); g.fillStyle = on ? '#ff4a3d' : '#7f8c94'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  }
}
