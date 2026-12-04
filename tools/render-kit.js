// Gera o PDF do kit do moderador: node tools/render-kit.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await require('./browser')();
  const p = await b.newPage();
  const src = path.resolve(__dirname, '..', 'pesquisa', 'kit-moderador-pdf.html');
  await p.goto(require('url').pathToFileURL(src).href);
  await p.evaluate(() => document.fonts.ready);
  const out = path.resolve(__dirname, '..', 'pesquisa', 'Kit-Moderador-Teste-Usabilidade-Wave.pdf');
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;color:#5E6371;width:100%;text-align:center;font-family:Arial">Kit do moderador · Grupo 33 · página <span class="pageNumber"></span> de <span class="totalPages"></span></div>' });
  console.log('OK', out); await b.close();
})();
