// Камера не должна дёргаться от мелких движений, но должна показывать дорогу впереди.
const test = require('node:test'), assert = require('node:assert/strict');
const { G, press, world, put } = require('./helpers');
const V = { vw: 1500, vh: 640, menu: false, low: true };
function scene() {
  const S = put(world(() => {}, { W: 300 }), 150, 10), cam = G.newCam(S.p); Object.assign(cam, G.camTarget(cam, S.p, S.L, V));
  const go = (ks, sec) => { for (let n = Math.round(sec / G.DT); n > 0; n--) { G.step(S, press(ks)); G.followCam(cam, S.p, S.L, V, G.DT); } };
  return { S, cam, go };
}
test('короткое касание влево или вправо не двигает экран', () => {
  const { S, cam, go } = scene(), x = cam.x, was = S.p.x;
  go('l', .06); go('', .4); assert.ok(S.p.x < was, 'человечек сдвинулся'); go('r', .06); go('', .4);
  assert.ok(Math.abs(cam.x - x) < 1, `камера уехала на ${cam.x - x}`);
});
test('на бегу впереди больше места, чем сзади, в обе стороны', () => {
  const { S, cam, go } = scene(); go('r', 2.5); const right = S.p.x - cam.x; go('l', 3); const left = S.p.x - cam.x;
  assert.ok(right < V.vw * .42 && left > V.vw * .42 + 60, `${right} ${left}`);
});
test('подкат не качает экран вверх и вниз', () => { const { S, cam, go } = scene(); go('r', 1); const y = cam.y; go('rd', .3); assert.ok(S.p.low); assert.ok(Math.abs(cam.y - y) < .5); });
test('кадр между шагами рисуется посередине, а состояние игры не меняется', () => {
  const { S, cam, go } = scene(); go('r', 1); const m = G.markMoves(S, cam), a = S.p.x; G.step(S, press('r')); const b = S.p.x; let seen;
  G.drawBetween(m, .5, () => { seen = S.p.x; }); assert.ok(Math.abs(seen - (a + b) / 2) < 1e-9); assert.equal(S.p.x, b);
});
test('ноги не подпрыгивают в кадре, где начался подкат', () => {
  const { S, cam, go } = scene(); go('r', 1); const m = G.markMoves(S, cam), feet = S.p.y + S.p.h; G.step(S, press('rd')); assert.ok(S.p.low);
  G.drawBetween(m, .3, () => assert.equal(S.p.y + S.p.h, feet));
});
