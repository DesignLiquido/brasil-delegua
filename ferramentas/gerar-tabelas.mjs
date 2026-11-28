// Gera fontes/tabelas.delegua a partir das tabelas internas do
// @brazilian-utils/brazilian-utils 2.3.0 (municípios, estados, naturezas jurídicas,
// feriados e DDDs).
//
// Uso: node ferramentas/gerar-tabelas.mjs [caminho do dist/brazilian-utils.js]
// (padrão: o do delegua-brasil, numa pasta vizinha).
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const aqui = path.dirname(url.fileURLToPath(import.meta.url));
const pacote = process.argv[2] ?? path.join(aqui, '../../delegua-brasil/node_modules/@brazilian-utils/brazilian-utils/dist/brazilian-utils.js');
let codigo = fs.readFileSync(pacote, 'utf8');
codigo = codigo.replace(/\nexport \{[^]*$/, '\nexport { L, R, E, nt, rt, O };\n');
const temporario = path.join(aqui, 'bu-interno.mjs');
fs.writeFileSync(temporario, codigo);
const { L, R, E, nt, rt, O } = await import(url.pathToFileURL(temporario).href);

const t = (s) => JSON.stringify(s);
const linhas = [];
linhas.push('// Tabelas do pacote `brasil`: municípios, estados, naturezas jurídicas, feriados e DDDs.');
linhas.push('// Gerado a partir do @brazilian-utils/brazilian-utils 2.3.0 (o mesmo do delegua-brasil);');
linhas.push('// não edite à mão.');
linhas.push('');
linhas.push('// Municípios de cada estado, separados por ".".');
linhas.push('var municipiosPorEstado = {');
const ufs = Object.keys(L);
ufs.forEach((uf, i) => {
    for (const nome of L[uf]) if (nome.includes('.')) throw new Error('Município com ponto: ' + nome);
    linhas.push(`    ${t(uf)}: ${t(L[uf].join('.'))}${i < ufs.length - 1 ? ',' : ''}`);
});
linhas.push('}');
linhas.push('');
linhas.push('var estados = [');
R.forEach((e, i) => linhas.push(`    { "codigo": ${t(e.code)}, "nome": ${t(e.name)} }${i < R.length - 1 ? ',' : ''}`));
linhas.push(']');
linhas.push('');
linhas.push('var naturezasJuridicas = {');
const codigos = Object.keys(E);
codigos.forEach((c, i) => linhas.push(`    ${t(c)}: ${t(E[c])}${i < codigos.length - 1 ? ',' : ''}`));
linhas.push('}');
linhas.push('');
linhas.push('var feriadosNacionais = [');
const nacionais = Object.entries(nt);
nacionais.forEach(([nome, { day, month }], i) => linhas.push(`    { "nome": ${t(nome)}, "dia": ${day}, "mes": ${month} }${i < nacionais.length - 1 ? ',' : ''}`));
linhas.push(']');
linhas.push('');
linhas.push('var feriadosEstaduais = {');
const ufsFeriados = Object.keys(rt);
ufsFeriados.forEach((uf, i) => {
    const itens = rt[uf].map(({ name, day, month }) => `{ "nome": ${t(name)}, "dia": ${day}, "mes": ${month} }`).join(', ');
    linhas.push(`    ${t(uf)}: [${itens}]${i < ufsFeriados.length - 1 ? ',' : ''}`);
});
linhas.push('}');
linhas.push('');
linhas.push('// DDDs válidos.');
linhas.push(`var ddds = [${O.join(', ')}]`);
linhas.push('');

fs.writeFileSync(path.join(aqui, '../fontes/tabelas.delegua'), linhas.join('\n'));
fs.unlinkSync(temporario);
console.log('ufs', ufs.length, 'municipios', ufs.reduce((s, u) => s + L[u].length, 0), 'naturezas', codigos.length, 'estados', R.length, 'ddds', O.length);
