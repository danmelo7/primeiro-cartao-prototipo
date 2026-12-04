// Extrai quadros de um vídeo para conferência: node tools/video/frames.js video.mp4 1,3,5
const path = require('path'); const fs = require('fs'); const launch = require('../browser');
(async () => {
  const file = path.resolve(process.argv[2]); const times = (process.argv[3] || '1').split(',').map(Number);
  const b = await launch(); const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  await p.setContent(`<video id="v" src="data:video/mp4;base64,${fs.readFileSync(file).toString('base64')}" style="width:960px" muted></video>`);
  await p.waitForFunction(() => document.getElementById('v').readyState >= 1);
  for (const t of times) {
    await p.evaluate((t) => new Promise((r) => { const v = document.getElementById('v'); v.onseeked = r; v.currentTime = t; }), t);
    await p.waitForTimeout(150);
    await p.screenshot({ path: file.replace(/\.\w+$/, '') + `-f${t}.png` });
  }
  console.log('dur', await p.evaluate(() => document.getElementById('v').duration)); await b.close();
})();
