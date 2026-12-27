const test = require('node:test'), assert = require('node:assert/strict');
const { G, world, hold, put } = require('./helpers');
const air = { gr: false, coy: 0 };

test('бежит, останавливается и не проходит сквозь стену', () => {
  const S = world(({ B }) => B(10, 4, 1, 6)); hold(S, 'r', .5); assert.ok(S.p.vx > 300);
  hold(S, '', .5); assert.equal(S.p.vx, 0);
  hold(S, 'r', 3); assert.ok(S.p.x + G.PW <= 10 * G.T);
});
test('длинный прыжок выше короткого', () => {
  const top = sec => { const S = world(); let y = 1e9; hold(S, 's', sec); for (let n = 0; n < 100; n++) { G.step(S, { ...G.NOKEYS, j: 0 }); y = Math.min(y, S.p.y); } return y; };
  const full = world(); let y = 1e9; hold(full, 's', .5, S => { y = Math.min(y, S.p.y); return false; });
  assert.ok(y < top(.05) - 40);
});
test('прыжок с края чуть позже ещё считается, а сальто остаётся в запасе', () => {
  const S = world(({ R }) => R(0, 6, 10), { floor: false }); put(S, 5, 10); hold(S, 'r', 1, q => !q.p.gr); hold(S, 'r', .04);
  assert.ok(hold(S, 's', .02).includes('jump')); assert.equal(S.p.flip, 1);
});
test('в воздухе одно сальто, второе только после приземления', () => {
  const S = world(); hold(S, 's', .2); hold(S, '', .02);
  assert.ok(hold(S, 'rs', .05).includes('flip')); hold(S, '', .02);
  assert.ok(!hold(S, 'rs', .05).some(e => e.endsWith('flip')));
});
test('подкат проходит под низким блоком, под ним нельзя встать', () => {
  const S = world(({ B }) => B(10, 0, 3, 9)); hold(S, 'r', .4); assert.ok(hold(S, 'rd', .1).includes('slide'));
  hold(S, 'rd', 9, q => q.p.x > 10.5 * G.T); hold(S, '', .3); assert.equal(S.p.h, G.PLOW);
  hold(S, 'r', 1.5); assert.equal(S.p.h, G.PH); assert.ok(S.p.x > 13 * G.T);
});
test('отскок от стены толкает в другую сторону', () => {
  const S = put(world(({ B }) => B(10, 0, 1, 10)), 9.4, 6, air); hold(S, 'r', .1);
  assert.ok(hold(S, 'rs', .02).includes('walljump')); assert.ok(S.p.vx < -300);
});
test('хватается за край крыши и залезает', () => {
  const S = put(world(({ B }) => B(10, 6, 5, 4)), 9.3, 7.1, air), ev = hold(S, 'r', 1);
  assert.ok(ev.includes('grab') && ev.includes('climb')); assert.equal(S.p.y + S.p.h, 6 * G.T);
});
test('перепрыгивает ящик на бегу', () => {
  const S = world(({ K }) => K(9, 9)); assert.ok(hold(S, 'r', 1).includes('vault')); assert.equal(S.deaths, 0);
});
test('падение с высоты сбивает с ног, а с зажатым «вниз» выходит перекат', () => {
  const drop = ks => hold(put(world(() => {}, { H: 40 }), 5, -5, { ...air, vy: 1050 }), ks, 1);
  assert.ok(drop('').includes('stumble')); assert.ok(drop('rd').includes('roll'));
});
test('батут подбрасывает, доски осыпаются, шипы и пропасть роняют', () => {
  assert.ok(hold(put(world(({ S }) => S(5, 9)), 5, 8.5, air), '', .5).includes('spring'));
  const S = put(world(({ X }) => X(4, 10, 3), { floor: false }), 5, 10); assert.ok(hold(S, '', .4).includes('crack')); assert.equal(S.dead, 0);
  assert.ok(hold(S, '', 2).includes('die'));
  assert.ok(hold(world(({ V }) => V(6, 9)), 'r', 1).includes('die'));
});
test('турник и сетка', () => {
  const S = put(world(({ bar }) => bar(6, 5)), 5.7, 6, air); assert.ok(hold(S, '', .2).includes('grab')); assert.equal(S.p.st, 'swing');
  assert.ok(hold(S, 'rs', .02).includes('swing')); assert.ok(S.p.vx > 300 && S.p.vy < 0);
  const M = put(world(({ H }) => H(5, 2, 2, 8)), 5.5, 10); hold(M, 'u', .5); assert.equal(M.p.st, 'climb'); assert.ok(M.p.y < 8 * G.T);
});
test('платформа везёт человечка с собой', () => {
  const S = put(world(({ M }) => M(4, 8, 3, 12, 8, 4)), 5, 8, { mover: 0 }); hold(S, '', 2); assert.ok(S.p.x > 12 * G.T); assert.equal(S.p.mover, 0);
});

// Баги, которые уже были: не должны вернуться.
test('зажатый прыжок не срабатывает сам после падения', () => {
  const S = world(); G.kill(S); const ev = hold(S, 's', 1.2); assert.ok(ev.includes('respawn')); assert.ok(!ev.includes('jump'));
});
test('зажатый прыжок не срабатывает сам после оглушения', () => {
  const S = world(); hold(S, 's', .8); assert.ok(S.p.gr); S.p.stun = .3;
  assert.ok(!hold(S, 's', .6).includes('jump'));
});
test('флаг и финиш засчитываются в прыжке над ними', () => {
  const S = put(world(({ cp }) => cp(8, 10)), 8, 7, { ...air, vx: 330 }); assert.ok(hold(S, 'r', .1).includes('checkpoint'));
  const F = put(world(({ goal }) => goal(20, 10)), 20, 7, { ...air, vx: 330 }); assert.ok(hold(F, 'r', .1).includes('win'));
});
test('платформа не вдавливает в потолок', () => {
  const S = put(world(({ M, B }) => { M(4, 9, 3, 4, 3, 4); B(3, 0, 5, 5); }), 5, 9, { mover: 0 });
  for (let n = 0; n < 480; n++) { G.step(S, G.NOKEYS); assert.ok(!G.boxHits(S, S.p.x, S.p.y, G.PW, S.p.h), 'застрял в блоке на шаге ' + n); assert.ok(Math.abs(S.p.x - 200) < 1, 'выбросило вбок'); }
});
test('соскок с турника не оставляет лишнего прыжка в воздухе', () => {
  const S = put(world(({ bar }) => bar(6, 5)), 5.7, 6, { gr: false, coy: .09 }); hold(S, '', .1); assert.equal(S.p.st, 'swing');
  hold(S, 'd', .02); assert.ok(!hold(S, 's', .03).includes('jump'));
});
