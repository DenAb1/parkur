const test = require('node:test'), assert = require('node:assert/strict');
const { G } = require('./helpers');
test('цепочка умножает очки, повтор стоит половину, пауза её обрывает', () => {
  const R = G.newRun(), p = { flow: 0 };
  assert.deepEqual(G.addTrick(R, p, 'flip'), { name: 'Сальто', mul: 1, pts: 100 });
  assert.equal(G.addTrick(R, p, 'walljump').pts, 240); assert.equal(G.addTrick(R, p, 'walljump').pts, 180);
  assert.equal(R.score, 520); assert.ok(p.flow > .17); G.tickChain(R, 3); assert.equal(G.addTrick(R, p, 'flip').mul, 1);
  for (let n = 0; n < 20; n++) G.addTrick(R, p, 'flip'); assert.equal(R.chain, 21); assert.equal(G.addTrick(R, p, 'swing').mul, G.CHAIN_MAX);
});
test('обычные события очков не дают', () => assert.equal(G.addTrick(G.newRun(), { flow: 0 }, 'land'), null));
test('сохранение: старое читается, испорченное не ломает игру', () => {
  assert.deepEqual(G.readSave('{"best":{"0":{"t":12.5,"stars":2,"score":300}},"mute":true}'), { best: { 0: { t: 12.5, stars: 2, score: 300 } }, mute: true, noMusic: false, window: false });
  for (const bad of [null, '', '{', 'null', '5', '{"best":null}', '{"best":{"0":null,"1":{"t":"x"}}}']) assert.deepEqual(G.readSave(bad), { best: {}, mute: false, noMusic: false, window: false }, String(bad));
  assert.equal(G.readSave('{"best":{},"window":true}').window, true); // отказ от полного экрана запоминается
});
