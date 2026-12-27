// Камера. Экран едет за человечком, но не дёргается от мелких движений. Ничего не рисует, поэтому проверяется в тестах.
// slack: насколько можно сдвинуться, не трогая камеру; look: сколько места открывается впереди; turn: как быстро, на пиксель пути.
const CAM = { slack: 24, look: 137, turn: .6, ease: 7, jump: 200 };
const newCam = p => ({ x: 0, y: 0, ax: p.x, look: p.face * 60 });
// Обзор вперёд зависит от пройденного пути, а не от того, куда человечек повернулся: иначе одно касание сдвигает весь экран.
function trackCam(cam, p) {
  const d = p.x - cam.ax; if (Math.abs(d) <= CAM.slack) return;
  if (Math.abs(d) > CAM.jump) { cam.ax = p.x; cam.look = p.face * 60; return; } // вернулся к чекпойнту
  const move = d - Math.sign(d) * CAM.slack; cam.ax += move; cam.look = Math.max(-CAM.look, Math.min(CAM.look, cam.look + move * CAM.turn));
}
// v: размеры экрана vw и vh, menu для фона меню, low для лежачего телефона, где низ экрана занят кнопками.
function camTarget(cam, p, L, v) {
  const W = L.W * T, H = L.H * T, feet = p.y + p.h - PH; // по ногам: в подкате человечек ниже, а экран стоит
  const x = v.menu ? p.x - v.vw * (v.vw > 800 ? .72 : .5) : cam.ax + cam.look - v.vw * .42, y = feet - v.vh * (v.menu || v.low ? .36 : .52);
  return { x: W < v.vw ? (W - v.vw) / 2 : Math.max(0, Math.min(W - v.vw, x)), y: v.menu ? y : Math.min(H - v.vh * (v.low ? .62 : 1), y) };
}
function followCam(cam, p, L, v, dt) {
  trackCam(cam, p); const c = camTarget(cam, p, L, v), k = 1 - Math.exp(-CAM.ease * dt); cam.x += (c.x - cam.x) * k; cam.y += (c.y - cam.y) * k;
}

// Физика идёт шагами по 1/120 с, а кадры экрана с ними не совпадают: за кадр выходит то один шаг, то два, и картинка дрожит.
// Поэтому запоминаем, что где было до шага, и рисуем промежуточное положение.
const moving = (S, cam) => [[S, 't'], [S.p, 'x', 'y'], [cam, 'x', 'y'], ...(S.boss ? [[S.boss, 'x']] : []), ...S.sh.map(q => [q, 'x', 'y'])];
const markMoves = (S, cam) => moving(S, cam).map(([o, ...ks]) => ({ o, ks, h: o.h, was: ks.map(k => o[k]) }));
function drawBetween(marks, a, draw) {
  const now = marks.map(m => m.ks.map(k => m.o[k]));
  marks.forEach((m, n) => m.ks.forEach((k, i) => {
    const to = now[n][i], from = m.was[i] + (k === 'y' && m.h ? m.h - m.o.h : 0); // присел: ноги остались на месте
    if (Math.abs(to - from) < T / 2) m.o[k] = from + (to - from) * a;
  }));
  try { draw(); } finally { marks.forEach((m, n) => m.ks.forEach((k, i) => { m.o[k] = now[n][i]; })); }
}
