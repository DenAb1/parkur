// Проверяет сами уровни: ничего не висит в воздухе, не спрятано в стене, и каждый можно пройти.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { G } = require('./helpers');
const { T, LEVELS, DEMOS } = G;

test('у каждого уровня есть запись, цвета и своё имя', () => {
  assert.equal(DEMOS.length, LEVELS.length); assert.equal(new Set(LEVELS.map(l => l.name)).size, LEVELS.length);
  const pals = ['draw.js', 'draw-foes.js', 'draw-gadgets.js', 'draw-bosses.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  for (const l of LEVELS) assert.match(pals, new RegExp(`^  ${l.pal}: \\{ sky`, 'm'), l.name);
});
LEVELS.forEach((def, n) => test(`${n + 1}. ${def.name}`, () => {
  const L = G.makeLevel(def), S = G.newState(L), at = (x, y) => G.solid(S, Math.floor(x / T), Math.floor(y / T));
  assert.equal(L.grid.length, L.W * L.H); assert.equal(L.stars.length, 3, 'звёзд должно быть три');
  const stands = (x, y, what) => { assert.ok(at(x, y + 1), `${what} висит в воздухе`); assert.ok(!at(x, y - 1) && !at(x, y - T - 1), `${what} в стене`); };
  stands(L.start.x + 11, L.start.y, 'старт'); stands(L.goal.x, L.goal.y, 'финиш');
  L.cps.forEach((c, k) => { stands(c.x, c.y, `чекпойнт ${k + 1}`); for (let y = 10; y < G.FLAG_UP; y += T) assert.ok(!at(c.x, c.y - y), `над чекпойнтом ${k + 1} потолок: его можно взять с этажа выше`); });
  L.stars.forEach((s, k) => assert.ok(!at(s.x, s.y), `звезда ${k + 1} в стене`)); L.fires.forEach(s => assert.ok(!at(s.x, s.y), 'огонь в стене'));
  L.foes.forEach((f, k) => {
    if (f.k === 'drone' || G.isBoss(f)) return;
    for (let x = f.x; x <= f.x2; x += 10) assert.ok(at(x, f.y + 1) && !G.boxHits(S, x - 10, f.y - G.FOE[f.k][1], 20, G.FOE[f.k][1]), `противник ${k + 1} (${f.k}) висит или в стене`);
  });
  L.bars.forEach((b, k) => { for (const dx of [-40, 0, 40]) assert.ok(!G.boxHits(S, b.x + dx - G.PW / 2, b.y - 18, G.PW, G.PH), `турник ${k + 1} цепляет стену`); });
  // запись доходит до финиша без падений за записанное время
  let q = 0; while (!S.win && !S.deaths && !G.demoOver(DEMOS[n], q)) G.step(S, G.demoInput(DEMOS[n], q++));
  assert.ok(S.win, 'запись из demos.js не доходит до финиша: node tools/record.js ' + (n + 1));
  assert.ok(Math.abs(S.t - DEMOS[n].t) < .11, `в demos.js время ${DEMOS[n].t}, на деле ${S.t.toFixed(1)}`);
}));
