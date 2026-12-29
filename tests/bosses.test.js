const test = require('node:test'), assert = require('node:assert/strict');
const { G, world, hold, put } = require('./helpers');
const fight = k => { const S = world(({ R, big, gate }) => { R(0, 44, 14); big(k, 5, 29, 14, 2, [10, 14], [20, 14]); gate(30, 9, 1, 5); }, { W: 44, H: 20, floor: false }); put(S, 7, 14, { gr: true }); hold(S, '', .05); return S; };
const calm = S => { S.boss.st = 'track'; S.boss.k = -1e9; S.sh = []; }; // босс ничего не делает
const safe = (S, sec, ks = '') => { const ev = []; for (let n = 0; n < sec / G.DT; n++) { S.inv = 1; ev.push(...hold(S, ks, G.DT)); } return ev; };

for (const k of ['hammer', 'queen']) {
  test(`${k}: броню не берут ни прыжок, ни фаербол`, () => {
    const S = fight(k), hp = S.boss.hp; assert.notEqual(S.boss.st, 'wait'); calm(S);
    put(S, S.boss.x / G.T - .3, (S.boss.y - (k === 'hammer' ? 96 : 32) - 30) / G.T, { gr: false, coy: 0, vy: 100 }); if (k === 'queen') S.boss.st = 'nothing';
    assert.ok(hold(S, '', .3).includes('armor')); assert.equal(S.deaths, 0);
    S.sh.push({ x: S.boss.x - 90, y: S.boss.y - 20, vx: 640, vy: 0, t: 1, mine: 1 }); assert.ok(hold(S, '', .2).includes('armor')); assert.equal(S.boss.hp, hp);
  });
  test(`${k}: кнопки по очереди снимают всё здоровье и открывают ворота`, () => {
    const S = fight(k), f = S.L.foes[0], hp = G.BIG[k].hp; assert.ok(G.solid(S, 30, 10));
    for (let n = 0; n < hp; n++) {
      const [bx] = f.btns[n % 2]; put(S, bx / G.T - .28, 14, { gr: true, vx: 0, st: 'free' });
      S.boss.ch = 1; assert.ok(!safe(S, .5).includes('press'), 'незаряженная кнопка не работает');
      put(S, bx / G.T - .28, 14, { gr: true, vx: 0, st: 'free' }); assert.ok(safe(S, 1).includes('press')); assert.equal(S.boss.hp, hp - n - 1);
    }
    assert.ok(S.bossDown); assert.ok(!G.solid(S, 30, 10)); safe(S, 2); assert.equal(S.deaths, 0);
  });
  test(`${k}: стоять на месте нельзя, после падения бой сначала`, () => {
    const S = fight(k); S.boss.hp = 1; assert.ok(hold(S, '', 20, q => q.deaths).includes('die')); hold(S, '', 1); assert.equal(S.boss.hp, G.BIG[k].hp); assert.equal(S.boss.st, 'wait');
  });
}
test('молот бьёт по крыше над человечком, а волны бегут по полу', () => {
  const S = fight('hammer'); const ev = safe(S, 4); assert.ok(ev.includes('slam')); assert.equal(S.boss.st === 'wait', false);
  const W = fight('hammer'); calm(W); W.sh.push({ x: 600, y: 14 * G.T - 12, vx: -290, vy: 0, t: 2.4, wave: 1 }); put(W, 7, 14, { gr: true }); assert.ok(hold(W, '', 2).includes('die'));
});
test('луч можно перепрыгнуть и проехать под ним в подкате', () => {
  const aim = low => { const S = fight('queen'), B = S.boss; put(S, 15, 14, { gr: true }); if (low) G.setLow(S, true); B.st = 'lock'; B.k = .54; B.side = 1; B.x = 28 * G.T; B.y = 14 * G.T - 40; return S; };
  assert.ok(hold(aim(false), '', .4).includes('die')); assert.ok(!hold(aim(true), 'd', .55).includes('die')); assert.ok(!hold(aim(false), 's', .55).includes('die'));
});
test('камера в бою показывает всю арену и не уходит за её края', () => {
  const S = fight('hammer'), f = G.arenaOf(S); assert.ok(f);
  const at = v => G.camTarget(G.newCam(S.p), S.p, S.L, { ...v, arena: f }), wide = at({ vw: 1138, vh: 640 }); assert.ok(wide.x <= f.x1 && wide.x + 1138 >= f.x2 && wide.y <= f.top && wide.y + 640 > f.y);
  const tall = at({ vw: 620, vh: 1300, touch: true }); assert.equal(tall.x, f.x1 - 40); S.bossDown = true; assert.equal(G.arenaOf(S), null);
});
const duel = k => { const S = world(({ R, big }) => { R(0, 44, 14); big(k, 5, 29, 14, 2); }, { W: 44, H: 20, floor: false }); put(S, 7, 14, { gr: true }); hold(S, '', .05); return S; };
test('Пожиратель догоняет стоящего, а сам падает в пропасть', () => {
  const run = () => world(({ R, big, gate }) => { R(0, 60, 14); big('eater', 5, 40, 14, 0); gate(55, 9, 1, 5); }, { W: 70, H: 20, floor: false });
  const S = put(run(), 8, 14, { gr: true }); assert.ok(hold(S, '', 6, q => q.deaths).includes('die')); hold(S, '', 1); assert.equal(S.boss.st, 'wait');
  const Q = put(run(), 8, 14, { gr: true }); assert.ok(hold(Q, 'r', 12, q => q.bossDown).includes('bossdown')); assert.equal(Q.deaths, 0); assert.ok(!G.solid(Q, 55, 10));
});
test('ядро Канонира ранит, а отбитое сальто или подкатом летит обратно', () => {
  const shot = more => { const S = duel('cannon'); S.boss.st = 'nothing'; put(S, 10, more.gr ? 14 : 12, more); S.sh = [{ x: S.p.x + 60, y: S.p.y + 20, vx: -230, vy: 0, t: 5, ball: 1 }]; return S; };
  assert.ok(hold(shot({ gr: true }), '', .4).includes('die'));
  const S = shot({ gr: false, coy: 0, flipT: .5 }), hp = S.boss.hp, ev = hold(S, '', 2); assert.ok(ev.includes('parry') && ev.includes('bosshit')); assert.equal(S.boss.hp, hp - 1); assert.equal(S.deaths, 0);
  const Q = shot({ gr: true, vx: 330 }); Q.sh[0].x += 60; assert.ok(hold(Q, 'rd', .5).includes('parry'));
});
test('Колосс: прыжок с пола до головы не достаёт, с застрявшего кулака достаёт', () => {
  const S = duel('colossus'), B = S.boss, head = B.y - G.BIG.colossus.h; B.st = 'nothing'; put(S, 8, 14, { gr: true });
  let top = 1e9; for (const ks of ['s', '', 's', '']) for (let n = 0; n < (ks ? 40 : 1); n++) { hold(S, ks, G.DT); top = Math.min(top, S.p.y + S.p.h); } assert.ok(top > head);
  const Q = duel('colossus'), C = Q.boss; C.st = 'stuck'; C.k = 0; C.fx = C.x - 150; C.fy = 14 * G.T; put(Q, (C.fx - 11) / G.T, 11.5, { gr: false, coy: 0, vy: 50 });
  top = 1e9; for (let n = 0; n < 60; n++) { hold(Q, '', G.DT); top = Math.min(top, Q.p.y + Q.p.h); } assert.ok(top < head); assert.equal(Q.deaths, 0);
  put(Q, C.x / G.T - .3, (head - 20) / G.T, { gr: false, coy: 0, vy: 100, st: 'free' }); assert.ok(hold(Q, '', .2).includes('bosshit')); assert.equal(C.hp, G.BIG.colossus.hp - 1);
});
test('кулак Колосса метёт пол и роняет того, кто не прыгнул', () => {
  const S = duel('colossus'), B = S.boss; put(S, 10, 14, { gr: true }); B.st = 'sweep'; B.side = -1; B.fx = 6.5 * G.T; B.fy = 14 * G.T; assert.ok(hold(S, '', 1).includes('die'));
});
test('лазер арены просыпается с нужным ударом и сначала предупреждает', () => {
  const S = world(({ R, big, laser }) => { R(0, 44, 14); big('colossus', 5, 29, 14, 2); laser(20, 2, 12, true, 1, 1, 0, 2); }, { W: 44, H: 20, floor: false }), l = S.L.lasers[0];
  put(S, 7, 14, { gr: true }); hold(S, '', .05); const B = S.boss; assert.equal(G.laserState(S, l), 'off');
  B.hp -= 2; B.st = 'hurt'; assert.equal(G.laserState(S, l), 'warn'); B.st = 'track'; assert.equal(G.laserState(S, l), 'on'); S.bossDown = true; assert.equal(G.laserState(S, l), 'off');
});
test('Пожиратель швыряет обломки вперёд', () => {
  const S = world(({ R, big }) => { R(0, 90, 14); big('eater', 5, 80, 14, 0); }, { W: 100, H: 20, floor: false }); put(S, 8, 14, { gr: true });
  hold(S, 'r', 5, q => q.sh.length); assert.ok(S.sh[0].rock && S.sh[0].x > S.p.x + 200);
});
