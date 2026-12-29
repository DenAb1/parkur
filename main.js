// Игра: ввод, камера, очки, звук, меню.
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const KEYMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 's', KeyX: 't', KeyK: 't', ShiftLeft: 't', ShiftRight: 't', KeyC: 'f', KeyF: 'f', KeyL: 'f' };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let save = readSave(null); try { save = readSave(localStorage.getItem('parkour')); } catch (e) {}
const store = () => { try { localStorage.setItem('parkour', JSON.stringify(save)); } catch (e) {} };
const gold = i => Math.round(DEMOS[i].t * 1.7);
const fmt = t => { const m = Math.floor(t / 60), s = (t % 60).toFixed(1); return m + ':' + s.padStart(4, '0'); };

const game = { mode: 'menu', lvl: 0, S: null, demo: 0, tick: 0, run: newRun(), cam: { x: 0, y: 0 }, marks: [], acc: 0, parts: [], shake: 0, time: 0 };
const keys = {}; let scale = 1, vw = 0, vh = 0, dpr = 1;
function inputs() { const k = c => keys[c] ? 1 : 0; return { l: k('l'), r: k('r'), u: k('u'), d: k('d'), s: k('s'), t: k('t'), f: k('f'), j: k('s') || (DEVICE.touch ? 0 : k('u')), easy: DEVICE.touch ? 1 : 0 }; }
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1); const w = innerWidth, h = innerHeight; cv.width = w * dpr; cv.height = h * dpr;
  scale = Math.max(.35, Math.min(h / 640, w / 620)); vw = w / scale; vh = h / scale; bgCache = {};
}
addEventListener('resize', () => { resize(); snapCam(); });

// ---------- звук ----------
let ac = null;
function audio() { if (!ac) try { ac = new (window.AudioContext || webkitAudioContext)(); } catch (e) {} if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); }
function tone(f0, f1, d, type = 'sine', v = .12, at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); }
let nbuf; function noise(d, f, v = .15) { if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = nbuf.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const t = ac.currentTime, s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = nbuf; q.type = 'bandpass'; q.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(a).connect(ac.destination); s.start(t); s.stop(t + d); }
const SFX = {
  jump: () => tone(240, 430, .12, 'triangle'), flip: () => { tone(330, 720, .2, 'triangle'); noise(.2, 1400, .08); }, backflip: () => tone(620, 300, .22, 'triangle'), trickstart: () => noise(.3, 1800, .1), twist: () => tone(600, 900, .12, 'triangle'),
  walljump: () => { noise(.08, 600, .25); tone(260, 520, .12, 'triangle'); }, wallrun: () => noise(.18, 900, .12), land: () => noise(.07, 260, .28), stumble: () => { noise(.2, 180, .4); tone(160, 70, .2); }, roll: () => noise(.25, 400, .2), slide: () => noise(.35, 2400, .09), vault: () => noise(.08, 500, .2), grab: () => noise(.05, 900, .25), climb: () => noise(.12, 700, .1),
  stomp: () => { noise(.12, 500, .3); tone(200, 620, .16, 'square', .05); }, kick: () => { noise(.12, 900, .3); tone(320, 760, .16, 'square', .05); }, tackle: () => { noise(.2, 350, .35); tone(260, 90, .18, 'square', .05); }, burn: () => { noise(.3, 700, .3); tone(420, 80, .25, 'sawtooth', .05); },
  fireball: () => { noise(.22, 1100, .22); tone(520, 180, .18, 'sawtooth', .04); }, fireup: () => [392, 523, 659, 988].forEach((f, i) => tone(f, f * 1.02, .18, 'triangle', .12, i * .07)), nofire: () => noise(.06, 300, .15), burnout: () => { noise(.4, 500, .3); tone(500, 90, .35, 'sawtooth', .06); }, clang: () => tone(1500, 1100, .14, 'square', .05), shot: () => tone(210, 110, .12, 'square', .035),
  parry: () => { tone(500, 1200, .14, 'square', .06); noise(.1, 1500, .3); }, press: () => { tone(180, 90, .08, 'square', .08); tone(900, 120, .5, 'sawtooth', .08, .05); noise(.5, 3200, .25); }, btnready: () => { tone(700, 710, .1, 'triangle'); tone(1050, 1060, .16, 'triangle', .12, .1); }, armor: () => tone(1300, 900, .14, 'square', .05), slam: () => { noise(.35, 120, .6); tone(110, 40, .35, 'square', .1); }, drop: () => tone(700, 300, .25, 'triangle', .05), boom: () => noise(.3, 200, .35), beam: () => { tone(1400, 300, .5, 'sawtooth', .06); noise(.45, 2600, .1); },
  bosswake: () => { tone(90, 60, .6, 'sawtooth', .09); tone(140, 70, .6, 'sawtooth', .07, .3); }, dash: () => noise(.5, 220, .3), bosshit: () => { noise(.18, 260, .4); tone(180, 70, .25, 'square', .07); }, bossdown: () => { noise(.8, 160, .5); [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f + 2, .25, 'triangle', .13, .3 + i * .1)); },
  swing: () => tone(300, 640, .2, 'triangle'), zip: () => { noise(.15, 1600, .12); tone(300, 700, .18, 'triangle'); }, lift: () => noise(.5, 700, .14), glass: () => { noise(.25, 5200, .35); [2100, 2900, 3700].forEach((f, i) => tone(f, f * .8, .18, 'triangle', .06, i * .04)); }, spring: () => tone(170, 760, .3, 'square', .06), crack: () => noise(.15, 1200, .2), star: () => { tone(880, 890, .1, 'triangle'); tone(1320, 1330, .2, 'triangle', .12, .08); }, checkpoint: () => { tone(520, 525, .1, 'triangle'); tone(780, 785, .18, 'triangle', .12, .09); }, die: () => tone(300, 60, .4, 'sawtooth', .07), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f + 2, .25, 'triangle', .13, i * .11)),
};
function sfx(e) { if (ac && !save.mute && game.mode !== 'menu' && SFX[e]) SFX[e](); }

// С выключенным звуком, на паузе и после финиша музыка молчит; когда босс проснулся, вступает его тема.
const fighting = S => !!S.boss && S.boss.st !== 'wait' && S.boss.hp > 0;
const wantMusic = () => game.mode === 'play' && !game.S.win && !save.mute && !save.noMusic ? trackFor(game.lvl, fighting(game.S)) : null;

// ---------- события ----------
function puff(x, y, n, col, v = 90) { for (let i = 0; i < n; i++) game.parts.push({ x, y, vx: (Math.random() - .5) * v * 2, vy: -Math.random() * v, r: 3 + Math.random() * 4, t: .45, life: .45, col }); }
function onEvent(e) {
  const S = game.S, p = S.p, fx = p.x + PW / 2, fy = p.y + p.h; sfx(e);
  if (e === 'land' || e === 'jump' || e === 'roll') puff(fx, fy, 5, '#fff8ea'); if (e === 'walljump') puff(fx - p.face * 12, fy - 20, 6, '#fff8ea');
  if (e === 'star') puff(fx, p.y, 14, '#ffd23f', 180); if (e === 'stumble') { puff(fx, fy, 10, '#fff8ea', 150); game.shake = .25; endChain(game.run); }
  if (e === 'die') { puff(fx, Math.min(fy, game.cam.y + vh - 20), 16, '#e5322d', 200); game.shake = .3; endChain(game.run); }
  if (HITS.includes(e)) { const h = S.hit, n = e === 'bossdown' ? 50 : 14; puff(h.x, h.y, n, '#7a45d6', n > 14 ? 380 : 200); puff(h.x, h.y, n, e === 'burn' || n > 14 ? '#ff8a1f' : '#fff8ea', 160); game.shake = Math.max(game.shake, n > 14 ? .6 : .12); }
  if (e === 'slam') { puff(S.boss.x - 40, S.boss.y, 10, '#fff8ea', 220); puff(S.boss.x + 40, S.boss.y, 10, '#fff8ea', 220); game.shake = Math.max(game.shake, .22); } if (e === 'boom') puff(S.hit.x, S.hit.y + 8, 12, '#ff8a1f', 200); if (e === 'press') game.shake = Math.max(game.shake, .3);
  if (e === 'glass') { puff(S.hit.x, S.hit.y, 26, '#d8f6ff', 260); game.shake = Math.max(game.shake, .12); }
  if (e === 'fireup' || e === 'burnout') puff(fx, p.y + 20, 20, '#ff8a1f', 200); if (e === 'burnout') { game.shake = .25; endChain(game.run); }
  if (game.mode !== 'play') return;
  if (e === 'fireup') say('Огонь твой!'); if (e === 'burnout') say('Огонь спас'); if (e === 'nofire') say('Сделай трюк, чтобы разжечь огонь'); if (e === 'clang') say('Щит! Бей сверху или сзади'); if (e === 'bosswake') { const f = S.L.foes.find(isBoss); say(BIG[f.k] ? BIG[f.k].name : 'Главный робот'); }
  if (e === 'btnready') say('Кнопка горит! Прыгай на неё'); if (e === 'armor') { const f = S.L.foes.find(isBoss); say(f.k === 'cannon' ? 'Броня! Отбей полосатое ядро' : 'Броня! Нужна красная кнопка'); } if (e === 'parry') { puff(S.hit.x, S.hit.y, 14, '#7dffb0', 220); say('Отбил!'); }
  if (e === 'checkpoint') say('Чекпойнт'); if (e === 'win') finish();
  const t = addTrick(game.run, p, e); if (t) say(t.name + (t.mul > 1 ? ' ×' + t.mul : ''), '+' + t.pts);
}
const HITS = ['stomp', 'kick', 'tackle', 'burn', 'bosshit', 'bossdown'];
let sayT = 0; function say(a, b = '') { $('say').firstElementChild.textContent = a; $('say').lastElementChild.textContent = b; const el = $('say'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); sayT = 1.3; }

// ---------- ход игры ----------
function show(m) { game.mode = m; document.body.dataset.mode = m; touches.clear(); syncTouch(); if (m === 'menu') menu(); const f = { menu: 'l' + game.lvl, pause: 'resume', result: 'next' }[m]; if (f && $(f)) $(f).focus({ preventScroll: true }); else cv.focus(); }
function load(i) { game.S = newState(makeLevel(LEVELS[i])); game.tick = 0; game.parts = []; HERO.tail = []; snapCam(); }
function start(i) { audio(); musicRestart(); game.lvl = i; game.run = newRun(); load(i); $('name').textContent = LEVELS[i].name; show('play'); }
function toCheckpoint() { if (!game.S.win && !game.S.dead) { kill(game.S); onEvent('die'); } }
function toMenu() { game.demo = game.lvl; load(game.demo); show('menu'); }
function finish() {
  const S = game.S, i = game.lvl, n = [0, 1, 2].filter(k => S.got & (1 << k)).length, b = save.best[i], rec = !b || S.t < b.t;
  save.best[i] = { t: rec ? S.t : b.t, stars: Math.max(n, b ? b.stars : 0), score: Math.max(game.run.score, b ? b.score : 0) }; store();
  setTimeout(() => {
    if (game.S !== S) return; $('rname').textContent = LEVELS[i].name; $('rtime').textContent = fmt(S.t); $('rgold').textContent = S.t <= gold(i) ? 'Быстрее золотого времени ' + fmt(gold(i)) : rec && b ? 'Новый личный рекорд' : 'Золотое время ' + fmt(gold(i));
    $('rstars').textContent = n + ' из 3'; $('rscore').textContent = game.run.score; $('rfalls').textContent = S.deaths; $('next').textContent = i + 1 < LEVELS.length ? 'Дальше: ' + LEVELS[i + 1].name : 'В меню'; $('rmenu').hidden = i + 1 === LEVELS.length; show('result');
  }, 1100);
}
const camView = () => ({ vw, vh, menu: game.mode === 'menu', low: DEVICE.touch && vw > vh, touch: DEVICE.touch, arena: arenaOf(game.S) });
function snapCam() { if (!game.S) return; game.cam = newCam(game.S.p); Object.assign(game.cam, camTarget(game.cam, game.S.p, game.S.L, camView())); game.marks = []; }
function update(dt) {
  game.time += dt; const S = game.S; let n = 0;
  game.acc += dt; while (game.acc >= DT) {
    game.acc -= DT; let i;
    if (game.mode === 'menu') {
      const d = DEMOS[game.demo]; i = demoInput(d, game.tick++);
      if (demoOver(d, game.tick)) { load(game.demo); return; }
    } else i = inputs();
    game.marks = markMoves(S, game.cam); step(S, i); for (const e of S.ev.slice()) onEvent(e); updateHero(S, DT); if (!S.dead) followCam(game.cam, S.p, S.L, camView(), DT);
  }
  tickChain(game.run, dt);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('pop');
  game.shake = Math.max(0, game.shake - dt);
  const p = S.p; if (p.low && p.slide > 0 && Math.random() < .5) puff(p.x + PW / 2, p.y + p.h, 1, '#fff8ea', 50);
  for (const q of game.parts) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 200 * dt; } game.parts = game.parts.filter(q => q.t > 0);
}
function render(dt) { drawBetween(game.marks, game.acc / DT, () => draw(dt)); }
function draw(dt) {
  const S = game.S, q = calm ? 0 : game.shake * 22, cam = { x: game.cam.x + (Math.random() - .5) * q, y: game.cam.y + (Math.random() - .5) * q, w: vw, h: vh };
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0); drawBack(g, vw, vh, scale * dpr, S.L, cam, game.time); if (PAL[S.L.pal].snow) drawSnow(g, vw, vh, cam, calm ? 0 : game.time);
  g.save(); g.translate(-cam.x, -cam.y); drawWorld(g, S, cam, game.time);
  if (!S.dead) { if (S.inv > 0 && Math.sin(S.t * 40) > 0) g.globalAlpha = .35; drawHero(g, S, dt); g.globalAlpha = 1; }
  for (const a of game.parts) { g.globalAlpha = a.t / a.life * .85; g.fillStyle = a.col; g.beginPath(); g.arc(a.x, a.y, a.r * (a.t / a.life), 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
  if (game.mode === 'play') {
    $('time').textContent = fmt(S.t); $('score').textContent = game.run.score; $('flow').style.width = S.p.flow * 100 + '%';
    if ($('fire').dataset.n !== String(S.fire)) { $('fire').dataset.n = S.fire; $('fire').hidden = $('shoot').hidden = S.fire < 0; $('fire').innerHTML = 'Огонь ' + Array.from({ length: FIRE.max }, (_, k) => `<i class="${k < S.fire ? 'on' : ''}"></i>`).join(''); $('shoot').classList.toggle('empty', S.fire < 1); }
    const n = [0, 1, 2].filter(k => S.got & (1 << k)).length; if ($('stars').dataset.n !== String(n)) { $('stars').dataset.n = n; $('stars').innerHTML = [0, 1, 2].map(k => star(k < n)).join(''); }
  }
}
const star = on => `<svg viewBox="-10 -10 20 20" class="${on ? 'on' : ''}"><path d="M0-9 2.6-3.4 8.6-2.8 4.2 1.4 5.3 7.3 0 4.3-5.3 7.3-4.2 1.4-8.6-2.8-2.6-3.4Z"/></svg>`;
let prev = 0; function loop(now) { const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (game.mode !== 'pause' && !(calm && game.mode === 'menu')) update(dt); musicTick(ac, wantMusic()); render(dt); requestAnimationFrame(loop); }

// ---------- меню и управление ----------
function menu() {
  $('levels').innerHTML = LEVELS.map((l, i) => { const b = save.best[i], P = PAL[l.pal]; return `<button id="l${i}" data-i="${i}" style="--a:${P.sky[0]};--b:${P.sky[1]};--w:${P.wall[0]};--r:${P.roof}"><i></i><b>${l.name}</b><small>${b ? fmt(b.t) : 'не пройден'}</small><span>${[0, 1, 2].map(k => star(b && k < b.stars)).join('')}</span></button>`; }).join('');
}
$('levels').addEventListener('click', e => { const b = e.target.closest('button'); if (b) start(+b.dataset.i); });
$('resume').onclick = () => { audio(); show('play'); }; $('again').onclick = $('retry').onclick = () => start(game.lvl); $('back').onclick = () => { show('play'); toCheckpoint(); }; $('quit').onclick = $('rmenu').onclick = toMenu;
$('next').onclick = () => game.lvl + 1 < LEVELS.length ? start(game.lvl + 1) : toMenu(); $('pause').onclick = () => { if (game.mode === 'play' && !game.S.win) show('pause'); };
function muteUi() { document.querySelectorAll('.mute').forEach(b => { b.textContent = save.mute ? 'Звук выключен' : 'Звук включён'; b.setAttribute('aria-pressed', !save.mute); });
  document.querySelectorAll('.music').forEach(b => { b.hidden = save.mute; b.textContent = save.noMusic ? 'Музыка выключена' : 'Музыка включена'; b.setAttribute('aria-pressed', !save.noMusic); }); }
document.querySelectorAll('.mute').forEach(b => b.onclick = () => { audio(); save.mute = !save.mute; store(); muteUi(); });
document.querySelectorAll('.music').forEach(b => b.onclick = () => { audio(); save.noMusic = !save.noMusic; store(); muteUi(); }); muteUi();
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { if (game.mode === 'play' && !game.S.win) show('pause'); else if (game.mode === 'pause') show('play'); return; }
  if (e.repeat && game.mode !== 'play' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); return; } // прыжок, зажатый на финише, не должен нажать «Дальше»
  if (game.mode !== 'play') return; if (e.code === 'KeyR' && !e.repeat) { toCheckpoint(); return; }
  const k = KEYMAP[e.code]; if (k) { e.preventDefault(); setTouch(false); keys[k] = 1; }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = 0; });
function leave() { for (const k in keys) keys[k] = 0; if (game.mode === 'play' && !game.S.win) show('pause'); }
addEventListener('blur', leave); document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
// Касания: левая половина нижней зоны это джойстик (диагональ зажимает две кнопки сразу), правая это прыжок, трюк и огонь.
const touches = new Map();
function setTouch(on) { if (!!DEVICE.touch === on) return; DEVICE.touch = on; document.body.classList.toggle('touch', on); if (typeof screenUi === 'function') screenUi(); if (!on) { touches.clear(); syncTouch(); } }
function syncTouch() { for (const k in keys) keys[k] = 0; for (const t of touches.values()) for (const k of t.ks) keys[k] = 1; document.querySelectorAll('#pad [data-k]').forEach(b => b.classList.toggle('on', !!keys[b.dataset.k]));
  const held = [...touches.values()].some(t => t.stick); $('stick').classList.toggle('on', held); if (!held) $('stick').style.transform = $('knob').style.transform = ''; }
// Коснулись мимо джойстика: он переезжает под палец, а после отпускания возвращается на место.
const STICK_R = 46;
function stickAt(e) {
  const s = $('stick'), r = s.getBoundingClientRect(), t = { stick: true, cx: r.left + r.width / 2, cy: r.top + r.height / 2, ks: '' };
  if (Math.hypot(e.clientX - t.cx, e.clientY - t.cy) > r.width / 2) {
    const x = Math.max(r.width / 2, e.clientX), y = Math.min(innerHeight - r.height / 2, e.clientY); s.style.transform = `translate(${x - t.cx}px,${y - t.cy}px)`; t.cx = x; t.cy = y;
  }
  return t;
}
function stickMove(t, e) {
  const x = e.clientX - t.cx, y = e.clientY - t.cy, d = Math.hypot(x, y), k = Math.min(1, STICK_R / (d || 1)); $('knob').style.transform = `translate(${x * k}px,${y * k}px)`;
  t.ks = d < 14 ? '' : (x > d * .38 ? 'r' : x < -d * .38 ? 'l' : '') + (y > d * .6 ? 'd' : y < -d * .6 ? 'u' : '');
}
function actionKey(e) { // ближайшая из видимых кнопок
  const far = k => { const r = document.querySelector(`#pad [data-k=${k}]`).getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) - r.width / 2; };
  return ['s', 't', 'f'].filter(k => k !== 'f' || !$('shoot').hidden).sort((a, b) => far(a) - far(b))[0];
}
if (matchMedia('(pointer: coarse)').matches) setTouch(true);
// Некоторые телефоны называют себя устройством с мышью, поэтому верим и первому касанию.
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') setTouch(true); }, true);
$('pad').addEventListener('pointerdown', e => { e.preventDefault(); if (e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); audio();
  if (e.clientX >= innerWidth / 2) touches.set(e.pointerId, { ks: actionKey(e) }); else if (![...touches.values()].some(t => t.stick)) { const t = stickAt(e); touches.set(e.pointerId, t); stickMove(t, e); }
  syncTouch();
});
addEventListener('pointermove', e => { const t = touches.get(e.pointerId); if (!t || !t.stick) return; const was = t.ks; stickMove(t, e); if (t.ks !== was) syncTouch(); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (touches.delete(e.pointerId)) syncTouch(); });
addEventListener('contextmenu', e => { if (e.target.closest('#pad')) e.preventDefault(); });

function boot(d) {
  resize();
  if (d && d.S && LEVELS[d.lvl]) { game.lvl = d.lvl; load(d.lvl); game.S = Object.assign(game.S, d.S, { L: game.S.L }); game.run.score = d.score || 0; $('name').textContent = LEVELS[d.lvl].name; snapCam(); show('pause'); }
  else { load(0); show('menu'); }
  requestAnimationFrame(loop);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (game.mode === 'play' || game.mode === 'pause') && !game.S.win ? { lvl: game.lvl, score: game.run.score, S: { ...game.S, L: null } } : {});
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
