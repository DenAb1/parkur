// Маленькие уровни и нажатия для тестов.
const G = require('../tools/load')();
const KEYS = { l: 0, r: 0, u: 0, d: 0, j: 0, s: 0, t: 0, f: 0, easy: 0 };
// Нажатия строкой: «r» вправо, «s» прыжок (как пробел), «d» вниз, «t» твист, «f» огонь.
const press = ks => { const i = { ...KEYS }; for (const k of ks) i[k] = 1; if (i.s) i.j = 1; return i; };
// Ровная крыша на высоте 10; остальное добавляет build.
function world(build = () => {}, { W = 40, H = 16, floor = true } = {}) {
  return G.newState(G.makeLevel({ name: 'тест', pal: 'morning', W, H, build(b) { if (floor) b.R(0, W, 10); b.start(3, 10); b.goal(W - 2, 10); build(b); } }));
}
// Держит нажатия столько секунд; возвращает все события.
function hold(S, ks, sec, stop = () => false) {
  const ev = [], i = press(ks);
  for (let n = Math.round(sec / G.DT); n > 0 && !stop(S); n--) { G.step(S, i); ev.push(...S.ev); }
  return ev;
}
function put(S, x, feet, more = {}) { S.p.x = x * G.T; S.p.y = feet * G.T - S.p.h; Object.assign(S.p, more); return S; }
module.exports = { G, press, world, hold, put };
