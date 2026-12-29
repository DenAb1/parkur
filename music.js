// Восьмибитная музыка: ноты и проигрыватель. Звуковых файлов нет, всё играет сам браузер.
// Мелодия записана тактами по восемь долей: «c#5» нота, «-» тянется прошлая, «.» тишина. Над каждым тактом свой аккорд.
// bass восемь долей: r основной тон, f квинта, o октава · drum шестнадцать долей: k бочка, s малый, h тарелка
const SONGS = {
  day: { bpm: 138, bass: 'r.rof.ro', drum: 'k.h.s.h.k.k.s.h.',
    A: ['C G Am F C G F G', 'e5 - g5 - c6 - g5 e5|d5 - g5 - b5 - a5 g5|c5 e5 a5 - g5 a5 - e5|f5 - a5 - g5 f5 e5 d5|e5 - g5 - c6 - d6 c6|b5 - g5 - d5 g5 b5 -|a5 - c6 a5 g5 - f5 -|g5 - - d5 g5 - . .'],
    B: ['Am Em F C Am Em F G', 'a5 . a5 g5 a5 c6 - .|b5 . b5 a5 g5 e5 - .|a5 . a5 g5 f5 a5 - c6|g5 - e5 - c5 - e5 g5|a5 . a5 b5 c6 e6 - .|b5 - g5 - e5 - g5 b5|c6 - a5 - f5 a5 c6 -|b5 - d6 - g5 - - .'] },
  yard: { bpm: 126, bass: 'r..r.ofr', drum: 'k..hs.h.k.khs..h',
    A: ['Am Am F G Am Am Dm E', 'a4 . c5 e5 - d5 c5 .|a4 . c5 e5 - g5 e5 .|f5 - e5 c5 - a4 c5 .|d5 - b4 d5 - g5 d5 .|a4 . c5 e5 - d5 c5 .|e5 . a5 g5 - e5 c5 .|d5 - f5 a5 - f5 d5 .|e5 - g#5 - b5 - - .'],
    B: ['F G C Am F G E E', 'a5 - - f5 c5 - f5 a5|b5 - - g5 d5 - g5 b5|c6 - g5 - e5 - g5 .|a5 - e5 - c5 - e5 .|a5 - f5 - c5 f5 a5 -|b5 - g5 - d5 g5 b5 -|g#5 - b5 - e5 - g#5 -|b5 - - - e5 - . .'] },
  night: { bpm: 146, bass: 'rrorrror', drum: 'k.h.s.h.k.h.s.hh',
    A: ['Em C G D Em C Am B', 'e5 - b4 e5 g5 - f#5 e5|g5 - e5 g5 c6 - b5 g5|b5 - g5 b5 d6 - b5 g5|a5 - f#5 - d5 - f#5 a5|b5 - e5 g5 b5 - a5 g5|e5 - g5 - c6 - g5 e5|a5 - c6 a5 e5 - a5 -|b5 - f#5 - d#5 - f#5 .'],
    B: ['C D Em Em C D B B', 'g5 - - - e5 - g5 -|a5 - - - f#5 - a5 -|b5 - - - g5 - b5 -|e6 - d6 - b5 - g5 -|c6 - b5 - g5 - e5 -|d6 - c6 - a5 - f#5 -|b5 - f#5 - d#5 - f#5 -|b5 - - - . . . .'] },
  tower: { bpm: 142, bass: 'r.orr.of', drum: 'k.hhs.h.k.hhs.h.',
    A: ['Dm Bb C A Dm Bb Gm A', 'd5 f5 a5 d6 a5 f5 d5 .|d5 f5 bb5 d6 bb5 f5 d5 .|e5 g5 c6 e6 c6 g5 e5 .|c#5 e5 a5 c#6 a5 e5 c#5 .|d6 - a5 - f5 - a5 -|bb5 - f5 - d5 - f5 -|g5 - bb5 - d6 - bb5 g5|a5 - c#6 - e6 - - .'],
    B: ['F C Dm Bb F C A A', 'c6 - a5 c6 - a5 f5 -|g5 - e5 g5 - c6 g5 -|a5 - f5 a5 - d6 a5 -|f5 - d5 f5 - bb5 f5 -|c6 - f6 - c6 - a5 -|g5 - c6 - e6 - c6 -|c#6 - e6 - a5 - c#6 -|e6 - - - a5 - . .'] },
  march: { bpm: 130, bass: 'r.r.f.r.', drum: 'k...s...k.k.s.ss',
    A: ['Cm Cm Ab G Cm Fm G Cm', 'c5 c5 . eb5 . g5 - .|c5 c5 . g5 . eb5 - .|ab5 - g5 . eb5 - c5 .|d5 - g5 . b5 - g5 .|c5 c5 . eb5 . g5 - .|f5 f5 . ab5 . c6 - .|b5 - g5 . d5 - b4 .|c5 - - . g5 - c6 .'],
    B: ['Ab Bb Cm Cm Ab Bb G G', 'c6 - ab5 - eb5 - ab5 c6|d6 - bb5 - f5 - bb5 d6|eb6 - c6 - g5 - c6 -|g5 - eb5 - c5 - eb5 g5|ab5 - c6 - eb6 - c6 -|bb5 - d6 - f6 - d6 -|d6 - b5 - g5 - b5 -|g5 - - - d5 g5 . .'] },
  snow: { bpm: 112, bass: 'r...f.o.', drum: 'k...h...k...h.h.',
    A: ['F Dm Bb C F Dm Bb C', 'a5 - c6 - f5 - - .|a5 - d6 - f5 - - .|bb5 - d6 - f6 - d6 bb5|c6 - g5 - e5 - g5 -|a5 - c6 - f6 - e6 d6|d6 - a5 - f5 - a5 -|bb5 - a5 g5 f5 - d5 -|e5 - g5 - c6 - - .'],
    B: ['Bb C Am Dm Gm C F F', 'd6 - - bb5 f5 - bb5 -|e6 - - c6 g5 - c6 -|c6 - - a5 e5 - a5 -|d6 - - a5 f5 - a5 -|bb5 - g5 - d5 - g5 -|c6 - g5 - e5 - g5 -|a5 - f5 - c5 - f5 -|f5 - - - . . . .'] },
  sneak: { bpm: 120, bass: 'r..f..o.', drum: 'k..h..h.s..h..h.',
    A: ['Am Am Dm E Am F Dm E', 'a4 . . c5 . . e5 .|d#5 . e5 . c5 . a4 .|d5 . . f5 . . a5 .|g#5 . b5 . e5 . . .|a5 . . e5 . . c5 .|c5 . f5 . a5 . . .|f5 . d5 . a4 . d5 .|e5 . g#4 . b4 . e5 .'],
    B: ['Dm Am E Am Dm Am E E', 'd5 - f5 - a5 - f5 -|e5 - a5 - c6 - a5 -|b5 - g#5 - e5 - g#5 -|a5 - - e5 c5 - a4 .|a5 - f5 - d5 - f5 -|c6 - a5 - e5 - a5 -|b5 - - g#5 b5 - d6 -|e6 - - - e5 . . .'] },
  boss: { bpm: 164, bass: 'rrrorrfo', drum: 'k.k.s.h.k.k.s.ss',
    A: ['Dm Dm Bb A Dm Dm Gm A', 'd5 . d5 f5 . d5 ab5 g5|d5 . d5 f5 a5 - f5 d5|bb5 - f5 - d5 f5 bb5 -|a5 - e5 - c#5 e5 a5 -|d5 . d5 f5 . d5 ab5 g5|a5 . a5 d6 - a5 f5 d5|g5 - bb5 - d6 - bb5 g5|c#6 - a5 - e5 g5 a5 -'],
    B: ['Gm Dm Bb A Gm Dm A A', 'd6 - bb5 g5 d6 - bb5 g5|d6 - a5 f5 d6 - a5 f5|d6 - bb5 f5 d6 - bb5 f5|c#6 - a5 e5 c#6 - a5 e5|bb5 - d6 - g6 - d6 bb5|a5 - d6 - f6 - d6 a5|a5 - c#6 - e6 - c#6 a5|a5 - - a5 c#6 - e6 -'] },
};
// По уровням, в том же порядке, что LEVELS: [мелодия, сдвиг в полутонах, темп, а для боя с боссом ещё сдвиг и темп].
const TRACKS = [
  ['day', 0, 138], ['yard', 0, 126], ['march', 2, 132], ['day', -3, 146], ['night', 0, 146], ['tower', 0, 142], ['yard', 3, 134],
  ['snow', 0, 112], ['march', 0, 128], ['night', 3, 152], ['tower', 2, 150], ['march', -2, 124, 0, 158], ['snow', 2, 128], ['sneak', 0, 120],
  ['tower', -3, 136], ['night', -2, 158], ['march', 3, 120, -2, 152], ['sneak', 3, 128, 2, 166], ['yard', -2, 146, 3, 176], ['sneak', -2, 134, -1, 160], ['tower', -4, 128, -4, 148],
];
const SONG_FORM = 'AAB', BAR = 16; // такт это 16 шагов
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const semi = s => NOTE[s[0].toLowerCase()] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
const midi = s => semi(s) + 12 * (+s.slice(-1) + 1);
const chordOf = s => [semi(s), semi(s) + (s.endsWith('m') ? 3 : 4), semi(s) + 7].map(n => n % 12);
for (const k in SONGS) for (const f of 'AB') { const [c, m] = SONGS[k][f]; SONGS[k][f] = { chords: c.split(' '), bars: m.split('|').map(b => b.split(' ')) }; }
function trackFor(lvl, fight = false) {
  const t = TRACKS[lvl % TRACKS.length], b = fight && t.length > 3;
  return { id: lvl + (b ? 'boss' : ''), song: b ? 'boss' : t[0], key: b ? t[3] : t[1], bpm: b ? t[4] : t[2] };
}
// Что звучит на шаге n: голос, высота в полутонах MIDI, длина в шагах.
function notesAt(track, n) {
  const song = SONGS[track.song], bars = song.A.bars.length, len = SONG_FORM.length * bars * BAR; n %= len;
  const bar = Math.floor(n / BAR), sec = song[SONG_FORM[Math.floor(bar / bars)]], b = bar % bars, s = n % BAR, e = s / 2, out = [], ch = chordOf(sec.chords[b]);
  if (s % 2 === 0) {
    const t = sec.bars[b][e]; if (t !== '-' && t !== '.') { let d = 1; while (sec.bars[b][e + d] === '-') d++; out.push({ v: 'lead', m: midi(t) + track.key, d: d * 2 }); }
    const r = song.bass[e], low = 36 + (ch[0] > 7 ? ch[0] - 12 : ch[0]) + track.key; if (r !== '.') out.push({ v: 'bass', m: low + { r: 0, f: 7, o: 12 }[r], d: 1.6 });
  }
  out.push({ v: 'arp', m: 60 + ch[s % 3] + track.key, d: .8 });
  const q = b === bars - 1 && s >= 12 ? 's' : song.drum[s]; if (q !== '.') out.push({ v: q, d: 1 }); // в конце части барабанная сбивка
  return out;
}

// ---------- проигрыватель ----------
const LOUD = { lead: .026, echo: .008, arp: .007, bass: .055, k: .1, s: .03, h: .011 }, AHEAD = .2; // пики не громче звуков трюков
const MUSIC = { id: '', step: 0, next: 0, bus: null, waves: null, hiss: null };
function musicSetup(ac) {
  const pulse = w => { const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * w); return ac.createPeriodicWave(re, im); };
  MUSIC.waves = { lead: pulse(.25), arp: pulse(.125) }; MUSIC.hiss = ac.createBuffer(1, ac.sampleRate / 4, ac.sampleRate);
  const b = MUSIC.hiss.getChannelData(0); let x = 0; for (let i = 0; i < b.length; i++) { if (i % 4 === 0) x = Math.random() * 2 - 1; b[i] = x; } // грубый шум, как у приставки
}
function playNote(ac, n, t, sec, loud = LOUD[n.v]) {
  const a = ac.createGain(), end = t + n.d * sec; let s;
  a.connect(MUSIC.bus);
  if (n.v === 's' || n.v === 'h') {
    const len = n.v === 's' ? .11 : .035, q = ac.createBiquadFilter(); s = ac.createBufferSource(); s.buffer = MUSIC.hiss; q.type = 'highpass'; q.frequency.value = n.v === 's' ? 900 : 6000; s.connect(q).connect(a);
    a.gain.setValueAtTime(loud, t); a.gain.exponentialRampToValueAtTime(.001, t + len); s.start(t); s.stop(t + len);
  } else {
    s = ac.createOscillator(); s.connect(a);
    if (n.v === 'k') { s.type = 'triangle'; s.frequency.setValueAtTime(160, t); s.frequency.exponentialRampToValueAtTime(45, t + .1); a.gain.setValueAtTime(loud, t); a.gain.exponentialRampToValueAtTime(.001, t + .12); s.start(t); s.stop(t + .12); }
    else {
      if (n.v === 'bass') s.type = 'triangle'; else s.setPeriodicWave(MUSIC.waves[n.v]);
      s.frequency.value = 440 * 2 ** ((n.m - 69) / 12); const off = Math.max(t + .02, end - .015);
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(loud, t + .005); a.gain.linearRampToValueAtTime(loud * .6, off); a.gain.linearRampToValueAtTime(0, off + .015); s.start(t); s.stop(off + .02);
    }
  }
  s.onended = () => a.disconnect();
}
function musicStop(ac) {
  const b = MUSIC.bus; if (!b) return; MUSIC.bus = null; const t = ac.currentTime;
  b.gain.setValueAtTime(1, t); b.gain.linearRampToValueAtTime(0, t + .08); setTimeout(() => b.disconnect(), AHEAD * 1000 + 600);
}
const musicRestart = () => { MUSIC.id = ''; };
// Вызывается каждый кадр. track null: тишина, а место в мелодии запоминается до конца паузы.
function musicTick(ac, track) {
  if (!ac || ac.state === 'closed') return; if (!track) return musicStop(ac); if (ac.state !== 'running') return;
  if (!MUSIC.waves) musicSetup(ac);
  if (MUSIC.id !== track.id) { musicStop(ac); MUSIC.id = track.id; MUSIC.step = 0; }
  if (!MUSIC.bus) { MUSIC.bus = ac.createGain(); MUSIC.bus.connect(ac.destination); MUSIC.next = ac.currentTime + .06; }
  const sec = 60 / track.bpm / 4; if (MUSIC.next < ac.currentTime) MUSIC.next = ac.currentTime + .03; // кадры отстали: не догоняем пачкой нот
  while (MUSIC.next < ac.currentTime + AHEAD) {
    for (const n of notesAt(track, MUSIC.step)) { playNote(ac, n, MUSIC.next, sec); if (n.v === 'lead') playNote(ac, n, MUSIC.next + sec * 3, sec, LOUD.echo); }
    MUSIC.step++; MUSIC.next += sec;
  }
}
