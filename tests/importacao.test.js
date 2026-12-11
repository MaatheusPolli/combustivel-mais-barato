const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element {
  constructor() { this.children = []; this.events = {}; this.style = {}; this.files = []; this.value = ''; this.textContent = ''; }
  append(...elements) { this.children.push(...elements); }
  replaceChildren(...elements) { this.children = elements; }
  setAttribute() {}
  addEventListener(name, listener) { this.events[name] = listener; }
}
function setup() {
  const main = new Element();
  const document = { createElement: () => new Element(), querySelector: () => main };
  const dadosLocaisConfig = { title: 'Preços', columns: ['municipio', 'combustivel', 'posto', 'preco', 'data', 'uf'] };
  vm.runInNewContext(fs.readFileSync('dist/dados-locais.js', 'utf8'), { document, window: { dadosLocaisConfig }, Date });
  const section = main.children[0];
  return { file: section.children[2].children[0], uf: section.children[3].children[0], filter: section.children[4].children[0], status: section.children[5], summary: section.children[6], table: section.children[7] };
}
async function load(ui, text) { ui.file.files = [{ size: text.length, text: async () => text }]; await ui.file.events.change(); }

test('importa histórico, ordena datas e filtra registros', async () => {
  const ui = setup();
  await load(ui, 'municipio;combustivel;posto;preco;data;uf\nRecife;Gasolina;A;5,99;2024-01-01;PE\nRecife;Gasolina;B;5,49;2024-02-01;PE\nOlinda;Etanol;C;4,00;2024-03-01;PE');
  assert.match(ui.summary.textContent, /Refine o filtro/);
  ui.filter.value = 'Recife'; ui.filter.events.input();
  assert.match(ui.status.textContent, /2 de 3/);
  assert.match(ui.summary.textContent, /5,49/);
  const rows = ui.table.children[0].children[1].children;
  assert.equal(rows[0].children[2].textContent, 'B');
  assert.equal(rows[1].children[2].textContent, 'A');
});
test('rejeita data inválida e não mantém resultados anteriores', async () => {
  const ui = setup();
  await load(ui, 'municipio;combustivel;posto;preco;data;uf\nRecife;Gasolina;A;5,99;2024-01-01;PE');
  await load(ui, 'municipio;combustivel;posto;preco;data;uf\nRecife;Gasolina;A;5,99;2024-02-30;PE');
  assert.match(ui.status.textContent, /Não foi possível importar/);
  assert.equal(ui.table.children.length, 0);
  assert.equal(ui.summary.textContent, '');
});
test('não compara preços sem cidade, combustível ou posto', async () => {
  const ui = setup();
  await load(ui, 'municipio;combustivel;posto;preco;data;uf\n;Gasolina;A;5,99;2024-01-01;PE');
  assert.match(ui.status.textContent, /Informe município, combustível e posto/);
  assert.equal(ui.table.children.length, 0);
});
test('encontra municípios mesmo quando a busca não tem acentos', async () => {
  const ui = setup();
  await load(ui, 'municipio;combustivel;posto;preco;data;uf\nSão Paulo;Gasolina;A;5,99;2024-01-01;SP');
  ui.filter.value = 'sao paulo'; ui.filter.events.input();
  assert.match(ui.status.textContent, /1 de 1/);
});
test('distingue municípios homônimos por UF e preserva importação antiga', async () => {
  const ui = setup();
  await load(ui, 'municipio;combustivel;posto;preco;data;uf\nBom Jesus;Gasolina;A;5,99;2024-01-01;PI\nBom Jesus;Gasolina;B;4,99;2024-01-01;RS');
  assert.match(ui.summary.textContent, /Refine o filtro/);
  ui.uf.value = 'PI'; ui.uf.events.input();
  assert.match(ui.summary.textContent, /5,99/);
  ui.uf.value = '';
  await load(ui, 'municipio;combustivel;posto;preco;data\nBom Jesus;Gasolina;A;5,99;2024-01-01');
  assert.match(ui.status.textContent, /1 de 1/);
  assert.match(ui.summary.textContent, /Inclua a UF/);
});
