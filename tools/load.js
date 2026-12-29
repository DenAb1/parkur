// Собирает файлы игры без экрана, чтобы запускать их в node: для tools/record.js и тестов.
// Игра живёт без сборки, её файлы делят общую область видимости, поэтому здесь они склеиваются в том же порядке, что в index.html.
const fs = require('fs'), path = require('path');
const FILES = ['levels', 'physics', 'gadgets', 'foes', 'bosses', 'demos', 'score', 'camera', 'music'];
module.exports = () => {
  const src = FILES.map(f => fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8')).join('\n');
  const names = [...src.matchAll(/^(?:function|const) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  // второе и следующие имена из строк вида «const A = 1, B = 2»
  const more = ['DT', 'VENT', 'PW', 'PH', 'PLOW', 'BOSS_HP', 'CHAIN_MAX', 'DEMO_INPUTS'];
  return new Function(`'use strict';\n${src}\nreturn { ${[...new Set([...names, ...more])].join(', ')} };`)();
};
