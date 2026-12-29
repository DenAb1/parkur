// Тросы, потоки воздуха, стекло и лазеры. Вызываются из physics.js и foes.js, про экран тоже ничего не знают.
const ZIP = { start: 240, max: 560, accel: 420, hand: 4 }, VENT = { up: 420, pull: 5 };

// ---------- трос: едем от верхнего конца к нижнему ----------
const zipY = (z, x) => z.y + (z.y2 - z.y) * (x - z.x) / (z.x2 - z.x);
function tryZip(S) {
  const p = S.p, cx = p.x + PW / 2;
  S.L.zips.forEach((z, n) => {
    const gone = (cx - z.x) * Math.sign(z.x2 - z.x); // сколько троса уже позади
    if (p.st !== 'free' || gone < -12 || gone > Math.abs(z.x2 - z.x) - 12 || Math.abs(zipY(z, cx) - p.y - ZIP.hand) > 20) return;
    const y = zipY(z, cx) - ZIP.hand; if (boxHits(S, p.x, y, PW, p.h)) return;
    p.st = 'zip'; p.bar = n; p.face = Math.sign(z.x2 - z.x); p.k = Math.max(ZIP.start, p.vx * p.face); p.y = y;
    p.trick = p.flipT = p.coy = 0; S.ev.push('grab');
  });
}
function moveZip(S, i, jp) {
  const p = S.p, z = S.L.zips[p.bar], off = () => { p.st = 'free'; p.cd = 0.35; p.jumped = false; refresh(p); };
  p.k = Math.min(ZIP.max, p.k + ZIP.accel * DT);
  const slope = (z.y2 - z.y) / Math.abs(z.x2 - z.x), nx = p.x + p.face * p.k * DT, ny = zipY(z, nx + PW / 2) - ZIP.hand;
  p.vx = p.face * p.k; p.vy = slope * p.k;
  if (jp) { off(); p.vy = -620; p.buf = 0; S.ev.push('zip'); return; }
  if (i.d) { off(); p.vx *= 0.6; return; }
  if (boxHits(S, nx, ny, PW, p.h)) { off(); p.vx = 0; return; }
  p.x = nx; p.y = ny;
  if ((p.x + PW / 2 - z.x2) * p.face >= 0) { off(); p.vy = -260; S.ev.push('zip'); } // доехал: инерция бросает вперёд
}

// ---------- поток воздуха: поднимает, «вниз» прижимает к земле ----------
const inVent = (S, p) => S.L.vents.some(v => p.x + PW / 2 > v.x && p.x + PW / 2 < v.x + v.w && p.y + p.h > v.y && p.y + p.h / 2 < v.y + v.h);

// ---------- стекло: разбивается от подката, сальто, фаербола или сильного падения ----------
function smash(S, x, y, w, h) {
  let hit = null;
  for (let r = cell(y); r <= cell(y + h - 0.01); r++) for (let c = cell(x); c <= cell(x + w - 0.01); c++) if (tileAt(S, c, r) === 'W') hit = [c, r];
  if (!hit) return false;
  for (const q = [hit]; q.length;) { // бьётся всё окно целиком
    const [c, r] = q.pop(); if (tileAt(S, c, r) !== 'W') continue;
    S.gl[c + ',' + r] = S.t; q.push([c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]);
  }
  S.hit = { x: hit[0] * T + T / 2, y: hit[1] * T + T / 2, k: 'glass' }; S.ev.push('glass'); return true;
}

// ---------- лазер: горит on секунд из каждых per ----------
const laserPhase = (l, t) => (t + l.ph) % l.per;
const laserOn = (l, t) => laserPhase(l, t) < l.on;
const laserWarn = (l, t) => !laserOn(l, t) && l.per - laserPhase(l, t) < 0.4;
// Лазер арены (rage) просыпается, когда босс получил столько ударов; пока босс в искрах, лазер только предупреждает пунктиром.
function laserState(S, l) {
  if (l.rage) { const B = S.boss, f = S.L.foes.find(isBoss); if (!B || S.bossDown || !f || B.st === 'wait' || BIG[f.k].hp - B.hp < l.rage) return 'off'; if (B.st === 'hurt') return 'warn'; }
  return laserOn(l, S.t) ? 'on' : laserWarn(l, S.t) ? 'warn' : 'off';
}
function touchLasers(S) {
  const p = S.p; if (S.dead) return;
  for (const l of S.L.lasers) if (laserState(S, l) === 'on' && l.x < p.x + PW - 4 && l.x2 > p.x + 4 && l.y < p.y + p.h - 2 && l.y2 > p.y + 4) return hurt(S);
}
