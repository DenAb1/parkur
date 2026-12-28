const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f));
test('значок на телефоне: манифест открывает игру на весь экран, картинки нужного размера', () => {
  const m = JSON.parse(read('app.webmanifest'));
  assert.equal(m.display, 'fullscreen');
  for (const i of m.icons) { const b = read(i.src); assert.equal(b.readUInt32BE(16) + 'x' + b.readUInt32BE(20), i.sizes, i.src); }
});
test('все файлы, на которые ссылается index.html, лежат в репозитории', () => {
  for (const [, f] of String(read('index.html')).matchAll(/(?:src|href)="(?!https?:)([^"]+)"/g)) assert.ok(fs.existsSync(path.join(root, f)), f);
});
