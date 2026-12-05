// Monta o vídeo 1920x1080 a partir de tools/video/out/scenes.json (gerado por capture.js).
// O navegador desenha as cenas num canvas e grava com MediaRecorder (sem ffmpeg). Grava em tempo real.
// Uso: node tools/video/compose.js [saida.mp4]
const path = require('path');
const fs = require('fs');
const launch = require('../browser');

const ROOT = path.resolve(__dirname, '..', '..');
let scenes = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'scenes.json'), 'utf8'));
if (process.env.QUICK) scenes = [0, 1, 4, 9, 22, 26].map((i) => Object.assign({}, scenes[i], { dur: 2 }));
const font = (f) => fs.readFileSync(path.join(ROOT, 'app', 'fonts', f)).toString('base64');
const fonts = { tit: font('BancoDoBrasilTitulos-Bold.ttf'), txt: font('BancoDoBrasilTextos-Regular.ttf'), med: font('BancoDoBrasilTextos-Medium.ttf') };
const outArg = process.argv[2] || path.join(ROOT, 'pesquisa', 'Simulacao-Teste-Usabilidade-Wave');

(async () => {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, acceptDownloads: true });
  await page.setContent('<html><body style="margin:0;background:#000"><canvas id="c" width="1920" height="1080"></canvas></body></html>');
  const total = scenes.reduce((s, x) => s + x.dur, 0);
  console.log('gravando', scenes.length, 'cenas,', total, 's em tempo real…');
  const dlP = page.waitForEvent('download', { timeout: (total + 120) * 1000 });
  const mime = await page.evaluate(async ({ scenes, fonts }) => {
    const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
    for (const [fam, data, w] of [['BB Titulos', fonts.tit, '700'], ['BB Textos', fonts.txt, '400'], ['BB Textos', fonts.med, '500']]) {
      const ff = new FontFace(fam, b64(data), { weight: w }); await ff.load(); document.fonts.add(ff);
    }
    const imgs = await Promise.all(scenes.map((s) => s.img ? new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s.img; }) : null));
    const cv = document.getElementById('c'); const ctx = cv.getContext('2d');
    const C = { brand: '#465EFF', deep: '#3333BD', ink: '#1E2163', text: '#22242C', muted: '#5E6371', bg: '#F1F3FE', soft: '#DCE1FF', sky: '#54DCFC' };
    const STAGES = ['Convite', 'Instruções', 'Tarefas', 'Questionário', 'Enviar'];
    const F = (w, px, fam) => `${w} ${px}px "${fam}"`;

    function wrap(text, x, y, maxW, lh, maxLines) {
      const words = String(text).split(' '); let line = ''; let n = 0;
      for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; n++; if (maxLines && n >= maxLines) return y; }
        else line = t;
      }
      if (line) { ctx.fillText(line, x, y); y += lh; }
      return y;
    }
    function lines(text, maxW) { const words = String(text).split(' '); let line = '', n = 0; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { n++; line = w; } else line = t; } return n + (line ? 1 : 0); }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function wv(x, y, s, color) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.stroke(new Path2D('M4 6 L11 28 Q14 35 17 28 L22 16 Q24 11.5 26 16 L31 28 Q34 35 37 28 L42 10 Q44 4.5 46 10 L51 28 Q54 35 57 28 L64 6')); ctx.restore();
    }
    function background(dark) {
      if (dark) { const g = ctx.createLinearGradient(0, 0, 1920, 1080); g.addColorStop(0, C.brand); g.addColorStop(1, C.deep); ctx.fillStyle = g; }
      else ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, 1920, 1080);
      ctx.strokeStyle = dark ? 'rgba(84,220,252,.6)' : 'rgba(84,220,252,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(1820, -40, 330, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.18)' : 'rgba(70,94,255,.12)';
      ctx.beginPath(); ctx.arc(1860, -60, 220, 0, Math.PI * 2); ctx.stroke();
    }
    function header(dark) {
      wv(90, 52, 0.75, dark ? '#fff' : C.brand);
      ctx.fillStyle = dark ? '#fff' : C.ink; ctx.font = F(700, 34, 'BB Titulos'); ctx.fillText('wave', 150, 82);
      const w = ctx.measureText('wave').width; ctx.fillStyle = C.sky; ctx.fillText('.', 150 + w, 82);
      ctx.fillStyle = dark ? '#D5DBFF' : C.muted; ctx.font = F(400, 24, 'BB Textos'); ctx.fillText('Teste de usabilidade · como funciona', 150 + w + 30, 80);
    }
    function footer(sc, tAll, dark) {
      // trilha de etapas
      const x0 = 90, y = 985, w = 1740, seg = w / STAGES.length;
      STAGES.forEach((s, i) => {
        const on = sc.stage === i + 1, past = sc.stage > i + 1;
        ctx.fillStyle = on ? C.brand : past ? '#9AA8FF' : (dark ? 'rgba(255,255,255,.25)' : C.soft);
        rr(x0 + i * seg, y, seg - 10, 8, 4); ctx.fill();
        ctx.fillStyle = on ? (dark ? '#fff' : C.ink) : (dark ? '#D5DBFF' : C.muted);
        ctx.font = F(on ? 500 : 400, 22, 'BB Textos'); ctx.fillText(`${i + 1} · ${s}`, x0 + i * seg, y + 40);
      });
      ctx.fillStyle = dark ? 'rgba(255,255,255,.75)' : C.muted; ctx.font = F(400, 18, 'BB Textos');
      ctx.fillText('Simulação com participante fictício (DEMO) · nenhum dado real · protótipo acadêmico FIAP, não é um app oficial do banco', x0, 1058);
      // progresso total
      ctx.fillStyle = dark ? 'rgba(255,255,255,.2)' : C.soft; ctx.fillRect(0, 1076, 1920, 4);
      ctx.fillStyle = C.sky; ctx.fillRect(0, 1076, 1920 * tAll, 4);
    }
    function pill(text, x, y) {
      ctx.font = F(500, 24, 'BB Textos'); const w = ctx.measureText(text).width + 36;
      ctx.fillStyle = '#DDF6FD'; rr(x, y, w, 46, 23); ctx.fill(); ctx.fillStyle = C.deep; ctx.fillText(text, x + 18, y + 31);
    }
    function drawShot(sc, img) {
      background(false); header(false);
      const h = 830, w = img.width * h / img.height, x = 200, y = 125;
      ctx.save(); ctx.shadowColor = 'rgba(30,33,99,.28)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#16171D'; rr(x - 14, y - 14, w + 28, h + 28, 50); ctx.fill(); ctx.restore();
      ctx.save(); rr(x, y, w, h, 38); ctx.clip(); ctx.drawImage(img, x, y, w, h); ctx.restore();
      const tx = 820, tw = 960;
      pill(sc.label || '', tx, 250);
      ctx.fillStyle = C.ink; ctx.font = F(700, 62, 'BB Titulos'); let yy = wrap(sc.title, tx, 380, tw, 72);
      ctx.fillStyle = C.text; ctx.font = F(400, 34, 'BB Textos'); wrap(sc.body || '', tx, yy + 30, tw, 52);
    }
    function drawCard(sc) {
      const dark = sc.kind === 'title' || sc.kind === 'end';
      background(dark); header(dark);
      if (dark) {
        if (sc.kind === 'title') wv(820, 250, 4, '#fff');
        ctx.fillStyle = '#fff'; ctx.font = F(700, 84, 'BB Titulos'); ctx.textAlign = 'center';
        ctx.fillText(sc.title, 960, sc.kind === 'title' ? 520 : 470);
        ctx.font = F(400, 40, 'BB Textos'); ctx.fillStyle = '#E4E8FF'; ctx.fillText(sc.body || '', 960, sc.kind === 'title' ? 590 : 545);
        if (sc.note) { ctx.font = F(400, 28, 'BB Textos'); ctx.fillStyle = '#D5DBFF'; ctx.fillText(sc.note, 960, sc.kind === 'title' ? 680 : 630); }
        ctx.textAlign = 'left'; return;
      }
      pill(sc.label || '', 200, 200);
      ctx.fillStyle = C.ink; ctx.font = F(700, 70, 'BB Titulos'); let y = wrap(sc.title, 200, 340, 1500, 80) + 20;
      if (sc.quote) {
        ctx.font = F(400, 36, 'BB Textos'); const n = lines(sc.quote, 1440);
        ctx.fillStyle = '#fff'; rr(200, y - 10, 1520, n * 54 + 40, 20); ctx.fill();
        ctx.fillStyle = C.brand; ctx.fillRect(200, y - 10, 8, n * 54 + 40);
        ctx.fillStyle = C.ink; y = wrap(sc.quote, 240, y + 44, 1440, 54) + 60;
      }
      ctx.font = F(400, 36, 'BB Textos');
      for (const b of sc.bullets || []) {
        ctx.fillStyle = C.brand; ctx.beginPath(); ctx.arc(214, y - 12, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.text; y = wrap(b, 250, y, 1470, 52) + 22;
      }
    }
    function drawTable(sc) {
      background(false); header(false);
      pill(sc.label, 200, 160);
      ctx.fillStyle = C.ink; ctx.font = F(700, 62, 'BB Titulos'); ctx.fillText(sc.title, 200, 290);
      const cols = [['tipo', 'Linha', 130], ['tarefa', 'Tarefa', 110], ['sucesso_objetivo', 'Sucesso', 140], ['declarou', 'Declarou', 170], ['tempo_ate_objetivo_s', 'Tempo até objetivo (s)', 290], ['toques_ate_objetivo', 'Toques', 120], ['telas_ate_objetivo', 'Telas', 110], ['seq', 'SEQ (1–7)', 150], ['sus', 'SUS (0–100)', 170], ['nps', 'Recom. (0–10)', 140]];
      let x = 200, y = 360;
      ctx.fillStyle = C.ink; rr(200, y, 1530, 60, 12); ctx.fill();
      ctx.font = F(500, 24, 'BB Textos'); ctx.fillStyle = '#fff';
      cols.forEach(([, h, w]) => { ctx.fillText(h, x + 16, y + 39); x += w; });
      y += 60;
      sc.rows.forEach((r, i) => {
        ctx.fillStyle = i % 2 ? '#fff' : '#F8F9FF'; ctx.fillRect(200, y, 1530, 58);
        x = 200; ctx.font = F(400, 26, 'BB Textos'); ctx.fillStyle = C.text;
        cols.forEach(([k, , w]) => { ctx.fillText(r[k] == null ? '' : String(r[k]), x + 16, y + 38); x += w; });
        y += 58;
      });
      ctx.font = F(400, 26, 'BB Textos'); ctx.fillStyle = C.muted;
      y = wrap('A mensagem também traz: código, versão, tempo até a oferta, tempo e toques totais, comentários, as respostas abertas, o perfil, o caminho de telas e a data.', 200, y + 50, 1530, 38);
      ctx.fillStyle = '#9C2449'; wrap(sc.note || '', 200, y + 10, 1530, 38);
    }

    const starts = []; let acc = 0; scenes.forEach((s) => { starts.push(acc); acc += s.dur; });
    const total = acc;
    const types = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    const mime = types.find((t) => MediaRecorder.isTypeSupported(t));
    const stream = cv.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000 });
    const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: mime.split(';')[0] });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'video.' + (mime.includes('mp4') ? 'mp4' : 'webm'); document.body.appendChild(a); a.click();
    };
    const t0 = performance.now();
    function frame() {
      const t = (performance.now() - t0) / 1000;
      let i = starts.findIndex((s, k) => t >= s && t < s + scenes[k].dur); if (i < 0) i = scenes.length - 1;
      const sc = scenes[i];
      if (sc.type === 'shot') drawShot(sc, imgs[i]); else if (sc.type === 'table') drawTable(sc); else drawCard(sc);
      footer(sc, Math.min(1, t / total), sc.kind === 'title' || sc.kind === 'end');
      const local = t - starts[i];
      if (local < 0.45) { ctx.fillStyle = `rgba(241,243,254,${1 - local / 0.45})`; ctx.fillRect(0, 0, 1920, 1080); }
      if (t >= total) { clearInterval(timer); rec.stop(); }
    }
    rec.start(1000);
    const timer = setInterval(frame, 1000 / 30); frame();
    return mime;
  }, { scenes, fonts });
  console.log('formato:', mime);
  const dl = await dlP;
  const ext = mime.includes('mp4') ? '.mp4' : '.webm';
  const out = outArg.replace(/\.(mp4|webm)$/i, '') + ext;
  await dl.saveAs(out);
  console.log('OK', out, (fs.statSync(out).size / 1e6).toFixed(1), 'MB');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
