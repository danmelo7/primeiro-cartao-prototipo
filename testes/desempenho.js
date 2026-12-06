// Testes de desempenho e acessibilidade (seções 2.2 e 3.1 do relatório). Uso: node testes/desempenho.js
// Precisa de: npm i --no-save lighthouse axe-core
// 1) Jornada: toques e telas da tela inicial até o pedido enviado, na v1.4.1 (testada com usuários) e na v2.
// 2) Lighthouse (perfil de celular): 3 rodadas por versão, mediana. v1.4.1 e v2 no mesmo servidor local; v2 também no site publicado.
// 3) axe-core: verificação automática de acessibilidade em 11 telas da v2 (e da v1.4.1, para comparar).
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const launch = require('../tools/browser');
const ROOT = path.join(__dirname, '..');
const PUB = 'https://danmelo7.github.io/primeiro-cartao-prototipo/';
const V1_COMMIT = '569d78c'; // v1.4.1, versão usada nos testes de usabilidade

function serve(dir, port) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = path.normalize(path.join(dir, p)); if (!f.startsWith(dir)) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(b); });
    }).listen(port, () => ok(s));
  });
}

async function jornada(b, base) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(base + '#/home'); await p.evaluate(() => localStorage.clear()); await p.reload();
  let toques = 0; const telas = ['home'];
  const tap = async (sel) => { await p.click(sel); toques++; };
  const tela = async (re) => { await p.waitForURL(re); telas.push(new URL(p.url()).hash.replace('#/', '')); };
  await tap('[data-track=home_offer_click]'); await tela(/oferta/);
  await tap('[data-track=order_start]'); await tela(/pedido\/1/);
  // Digitação nos campos não conta como toque de navegação (igual ao mapeamento da Fase 2): conta-se botões e escolhas
  for (const [k, v] of Object.entries({ nome: 'Lucas Andrade', cpf: '123.456.789-09', nasc: '2003-05-14', cel: '(11) 98765-4321', email: 'lucas.teste@exemplo.com' })) await p.fill('#' + k, v);
  await tap('form[data-form=p1] .btn.primary'); await tela(/pedido\/2/);
  await p.check('input[name=ocup][value=clt]'); toques++;
  await p.selectOption('#renda', '2a4'); toques++;
  await tap('form[data-form=p2] .btn.primary'); await tela(/pedido\/3/);
  await p.check('input[name=aceite]'); toques++;
  await tap('form[data-form=p3] .btn.primary'); await tela(/analise/);
  const t0 = Date.now(); await p.waitForURL(/aprovado/); const espera = (Date.now() - t0) / 1000;
  await ctx.close();
  return { toques_ate_enviar: toques, telas_ate_enviar: telas.length - 1, caminho: telas.join(' > '), campos_digitados: 5, espera_resposta_s: espera };
}

async function axe(b, base) {
  const src = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const p = await ctx.newPage();
  await p.goto(base + '#/home'); await p.evaluate(() => localStorage.clear()); await p.reload();
  const telas = ['#/home', '#/busca?q=cartão', '#/oferta', '#/pedido/1', '#/pedido/2', '#/pedido/3'];
  const out = {};
  const rodar = async (h, rot) => {
    if (h) { await p.goto(base + h); await p.waitForTimeout(250); }
    await p.addScriptTag({ content: src });
    const r = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] })).violations.map((v) => ({ id: v.id, impacto: v.impact, nos: v.nodes.length, ajuda: v.help })));
    out[rot || decodeURIComponent(new URL(p.url()).hash) || '#/home'] = r;
  };
  for (const h of telas) await rodar(h);
  // erro de validação no passo 1
  await p.goto(base + '#/pedido/1'); await p.click('form[data-form=p1] .btn.primary'); await p.waitForTimeout(200); await rodar(null, '#/pedido/1 (com erros)');
  // recusa, aprovado, cartão, trilha, limite menor
  await p.evaluate(() => { localStorage.pc_state = JSON.stringify({ stage: 'prospect', order: { nome: 'Bia Santos', cpf: '111.444.777-35', nasc: '2004-09-02' }, card: null, interests: [], notifyMe: false, lastRefusal: { ok: false, reason: 'cpf' } }); });
  await p.goto(base + '#/recusa'); await p.reload(); await rodar(null);
  await p.evaluate(() => { localStorage.pc_state = JSON.stringify({ stage: 'approved', order: {}, card: { limit: 1000, offered: 1000, last4: '8909', holder: 'LUCAS' }, interests: [], notifyMe: false }); });
  for (const h of ['#/aprovado', '#/cartao', '#/trilha', '#/limite-menor']) { await p.goto(base + h); await p.reload(); await p.waitForTimeout(250); await rodar(null); }
  await ctx.close();
  const todas = Object.values(out).flat();
  const porImpacto = {}; todas.forEach((v) => { porImpacto[v.impacto] = (porImpacto[v.impacto] || 0) + 1; });
  const regras = {}; todas.forEach((v) => { regras[v.id] = regras[v.id] || { impacto: v.impacto, ajuda: v.ajuda, telas: 0, nos: 0 }; regras[v.id].telas++; regras[v.id].nos += v.nos; });
  return { telas: Object.keys(out).length, violacoes_por_impacto: porImpacto, regras, por_tela: out };
}

async function lighthouse(url, rodadas = 3) {
  const { default: lh } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  const res = [];
  for (let i = 0; i < rodadas; i++) {
    const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
    try {
      const r = await lh(url, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices'] });
      const c = r.lhr.categories, a = r.lhr.audits;
      res.push({ performance: Math.round(c.performance.score * 100), acessibilidade: Math.round(c.accessibility.score * 100), boas_praticas: Math.round(c['best-practices'].score * 100),
        fcp_s: +(a['first-contentful-paint'].numericValue / 1000).toFixed(2), lcp_s: +(a['largest-contentful-paint'].numericValue / 1000).toFixed(2),
        tti_s: a.interactive ? +(a.interactive.numericValue / 1000).toFixed(2) : null, tbt_ms: Math.round(a['total-blocking-time'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3),
        peso_kb: Math.round(a['total-byte-weight'].numericValue / 1024),
        falhas_acess: Object.values(r.lhr.categories.accessibility.auditRefs).map((ref) => a[ref.id]).filter((x) => x && x.score === 0).map((x) => x.id) });
    } finally { await chrome.kill(); }
  }
  const med = (k) => { const v = res.map((r) => r[k]).filter((x) => x != null).sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
  return { rodadas: res, mediana: Object.fromEntries(['performance', 'acessibilidade', 'boas_praticas', 'fcp_s', 'lcp_s', 'tti_s', 'tbt_ms', 'cls', 'peso_kb'].map((k) => [k, med(k)])), falhas_acess: [...new Set(res.flatMap((r) => r.falhas_acess))] };
}

(async () => {
  // v1.4.1 extraída do Git para uma pasta temporária, com a mesma fonte local
  const V1 = path.join(ROOT, 'testes', '.v1');
  fs.rmSync(V1, { recursive: true, force: true }); fs.mkdirSync(V1, { recursive: true });
  execSync(`git archive ${V1_COMMIT} app | tar -x -C testes/.v1`, { cwd: ROOT, shell: "bash" });
  const V1APP = path.join(V1, 'app');
  if (fs.existsSync(path.join(ROOT, 'app', 'fonts'))) fs.cpSync(path.join(ROOT, 'app', 'fonts'), path.join(V1APP, 'fonts'), { recursive: true });
  const s1 = await serve(V1APP, 5181), s2 = await serve(path.join(ROOT, 'app'), 5182);
  const b = await launch();
  const out = { data: new Date().toISOString(), navegador: b.version() };
  out.jornada = { v1: await jornada(b, 'http://localhost:5181/'), v2: await jornada(b, 'http://localhost:5182/') };
  console.log('jornada', JSON.stringify(out.jornada));
  out.axe = { v1: await axe(b, 'http://localhost:5181/'), v2: await axe(b, 'http://localhost:5182/') };
  console.log('axe v1', JSON.stringify(out.axe.v1.violacoes_por_impacto), 'v2', JSON.stringify(out.axe.v2.violacoes_por_impacto), Object.keys(out.axe.v2.regras).join(','));
  await b.close();
  out.lighthouse = { v1_local: await lighthouse('http://localhost:5181/'), v2_local: await lighthouse('http://localhost:5182/'), v2_publicado: await lighthouse(PUB) };
  for (const [k, v] of Object.entries(out.lighthouse)) console.log('lighthouse', k, JSON.stringify(v.mediana), v.falhas_acess.join(','));
  s1.close(); s2.close(); fs.rmSync(V1, { recursive: true, force: true });
  fs.writeFileSync(path.join(__dirname, 'resultados-desempenho.json'), JSON.stringify(out, null, 2));
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
