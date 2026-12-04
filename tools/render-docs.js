// Gera as imagens do documento: fluxo (Mermaid), wireframes e screenshots de todas as telas do app.
// Uso: node tools/render-docs.js [versao]   (padrão: v1). Usa o Microsoft Edge instalado.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VER = process.argv[2] || 'v1';
const OUT = path.join(ROOT, 'entregaveis', 'img');
const SHOTS = path.join(ROOT, 'testes', 'prints', VER);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 5174;
const BASE = `http://localhost:${PORT}/`;

(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, 'serve.js'), String(PORT)], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    // 1) Fluxo Mermaid
    const p = await browser.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 2 });
    const mmd = fs.readFileSync(path.join(ROOT, 'entregaveis', 'fluxo.mmd'), 'utf8');
    await p.setContent(`<html><body style="margin:0;background:#fff"><div id="d"></div></body></html>`);
    await p.addScriptTag({ path: path.join(ROOT, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js') });
    await p.evaluate(async (src) => {
      window.mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: { primaryColor: '#FFF8B8', primaryBorderColor: '#0B2A6F', lineColor: '#0B2A6F', fontFamily: 'Segoe UI, Arial', fontSize: '15px' } });
      const { svg } = await window.mermaid.render('g', src);
      document.getElementById('d').innerHTML = svg;
    }, mmd);
    await p.locator('#d svg').screenshot({ path: path.join(OUT, 'fluxo-f1-f4.png') });
    await p.close();

    // 2) Wireframes
    const w = await browser.newPage({ viewport: { width: 1420, height: 620 }, deviceScaleFactor: 2 });
    await w.goto('file:///' + path.join(ROOT, 'entregaveis', 'wireframes.html').replace(/\\/g, '/'));
    await w.screenshot({ path: path.join(OUT, 'wireframes-baixa-fidelidade.png'), fullPage: true });
    await w.close();

    // 3) Screenshots de todas as telas (viewport de celular)
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const a = await ctx.newPage();
    const shot = async (name) => { await a.waitForTimeout(250); await a.screenshot({ path: path.join(SHOTS, name + '.png') }); };
    const go = async (hash) => { await a.goto(BASE + hash); await a.waitForTimeout(150); };
    await go('#/home'); await a.evaluate(() => window.__pc.reset()); await go('#/home'); await shot('01-inicio');
    await go('#/busca?q=universitário'); await shot('02-busca');
    await go('#/oferta'); await shot('03-oferta');
    await a.evaluate(() => document.querySelector('#app').scrollTo(0, 9999)); await shot('03b-oferta-rolagem');
    await go('#/pedido/1'); await a.click('[data-fill=A]'); await shot('04-pedido-1');
    await a.click('form .btn.primary'); await shot('05-pedido-2');
    await a.click('form .btn.primary'); await a.check('[name=aceite]'); await shot('06-pedido-3');
    await a.click('form .btn.primary'); await shot('07-analise');
    await a.waitForURL(/aprovado/); await shot('08-aprovado');
    await go('#/cartao'); await shot('09-central');
    await a.evaluate(() => document.querySelector('#app').scrollTo(0, 9999)); await shot('09b-central-descontos');
    await a.click('[data-interest=mobilidade]'); await a.evaluate(() => document.querySelector('#app').scrollTo(0, 9999)); await shot('10-interesse-registrado');
    await go('#/trilha'); await shot('11-trilha');
    await go('#/limite-menor'); await shot('12-limite-menor');
    await a.fill('#novo', '500'); await a.click('form .btn.primary'); await shot('13-trilha-limite-alterado');
    await a.evaluate(() => window.__pc.reset());
    await go('#/pedido/1');
    await a.fill('#nome', 'Bia Santos'); await a.fill('#cpf', '111.444.777-35'); await a.fill('#nasc', '2004-09-02');
    await a.fill('#cel', '(21) 99876-5432'); await a.fill('#email', 'bia.teste@exemplo.com'); await a.click('form .btn.primary');
    await a.check('[name=ocup][value=estudante]'); await a.selectOption('#renda', 'ate1'); await a.click('form .btn.primary');
    await a.check('[name=aceite]'); await a.click('form .btn.primary'); await a.waitForURL(/recusa/); await shot('14-recusa');
    await go('#/pedido/1'); await a.fill('#cpf', '123'); await a.fill('#email', 'x'); await a.click('form .btn.primary'); await shot('15-erro-validacao');
    await a.evaluate(() => window.__pc.reset()); await go('#/cartao'); await shot('16-vazio-sem-cartao');
    await a.goto(BASE + '?teste=1#/home'); await a.waitForTimeout(300); await shot('17-modo-teste');
    await ctx.close();
    console.log('OK:', fs.readdirSync(OUT).join(', '), '|', fs.readdirSync(SHOTS).length, 'prints em', SHOTS);
  } finally {
    await browser.close();
    srv.kill();
  }
})().catch((e) => { console.error(e); process.exit(1); });
