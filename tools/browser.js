// Abre o navegador para os scripts: tenta o Edge e, se falhar (ex.: Edge recém-atualizado), usa o Chrome.
const { chromium } = require('playwright');
module.exports = async function launch(opts) {
  for (const channel of ['msedge', 'chrome']) {
    try { return await chromium.launch(Object.assign({ channel }, opts || {})); } catch (e) { /* tenta o próximo */ }
  }
  throw new Error('Nem Edge nem Chrome abriram. Rode: npx playwright install chromium');
};
