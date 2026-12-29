// Боссы в броне: огонь и обычный прыжок их не берут, к каждому нужен свой подход. Работает поверх foes.js, про экран не знает.
// Молота и Королеву дронов бьёт красная кнопка на арене.
// hammer «Молот»: ездит по рельсу под потолком, падает на человечка и пускает волны по полу.
// queen «Королева дронов»: сбрасывает бомбы, светит лучом на высоте человечка и стреляет веером.
const BIG = { hammer: { w: 100, h: 96, hp: 4, name: 'Молот' }, queen: { w: 108, h: 64, hp: 5, name: 'Королева дронов' },
  eater: { w: 0, h: 0, hp: 1, name: 'Пожиратель', chase: true }, cannon: { w: 92, h: 84, hp: 5, name: 'Канонир' }, colossus: { w: 124, h: 92, hp: 4, name: 'Колосс' } };
// eater «Пожиратель»: гонится по крышам, победить его можно, только заманив в пропасть.
// cannon «Канонир»: полосатое ядро надо отбить обратно сальто, подкатом или прыжком сверху.
// colossus «Колосс»: бьёт кулаком; от застрявшего кулака можно оттолкнуться и прыгнуть ему на голову.
const BUTTON = { first: 3, next: 4.5, reach: 26 }; // через сколько секунд кнопка загорается: в первый раз и после удара
const isBoss = f => f.k === 'boss' || !!BIG[f.k];
const bigHome = { hammer: f => [(f.x1 + f.x2) / 2, f.top + 130], queen: f => [(f.x1 + f.x2) / 2, f.top + 50], eater: f => [f.x1 - 700, f.y], cannon: f => [f.x2 - 140, f.y - 160], colossus: f => [(f.x1 + f.x2) / 2, f.y - 200] };
const newBig = f => ({ x: bigHome[f.k](f)[0], y: bigHome[f.k](f)[1], fx: (f.x1 + f.x2) / 2 - 200, fy: f.y - 320, hp: BIG[f.k].hp, st: 'wait', k: 0, face: -1, inv: 0, n: 0, v: 0, btn: 0, ch: BUTTON.first, side: 1, beam: 0 });
const toward = (a, b, d) => Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d;
const bigBox = (f, B) => ({ x: B.x - BIG[f.k].w / 2, y: B.y - (f.k === 'queen' ? BIG.queen.h / 2 : BIG[f.k].h), w: BIG[f.k].w, h: BIG[f.k].h, face: B.face });

function stepBig(S, f) {
  const B = S.boss, p = S.p, cx = p.x + PW / 2, feet = p.y + p.h, go = st => { B.st = st; B.k = 0; };
  B.k += DT; if (B.inv > 0) B.inv -= DT;
  if (B.st === 'wait') { if (cx > f.x1 + 10 && cx < f.x2) { if (f.k === 'eater') B.x = Math.max(B.x, cx - EATER.lead); go('come'); S.ev.push('bosswake'); } return bigBox(f, B); }
  if (f.k === 'eater') { eaterMove(S, f, B, cx, go); return null; }
  if (B.st === 'hurt') { if (B.k > 1.5) go('come'); }
  else ({ hammer: hammerMove, queen: queenMove, cannon: cannonMove, colossus: colossusMove })[f.k](S, f, B, cx, feet, BIG[f.k].hp - B.hp, go);
  // кнопка: сначала заряжается, потом ждёт, пока на неё встанут
  if (!f.btns.length) return bigBox(f, B);
  const [bx, by] = f.btns[B.btn];
  if (B.ch > 0) { B.ch -= DT; if (B.ch <= 0) S.ev.push('btnready'); }
  else if (!S.dead && p.gr && Math.abs(cx - bx) < BUTTON.reach && Math.abs(feet - by) < 2) {
    B.btn = (B.btn + 1) % f.btns.length; B.ch = BUTTON.next; S.ev.push('press'); hurtBig(S);
  }
  return bigBox(f, B);
}

function hurtBig(S) { const B = S.boss; B.st = 'hurt'; B.k = 0; S.sh = S.sh.filter(q => q.mine); hitBoss(S, 1); }

// ---------- Молот ----------
function groundUnder(S, x, y, half, floor) { // первая твёрдая клетка под головой молота
  for (let r = cell(y + 1); r * T < floor; r++) for (let c = cell(x - half); c <= cell(x + half - .01); c++) if (solid(S, c, r)) return r * T;
  return floor;
}
function hammerMove(S, f, B, cx, feet, rage, go) {
  const rest = f.top + 130, half = BIG.hammer.w / 2;
  if (B.st === 'come' || B.st === 'up') { B.y = toward(B.y, rest, 620 * DT); if (B.y === rest) go('track'); }
  else if (B.st === 'track') {
    B.x = toward(B.x, Math.max(f.x1 + half + 4, Math.min(f.x2 - half - 4, cx)), (260 + rage * 30) * DT);
    if (B.k > (B.n % (rage > 1 ? 3 : 2) ? .45 : 1.2 - rage * .1)) go('aim'); // бьёт сериями: по два удара, потом по три
  } else if (B.st === 'aim') { if (B.k > .5 - rage * .03) { B.v = 300; go('slam'); } }
  else if (B.st === 'slam') {
    B.v = Math.min(1500, B.v + 5000 * DT); const g = groundUnder(S, B.x, B.y, half, f.y); B.y += B.v * DT;
    if (B.y >= g) {
      B.y = g; B.n++; go('stuck'); S.ev.push('slam');
      for (const d of [-1, 1]) S.sh.push({ x: B.x + d * (half + 6), y: g - 12, vx: d * 290, vy: 0, t: 2.4, wave: 1 });
      sparks(S, f, B, cx, rage + 1);
    }
  } else if (B.st === 'stuck' && B.k > (B.n % (rage > 1 ? 3 : 2) ? .35 : .8)) go('up');
}
function sparks(S, f, B, cx, n) { // сыплются с потолка по бокам от человечка
  for (let i = 0; i < n; i++) S.sh.push({ x: Math.max(f.x1 + 20, Math.min(f.x2 - 20, cx + (B.n % 2 ? 1 : -1) * (90 + i * 150) * (i % 2 ? -1 : 1))), y: f.top + 20, vx: 0, vy: 90, t: 5, g: 160, spark: 1 });
}

// ---------- Королева дронов ----------
function queenMove(S, f, B, cx, feet, rage, go) {
  const hover = f.top + 50, mid = (f.x1 + f.x2) / 2, left = f.x1 + 62, right = f.x2 - 62, fly = (x, y, v) => { B.x = toward(B.x, x, v * DT); B.y = toward(B.y, y, v * DT); return B.x === x && B.y === y; };
  B.face = cx > B.x ? 1 : -1;
  if (B.st === 'come') { if (fly(B.x, hover, 380) && B.k > .3) { B.side = B.x < mid ? -1 : 1; go(['line', 'hunt', 'aim', 'hunt', 'aim'][B.n++ % 5]); B.v = 0; if (B.st === 'hunt') B.side = cx < mid ? 1 : -1; } }
  else if (B.st === 'line') { if (fly(B.side < 0 ? left : right, hover, 420)) { B.v = 0; go('bombs'); } }
  else if (B.st === 'bombs') { // летит через арену и роняет бомбу каждые три клетки
    const v = 360 + rage * 25, done = fly(B.side < 0 ? right : left, hover, v); B.v += v * DT;
    if (B.v > 120) { B.v -= 120; S.sh.push({ x: B.x, y: B.y + 40, vx: 0, vy: 0, t: 4, g: 900, bomb: 1 }); S.ev.push('drop'); }
    if (done) go('come');
  } else if (B.st === 'hunt') { // встаёт напротив и ловит высоту человечка
    fly(B.side < 0 ? left : right, Math.max(hover, Math.min(f.y - 40, feet - 40)), 420); if (B.k > (B.v ? .7 : 1.2 - rage * .08) && B.x === (B.side < 0 ? left : right)) go('lock');
  } else if (B.st === 'lock') { B.face = -B.side; B.beam = beamEnd(S, f, B); if (B.k > .65 - rage * .04) { go('beam'); S.ev.push('beam'); } }
  else if (B.st === 'beam') {
    B.face = -B.side; const a = Math.min(B.x, B.beam), b = Math.max(B.x, B.beam), p = S.p;
    if (p.x + PW - 4 > a && p.x + 4 < b && p.y + 4 < B.y + 7 && p.y + p.h - 2 > B.y - 7) hurt(S);
    if (B.k > .4) { if (rage > 1 && !B.v) { B.v = 1; go('hunt'); } else go('come'); } // разозлилась: светит два раза подряд
  } else if (B.st === 'aim' && B.k > .45) {
    const n = rage ? 2 : 1, a = Math.atan2(feet - 30 - B.y, cx - B.x);
    for (let i = -n; i <= n; i++) S.sh.push({ x: B.x + Math.cos(a) * 30, y: B.y + Math.sin(a) * 30, vx: Math.cos(a + i * .3) * 270, vy: Math.sin(a + i * .3) * 270, t: 3.5 });
    S.ev.push('shot'); go('come');
  }
}
function beamEnd(S, f, B) { // луч упирается в первую стену
  let x = B.x; const d = -B.side; while (x > f.x1 && x < f.x2 && !solid(S, cell(x), cell(B.y))) x += d * 10;
  return Math.max(f.x1, Math.min(f.x2, x));
}

// ---------- Пожиратель ----------
const EATER = { lead: 460, near: 225, far: 420, gap: 260, rock: 1.9 };
function eaterMove(S, f, B, cx, go) {
  if (B.st === 'come') go('chase');
  if (B.st === 'chase') { // отстал: догоняет быстро, рядом едет чуть медленнее бега
    B.x += (cx - B.x > EATER.gap ? EATER.far : EATER.near) * DT;
    if (!S.dead && S.p.x < B.x) kill(S);
    B.v += DT; if (B.v > EATER.rock && !S.dead && cx < f.x2 - 300) { B.v = 0; S.sh.push({ x: cx + 330, y: S.p.y - 330, vx: -40, vy: 0, t: 4, g: 620, bomb: 1, rock: 1 }); S.ev.push('drop'); } // швыряет обломки вперёд
    if (B.x >= f.x2) { B.x = f.x2; B.v = 0; go('fall'); S.ev.push('dash'); }
  } else if (B.st === 'fall') { B.x += 60 * DT; if (!S.dead && S.p.x < B.x) kill(S); B.v += 900 * DT; if (B.k > .3) B.y += B.v * DT; if (B.k > 1.3) hitBoss(S, 1); }
}

// ---------- Канонир ----------
function cannonMove(S, f, B, cx, feet, rage, go) {
  const my = B.y - 46, aim = (v, turn = 0, more = {}) => { const x = B.x - 50, a = Math.atan2(feet - 28 - my, cx - x) + turn; S.sh.push({ x, y: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 5, ...more }); S.ev.push('shot'); };
  B.face = -1;
  if (B.st === 'come') { if (B.k > .5 - rage * .07) go(['red', 'ball', 'roll', 'ball'][B.n++ % 4]); }
  else if (B.st === 'red') { if (B.k > .4) { const n = 3 + (rage > 1); for (let i = 0; i < n; i++) aim(300, (i - (n - 1) / 2) * .28); go('come'); } }
  else if (B.st === 'ball') { if (B.k > .8) { aim(260 + rage * 25, 0, { ball: 1 }); B.v = 0; go('rest'); } }
  else if (B.st === 'rest' && !B.v && B.k > .7) { B.v = 1; if (rage) aim(330); } // красная вдогонку полосатому
  else if (B.st === 'rest') { if (B.k > 1.2 && !S.sh.some(q => q.ball)) go('come'); }
  else if (B.st === 'roll' && B.k > .5) { for (let i = 0; i < 2 + (rage > 2); i++) S.sh.push({ x: f.x2 - 270, y: f.y - 12, vx: -(230 + i * 110), vy: 0, t: 5, wave: 1 }); S.ev.push('slam'); go('come'); }
}
function stepBall(S, q) { // отбитое ядро летит обратно в Канонира
  const p = S.p, B = S.boss; if (!B) return false;
  if (q.back) {
    const dx = B.x - q.x, dy = B.y - 42 - q.y, d = Math.hypot(dx, dy); if (d < 46) { hurtBig(S); return false; }
    q.vx = dx / d * 640; q.vy = dy / d * 640; return true;
  }
  if (S.dead || !hitsBox({ x: p.x - 6, y: p.y - 6, w: PW + 12, h: p.h + 12 }, q.x - 15, q.y - 15, 30, 30)) return true;
  const top = !p.gr && p.vy > 0 && p.y + p.h < q.y; if (!(p.flipT > .05 && !p.gr) && !(p.low && p.slide > 0) && !top) return true;
  q.back = 1; q.t = 5; if (!p.gr) { p.vy = Math.min(p.vy, -420); p.jumped = false; refresh(p); } S.hit = { x: q.x, y: q.y, k: 'ball' }; S.ev.push('parry'); return true;
}

// ---------- Колосс ----------
const FIST = { w: 92, h: 76, spring: 980 };
function colossusMove(S, f, B, cx, feet, rage, go) {
  const p = S.p, half = FIST.w / 2, up = f.y - 320, low = f.x1 + half + 6, high = f.x2 - half - 6;
  const keep = x => { x = Math.max(low, Math.min(high, x)); return Math.abs(x - B.x) < 135 ? B.x + (x < B.x ? -135 : 135) : x; }; // мимо собственной головы
  const box = () => ({ x: B.fx - half, y: B.fy - FIST.h, w: FIST.w, h: FIST.h });
  B.face = cx > B.x ? 1 : -1;
  if (B.st === 'come' || B.st === 'lift') { B.fy = toward(B.fy, up, 420 * DT); if (B.fy === up && B.k > .3) go(B.n++ % 3 === 2 ? 'wind' : 'track'); }
  else if (B.st === 'track') { B.fx = toward(B.fx, keep(cx), 500 * DT); if (B.k > 1.1 - rage * .12) go('aim'); }
  else if (B.st === 'aim') { if (B.k > .5) { B.v = 300; go('slam'); } }
  else if (B.st === 'slam') {
    B.v = Math.min(1400, B.v + 5000 * DT); B.fy += B.v * DT;
    if (B.fy >= f.y) { B.fy = f.y; go('stuck'); S.ev.push('slam'); for (const d of [-1, 1]) S.sh.push({ x: B.fx + d * (half + 8), y: f.y - 12, vx: d * 290, vy: 0, t: 2, wave: 1 }); if (rage) sparks(S, f, B, cx, rage); }
  } else if (B.st === 'stuck') { if (B.k > 2 - rage * .15) go('lift'); }
  else if (B.st === 'wind') { // отводит кулак в дальний угол и метёт пол
    if (B.k < .1) B.side = cx < B.x ? 1 : -1;
    B.fx = toward(B.fx, B.side > 0 ? high : low, 700 * DT); if (Math.abs(B.fx - (B.side > 0 ? high : low)) < 1) B.fy = toward(B.fy, f.y, 420 * DT); if (B.fy === f.y && B.k > 1.5) { B.v = 0; go('sweep'); S.ev.push('dash'); }
  } else if (B.st === 'sweep') { B.fx = toward(B.fx, B.side > 0 ? low : high, (440 + rage * 35) * DT); if (B.fx === (B.side > 0 ? low : high)) { if (rage > 1 && !B.v) { B.v = 1; B.side = -B.side; } else go('lift'); } } // разозлился: метёт туда и обратно
  if (S.dead || !['slam', 'stuck', 'sweep'].includes(B.st)) return;
  const b = box(); if (!hitsBox(b, p.x, p.y, PW, p.h)) return;
  if (B.st !== 'slam' && p.st === 'free' && !p.gr && p.vy > 0 && feet - p.vy * DT <= b.y + 18) { p.vy = -FIST.spring; p.jumped = false; p.trick = 0; refresh(p); S.ev.push('spring'); }
  else if (B.st !== 'stuck' && hitsBox(b, p.x + 5, p.y + 5, PW - 10, p.h - 8)) hurt(S); // застрявший кулак сбоку не опасен
}

// ---------- бомбы, искры и волны: возвращает false, если снаряд кончился ----------
function stepShot(S, q) {
  if (q.ball) return stepBall(S, q);
  if (q.g) q.vy += q.g * DT;
  if (q.wave) return solid(S, cell(q.x), cell(q.y + 16)); // волна бежит, пока под ней есть пол
  if (q.bomb && solid(S, cell(q.x), cell(q.y + 11))) { // взрыв задевает тех, кто рядом
    const p = S.p; S.hit = { x: q.x, y: q.y, k: 'bomb' }; S.ev.push('boom');
    if (Math.abs(p.x + PW / 2 - q.x) < 38 && Math.abs(p.y + p.h - q.y - 11) < 34) hurt(S);
    return false;
  }
  return true;
}
