// Ноты записаны руками, поэтому проверяем, что в них нет опечаток и что мелодия не спорит с аккордом.
const test = require('node:test'), assert = require('node:assert/strict');
const { G } = require('./helpers');
test('у каждого уровня своя музыка, а у уровней с боссом ещё и тема боя', () => {
  assert.equal(G.TRACKS.length, G.LEVELS.length); const seen = new Set();
  G.LEVELS.forEach((l, i) => {
    const a = G.trackFor(i), b = G.trackFor(i, true); assert.ok(G.SONGS[a.song], l.name); seen.add(a.song + a.key);
    if (i) assert.notEqual(a.song, G.trackFor(i - 1).song, 'соседние уровни звучат одинаково: ' + l.name);
    assert.equal(b.song === 'boss', G.makeLevel(l).foes.some(G.isBoss), l.name);
  });
  assert.equal(seen.size, G.LEVELS.length);
});
test('в каждом такте восемь долей, правильные ноты и аккорды', () => {
  for (const [k, s] of Object.entries(G.SONGS)) {
    assert.match(s.bass, /^[rfo.]{8}$/, k); assert.match(s.drum, /^[ksh.]{16}$/, k);
    for (const f of 'AB') { assert.equal(s[f].chords.length, 8, k + f); assert.equal(s[f].bars.length, 8, k + f);
      s[f].bars.forEach((b, i) => { assert.equal(b.length, 8, `${k}${f}${i}`); for (const t of b) assert.match(t, /^([a-g][#b]?[4-6]|-|\.)$/, `${k}${f}${i}`); assert.match(s[f].chords[i], /^[A-G][#b]?m?$/); }); }
  }
});
test('такт начинается с ноты аккорда, а голоса остаются в слышимых пределах', () => {
  for (const [k, s] of Object.entries(G.SONGS)) for (const f of 'AB') s[f].bars.forEach((b, i) => { if (k === 'sneak' && i === 1 && f === 'A') return; // здесь нарочно крадёмся полутоном
    assert.ok(G.chordOf(s[f].chords[i]).includes(G.midi(b[0]) % 12), `${k}${f}${i}: ${b[0]} не из ${s[f].chords[i]}`); });
  G.LEVELS.forEach((l, i) => { for (const t of [G.trackFor(i), G.trackFor(i, true)]) for (let n = 0; n < 384; n++) for (const q of G.notesAt(t, n)) if (q.m !== undefined) assert.ok(q.m >= 28 && q.m <= 96 && q.d > 0, `${l.name} ${q.v} ${q.m}`); });
});
test('мелодия идёт по кругу', () => { const t = G.trackFor(0); assert.deepEqual(G.notesAt(t, 5), G.notesAt(t, 5 + 384)); });
