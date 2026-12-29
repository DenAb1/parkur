// Очки за трюки, цепочки и сохранение рекордов. Про экран ничего не знает.
const TRICKS = { flip: ['Сальто', 100], backflip: ['Заднее сальто', 150], twist: ['Твист', 200], walljump: ['Отскок', 120], wallrun: ['Бег по стене', 80], vault: ['Прыжок через ящик', 50], slide: ['Подкат', 60], roll: ['Перекат', 80], swing: ['Соскок с турника', 150], zip: ['Спуск по тросу', 150], glass: ['Сквозь стекло', 120], climb: ['Выход на крышу', 40],
  stomp: ['Прыжок на врага', 150], kick: ['Удар сальто', 200], tackle: ['Подсечка', 180], burn: ['Фаербол', 100], bosshit: ['Попал!', 200], bossdown: ['Босс побеждён', 1500] };
const CHAIN_TIME = 2.2, CHAIN_MAX = 8, FLOW_GAIN = .06;
const newRun = () => ({ score: 0, chain: 0, chainT: 0, last: '' });
function endChain(R) { R.chain = 0; R.chainT = 0; R.last = ''; }
function tickChain(R, dt) { if (R.chainT > 0 && (R.chainT -= dt) <= 0) endChain(R); }
// Трюки подряд умножаются, повтор того же трюка стоит вдвое дешевле. Возвращает, что показать, или null.
function addTrick(R, p, e) {
  const t = TRICKS[e]; if (!t) return null;
  R.chain = R.chainT > 0 ? R.chain + 1 : 1; R.chainT = CHAIN_TIME;
  const mul = Math.min(CHAIN_MAX, R.chain), pts = Math.round(t[1] * mul * (R.last === e ? .5 : 1));
  R.last = e; R.score += pts; p.flow = Math.min(1, p.flow + FLOW_GAIN);
  return { name: t[0], mul, pts };
}
// Испорченное сохранение не должно ломать запуск игры.
function readSave(text) {
  let d = null; try { d = JSON.parse(text); } catch (e) {}
  const best = {}, old = d && typeof d.best === 'object' && d.best || {};
  for (const k in old) if (old[k] && Number.isFinite(old[k].t)) best[k] = { t: old[k].t, stars: +old[k].stars || 0, score: +old[k].score || 0 };
  return { best, mute: !!(d && d.mute), noMusic: !!(d && d.noMusic), window: !!(d && d.window) }; // window: игрок сам отказался от полного экрана
}
