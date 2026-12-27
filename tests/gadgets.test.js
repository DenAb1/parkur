const test = require('node:test'), assert = require('node:assert/strict');
const { G, world, hold, put } = require('./helpers');
const { T } = G, air = { gr: false, coy: 0 };

test('трос везёт к нижнему концу, прыжок соскакивает, в конце бросает вперёд', () => {
  const make = () => put(world(({ zip }) => zip(5, 2, 25, 6), { H: 20 }), 6, 3.6, air);
  const S = make(); assert.ok(hold(S, '', .1).includes('grab')); assert.equal(S.p.st, 'zip'); hold(S, '', .5); assert.ok(S.p.vx > 300);
  assert.ok(hold(S, 's', .02).includes('zip')); assert.equal(S.p.st, 'free'); assert.ok(S.p.vy < -500); assert.equal(S.p.flip, 1);
  const F = make(); assert.ok(hold(F, '', 4, q => q.p.st === 'free' && q.t > 1).includes('zip')); assert.ok(F.p.x > 24 * T);
});
test('трос едет и влево, а стена на пути снимает с него', () => {
  const S = put(world(({ zip }) => zip(25, 2, 5, 6)), 23, 3.7, air); hold(S, '', .5); assert.ok(S.p.vx < -300);
  const W = put(world(({ zip, B }) => { zip(5, 2, 25, 6); B(12, 0, 1, 10); }), 6, 3.6, air); hold(W, '', 3); assert.equal(W.p.st, 'free'); assert.ok(W.p.x + G.PW <= 12 * T);
});
test('поток поднимает с земли, а «вниз» удерживает', () => {
  const make = () => put(world(({ vent }) => vent(5, 2, 4, 8)), 6.5, 10);
  const S = make(); hold(S, '', 2.5); assert.ok(S.p.y + S.p.h < 3.5 * T);
  const D = make(); hold(D, 'd', 1); assert.equal(D.p.y + D.p.h, 10 * T);
});
test('стекло держит обычный бег, но бьётся от подката, сальто и фаербола целиком', () => {
  const make = () => world(({ glass }) => glass(10, 6, 1, 4)), whole = S => G.solid(S, 10, 6) && G.solid(S, 10, 9);
  const S = make(); hold(S, 'r', .9); assert.ok(whole(S));
  const A = make(); hold(A, 'r', .4); assert.ok(hold(A, 'rd', .6).includes('glass')); assert.ok(!G.solid(A, 10, 6));
  const B = put(make(), 8.5, 9.5, { ...air, vx: 330, flipT: .5 }); assert.ok(hold(B, 'r', .3).includes('glass')); assert.ok(B.p.x > 9.5 * T);
  const C = make(); C.fire = 3; assert.ok(hold(C, 'f', .9).includes('glass'));
  G.kill(A); hold(A, '', 1); assert.ok(whole(A), 'после падения стекло снова целое');
});
test('стеклянный пол выдерживает прыжок, но не сальто', () => {
  const make = () => put(world(({ R, glass }) => { R(0, 5, 10); glass(5, 10, 4, 1); R(5, 4, 15); R(9, 9, 10); }, { floor: false, H: 20 }), 6.5, 10);
  const S = make(); hold(S, 's', 1.2); hold(S, '', .5); assert.equal(S.p.y + S.p.h, 10 * T);
  const F = make(); hold(F, 's', .33); hold(F, '', .02); hold(F, 's', .4); hold(F, '', 1); assert.equal(F.p.y + F.p.h, 15 * T);
});
test('лазер бьёт только пока горит, под низким лучом можно проехать', () => {
  const S = put(world(({ laser }) => laser(6, 6, 4, true, 4, 1, 3)), 5.8, 10); assert.ok(!hold(S, '', .8).includes('die') || S.t > 1);
  assert.ok(hold(S, '', 1).includes('die'));
  const run = ks => { const L = world(({ laser }) => laser(12, 9, 3)); hold(L, 'r', .7); return hold(L, ks, 1.2, q => q.p.x > 16 * T); };
  assert.ok(run('r').includes('die')); assert.ok(!run('rd').includes('die'));
});
test('горящий огонь спасает от лазера', () => {
  const S = put(world(({ laser }) => laser(6, 6, 4, true)), 5.8, 10); S.fire = 2; const ev = hold(S, '', .1); assert.ok(ev.includes('burnout')); assert.equal(S.deaths, 0);
});
