// Captura as cenas da simulação do teste de usabilidade (participante fictício DEMO).
// Uso: node tools/video/capture.js  → gera tools/video/out/scenes.json
// Percorre o app real (modo teste) em viewport de celular, marca o ponto do toque e registra as legendas.
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const launch = require('../browser');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
const PORT = 5176;
const BASE = `http://localhost:${PORT}/`;
fs.mkdirSync(OUT, { recursive: true });

const scenes = [];
let page;

async function shot(meta, target) {
  if (target) {
    const box = await page.locator(target).first().boundingBox();
    if (box) {
      await page.evaluate(({ x, y, w, h }) => {
        const d = document.createElement('div'); d.id = '__tap';
        const cx = x + w / 2, cy = y + h / 2;
        d.style.cssText = `position:fixed;left:${cx - 26}px;top:${cy - 26}px;width:52px;height:52px;border-radius:50%;` +
          'border:4px solid #54DCFC;background:rgba(84,220,252,.28);box-shadow:0 0 0 6px rgba(70,94,255,.25);z-index:9999;pointer-events:none';
        document.body.appendChild(d);
      }, { x: box.x, y: box.y, w: box.width, h: box.height });
    }
  }
  await page.waitForTimeout(150);
  const buf = await page.screenshot();
  await page.evaluate(() => { const d = document.getElementById('__tap'); if (d) d.remove(); });
  scenes.push(Object.assign({ type: 'shot', img: 'data:image/png;base64,' + buf.toString('base64') }, meta));
}
function card(meta) { scenes.push(Object.assign({ type: 'card' }, meta)); }

async function tap(sel, meta) {
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  if (meta) await shot(meta, sel);
  await page.locator(sel).first().click();
  await page.waitForTimeout(350);
}
async function seq(v, comment, meta) {
  await page.waitForSelector('#seq');
  await page.click(`#seq button[data-v="${v}"]`);
  if (comment) await page.fill('#seq-c', comment);
  if (meta) await shot(meta, '#seq-ok');
  await page.click('#seq-ok');
  await page.waitForTimeout(300);
}

(async () => {
  const srv = spawn(process.execPath, [path.join(ROOT, 'tools', 'serve.js'), String(PORT)], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  page = await ctx.newPage();
  page.on('dialog', (d) => d.dismiss());
  try {
    // Etapas (barra inferior do vídeo): 1 Convite · 2 Instruções · 3 Tarefas · 4 Questionário · 5 Enviar
    card({ stage: 0, kind: 'title', title: 'Teste de usabilidade do Wave', body: 'Como funciona o teste autoaplicado, do convite ao WhatsApp.', note: 'Simulação gravada no app real (v1.3) com um participante fictício (DEMO). Nada aqui é resultado de teste.', dur: 6 });
    card({ stage: 1, label: '1 · Convite', title: 'O participante faz sozinho, no celular dele', bullets: ['Pessoas de 18 a 29 anos, de preferência sem conta no BB. Cada uma recebe um código: Danilo convida P1 e P2, Gabriel convida P3 e P4.', 'Você manda pelo WhatsApp a mensagem pronta do roteiro do participante, com o link do código dela (termina em ?teste=1&p=P3).', 'Não há chamada nem moderador: o próprio app conduz cada passo. Leva uns 10 minutos.', 'Nenhum nome real vai para os resultados: só o código.'], dur: 13 });

    await page.goto(BASE + '?teste=1&p=DEMO');
    await page.evaluate(() => { localStorage.clear(); });
    await page.goto(BASE + '?teste=1&p=DEMO#/home');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await shot({ stage: 2, label: '2 · Instruções', title: 'Primeira tela: as instruções', body: 'Ao abrir o link, aparece um resumo de tudo o que a pessoa precisa saber: o que é, quantas tarefas, como usar a faixa do teste, os dados de teste e como enviar no fim.', dur: 10 });
    await page.check('#w-ok');
    await page.locator('#w-go').scrollIntoViewIfNeeded();
    await shot({ stage: 2, label: '2 · Instruções', title: 'Aceite e começar', body: 'Ela marca "Li e concordo em participar" (o aceite substitui o termo assinado) e toca em "Entendi, vamos começar". O código já vem no link.', dur: 9 }, '#w-go');
    await page.click('#w-go');
    await page.waitForTimeout(300);
    await shot({ stage: 2, label: '2 · Instruções', title: 'A faixa do teste', body: 'A faixa azul-noite no topo é do teste, não do app. Ela mostra a tarefa da vez, a dica em amarelo e um único botão principal. O "?" reabre as instruções a qualquer momento.', dur: 10 });

    // ---------- T1 ----------
    await tap('#tb-start', { stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Tarefa 1: achar a oferta e pedir o cartão', body: 'Ela lê a tarefa e toca em "Começar tarefa 1". O cronômetro começa e o app volta ao estado de quem ainda não é cliente.', dur: 9 });
    await tap('[data-go="#/oferta"]', { stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Ela procura a oferta sozinha', body: 'O app registra cada toque e cada tela. Aqui ela foi pelo botão da tela inicial; outras pessoas usam a busca.', dur: 7 });
    await page.locator('#app').evaluate((el) => { el.scrollTop = 260; });
    await page.waitForTimeout(200);
    await shot({ stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Limite e descontos', body: 'A oferta mostra anuidade, limite e descontos. O app anota o tempo até chegar aqui (F1). Para rolar, ela pode arrastar a tela ou a barra azul à direita.', dur: 9 }, '.sbar-thumb');
    await tap('[data-go="#/pedido/1"]');
    await tap('[data-fill]', { stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Botão amarelo: dados de teste', body: 'Ninguém digita dados reais. O botão amarelo preenche um perfil fictício (o Lucas), na mesma cor da dica da faixa.', dur: 8 });
    await tap('form[data-form="p1"] button.btn.primary');
    await tap('form[data-form="p2"] button.btn.primary', { stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Renda já preenchida', body: 'O botão de teste também preenche a ocupação e a renda. Ela só confere e continua.', dur: 7 });
    await page.check('input[name="aceite"]');
    await tap('form[data-form="p3"] button.btn.primary');
    await page.waitForURL(/aprovado/, { timeout: 8000 });
    await page.waitForTimeout(300);
    await tap('#tb-done', { stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Cartão aprovado → "✓ Terminei"', body: 'Quando acha que concluiu, ela toca em "✓ Terminei". Se travar, toca em "Não consegui", e isso também é um resultado útil.', dur: 9 });
    await page.waitForSelector('#seq');
    await page.click('#seq button[data-v="6"]');
    await page.fill('#seq-c', 'DEMO · achei rápido, só fiquei em dúvida no limite');
    await shot({ stage: 3, label: '3 · Tarefas · T1 Oferta e pedido', title: 'Nota de 1 a 7 e comentário', body: 'Depois de cada tarefa: a nota de facilidade (SEQ) e uma pergunta aberta opcional. Sem moderador, esse comentário escrito faz o papel do "pensar em voz alta".', dur: 10 }, '#seq-ok');
    await page.click('#seq-ok');
    await page.waitForTimeout(300);

    // ---------- T2 ----------
    await shot({ stage: 3, label: '3 · Tarefas · T2 Recusa', title: 'A faixa avança sozinha', body: 'Tarefa 2: agora ela pede o cartão para a Bia, uma pessoa fictícia cujo pedido não vai ser aprovado. Nada de ditar dados.', dur: 8 }, '#tb-start');
    await tap('#tb-start');
    await tap('[data-go="#/oferta"]');
    await tap('[data-go="#/pedido/1"]');
    await tap('[data-fill]');
    await page.locator('#app').evaluate((el) => { el.scrollTop = 0; });
    await shot({ stage: 3, label: '3 · Tarefas · T2 Recusa', title: 'O mesmo botão, outra pessoa', body: 'Na tarefa 2, o mesmo botão amarelo preenche os dados da Bia, com o CPF de teste que tem pendência.', dur: 8 }, '#nome');
    await tap('form[data-form="p1"] button.btn.primary');
    await tap('form[data-form="p2"] button.btn.primary');
    await page.check('input[name="aceite"]');
    await tap('form[data-form="p3"] button.btn.primary');
    await page.waitForURL(/recusa/, { timeout: 8000 });
    await page.waitForTimeout(300);
    await shot({ stage: 3, label: '3 · Tarefas · T2 Recusa', title: 'Recusa: por quê e o que fazer', body: 'Ela lê o motivo e os próximos passos. No comentário da tarefa, a pergunta é: "o que a Bia pode fazer agora?". A resposta mostra se a tela foi clara.', dur: 10 });
    await tap('#tb-done');
    await page.waitForSelector('#seq');
    await page.click('#seq button[data-v="5"]');
    await page.fill('#seq-c', 'DEMO · resolver a pendência e pedir de novo em 30 dias');
    await page.click('#seq-ok');
    await page.waitForTimeout(300);

    // ---------- T3 ----------
    await tap('#tb-start', { stage: 3, label: '3 · Tarefas · T3 Descontos', title: 'Tarefas 3 e 4: já com o cartão', body: 'O app prepara sozinho o estado de quem já tem o cartão aprovado. Ela não precisa refazer o pedido.', dur: 8 });
    await tap('.tabbar [data-go="#/cartao"]');
    await page.locator('[data-interest="streaming"]').scrollIntoViewIfNeeded();
    await tap('[data-interest="streaming"]', { stage: 3, label: '3 · Tarefas · T3 Descontos', title: '"Tenho interesse"', body: 'Ela encontra os descontos e toca em "Tenho interesse" no que mais usaria. Na vida real, esse toque mede a demanda antes de fechar parcerias.', dur: 9 });
    await tap('#tb-done');
    await page.waitForSelector('#seq');
    await page.click('#seq button[data-v="6"]');
    await page.click('#seq-ok');
    await page.waitForTimeout(300);

    // ---------- T4 ----------
    await tap('#tb-start');
    await tap('.tabbar [data-go="#/trilha"]', { stage: 3, label: '3 · Tarefas · T4 Trilha', title: 'Trilha de evolução', body: 'Ela descobre o que faz o limite crescer e depois pede para baixar o limite para R$ 500.', dur: 8 });
    await page.locator('[data-go="#/limite-menor"]').scrollIntoViewIfNeeded();
    await tap('[data-go="#/limite-menor"]');
    await tap('[data-pick="500"]');
    await tap('form[data-form="lower"] button.btn.primary');
    await page.waitForTimeout(400);
    await page.locator('.notice.ok').scrollIntoViewIfNeeded();
    await tap('#tb-done', { stage: 3, label: '3 · Tarefas · T4 Trilha', title: 'Limite alterado → "✓ Terminei"', body: 'Última tarefa concluída. Depois da nota, o app passa sozinho para o questionário final.', dur: 8 });
    await page.waitForSelector('#seq');
    await page.click('#seq button[data-v="6"]');
    await page.click('#seq-ok');
    await page.waitForTimeout(400);

    // ---------- Questionário ----------
    await shot({ stage: 4, label: '4 · Questionário final', title: '"Falta só o questionário final"', body: 'O aviso abre sozinho e explica o que vem: 10 frases sobre o app, de 1 a 5, e 6 perguntas rápidas. Leva uns 3 minutos.', dur: 9 }, '#si-go');
    await page.click('#si-go');
    await page.waitForTimeout(300);
    const ans = [4, 2, 4, 1, 4, 2, 5, 2, 4, 2];
    for (let i = 0; i < 10; i++) await page.click(`[data-q="s${i}"] button[data-v="${ans[i]}"]`);
    await page.locator('#si-3').scrollIntoViewIfNeeded();
    await shot({ stage: 4, label: '4 · Questionário final', title: 'SUS: 10 frases, de 1 a 5', body: 'Cada frase respondida ganha um ✓. O botão de salvar mostra quantas faltam, então ninguém termina sem querer pela metade.', dur: 9 });
    await page.click('[data-q="nps"] button[data-v="8"]');
    await page.click('[data-q="bb"] button[data-v="nao"]');
    await page.fill('#q-idade', '24');
    await page.fill('#q-banco', 'banco digital');
    await page.locator('#sus-ok').scrollIntoViewIfNeeded();
    await shot({ stage: 4, label: '4 · Questionário final', title: 'Recomendação, 2 perguntas e o perfil', body: 'Nota de 0 a 10, o que faria trocar de cartão e o que faria desistir. No fim, 3 perguntas sobre a pessoa: conta no BB, idade e banco do cartão principal.', dur: 10 }, '#sus-ok');
    await page.click('#sus-ok');
    await page.waitForTimeout(400);

    // ---------- Envio ----------
    await shot({ stage: 5, label: '5 · Enviar', title: 'Obrigado! Falta só 1 passo', body: 'O botão verde abre o WhatsApp com os resultados já escritos. A pessoa escolhe a conversa de quem convidou e envia. Se não abrir, ela toca em Copiar e cola.', dur: 11 }, '#th-send');
    const msg = await page.evaluate(() => {
      const rows = JSON.parse(localStorage.getItem('pc_test_results') || '[]');
      return rows;
    });
    scenes.push({ type: 'table', stage: 5, label: '5 · Enviar', title: 'O que chega no WhatsApp', rows: msg, note: 'Os tempos e toques desta simulação são de um robô, por isso são irreais. Com pessoas, espere de 30 a 120 s por tarefa.', dur: 13 });
    card({ stage: 5, label: '5 · Enviar', title: 'Quem convidou recebe e repassa', bullets: ['A mensagem começa com "Teste Wave · P3" e um resumo. Depois vem a parte "dados", que é o CSV completo.', 'Repasse a mensagem ao Danilo no mesmo dia. Ele guarda em pesquisa/brutos/, fora do repositório público.', 'Nada sai do celular antes de a pessoa tocar em Enviar. Os dados são apagados até 31/12/2026 (LGPD).', 'Dúvidas sobre como fazer a tarefa não são respondidas: "faz do jeito que você acha; se não conseguir, toque em Não consegui".'], dur: 15 });
    card({ stage: 5, label: 'Depois', title: 'Dos dados ao v2', bullets: ['O Danilo consolida: sucesso, tempo, toques e telas por tarefa, notas, SUS, recomendação e os comentários.', 'Os problemas viram ajustes no protótipo v2, com prints de antes e depois.'], dur: 9 });
    card({ stage: 5, kind: 'end', title: 'Pronto para enviar os convites', body: 'Danilo: P1 e P2 · Gabriel: P3 e P4', note: 'Mensagem pronta e respostas para dúvidas no Kit do teste (PDF).', dur: 7 });
  } finally {
    fs.writeFileSync(path.join(OUT, 'scenes.json'), JSON.stringify(scenes));
    console.log('cenas:', scenes.length, 'duração (s):', scenes.reduce((s, x) => s + (x.dur || 0), 0));
    await browser.close(); srv.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
