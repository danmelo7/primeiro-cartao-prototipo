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
    // ---------- abertura ----------
    card({ stage: 0, kind: 'title', title: 'Teste de usabilidade do Wave', body: 'Como funciona, do convite ao CSV.', note: 'Simulação gravada no app real com um participante fictício (DEMO). Nada aqui é resultado de teste.' , dur: 6 });
    card({ stage: 1, label: '1 · Antes do teste', title: 'Convite e termo', bullets: ['Envie o termo de consentimento por WhatsApp ou e-mail e receba o "aceito".', 'Só participam pessoas de 18 a 29 anos, de preferência sem conta no BB.', 'Defina o código da pessoa: Danilo fica com P1 e P2, Gabriel com P3 e P4.', 'Nenhum nome real vai para a ficha nem para o CSV.'], dur: 11 });
    card({ stage: 2, label: '2 · Chamada', title: 'Videochamada com a tela do celular', bullets: ['Meet, Teams ou vídeo do WhatsApp, com o participante compartilhando a tela do celular.', 'Grave só se ele autorizou no termo. Outra opção: o gravador de tela do próprio celular.', 'Ele abre o link do teste, que termina em ?teste=1.'], dur: 10 });

    await page.goto(BASE + '?teste=1');
    await page.evaluate(() => { localStorage.clear(); });
    await page.goto(BASE + '?teste=1#/home');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await shot({ stage: 2, label: '2 · Chamada', title: 'A barra do modo teste', body: 'Com ?teste=1, aparece no topo uma barra escura. Ela não faz parte do app: é a ferramenta do teste. Mede o tempo e os toques e guarda os resultados no próprio celular.', dur: 8 });
    await page.fill('#tb-p', 'DEMO');
    await page.dispatchEvent('#tb-p', 'change');
    await shot({ stage: 2, label: '2 · Chamada', title: 'Digite o código do participante', body: 'O participante digita o código que você informar (P3, P4…). Aqui usamos DEMO. É esse código que identifica a pessoa nos resultados.', dur: 7 }, '#tb-p');

    card({ stage: 3, label: '3 · Abertura', title: 'Leia a abertura em voz alta', quote: '"Estamos testando o app, não você: não existe resposta errada. Pense em voz alta. Eu não vou poder ajudar durante as tarefas, mas no fim respondo tudo."', bullets: ['Anote o perfil na ficha: idade, se estuda ou trabalha, se tem conta no BB e qual é o cartão principal.'], dur: 11 });

    // ---------- T1 ----------
    await tap('#tb-start', { stage: 4, label: '4 · Tarefas · T1 Oferta', title: 'Iniciar a tarefa', body: 'A barra já mostra a tarefa da vez (T1). O participante toca em "Iniciar tarefa": o cronômetro começa e o app volta ao estado inicial certo.', dur: 7 });
    await shot({ stage: 4, label: '4 · Tarefas · T1 Oferta', title: 'Leia o enunciado em voz alta', body: 'O enunciado aparece na faixa azul-clara. Depois de ler, fique em silêncio: o que importa é o que a pessoa faz sozinha.', dur: 8 }, '#tb-text');
    await tap('[data-go="#/oferta"]', { stage: 4, label: '4 · Tarefas · T1 Oferta', title: 'O participante procura a oferta', body: 'Ele pensa em voz alta enquanto navega. Você observa onde ele hesita, o que procura e o que não encontra, e anota na ficha.', dur: 7 });
    await shot({ stage: 4, label: '4 · Tarefas · T1 Oferta', title: 'Objetivo atingido', body: 'Ao abrir a oferta, o app registra sozinho o sucesso, o tempo, os toques e as telas até aqui. Peça que ele diga em voz alta o limite e um benefício.', dur: 8 });
    await tap('#tb-done', { stage: 4, label: '4 · Tarefas · T1 Oferta', title: '"Terminei"', body: 'Quando ele disser que terminou, ele toca em "Terminei". Se travar por mais de 1 minuto, pergunte "o que você faria se estivesse sozinho?". Se continuar travado, ele toca em "Desisti".', dur: 9 });
    await seq(6, 'DEMO · achou a oferta pelo botão da tela inicial', { stage: 4, label: '4 · Tarefas · T1 Oferta', title: 'Nota de 1 a 7 (SEQ)', body: 'Ele dá a nota de facilidade. No comentário, você registra a observação principal. Depois de "Salvar", faça a pergunta pós-tarefa do kit e anote a resposta na ficha.', dur: 10 });

    // ---------- T2 ----------
    await tap('#tb-start', { stage: 4, label: '4 · Tarefas · T2 Pedido', title: 'Próxima tarefa: T2', body: 'Depois de salvar, a barra passa sozinha para a próxima tarefa. É o mesmo ciclo: Iniciar → ler → observar → Terminei → nota.', dur: 7 });
    await tap('[data-go="#/oferta"]');
    await tap('[data-go="#/pedido/1"]', { stage: 4, label: '4 · Tarefas · T2 Pedido', title: 'Pedir o cartão', body: 'Na T2, ele faz o pedido completo em 3 passos, sem abrir conta.', dur: 6 });
    await tap('[data-fill="A"]', { stage: 4, label: '4 · Tarefas · T2 Pedido', title: 'Dados de teste, nunca dados reais', body: 'O participante toca em "Preencher com dados de teste" (perfil A, fictício). O protótipo não deve receber dados reais.', dur: 8 });
    await tap('form[data-form="p1"] button.btn.primary');
    await page.check('input[name="ocup"][value="clt"]');
    await page.selectOption('#renda', '2a4');
    await shot({ stage: 4, label: '4 · Tarefas · T2 Pedido', title: 'Passo 2: renda', body: 'Ele escolhe a ocupação e a faixa de renda. Observe se alguma palavra gera dúvida (por exemplo, "renda informal").', dur: 7 });
    await tap('form[data-form="p2"] button.btn.primary');
    await page.check('input[name="aceite"]');
    await tap('form[data-form="p3"] button.btn.primary', { stage: 4, label: '4 · Tarefas · T2 Pedido', title: 'Passo 3: revisar e enviar', body: 'Ele revisa, aceita o contrato e envia. A análise é simulada e leva menos de 2 segundos.', dur: 7 });
    await page.waitForURL(/aprovado/, { timeout: 8000 });
    await page.waitForTimeout(300);
    await shot({ stage: 4, label: '4 · Tarefas · T2 Pedido', title: 'Cartão aprovado', body: 'Objetivo da T2 atingido: o cartão virtual está liberado. Terminei → nota → pergunta pós-tarefa.', dur: 7 });
    await tap('#tb-done');
    await seq(5, 'DEMO', null);

    // ---------- T3 ----------
    await tap('#tb-start');
    await shot({ stage: 4, label: '4 · Tarefas · T3 Recusa', title: 'T3: você dita os dados', body: 'Na T3, o pedido será recusado de propósito. Dite os dados do perfil B, que também aparecem entre colchetes na faixa: Bia Santos, CPF 111.444.777-35…', dur: 9 }, '#tb-text');
    await tap('[data-go="#/oferta"]');
    await tap('[data-go="#/pedido/1"]');
    await page.fill('#nome', 'Bia Santos');
    await page.fill('#cpf', '111.444.777-35');
    await page.fill('#nasc', '2004-09-02');
    await page.fill('#cel', '(21) 99876-5432');
    await page.fill('#email', 'bia.teste@exemplo.com');
    await shot({ stage: 4, label: '4 · Tarefas · T3 Recusa', title: 'Ele digita o que você dita', body: 'Repare se ele tem dificuldade com as máscaras de CPF e celular ou com o campo de data.', dur: 7 });
    await tap('form[data-form="p1"] button.btn.primary');
    await page.check('input[name="ocup"][value="estudante"]');
    await page.selectOption('#renda', 'ate1');
    await tap('form[data-form="p2"] button.btn.primary');
    await page.check('input[name="aceite"]');
    await tap('form[data-form="p3"] button.btn.primary');
    await page.waitForURL(/recusa/, { timeout: 8000 });
    await page.waitForTimeout(300);
    await shot({ stage: 4, label: '4 · Tarefas · T3 Recusa', title: 'Recusa: o que fazer agora?', body: 'Peça que ele explique o que faria em seguida. Observe a reação: a tela deixa claro o motivo e o próximo passo? Anote como ele se sentiu.', dur: 9 });
    await tap('#tb-done');
    await seq(5, 'DEMO', null);

    // ---------- T4 ----------
    await tap('#tb-start', { stage: 4, label: '4 · Tarefas · T4 Benefício', title: 'T4 e T5 começam com o cartão aprovado', body: 'O próprio app prepara esse estado ao iniciar. Não é preciso refazer o pedido.', dur: 7 });
    await tap('.tabbar [data-go="#/cartao"]');
    await tap('[data-interest="streaming"]', { stage: 4, label: '4 · Tarefas · T4 Benefício', title: 'Mostrar interesse num desconto', body: 'Ele encontra os descontos na central do cartão e toca em "Tenho interesse" no que mais usaria. Na vida real, esse clique mede a demanda por parceiro.', dur: 9 });
    await shot({ stage: 4, label: '4 · Tarefas · T4 Benefício', title: '"Anotado"', body: 'Objetivo da T4 atingido. Pergunte: esses descontos fariam você usar este cartão como principal? Qual faltou?', dur: 7 });
    await tap('#tb-done');
    await seq(6, 'DEMO', null);

    // ---------- T5 ----------
    await tap('#tb-start');
    await tap('.tabbar [data-go="#/trilha"]', { stage: 4, label: '4 · Tarefas · T5 Trilha', title: 'T5: trilha de evolução', body: 'Ele descobre o que faz o limite crescer e depois pede para baixar o limite para R$ 500.', dur: 7 });
    await tap('[data-go="#/limite-menor"]');
    await tap('[data-pick="500"]', { stage: 4, label: '4 · Tarefas · T5 Trilha', title: 'Escolher R$ 500', body: 'Ele escolhe o valor e confirma.', dur: 6 });
    await tap('form[data-form="lower"] button.btn.primary');
    await page.waitForTimeout(400);
    await page.locator('.notice.ok').scrollIntoViewIfNeeded();
    await shot({ stage: 4, label: '4 · Tarefas · T5 Trilha', title: 'Limite alterado', body: 'Objetivo da T5 atingido. Terminei → nota → pergunta pós-tarefa. As 5 tarefas estão registradas.', dur: 8 });
    await tap('#tb-done');
    await seq(6, 'DEMO', null);

    // ---------- SUS ----------
    await tap('#tb-sus', { stage: 5, label: '5 · Fechamento', title: 'Questionário SUS', body: 'Ao fim das 5 tarefas, ele toca em "SUS" e responde 10 afirmações de 1 a 5.', dur: 7 });
    const ans = [4, 2, 4, 1, 4, 2, 5, 2, 4, 2];
    for (let i = 0; i < 10; i++) await page.click(`.scale.five[data-i="${i}"] button[data-v="${ans[i]}"]`);
    await page.locator('#sus-ok').scrollIntoViewIfNeeded();
    await shot({ stage: 5, label: '5 · Fechamento', title: '10 respostas → nota de 0 a 100', body: 'Ele toca em "Salvar" e o app calcula a nota SUS. Depois, faça as 3 perguntas finais: recomendação de 0 a 10, o que faria trocar de cartão e o que faria desistir.', dur: 10 }, '#sus-ok');
    await page.click('#sus-ok');
    await page.waitForTimeout(300);
    await shot({ stage: 5, label: '5 · Fechamento', title: 'SUS salvo', body: 'A barra mostra quantos registros já existem: 5 tarefas + 1 SUS = 6 linhas.', dur: 6 }, '#tb-count');

    // ---------- CSV ----------
    await shot({ stage: 6, label: '6 · Guardar e enviar', title: 'Exportar CSV', body: 'Ele toca em "Exportar CSV" e o arquivo baixa no celular, já com o nome certo (teste-usabilidade-P3-data.csv). Se o download falhar, ele usa "Copiar" e cola o texto no WhatsApp.', dur: 10 }, '#tb-csv');
    const rows = await page.evaluate(() => JSON.parse(localStorage.getItem('pc_test_results') || '[]'));
    scenes.push({ type: 'table', stage: 6, label: '6 · Guardar e enviar', title: 'O que vai no CSV', rows, note: 'Os tempos e toques desta simulação são de um robô, por isso são irreais. Com pessoas, espere de 30 a 120 s por tarefa.', dur: 13 });
    card({ stage: 6, label: '6 · Guardar e enviar', title: 'Onde cada informação fica', bullets: ['CSV: no celular do participante até exportar. Nada vai para servidor.', 'Ficha de observação: com o moderador (Word, papel ou foto legível).', 'Gravação, se autorizada: com o moderador. Envie o link.', 'Envie CSV, ficha e gravação ao Danilo no mesmo dia. Ele guarda em pesquisa/brutos/, fora do repositório público.', 'Apague os arquivos do seu aparelho depois do envio. Tudo é apagado até 31/12/2026 (LGPD).'], dur: 15 });
    card({ stage: 6, label: 'Depois', title: 'Dos dados ao v2', bullets: ['O Danilo consolida: taxa de sucesso, tempo, toques e telas por tarefa, SEQ médio, SUS e problemas por severidade.', 'Os problemas viram ajustes no protótipo v2, com prints de antes e depois.', 'Trechos gravados (só tela e áudio) podem entrar no vídeo da entrega.'], dur: 11 });
    card({ stage: 6, kind: 'end', title: 'Pronto para o fim de semana', body: 'Sábado 05/12 e domingo 06/12 · Danilo: P1 e P2 · Gabriel: P3 e P4', note: 'Todos os detalhes estão no Kit do moderador (PDF).', dur: 7 });
  } finally {
    fs.writeFileSync(path.join(OUT, 'scenes.json'), JSON.stringify(scenes));
    console.log('cenas:', scenes.length, 'duração (s):', scenes.reduce((s, x) => s + (x.dur || 0), 0));
    await browser.close(); srv.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
