// Противники, фаерболы и босс. Работает поверх physics.js и тоже ничего не знает про экран.
// Виды: bot робот · hog ёж (сверху нельзя) · shield робот со щитом (спереди не пробить) · gun турель · drone дрон · boss
const FOE = { bot: [30, 40], hog: [36, 28], shield: [32, 46], gun: [34, 54], drone: [40, 26], boss: [84, 88] };
const FIRE = { max: 5, start: 3, speed: 640, life: 0.95, cd: 0.26, near: 540 };
const BOSS_HP = 6, RECHARGE = ['flip', 'backflip', 'twist', 'walljump', 'swing', 'zip', 'glass'];

// Где противник в момент t. Путь зависит только от времени, поэтому его можно выучить.
function foeAt(f, t) {
  const [w, h] = FOE[f.k];
  if (f.k === 'drone') { const a = moverAt(f, t); return { x: a.x - w / 2, y: a.y - h / 2 + Math.sin(t * 3 + f.x) * 4, w, h, face: Math.sin(t / f.per * Math.PI * 2) * (f.x2 - f.x) < 0 ? -1 : 1 }; }
  const len = f.x2 - f.x; let x = f.x, face = f.face;
  if (len > 0) { const d = (t * f.sp) % (2 * len); x += d < len ? d : 2 * len - d; face = d < len ? 1 : -1; }
  return { x: x - w / 2, y: f.y - h, w, h, face };
}
const alive = (S, n) => S.fd[n] === undefined;
const newBoss = L => { const f = L.foes.find(isBoss); return f ? BIG[f.k] ? newBig(f) : { x: f.x, hp: BOSS_HP, st: 'wait', k: 0, face: -1, inv: 0, n: 0 } : null; };
const hitsBox = (a, x, y, w, h) => a.x < x + w && a.x + a.w > x && a.y < y + h && a.y + a.h > y;

function hurt(S) { // пока горит огонь, он спасает от удара и гаснет
  if (S.inv > 0 || S.dead) return;
  if (S.fire > 0) { S.fire = 0; S.inv = 1.4; S.ev.push('burnout'); } else kill(S);
}
function defeat(S, n, b, how) { S.fd[n] = S.t; S.hit = { x: b.x + b.w / 2, y: b.y + b.h / 2, k: S.L.foes[n].k }; S.ev.push(how); }
function hitBoss(S, dmg) {
  const B = S.boss; if (B.inv > 0 || B.hp <= 0) return; B.hp -= dmg; B.inv = 0.7;
  const n = S.L.foes.findIndex(isBoss), f = S.L.foes[n]; S.hit = { x: B.x, y: BIG[f.k] ? B.y : f.y - 44, k: 'boss' };
  if (B.hp > 0) return S.ev.push('bosshit');
  B.hp = 0; S.fd[n] = S.fdCp[n] = S.t; S.bossDown = true; S.sh = S.sh.filter(q => q.mine); S.ev.push('bossdown');
}
function stepBoss(S, f, n) {
  const B = S.boss, p = S.p, cx = p.x + PW / 2, mad = B.hp <= 2 ? 1.25 : 1; B.k += DT; if (B.inv > 0) B.inv -= DT;
  const go = st => { B.st = st; B.k = 0; };
  if (B.st === 'wait') { if (cx > f.x1 - 40 && cx < f.x2 + 60) { go('walk'); S.ev.push('bosswake'); } }
  else if (B.st === 'walk') { B.face = cx > B.x ? 1 : -1; B.x += B.face * 75 * mad * DT; if (B.k > 1.5 / mad) go(B.n++ % 2 ? 'aim' : 'rev'); }
  else if (B.st === 'rev') { if (B.k > 0.7) { go('dash'); S.ev.push('dash'); } } // присел и гудит: сейчас побежит
  else if (B.st === 'dash') { B.x += B.face * 380 * mad * DT; if (B.k > 1.1 || B.x <= f.x1 || B.x >= f.x2) go('rest'); }
  else if (B.st === 'aim') { if (B.k > 0.6) { go('shoot'); B.s = 0; } }
  else if (B.st === 'shoot') { if (B.k > B.s * 0.42) { B.s++; S.sh.push({ x: B.x + B.face * 46, y: f.y - 40, vx: B.face * 310, vy: 0, t: 3 }); S.ev.push('shot'); } if (B.s >= 3) go('rest'); }
  else if (B.k > 1.3 / mad) go('walk'); // отдыхает: лучшее время для удара
  B.x = Math.max(f.x1, Math.min(f.x2, B.x));
  return { x: B.x - 42, y: f.y - 88, w: 84, h: 88, face: B.face };
}

function step(S, i) {
  moveHero(S, i); if (S.win) return;
  const p = S.p, L = S.L;
  if (S.ev.includes('respawn')) { S.fd = { ...S.fdCp }; S.sh = []; S.inv = 0; if (S.fire >= 0) S.fire = Math.max(S.fire, FIRE.start); S.boss = S.bossDown ? null : newBoss(L); }
  if (S.ev.includes('checkpoint')) S.fdCp = { ...S.fd };
  if (S.inv > 0) S.inv -= DT; if (S.fcd > 0) S.fcd -= DT;
  if (!S.boss && !S.bossDown) S.boss = newBoss(L);

  const cx = p.x + PW / 2, cy = p.y + p.h / 2;
  if (!S.dead) {
    L.fires.forEach((q, n) => { if (!(S.fgot & (1 << n)) && Math.abs(q.x - cx) < 32 && Math.abs(q.y - cy) < 46) { S.fgot |= 1 << n; S.fire = FIRE.max; S.ev.push('fireup'); } });
    if (S.fire >= 0 && S.fire < FIRE.max && S.ev.some(e => RECHARGE.includes(e))) S.fire++;
    const fp = i.f && !S.pf;
    if (fp && S.fire === 0) S.ev.push('nofire');
    if (fp && S.fire > 0 && S.fcd <= 0 && p.stun <= 0 && p.st !== 'mantle' && p.st !== 'vault') {
      const dir = p.st === 'hang' ? -p.face : !p.gr && p.wall ? -p.wall : p.face;
      S.fire--; S.fcd = FIRE.cd; S.sh.push({ x: cx + dir * 14, y: p.y + (p.low ? 14 : 22), vx: dir * FIRE.speed, vy: 0, t: FIRE.life, mine: 1 }); S.ev.push('fireball');
    }
  }
  S.pf = i.f;

  const boxes = L.foes.map((f, n) => {
    if (!alive(S, n)) { if (f.regen && S.t - S.fd[n] > 3.5 && !hitsBox(foeAt(f, S.t), p.x - 12, p.y - 12, PW + 24, p.h + 24)) delete S.fd[n]; else return null; } // не возвращаемся прямо в человечка
    if (isBoss(f)) return S.boss && (BIG[f.k] ? stepBig(S, f) : stepBoss(S, f, n));
    const b = foeAt(f, S.t);
    if (f.k === 'gun' && Math.floor((S.t + f.ph) / f.per) > Math.floor((S.t - DT + f.ph) / f.per) && Math.abs(cx - f.x) < 720 && (cx - f.x) * f.face > -40) {
      S.sh.push({ x: f.x + f.face * 24, y: f.y - 40, vx: f.face * 270, vy: 0, t: 1.15 }); S.ev.push('shot');
    }
    return b;
  });

  // снаряды; фаербол чуть доворачивает к ближайшей цели впереди, чтобы попадать и с телефона
  for (const q of S.sh) {
    q.t -= DT; if (!q.mine && !stepShot(S, q)) { q.t = 0; continue; }
    if (q.mine) {
      const dir = Math.sign(q.vx); let best = FIRE.near, ty = null;
      boxes.forEach(b => { if (!b) return; const dx = (b.x + b.w / 2 - q.x) * dir, dy = b.y + b.h / 2 - q.y; if (dx > 0 && dx < best && Math.abs(dy) < 170) { best = dx; ty = dy; } });
      if (ty !== null) { const want = Math.max(-300, Math.min(300, ty / Math.max(0.05, best / FIRE.speed))); q.vy += (want - q.vy) * Math.min(1, 12 * DT); }
    }
    q.x += q.vx * DT; q.y += q.vy * DT;
    if (q.mine) smash(S, q.x, q.y, 1, 1);
    if (!q.back && solid(S, cell(q.x), cell(q.y))) q.t = 0;
    else if (q.mine) {
      boxes.forEach((b, n) => {
        if (!b || q.t <= 0 || !alive(S, n) || !hitsBox(b, q.x - 9, q.y - 9, 18, 18)) return; q.t = 0; const k = L.foes[n].k;
        if (k === 'boss') hitBoss(S, 1); else if (BIG[k]) S.ev.push('armor'); else if (k === 'shield' && Math.sign(q.vx) !== b.face) S.ev.push('clang'); else defeat(S, n, b, 'burn');
      });
      for (const e of S.sh) if (!e.mine && !e.wave && !e.ball && e.t > 0 && Math.hypot(e.x - q.x, e.y - q.y) < 20) e.t = 0;
    } else if (!S.dead && !q.back && hitsBox({ x: p.x + 3, y: p.y + 2, w: PW - 6, h: p.h - 4 }, q.x - 6, q.y - (q.wave ? 10 : 6), 12, q.wave ? 20 : 12)) { q.t = 0; hurt(S); }
  }
  S.sh = S.sh.filter(q => q.t > 0);

  touchLasers(S);

  // столкновения: сверху, сальто и подкатом побеждаем мы, иначе достаётся нам
  boxes.forEach((b, n) => {
    if (!b || S.dead || !alive(S, n) || !hitsBox(b, p.x, p.y, PW, p.h)) return;
    const k = L.foes[n].k, feet = p.y + p.h - Math.max(0, p.vy) * DT, air = p.st === 'free' && !p.gr;
    const top = air && p.vy > 0 && feet <= b.y + 16, spin = air && p.flipT > 0.05, slide = p.low && p.slide > 0;
    const bounce = () => { p.vy = i.j ? -760 : -600; p.jumped = false; p.trick = 0; refresh(p); };
    if (k === 'boss') { if (top) { bounce(); p.vx = (cx > b.x + 42 ? 1 : -1) * 320; hitBoss(S, 2); return; } }
    else if (BIG[k]) { if (S.boss.st === 'hurt') return; if (top) { bounce(); if (k === 'colossus') { p.vx = (cx > S.boss.x ? 1 : -1) * 330; hurtBig(S); } else { if (k === 'cannon') { p.vx = -480; p.lock = .4; p.lockDir = 1; } S.ev.push('armor'); } return; } } // броня пружинит, но не ломается
    else if (top && k !== 'hog') { bounce(); return defeat(S, n, b, 'stomp'); }
    else if (spin && k !== 'hog') { p.vy = Math.min(p.vy, -420); refresh(p); return defeat(S, n, b, 'kick'); }
    else if (slide && (k !== 'shield' || Math.sign(p.vx) === b.face)) return defeat(S, n, b, 'tackle');
    if (p.st !== 'mantle' && p.st !== 'vault' && hitsBox(b, p.x + 5, p.y + 5, PW - 10, p.h - 8)) hurt(S);
  });
}
