// Ищет прохождение уровня перебором нажатий и печатает запись для demos.js.
// node tools/record.js <номер с 1> [ширина поиска] [nofire]   поиск, с nofire без фаерболов
// node tools/record.js check                                  все записи из demos.js доходят до финиша?
const { LEVELS, makeLevel, step, newState, DEMOS, isBoss, BIG, DEMO_INPUTS: KEYS, DEMO_HOLD: HOLD, demoInput, demoOver, T, PW } = require('./load')();

if (process.argv[2] === 'check') {
  let bad = 0;
  LEVELS.forEach((d, n) => {
    if (!DEMOS[n]) { bad++; return console.log(n + 1, d.name, 'нет записи'); }
    const S = newState(makeLevel(d)); let q = 0; while (!S.win && !S.deaths && !demoOver(DEMOS[n], q)) step(S, demoInput(DEMOS[n], q++));
    if (!S.win) bad++; console.log(n + 1, d.name, S.win ? 'финиш ' + S.t.toFixed(1) : 'НЕ ДОШЁЛ', 'побеждено ' + Object.keys(S.fd).length + ' из ' + S.L.foes.length);
  });
  process.exit(bad ? 1 : 0);
}

const CAP = 10, n = +process.argv[2] - 1, WIDTH = +process.argv[3] || 1500, nofire = process.argv.includes('nofire'), L = makeLevel(LEVELS[n]);
// расстояние до цели по воздуху в обход стен
function field(goal) {
  const D = new Float64Array(L.W * L.H).fill(1e9), at = (c, r) => r * L.W + c, q = [[Math.floor(goal.x / T), Math.floor(goal.y / T) - 1]]; D[at(...q[0])] = 0;
  while (q.length) { const [c, r] = q.shift(), d = D[at(c, r)]; for (const [a, b, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]]) { const x = c + a, y = r + b; if (x < 0 || y < 0 || x >= L.W || y >= L.H || '#S'.includes(L.grid[at(x, y)] || '.') || D[at(x, y)] <= d + w) continue; if (a && b && ('#S'.includes(L.grid[at(c + a, r)] || '.') || '#S'.includes(L.grid[at(c, r + b)] || '.'))) continue; D[at(x, y)] = d + w; q.push([x, y]); } }
  return D;
}
// идём от чекпойнта к чекпойнту, потом к финишу: путь по прямой в башнях бывает непроходимым
const stops = [...L.cps, L.goal], fields = stops.map(field), rest = stops.map(() => 0);
for (let q = stops.length - 2; q >= 0; q--) rest[q] = rest[q + 1] + fields[q + 1][Math.floor(stops[q].y / T - 1) * L.W + Math.floor(stops[q].x / T)];
const foe = L.foes.find(isBoss);
function score(S) {
  const far = fields[S.cp + 1], x = (S.p.x + PW / 2) / T, y = (S.p.y + S.p.h / 2) / T, c = Math.floor(x), r = Math.max(0, Math.min(L.H - 1, Math.floor(y))); let d = 1e9;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (c + a < 0 || c + a >= L.W || r + b < 0 || r + b >= L.H) continue; d = Math.min(d, far[(r + b) * L.W + c + a] + Math.hypot(c + a + .5 - x, r + b + .5 - y)); }
  if (foe && BIG[foe.k] && BIG[foe.k].chase) return d + rest[S.cp + 1]; // погоня: просто бежим вперёд
  if (foe && BIG[foe.k] && !foe.btns.length && !S.bossDown) { // ядро надо отбить, на голову надо запрыгнуть
    const B = S.boss, inside = x > foe.x1 / T + .3, ball = S.sh.find(q => q.ball);
    if (inside) d = far[Math.floor(foe.y / T - 1) * L.W + Math.floor(foe.x1 / T)] - 10 + (foe.k === 'cannon' ? (ball ? ball.back ? -30 : Math.hypot(ball.x / T - x, ball.y / T - y) * .5 : 12) : Math.hypot(B.x / T - x, (B.y - BIG[foe.k].h) / T - y) * .5);
    d += B.hp * 80;
  } else if (foe && BIG[foe.k] && !S.bossDown) { // босс в броне: идём к кнопке, которая сейчас горит или загорится
    const B = S.boss, [bx, by] = foe.btns[B.btn], inside = x > foe.x1 / T + .3;
    if (inside) d = far[Math.floor(foe.y / T - 1) * L.W + Math.floor(foe.x1 / T)] - 10 + (Math.abs(bx / T - x) + Math.abs(by / T - 1 - y) * 1.5) * .3 + Math.max(0, B.ch) * 6;
    d += B.hp * 80;
  } else if (foe && !S.bossDown) { const left = foe.x1 / T; if (x > left) d = far[Math.floor(foe.y / T - 1) * L.W + Math.floor(left)] + Math.abs(S.boss.x / T - x) * .2; d += S.boss.hp * 20; }
  return d + rest[S.cp + 1];
}
const clone = S => ({ ...S, p: { ...S.p }, cr: { ...S.cr }, gl: { ...S.gl }, fd: { ...S.fd }, fdCp: { ...S.fdCp }, sh: S.sh.map(q => ({ ...q })), boss: S.boss && { ...S.boss }, ev: [] });
let beam = [{ S: newState(L), up: null, k: 0, v: 0 }], best = 1e9, stale = 0, won = null;
for (let depth = 0; depth < 1100 && beam.length && !won; depth++) {
  const next = new Map();
  for (const q of beam) for (let k = 0; k < KEYS.length; k++) {
    if (KEYS[k].f && (nofire || q.S.fire <= 0)) continue;
    const S = clone(q.S); if (nofire) S.fire = -1;
    for (let h = 0; h < HOLD && !S.win && !S.deaths; h++) step(S, KEYS[k]);
    if (S.deaths || S.inv > 0) continue;
    const e = { S, up: q, k, v: score(S) + Math.random() * .2 }; if (S.win) { won = e; break; }
    const p = S.p, id = [p.x / 8 | 0, p.y / 8 | 0, p.vx / 80 | 0, p.vy / 80 | 0, p.st, p.flip, p.low, S.pf, p.ps, S.boss ? S.boss.hp : 0, S.boss && S.boss.btn, S.sh.some(q => q.back)].join(), old = next.get(id); if (!old || old.v > e.v) next.set(id, e);
  }
  const cells = {}; beam = [...next.values()].sort((a, b) => a.v - b.v).filter(e => { const c = (e.S.p.x / 60 | 0) + ',' + (e.S.p.y / 60 | 0); return (cells[c] = (cells[c] || 0) + 1) <= CAP; }).slice(0, WIDTH);
  if (beam.length && beam[0].v < best - .3) { best = beam[0].v; stale = 0; } else if (++stale > 150) break;
}
if (!won) { const p = beam[0] && beam[0].S.p; console.log(n + 1, 'не найдено, осталось', best.toFixed(1), p ? 'клетка ' + (p.x / T).toFixed(1) + ',' + (p.y / T).toFixed(1) : ''); process.exit(1); }
let keys = ''; for (let e = won; e.up; e = e.up) keys = String.fromCharCode(97 + e.k) + keys;
console.log(`  { t: ${won.S.t.toFixed(1)}, path: "${keys}" },`);
