// Prints de antes (v1.4.1, testada com usuários) e depois (v2.1) das telas que mudaram. Uso: node testes/prints-v2.js
// Saída: testes/prints/v2/<n>-antes.png e <n>-depois.png (390×844, escala 2)
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const launch = require('../tools/browser');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'prints', 'v2');
const V1_COMMIT = '569d78c';
const CLIENTE = { stage: 'approved', order: { nome: 'Lucas Andrade' }, card: { limit: 1000, offered: 1000, last4: '8909', holder: 'LUCAS' }, interests: [], notifyMe: false };

function serve(dir, port) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
  return new Promise((ok) => { const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    fs.readFile(path.join(dir, p), (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(b); });
  }).listen(port, () => ok(s)); });
}

// Cada cena: prepara o estado, navega e posiciona a tela
const CENAS = [
  ['1-busca-cliente', async (p, base) => { await estado(p, base, CLIENTE); await p.goto(base + '#/busca?q=cartão'); }],
  ['2-oferta-cliente', async (p, base) => { await estado(p, base, CLIENTE); await p.goto(base + '#/oferta'); await fim(p); }],
  ['3-inicio-cliente', async (p, base) => { await estado(p, base, CLIENTE); await p.goto(base + '#/home'); }],
  ['4-interesse-registrado', async (p, base) => {
    await estado(p, base, CLIENTE); await p.goto(base + '#/cartao'); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('#dsc').closest('section').scrollIntoView({ block: 'start' }));
    await p.click('[data-interest=streaming]'); await p.waitForTimeout(150);
  }],
  ['5-modo-teste-antes-de-comecar', async (p, base) => {
    await p.goto(base + '?teste=1&p=PRINT#/home'); await p.evaluate(() => localStorage.clear());
    await p.goto(base + '?teste=1&p=PRINT#/home'); await p.reload(); await p.check('#w-ok'); await p.click('#w-go'); await p.waitForTimeout(200);
  }],
];
async function estado(p, base, st) { await p.goto(base + '#/home'); await p.evaluate((s) => { localStorage.clear(); localStorage.pc_state = JSON.stringify(s); }, st); await p.reload(); }
async function fim(p) { await p.waitForTimeout(200); await p.evaluate(() => { const a = document.querySelector('#app'); a.scrollTop = a.scrollHeight; }); }

(async () => {
  const V1 = path.join(ROOT, 'testes', '.v1');
  fs.rmSync(V1, { recursive: true, force: true }); fs.mkdirSync(V1, { recursive: true });
  execSync(`git archive ${V1_COMMIT} app | tar -x -C testes/.v1`, { cwd: ROOT, shell: 'bash' });
  if (fs.existsSync(path.join(ROOT, 'app', 'fonts'))) fs.cpSync(path.join(ROOT, 'app', 'fonts'), path.join(V1, 'app', 'fonts'), { recursive: true });
  const s1 = await serve(path.join(V1, 'app'), 5191), s2 = await serve(path.join(ROOT, 'app'), 5192);
  fs.mkdirSync(OUT, { recursive: true });
  const b = await launch();
  for (const [nome, cena] of CENAS) {
    for (const [ver, base] of [['antes', 'http://localhost:5191/'], ['depois', 'http://localhost:5192/']]) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      await cena(p, base); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(OUT, `${nome}-${ver}.png`) });
      await ctx.close();
    }
    console.log('ok', nome);
  }
  await b.close(); s1.close(); s2.close(); fs.rmSync(V1, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
