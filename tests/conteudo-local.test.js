const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.style = {}; this.files = []; this.value = ''; this.textContent = ''; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this[name] = value; }
  addEventListener(name, listener) { this.events[name] = listener; }
  set innerHTML(value) { throw new Error('Conteudo importado nao deve ser interpretado como HTML'); }
}
function descendants(element) { return [element, ...element.children.flatMap(descendants)]; }
test('exibe conteudo importado como texto', async () => {
  const html = fs.readFileSync('dist/index.html', 'utf8');
  const match = html.match(/window\.dadosLocaisConfig\s*=\s*(\{[^;]+\});/);
  assert.ok(match); const config = JSON.parse(match[1]);
  const main = new Element('main'), document = { createElement: tag => new Element(tag), querySelector: () => main };
  vm.runInNewContext(fs.readFileSync('dist/dados-locais.js', 'utf8'), { document, window: { dadosLocaisConfig: config } });
  const file = descendants(main).find(item => item.type === 'file');
  const payload = '<img src=x onerror=alert(1)>';
  const values = config.columns.map((col, index) => index === 0 ? payload : col === 'preco' ? '5,99' : col === 'data' ? '2024-01-01' : col === 'uf' ? 'SP' : 'valor');
  const csv = config.columns.join(';') + '\n' + values.join(';');
  file.files = [{ size: csv.length, text: async () => csv }]; await file.events.change();
  assert.ok(descendants(main).some(item => item.tag === 'td' && item.textContent === payload));
});
