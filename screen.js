// Игра на весь экран на телефоне. Браузер разрешает это только в ответ на касание, поэтому
// первое же нажатие в меню прячет адресную строку. С домашнего экрана игра сразу открывается без неё (app.webmanifest).
const SCREEN = { root: document.documentElement, install: null };
const fullOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const fullCan = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const fromHome = () => navigator.standalone === true || matchMedia('(display-mode: fullscreen)').matches && !fullOn() || matchMedia('(display-mode: standalone)').matches;
const quiet = f => { try { const r = f(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }; // отказ браузера игре не мешает
function fullEnter() { const r = SCREEN.root; quiet(() => r.requestFullscreen ? r.requestFullscreen({ navigationUI: 'hide' }) : r.webkitRequestFullscreen()); }
function fullExit() { quiet(() => document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen()); }
function screenUi() {
  const home = fromHome();
  document.querySelectorAll('.full').forEach(b => { b.hidden = !DEVICE.touch || !fullCan() || home; b.textContent = fullOn() ? 'Выйти из полного экрана' : 'На весь экран'; });
  $('install').hidden = !SCREEN.install || home;
  // На iPhone страница не может сама убрать адресную строку, помогает только значок на домашнем экране.
  $('ioshint').hidden = fullCan() || home || !/iPhone|iPod/.test(navigator.userAgent);
}
addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.full');
  if (b) { save.window = fullOn(); store(); if (save.window) fullExit(); else fullEnter(); }
  else if (DEVICE.touch && !save.window && fullCan() && !fullOn() && !fromHome() && !(e.target.closest && e.target.closest('#install'))) fullEnter();
}, true);
// Жест «назад» выходит из полного экрана: ставим паузу, чтобы человечек не бежал без присмотра.
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { if (!fullOn()) leave(); screenUi(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); SCREEN.install = e; screenUi(); });
addEventListener('appinstalled', () => { SCREEN.install = null; screenUi(); });
$('install').onclick = () => { const p = SCREEN.install; SCREEN.install = null; if (p) quiet(() => p.prompt()); screenUi(); };
screenUi();
