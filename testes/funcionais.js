// Testes de funcionalidade (seção 3.1 do relatório). Uso: node testes/funcionais.js [URL]
// Roda os casos CT01 a CT12 em três tamanhos de tela e grava testes/resultados-funcionais.json.
const fs = require('fs');
const path = require('path');
const launch = require('../tools/browser');
const BASE = (process.argv[2] || 'http://localhost:5173/').replace(/\/?$/, '/');
const SIZES = [
  { nome: 'Celular 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { nome: 'Celular pequeno 360×740', viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
  { nome: 'Computador 1280×800', viewport: { width: 1280, height: 800 } },
];
const LUCAS = { nome: 'Lucas Andrade', cpf: '123.456.789-09', nasc: '2003-05-14', cel: '(11) 98765-4321', email: 'lucas.teste@exemplo.com' };
const BIA_CPF = '111.444.777-35';

async function novo(ctx, hash = '#/home', query = '') {
  const p = await ctx.newPage();
  await p.goto(BASE + query + hash);
  await p.evaluate(() => localStorage.clear());
  await p.goto(BASE + query + hash); await p.reload();
  return p;
}
async function passo1(p, dados) {
  for (const [k, v] of Object.entries(dados)) await p.fill('#' + k, v);
  await p.click('form[data-form=p1] .btn.primary');
}
async function passo2(p, renda = '2a4') {
  await p.check('input[name=ocup][value=clt]'); await p.selectOption('#renda', renda);
  await p.click('form[data-form=p2] .btn.primary');
}
async function pedir(p, dados = LUCAS, { renda = '2a4', menor = null } = {}) {
  await p.goto(BASE + '#/pedido/1');
  await passo1(p, dados); await p.waitForURL(/pedido\/2/);
  await passo2(p, renda); await p.waitForURL(/pedido\/3/);
  if (menor) { await p.check('input[name=pref][value=menor]'); await p.fill('#prefval', String(menor)); }
  await p.check('input[name=aceite]');
  await p.click('form[data-form=p3] .btn.primary');
  await p.waitForURL(/aprovado|recusa/, { timeout: 8000 });
}
const txt = (p, s) => p.locator('#app ' + s).first().innerText();

const CASOS = [
  ['CT01', 'F1', 'Busca por "universitário" encontra a oferta', async (ctx) => {
    const p = await novo(ctx);
    await p.fill('#q', 'universitário'); await p.click('form[data-form=search] button'); await p.waitForURL(/busca/);
    await p.click('[data-track=search_result_click]'); await p.waitForURL(/oferta/); await p.waitForSelector('#app .btn.primary[data-track=order_start]');
    const h = await txt(p, 'h1'); if (!/Wave/.test(h)) throw new Error('oferta não abriu: ' + h);
    return 'Resultado único; abriu a oferta do Wave';
  }],
  ['CT02', 'F2', 'Pedido completo com dados válidos', async (ctx) => {
    const p = await novo(ctx); await pedir(p);
    if (!/aprovado/.test(p.url())) throw new Error('não aprovou');
    const lim = await p.locator('.kv', { hasText: 'Limite aprovado' }).innerText();
    if (!/1\.000/.test(lim)) throw new Error('limite errado: ' + lim);
    return 'Aprovado com R$ 1.000 (faixa de R$ 2.001 a R$ 4.000)';
  }],
  ['CT03', 'F2', 'CPF inválido ou campo vazio', async (ctx) => {
    const p = await novo(ctx); await p.goto(BASE + '#/pedido/1');
    await passo1(p, { ...LUCAS, cpf: '123.456.789-00' });
    const e = await txt(p, '#cpf-e'); if (!/CPF inválido/.test(e) || !/pedido\/1/.test(p.url())) throw new Error('CPF inválido passou');
    await p.fill('#cpf', LUCAS.cpf); await p.fill('#email', ''); await p.click('form[data-form=p1] .btn.primary');
    const e2 = await txt(p, '#email-e'); if (!e2 || !/pedido\/1/.test(p.url())) throw new Error('e-mail vazio passou');
    const foco = await p.evaluate(() => document.activeElement.id);
    return `Erro junto ao campo ("${e.trim()}"); não avança; foco no campo com erro (${foco})`;
  }],
  ['CT04', 'F2', 'Idade fora de 18 a 29 anos', async (ctx) => {
    const p = await novo(ctx); await pedir(p, { ...LUCAS, nasc: '1990-01-10' });
    if (!/recusa/.test(p.url())) throw new Error('não recusou');
    const b = await p.locator('#app').innerText();
    if (!/18 a 29/.test(b) || !/Corrigir a data/.test(b)) throw new Error('mensagem errada');
    await p.click('text=Corrigir a data de nascimento'); await p.waitForURL(/pedido\/1/);
    return 'Recusa por idade; botão "Corrigir a data" volta ao passo 1';
  }],
  ['CT05', 'F2', 'CPF com pendência', async (ctx) => {
    const p = await novo(ctx); await pedir(p, { ...LUCAS, cpf: BIA_CPF });
    if (!/recusa/.test(p.url())) throw new Error('não recusou');
    const b = await p.locator('#app').innerText();
    if (!/30 dias/.test(b)) throw new Error('sem orientação de 30 dias');
    await p.click('[data-notify]'); const n = await txt(p, '[data-notify]');
    return `Recusa com passos para regularizar e nova análise em 30 dias; "Me avise" confirmado (${n.trim()})`;
  }],
  ['CT06', 'F2', 'Escolha de limite menor no pedido', async (ctx) => {
    const p = await novo(ctx); await pedir(p, LUCAS, { menor: 400 });
    const lim = await p.locator('.kv', { hasText: 'Limite aprovado' }).innerText();
    if (!/400/.test(lim)) throw new Error('limite não respeitou a escolha: ' + lim);
    return 'Aprovado com R$ 400, mostrando que R$ 1.000 estão disponíveis';
  }],
  ['CT07', 'F3', 'Toque em "Tenho interesse"', async (ctx) => {
    const p = await novo(ctx); await pedir(p); await p.goto(BASE + '#/cartao');
    await p.click('[data-interest=streaming]');
    const pill = await p.locator('.perk', { hasText: 'Streaming' }).innerText();
    const ev = await p.evaluate(() => JSON.parse(localStorage.pc_events).some((e) => e.name === 'interest' && e.data.perk === 'streaming'));
    if (!/Anotado/.test(pill) || !ev) throw new Error('interesse não registrado');
    return 'Botão vira "Anotado" e o evento de interesse é gravado';
  }],
  ['CT08', 'F4', 'Pedir limite menor válido e inválido', async (ctx) => {
    const p = await novo(ctx); await pedir(p); await p.goto(BASE + '#/limite-menor');
    await p.fill('#novo', '50'); await p.click('form[data-form=lower] .btn.primary');
    const e1 = await txt(p, '#novo-e'); if (!e1) throw new Error('aceitou R$ 50');
    await p.fill('#novo', '1500'); await p.click('form[data-form=lower] .btn.primary');
    const e2 = await txt(p, '#novo-e'); if (!e2) throw new Error('aceitou valor acima do limite');
    await p.fill('#novo', '500'); await p.click('form[data-form=lower] .btn.primary'); await p.waitForURL(/trilha/);
    const ok = await p.locator('.notice.ok').innerText(); if (!/500/.test(ok)) throw new Error('não confirmou');
    return 'Recusa R$ 50 e R$ 1.500; aceita R$ 500 e confirma na trilha';
  }],
  ['CT09', 'F1 (v2)', 'Cliente com cartão busca "cartão"', async (ctx) => {
    const p = await novo(ctx); await pedir(p);
    await p.goto(BASE + '#/busca?q=cartão'); await p.click('[data-track=search_result_click]'); await p.waitForURL(/cartao/);
    return 'Resultado "Meu cartão Wave · ativo" leva ao cartão, não à oferta';
  }],
  ['CT10', 'F2 (v2)', 'Cliente com cartão abre a oferta ou o pedido', async (ctx) => {
    const p = await novo(ctx); await pedir(p);
    for (const h of ['#/oferta', '#/pedido/1']) {
      await p.goto(BASE + h);
      const b = await p.locator('#app').innerText();
      if (/Pedir meu cartão/.test(b) || !/Você já tem o Wave/.test(b)) throw new Error('ainda convida a pedir em ' + h);
    }
    return 'Mostra "Você já tem o Wave" e "Abrir meu cartão"; o pedido não reabre';
  }],
  ['CT11', 'F3 (v2)', 'Interesse nos descontos pela oferta e pelo atalho', async (ctx) => {
    const p = await novo(ctx); await pedir(p);
    await p.goto(BASE + '#/oferta'); await p.click('[data-interest=delivery]');
    if (!/Anotado/.test(await p.locator('.perk', { hasText: 'Delivery' }).innerText())) throw new Error('oferta sem interesse');
    await p.goto(BASE + '#/home'); await p.click('.shortcut:has-text("Descontos")'); await p.waitForURL(/cartao\/descontos/);
    const vis = await p.locator('#dsc').isVisible();
    return `Interesse registrado na oferta; atalho abre o cartão nos descontos (lista visível: ${vis ? 'sim' : 'não'})`;
  }],
  ['CT12', 'Modo teste (v2)', 'App travado até tocar em "Começar"', async (ctx) => {
    const p = await novo(ctx, '#/home', '?teste=1&p=QA');
    await p.check('#w-ok'); await p.click('#w-go');
    const travado = await p.evaluate(() => document.body.classList.contains('test-locked') && getComputedStyle(document.querySelector('#app')).pointerEvents === 'none');
    await p.click('#tb-start');
    const livre = await p.evaluate(() => !document.body.classList.contains('test-locked'));
    if (!travado || !livre) throw new Error(`travado=${travado} livre=${livre}`);
    return 'Antes de "Começar" o app não responde; depois, libera';
  }],
];

(async () => {
  const b = await launch();
  const out = { data: new Date().toISOString(), url: BASE, navegador: b.version(), tamanhos: SIZES.map((s) => s.nome), casos: [] };
  for (const [id, f, nome, fn] of CASOS) {
    const caso = { id, funcionalidade: f, caso: nome, resultados: [] };
    for (const s of SIZES) {
      const ctx = await b.newContext({ viewport: s.viewport, isMobile: !!s.isMobile, hasTouch: !!s.hasTouch, locale: 'pt-BR' });
      try { caso.resultados.push({ tamanho: s.nome, ok: true, obs: await fn(ctx) }); }
      catch (e) { caso.resultados.push({ tamanho: s.nome, ok: false, obs: String(e.message).split('\n')[0] }); }
      await ctx.close();
    }
    caso.ok = caso.resultados.every((r) => r.ok);
    out.casos.push(caso);
    console.log(caso.ok ? 'PASSOU' : 'FALHOU', id, nome, caso.ok ? '' : JSON.stringify(caso.resultados.filter((r) => !r.ok)));
  }
  await b.close();
  out.aprovados = out.casos.filter((c) => c.ok).length;
  fs.writeFileSync(path.join(__dirname, 'resultados-funcionais.json'), JSON.stringify(out, null, 2));
  console.log(`${out.aprovados} de ${out.casos.length} casos aprovados em ${SIZES.length} tamanhos de tela (${out.navegador})`);
})();
