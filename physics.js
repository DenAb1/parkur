// Физика человечка. Не знает про экран: на входе состояние и нажатия, на выходе новое состояние и события.
const T = 40, DT = 1 / 120, PW = 22, PH = 52, PLOW = 28, FLAG_UP = 240;
const TUNE = {
  gravity: 2000, maxFall: 1100, run: 330, flowRun: 70, jump: 720, flip: 640,
  wallJumpX: 350, wallJumpY: 690, wallRunV: 430, wallRunT: 0.2, wallSlide: 120,
  spring: 1060, swingX: 400, swingY: 650, hardLanding: 1000, trickTime: 0.42,
};
const NOKEYS = { l: 0, r: 0, u: 0, d: 0, j: 0, s: 0, t: 0 };

function newPlayer(x, feet) {
  return { x, y: feet - PH, vx: 0, vy: 0, h: PH, face: 1, st: 'free', gr: true, coy: 0, buf: 0, flip: 1, wr: TUNE.wallRunT, lastWall: 0,
    lock: 0, lockDir: 0, low: false, slide: 0, slideCd: 0, roll: false, stun: 0, wall: 0, k: 0, dur: 1, x0: 0, y0: 0, x1: 0, y1: 0, kv: 0,
    hang: 0, cd: 0, bar: -1, trick: 0, flipT: 0, flipDir: 1, drop: 0, mover: -1, flow: 0, jumped: false, running: false, pj: 0, ps: 0, pt: 0, ran: 0, ranDir: 0, air: false };
}
function newState(L) {
  return { L, t: 0, p: newPlayer(L.start.x, L.start.y), cr: {}, gl: {}, got: 0, cp: -1, dead: 0, win: false, deaths: 0, ev: [],
    fd: {}, fdCp: {}, sh: [], fire: -1, fgot: 0, fcd: 0, pf: 0, inv: 0, boss: null, bossDown: false, hit: null };
}
const tileAt = (S, c, r) => (c < 0 || c >= S.L.W) ? '#' : (r < 0 || r >= S.L.H) ? '' : S.L.grid[r * S.L.W + c] === 'W' && S.gl[c + ',' + r] !== undefined ? '' : S.L.grid[r * S.L.W + c];
const solid = (S, c, r) => { const g = tileAt(S, c, r); return g === '#' || g === 'S' || g === 'W' || (g === 'G' && !S.bossDown); };
const cell = v => Math.floor(v / T);
function boxHits(S, x, y, w, h) {
  for (let r = cell(y); r <= cell(y + h - 0.01); r++) for (let c = cell(x); c <= cell(x + w - 0.01); c++) if (solid(S, c, r)) return true;
  return false;
}
function moverAt(m, t) {
  const k = (1 - Math.cos(t / m.per * Math.PI * 2)) / 2;
  return { x: m.x + (m.x2 - m.x) * k, y: m.y + (m.y2 - m.y) * k };
}
function plankGone(S, c, r) { const t0 = S.cr[c + ',' + r]; return t0 !== undefined && S.t - t0 > 0.5; }

function setLow(S, low) {
  const p = S.p, h = low ? PLOW : PH;
  if (p.h === h) return true;
  const y = p.y + p.h - h;
  if (!low && boxHits(S, p.x, y, PW, h)) return false;
  p.y = y; p.h = h; p.low = low; return true;
}
function kill(S) { if (!S.dead) { S.dead = 0.75; S.deaths++; S.ev.push('die'); } }
function respawn(S) {
  const c = S.cp >= 0 ? S.L.cps[S.cp] : null;
  S.p = c ? newPlayer(c.x - PW / 2, c.y) : newPlayer(S.L.start.x, S.L.start.y);
  S.p.pj = S.p.ps = S.p.pt = 1; // кнопка, зажатая ещё до падения, не считается новым нажатием
  S.cr = {}; S.gl = {}; S.dead = 0; S.ev.push('respawn');
}
function refresh(p) { p.flip = 1; p.wr = TUNE.wallRunT; p.lastWall = 0; }
function tween(p, st, x1, y1, dur, kv) { p.st = st; p.k = 0; p.dur = dur; p.x0 = p.x; p.y0 = p.y; p.x1 = x1; p.y1 = y1; p.kv = kv; p.vx = p.vy = 0; p.gr = false; p.mover = -1; }
function wallJump(S, side) {
  const p = S.p; p.st = 'free'; p.vx = -side * TUNE.wallJumpX; p.vy = -TUNE.wallJumpY * (p.lastWall === side ? 0.7 : 1); p.face = -side;
  p.lock = 0.16; p.lockDir = side; p.buf = 0; p.jumped = false; p.cd = 0.15; p.trick = 0; p.flipT = 0;
  p.lastWall = side; S.ev.push('walljump');
}

// Только движение человечка; противников и фаерболы добавляет step() из foes.js.
function moveHero(S, i) {
  const p = S.p, L = S.L; S.ev.length = 0;
  if (S.win) return;
  const tPrev = S.t; S.t += DT;
  if (S.dead) { S.dead -= DT; if (S.dead <= 0) respawn(S); return; }
  for (const k in S.cr) if (S.t - S.cr[k] > 2.6) delete S.cr[k];

  const held = i; if (p.stun > 0) { p.stun -= DT; i = NOKEYS; }
  const jp = i.j && !p.pj, sp = i.s && !p.ps, tp = i.t && !p.pt;
  p.pj = held.j; p.ps = held.s; p.pt = held.t;
  p.buf = jp ? 0.12 : p.buf - DT;
  for (const k of ['lock', 'cd', 'slideCd', 'drop', 'flipT']) if (p[k] > 0) p[k] -= DT;
  p.flow = Math.max(0, p.flow - DT * 0.06);
  let dir = (i.r ? 1 : 0) - (i.l ? 1 : 0);
  if (p.lock > 0 && dir === p.lockDir) dir = 0;
  p.running = false;

  if (p.st === 'mantle' || p.st === 'vault') {
    p.k += DT; const k = Math.min(1, p.k / p.dur);
    if (p.st === 'mantle') { p.y = p.y0 + (p.y1 - p.y0) * Math.min(1, k * 1.5); p.x = p.x0 + (p.x1 - p.x0) * Math.max(0, k * 2 - 1); }
    else { p.x = p.x0 + (p.x1 - p.x0) * k; p.y = p.y0 + (p.y1 - p.y0) * Math.sin(k * Math.PI / 2) - Math.sin(k * Math.PI) * 5; }
    if (k >= 1) { p.x = p.x1; p.y = p.y1; p.st = 'free'; p.gr = true; p.coy = 0.1; p.vx = p.kv; p.vy = 0; refresh(p); }
    return pickups(S);
  }
  if (p.st === 'hang') {
    p.hang += DT; p.vy = 0;
    if (jp && dir === -p.face) { wallJump(S, p.face); }
    else if (i.d) { p.st = 'free'; p.cd = 0.3; }
    else if (p.hang > 0.09 && (i.j || dir === p.face)) {
      const c = p.face > 0 ? cell(p.x + PW + 4) : cell(p.x - 4);
      tween(p, 'mantle', p.face > 0 ? c * T + 3 : (c + 1) * T - PW - 3, p.y1 - PH, 0.26, p.face * 200); S.ev.push('climb');
    }
    return pickups(S);
  }
  if (p.st === 'swing') {
    const b = L.bars[p.bar]; p.k += DT;
    const a = swingAngle(p); p.x = b.x + Math.sin(a) * 34 - PW / 2; p.y = b.y + Math.cos(a) * 30 - 18;
    if (dir) p.face = dir;
    if (jp) { p.st = 'free'; p.vx = p.face * TUNE.swingX; p.vy = -TUNE.swingY; p.cd = 0.4; p.buf = 0; refresh(p); p.jumped = false; S.ev.push('swing'); }
    else if (i.d) { p.st = 'free'; p.cd = 0.4; p.vx = p.vy = 0; }
    return pickups(S);
  }
  if (p.st === 'zip') { moveZip(S, i, jp); return pickups(S); }
  if (p.st === 'climb') {
    p.vx = dir * 150; p.vy = ((i.d ? 1 : 0) - (i.u ? 1 : 0)) * 200; if (dir) p.face = dir;
    const nx = p.x + p.vx * DT, ny = p.y + p.vy * DT;
    if (!boxHits(S, nx, p.y, PW, p.h) && tileAt(S, cell(nx + PW / 2), cell(p.y + p.h / 2)) === 'H') p.x = nx;
    if (sp) { p.st = 'free'; p.vx = dir * TUNE.run; p.vy = -700; p.cd = 0.3; p.buf = 0; refresh(p); p.jumped = false; S.ev.push('jump'); }
    else if (!boxHits(S, p.x, ny, PW, p.h)) {
      p.y = ny;
      if (tileAt(S, cell(p.x + PW / 2), cell(p.y + p.h / 2)) !== 'H') { p.st = 'free'; p.cd = 0.25; if (i.easy) p.jumped = false; refresh(p); if (p.vy < 0) p.vy = -560; }
    } else if (p.vy > 0) { p.st = 'free'; p.cd = 0.25; }
    return pickups(S);
  }

  // едем вместе с платформой
  if (p.mover >= 0) {
    const a = moverAt(L.movers[p.mover], tPrev), b = moverAt(L.movers[p.mover], S.t);
    if (!boxHits(S, p.x + b.x - a.x, p.y, PW, p.h)) p.x += b.x - a.x;
    if (!boxHits(S, p.x, p.y + b.y - a.y, PW, p.h) || b.y > a.y) p.y += b.y - a.y; else p.mover = -1; // прижало к потолку: платформа уходит без нас
  }

  // подкат и присед; на телефоне (i.easy) разбег помним четверть секунды: палец не успевает мгновенно перейти с «вправо» на «вниз»
  if (p.gr && !p.low && Math.abs(p.vx) > 170) { p.ran = i.easy ? 0.25 : DT / 2; p.ranDir = Math.sign(p.vx); } else if (p.ran > 0) p.ran -= DT;
  if (i.easy && (!p.gr || dir === -p.ranDir)) p.ran = 0;
  if (p.gr && i.d && !p.low && p.stun <= 0) {
    setLow(S, true);
    if (p.ran > 0 && p.slideCd <= 0) { p.slide = 0.6; p.slideCd = 0.9; p.roll = false; p.ran = 0; p.vx = p.ranDir * Math.max(Math.abs(p.vx), 420); S.ev.push('slide'); }
  }
  if (p.slide > 0) p.slide -= DT;
  if (p.low && ((!i.d && !(p.slide > 0.35)) || !p.gr)) { if (setLow(S, false)) { p.slide = 0; p.roll = false; } }

  // разгон
  const max = p.low ? 140 : TUNE.run + TUNE.flowRun * p.flow;
  const sliding = p.low && p.slide > 0;
  if (sliding) p.vx -= Math.sign(p.vx) * 200 * DT;
  else {
    const want = dir * max, over = dir && Math.sign(p.vx) === dir && Math.abs(p.vx) > max;
    const a = p.gr ? (over ? 700 : dir ? (p.vx * dir < 0 ? 4200 : 2200) : 2800) : (over ? 250 : dir ? 1700 : 500);
    const d = want - p.vx, m = a * DT; p.vx += Math.abs(d) < m ? d : Math.sign(d) * m;
    if (dir && (p.gr || p.lock <= 0)) p.face = dir;
  }

  // поток воздуха подхватывает и с земли, если не прижиматься
  const air = inVent(S, p); if (air && !p.air) refresh(p); p.air = air;
  if (air && p.gr && !i.d && !p.low) { p.gr = false; p.coy = p.buf = 0; p.mover = -1; p.vy = -200; S.ev.push('lift'); }

  // прыжок, отскок, сальто
  p.coy = p.gr ? 0.09 : p.coy - DT;
  const headroom = !p.low || !boxHits(S, p.x, p.y + p.h - PH, PW, PH);
  if (p.buf > 0 && p.coy > 0 && headroom) {
    if (i.d && p.gr && onlyOneWay(S)) { p.drop = 0.18; p.buf = 0; p.gr = false; p.coy = 0; }
    else { setLow(S, false); p.slide = 0; p.roll = false; p.vy = -TUNE.jump; p.buf = 0; p.coy = 0; p.gr = false; p.jumped = true; S.ev.push('jump'); }
  } else if (p.buf > 0 && !p.gr && p.wall && p.coy <= 0) wallJump(S, p.wall);
  else if (jp && !p.gr && p.coy <= 0 && p.flip > 0) {
    p.flip--; p.vy = -TUNE.flip; p.buf = 0; p.jumped = false; p.flipT = 0.5; p.trick = 0;
    p.flipDir = dir ? 1 : -1; if (dir) p.vx = dir * Math.max(Math.abs(p.vx), 300); S.ev.push(dir ? 'flip' : 'backflip');
  }
  if (tp && !p.gr && p.trick <= 0 && !p.wall) { p.trick = TUNE.trickTime; p.flipT = 0; S.ev.push('trickstart'); }
  if (p.trick > 0) { p.trick -= DT; if (p.trick <= 0) { p.trick = 0; p.flow = Math.min(1, p.flow + 0.3); S.ev.push('twist'); } }

  // тяжесть, бег по стене, скольжение
  if (!p.gr) {
    if (air && !i.d) p.vy += (-VENT.up - p.vy) * VENT.pull * DT;
    else p.vy += TUNE.gravity * (p.vy < 0 && p.jumped && !i.j ? 2.2 : 1) * DT;
    if (p.wall && p.wall === dir) {
      if (i.j && p.wr > 0 && p.vy > -TUNE.wallRunV && p.vy < 260) { if (p.wr === TUNE.wallRunT) S.ev.push('wallrun'); p.wr = Math.max(0, p.wr - DT); p.vy = -TUNE.wallRunV; p.running = true; p.trick = 0; }
      else if (p.vy > TUNE.wallSlide) { p.vy = TUNE.wallSlide; p.trick = 0; p.flipT = 0; }
    }
    p.vy = Math.min(p.vy, TUNE.maxFall);
  }

  // движение по x
  const wasGround = p.gr; let nx = p.x + p.vx * DT;
  if (p.flipT > 0.05 || (p.low && p.slide > 0)) smash(S, nx, p.y, PW, p.h);
  if (boxHits(S, nx, p.y, PW, p.h)) {
    const s = Math.sign(p.vx) || 1, c = s > 0 ? cell(nx + PW - 0.01) : cell(nx), r = cell(p.y + p.h - 1), top = r * T;
    const step1 = solid(S, c, r) && !solid(S, c, r - 1) && !solid(S, c, r - 2) && !solid(S, c - s, r - 1) && !solid(S, c - s, r - 2);
    if (wasGround && step1 && !p.low && Math.abs(p.vx) > 100 && dir === s) {
      p.x = s > 0 ? c * T - PW : (c + 1) * T;
      tween(p, 'vault', s > 0 ? c * T + 4 : (c + 1) * T - PW - 4, top - PH, 0.17, s * Math.max(Math.abs(p.vx), 260)); S.ev.push('vault'); return pickups(S);
    }
    if (!wasGround && step1 && p.y + p.h - top < 14 && !p.low) { p.y = top - p.h; p.vy = 0; p.x = nx; }
    else { p.x = s > 0 ? c * T - PW : (c + 1) * T; p.vx = 0; }
  } else p.x = nx;

  // движение по y
  if (!p.gr && (p.flipT > 0.05 || p.vy > 760) && smash(S, p.x, p.y + p.vy * DT + Math.sign(p.vy), PW, p.h)) p.vy *= 0.6;
  const feet0 = p.y + p.h, ny = p.y + p.vy * DT; let land = null, mv = -1;
  if (p.vy >= 0) {
    const f = ny + p.h + (p.gr ? 1 : 0);
    if (boxHits(S, p.x, ny + (p.gr ? 1 : 0), PW, p.h)) land = cell(f - 0.01) * T;
    if (p.drop <= 0) {
      for (let r = cell(feet0 - 1); r <= cell(f); r++) {
        const top = r * T; if (feet0 > top + 0.5 || f < top) continue;
        for (let c = cell(p.x); c <= cell(p.x + PW - 0.01); c++) if (tileAt(S, c, r) === '=' && !plankGone(S, c, r) && (land === null || top <= land)) land = top;
      }
      L.movers.forEach((m, n) => {
        const a = moverAt(m, tPrev), b = moverAt(m, S.t);
        if (p.x + PW > b.x && p.x < b.x + m.w && (p.mover === n ? p.gr : (feet0 <= a.y + 2 && f >= b.y)) && (land === null || b.y <= land) && !boxHits(S, p.x, b.y - p.h, PW, p.h)) { land = b.y; mv = n; }
      });
    }
  }
  if (land !== null) {
    p.y = land - p.h; const v = p.vy; p.vy = 0; p.mover = mv; p.gr = true;
    const c = cell(p.x + PW / 2), r = cell(land + 1), under = [c, cell(p.x), cell(p.x + PW - 0.01)];
    refresh(p);
    if (mv < 0) for (const cc of under) if (tileAt(S, cc, r) === '=') {
      let a = cc, b = cc; while (tileAt(S, a - 1, r) === '=') a--; while (tileAt(S, b + 1, r) === '=') b++;
      for (let q = a; q <= b; q++) if (S.cr[q + ',' + r] === undefined) { S.cr[q + ',' + r] = S.t; if (q === a) S.ev.push('crack'); }
    }
    if (mv < 0 && under.some(q => tileAt(S, q, r) === 'S')) { setLow(S, false); p.vy = -TUNE.spring; p.gr = false; p.coy = 0; p.jumped = false; p.trick = 0; S.ev.push('spring'); }
    else if (!wasGround) {
      const botched = p.trick > 0.1; p.trick = 0; p.flipT = 0;
      if (botched || (v > TUNE.hardLanding && !i.d)) { p.stun = 0.38; p.vx *= 0.25; p.flow = 0; S.ev.push('stumble'); }
      else if (v > TUNE.hardLanding) { setLow(S, true); p.slide = 0.45; p.slideCd = 0.6; p.roll = true; p.vx = p.face * Math.max(Math.abs(p.vx), 360); S.ev.push('roll'); }
      else S.ev.push('land');
    }
  } else {
    p.gr = false; p.mover = -1;
    if (p.vy < 0 && boxHits(S, p.x, ny, PW, p.h)) { p.y = (cell(ny) + 1) * T; p.vy = 0; } else p.y = ny;
  }

  // стена рядом
  p.wall = 0;
  if (!p.gr && !p.low) {
    const firm = (c, r) => solid(S, c, r) && !(p.flipT > 0.05 && tileAt(S, c, r) === 'W'); // в сальто стекло не стена, а цель
    const near = s => { const c = s > 0 ? cell(p.x + PW + 2) : cell(p.x - 2); return firm(c, cell(p.y + 14)) && firm(c, cell(p.y + 36)); };
    p.wall = near(1) && (dir >= 0 || !near(-1)) ? 1 : near(-1) ? -1 : 0;
    if (p.wall) { if (p.lastWall && p.lastWall !== p.wall) { p.flip = 1; p.wr = TUNE.wallRunT; p.lastWall = 0; } }
    // край крыши
    const s = dir || p.face, c = s > 0 ? cell(p.x + PW + 3) : cell(p.x - 3), r = Math.round(p.y / T), own = c - s;
    if (p.cd <= 0 && p.vy > -460 && (dir === s || p.vy > 0) && !i.d && Math.abs(p.y - r * T) <= 10 && r > 0 &&
      solid(S, c, r) && !solid(S, c, r - 1) && !solid(S, c, r - 2) && !solid(S, own, r - 1) && !solid(S, own, r - 2) && p.lock <= 0) {
      p.st = 'hang'; p.hang = p.coy = 0; p.y1 = r * T; p.y = r * T; p.vx = p.vy = 0; p.face = s; p.x = s > 0 ? c * T - PW : (c + 1) * T; p.trick = 0; p.flipT = 0; refresh(p); S.ev.push('grab');
    } else if (p.cd <= 0) {
      const cx = p.x + PW / 2;
      if (tileAt(S, cell(cx), cell(p.y + p.h / 2)) === 'H' && !i.d && (i.u || p.vy > 0)) { p.st = 'climb'; p.vx = p.vy = p.coy = 0; p.trick = 0; p.flipT = 0; S.ev.push('grab'); }
      else L.bars.forEach((b, n) => {
        if (p.st === 'free' && !i.d && p.vy > -560 && Math.abs(b.x - cx) < 24 && Math.abs(b.y - (p.y + 4)) < 26) { p.st = 'swing'; p.bar = n; p.k = p.coy = 0; p.trick = 0; p.flipT = 0; p.flow = Math.min(1, p.flow + 0.1); S.ev.push('grab'); }
      });
      if (p.st === 'free' && !i.d && p.vy > -560) tryZip(S);
    }
  } else if (p.gr && i.u && !p.low && tileAt(S, cell(p.x + PW / 2), cell(p.y + p.h / 2)) === 'H' && p.cd <= 0) { p.st = 'climb'; p.gr = false; p.mover = -1; p.coy = 0; }

  if (p.y > L.H * T + 60) return kill(S);
  for (let r = cell(p.y); r <= cell(p.y + p.h - 1); r++) for (let c = cell(p.x + 5); c <= cell(p.x + PW - 5); c++)
    if (tileAt(S, c, r) === '^' && p.y + p.h > r * T + 18) return kill(S);
  pickups(S);
}
const swingAngle = p => Math.sin(p.k * 5) * 0.95 * (p.k < 0.01 ? 0 : 1);
function onlyOneWay(S) { return !boxHits(S, S.p.x, S.p.y + 2, PW, S.p.h); }
function pickups(S) {
  const p = S.p, L = S.L, cx = p.x + PW / 2, cy = p.y + p.h / 2, feet = p.y + p.h;
  const passed = q => Math.abs(q.x - cx) < 24 && feet - q.y < 60 && q.y - feet < FLAG_UP; // флаг засчитывается и в прыжке над ним
  L.stars.forEach((s, n) => { if (!(S.got & (1 << n)) && Math.abs(s.x - cx) < 30 && Math.abs(s.y - cy) < 44) { S.got |= 1 << n; S.ev.push('star'); } });
  L.cps.forEach((c, n) => { if (n > S.cp && passed(c)) { S.cp = n; S.ev.push('checkpoint'); } });
  if (passed(L.goal)) { S.win = true; S.ev.push('win'); }
}
