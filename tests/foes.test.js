const test = require('node:test'), assert = require('node:assert/strict');
const { G, world, hold, put } = require('./helpers');
const air = { gr: false, coy: 0 }, foe = (k, x = 10) => world(({ E }) => E(k, x, 10));

test('робота побеждают прыжком сверху, сальто и подкатом', () => {
  assert.ok(hold(put(foe('bot'), 10.2, 7, air), '', .5).includes('stomp'));
  assert.ok(hold(put(foe('bot'), 9, 9.6, { ...air, vx: 330, flipT: .5 }), 'r', .2).includes('kick'));
  const S = foe('bot'); hold(S, 'r', .4); assert.ok(hold(S, 'rd', .6).includes('tackle')); assert.equal(S.deaths, 0);
});
test('ежа берёт только подкат', () => {
  assert.ok(hold(put(foe('hog'), 10.2, 7, air), '', .6).includes('die'));
  const S = foe('hog'); hold(S, 'r', .4); assert.ok(hold(S, 'rd', .6).includes('tackle'));
});
test('щит держит удар спереди и пропускает со спины', () => {
  const shot = dir => { const S = foe('shield'); put(S, dir > 0 ? 6 : 14, 10, { face: dir }); S.fire = 5; return hold(S, 'f', .8); };
  assert.ok(shot(1).includes('clang')); assert.ok(shot(-1).includes('burn'));
});
test('огонь спасает от одного удара, следующий роняет', () => {
  const S = put(foe('bot'), 10, 10); S.fire = 3; assert.ok(hold(S, '', .1).includes('burnout')); assert.equal(S.fire, 0); assert.equal(S.deaths, 0);
  assert.ok(hold(S, '', 2).includes('die'));
});
test('трюки пополняют огонь, но не больше пяти', () => {
  const S = world(); S.fire = 4; for (let n = 0; n < 3; n++) { hold(S, 's', .1); hold(S, '', .02); hold(S, 'rs', .1); hold(S, '', 1.2); } assert.equal(S.fire, G.FIRE.max);
});
test('после падения враги возвращаются, а побеждённые до флага нет', () => {
  const S = world(({ E, cp }) => { E('bot', 10, 10); cp(16, 10); E('bot', 25, 10); });
  G.defeat(S, 0, { x: 0, y: 0, w: 1, h: 1 }, 'burn'); put(S, 16, 10); hold(S, '', .1); G.defeat(S, 1, { x: 0, y: 0, w: 1, h: 1 }, 'burn');
  G.kill(S); hold(S, '', 1); assert.ok(!G.alive(S, 0)); assert.ok(G.alive(S, 1));
});
test('турель стреляет, стена останавливает пулю', () => {
  const run = wall => { const S = put(world(({ G: gun, B }) => { gun(12, 10); if (wall) B(9, 0, 1, 10); }), 5, 10); return hold(S, '', 6); };
  assert.ok(run(false).includes('die')); assert.ok(!run(true).includes('die'));
});
test('главный робот: шесть делений, потом открываются ворота', () => {
  const S = put(world(({ boss, gate }) => { boss(10, 10, 5, 15); gate(20, 5, 1, 5); }), 1, 10); hold(S, '', .02);
  assert.ok(G.solid(S, 20, 7)); for (let n = 0; n < 3; n++) { S.boss.inv = 0; G.hitBoss(S, 2); }
  assert.ok(S.bossDown); assert.ok(!G.solid(S, 20, 7));
});
// Баг, который уже был.
test('дрон не возвращается прямо в человечка', () => {
  const T = world(({ D, B }) => { D(10, 8, 10, 8, 3, true); B(10, 9, 1, 1); }); put(T, 10.2, 9); T.fd[0] = 0; const ev = hold(T, '', 6);
  assert.ok(!ev.includes('die')); put(T, 20, 10); hold(T, '', .1); assert.ok(G.alive(T, 0));
});
