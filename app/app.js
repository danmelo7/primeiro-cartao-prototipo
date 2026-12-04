/* Protótipo acadêmico · Jornada do Primeiro Cartão · FIAP POSTECH Grupo 33
   HTML/CSS/JS puro, sem dependências. Estado em localStorage. Valores ilustrativos. */
(function () {
  'use strict';

  const VERSION = 'v1';
  const KEY_STATE = 'pc_state';
  const KEY_EVENTS = 'pc_events';
  const KEY_TEST = 'pc_test_results';
  const KEY_TESTCFG = 'pc_test_cfg';

  // ---------- Ícones (traço fino, desenho baseado no Lucide, licença ISC) ----------
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M6.5 15h3"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    back: '<path d="M15 18 9 12l6-6"/>',
    car: '<path d="M5 16V11l1.8-4.2A2 2 0 0 1 8.6 5.5h6.8a2 2 0 0 1 1.8 1.3L19 11v5"/><path d="M4 16h16v2a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-2M7.5 16v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2"/><path d="M5 11h14"/><circle cx="8" cy="13.5" r=".6"/><circle cx="16" cy="13.5" r=".6"/>',
    play: '<rect x="2.5" y="4.5" width="19" height="13" rx="2.5"/><path d="m10.5 8.5 4 2.5-4 2.5z"/><path d="M8 21h8"/>',
    bag: '<path d="M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    pix: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    userplus: '<path d="M15 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7.5" r="3.5"/><path d="M19 8v6M22 11h-6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.3-2.4 2.3"/><path d="M12 16.5h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4.5"/><path d="M12 8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 21s-7-3-7-9V5.5L12 3l7 2.5V12c0 6-7 9-7 9z"/><path d="m9 12 2 2 4-4"/>',
    cap: '<path d="M22 9.5 12 5 2 9.5 12 14z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="m9.5 15 1.8 1.8 3.2-3.3"/>',
    bolt: '<path d="M13 3 5 13.5h6L10.5 21 19 10.5h-6z"/>',
    arrowdown: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5"/><path d="M12 16h.01"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>'
  };
  const ic = (name, cls) => `<svg class="icon ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

  // ---------- Dados simulados ----------
  const PRODUCT = 'Ourocard Jovem';
  const ISSUER = 'Banco do Brasil';
  const LIMITS_BY_INCOME = { ate1: 300, '1a2': 600, '2a4': 1000, mais4: 1500, sem: 300 };
  const INCOME_LABEL = { sem: 'Sem renda no momento', ate1: 'Até R$ 1.000', '1a2': 'De R$ 1.001 a R$ 2.000', '2a4': 'De R$ 2.001 a R$ 4.000', mais4: 'Acima de R$ 4.000' };
  const OCC_LABEL = { estudante: 'Estudante', clt: 'Trabalho com carteira assinada', autonomo: 'Autônomo, freelancer ou bicos', sem: 'Sem ocupação no momento' };
  const PERKS = [
    { id: 'mobilidade', ic: 'car', name: 'Apps de corrida', desc: '10% de desconto em 4 corridas por mês' },
    { id: 'streaming', ic: 'play', name: 'Streaming de vídeo e música', desc: '1 mês grátis e 15% de desconto depois' },
    { id: 'delivery', ic: 'bag', name: 'Delivery de comida', desc: 'R$ 10 de desconto em 2 pedidos por mês' }
  ];
  const SEARCH_TERMS = ['cartao', 'cartão', 'credito', 'crédito', 'universitario', 'universitário', 'jovem', 'anuidade', 'ourocard', 'limite'];
  const RESTRICTED_CPFS = ['11144477735']; // CPF de teste que simula pendência
  const TEST_PROFILES = {
    A: { nome: 'Lucas Andrade', cpf: '123.456.789-09', nasc: '2003-05-14', cel: '(11) 98765-4321', email: 'lucas.teste@exemplo.com', ocup: 'clt', renda: '2a4', estudante: false, formatura: '' },
    B: { nome: 'Bia Santos', cpf: '111.444.777-35', nasc: '2004-09-02', cel: '(21) 99876-5432', email: 'bia.teste@exemplo.com', ocup: 'estudante', renda: 'ate1', estudante: true, formatura: '2027' }
  };

  // ---------- Estado ----------
  const fresh = () => ({ stage: 'prospect', order: {}, card: null, interests: [], notifyMe: false });
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem storage: segue em memória */ } }
  };
  let state = store.get(KEY_STATE, fresh());
  const save = () => store.set(KEY_STATE, state);

  function track(name, data) {
    const ev = { ts: new Date().toISOString(), name, route: location.hash || '#/home', data: data || null, version: VERSION };
    const all = store.get(KEY_EVENTS, []);
    all.push(ev);
    store.set(KEY_EVENTS, all.slice(-2000));
    if (test.active) test.onEvent(name);
  }

  // ---------- Utilidades ----------
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 0 });
  const digits = (s) => String(s || '').replace(/\D/g, '');
  function cpfValid(v) {
    const c = digits(v);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    for (let t = 9; t < 11; t++) {
      let s = 0;
      for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i);
      const d = ((s * 10) % 11) % 10;
      if (d !== Number(c[t])) return false;
    }
    return true;
  }
  function age(iso) {
    if (!iso) return NaN;
    const b = new Date(iso + 'T00:00:00'); const n = new Date();
    let a = n.getFullYear() - b.getFullYear();
    if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
    return a;
  }
  function maskCpf(v) { const d = digits(v).slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); }
  function maskCel(v) { const d = digits(v).slice(0, 11); if (d.length <= 2) return d; if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; }
  function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('pt-BR'); }

  // ---------- Layout ----------
  function top(title, sub, opts) {
    opts = opts || {};
    return `<header class="top ${opts.navy ? 'navy' : ''}">
      <div class="top-row">
        ${opts.back ? `<button class="iconbtn" data-go="${opts.back}" aria-label="Voltar">${ic('back')}</button>` : ''}
        <h1>${title}</h1>
      </div>
      ${sub ? `<p>${sub}</p>` : ''}
      ${opts.step ? `<div class="steps" aria-label="Passo ${opts.step} de 3">${[1, 2, 3].map((i) => `<i class="${i <= opts.step ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    </header>`;
  }
  function tabbar(current) {
    const tabs = [['home', 'home', 'Início'], ['busca', 'search', 'Busca'], ['cartao', 'card', 'Cartão'], ['trilha', 'trend', 'Trilha']];
    return `<nav class="tabbar" aria-label="Menu principal">${tabs.map(([r, i, l]) => `<button data-go="#/${r}" ${current === r ? 'aria-current="page"' : ''}>${ic(i)}${l}</button>`).join('')}</nav>`;
  }

  // ---------- Telas ----------
  const screens = {};

  screens.home = () => {
    const has = state.stage === 'approved';
    return `<header class="top"><div class="brandline"><span class="wordmark">${PRODUCT}</span><span aria-hidden="true">·</span><span>by ${ISSUER}</span></div>
      <div class="top-row" style="margin-top:14px"><h1>Olá</h1></div><p>${has ? 'Seu cartão está ativo.' : 'Você ainda não é cliente do banco.'}</p></header>
    <div class="content">
      <form class="search" role="search" data-form="search">
        <label for="q" style="position:absolute;left:-9999px">Buscar</label>
        <input id="q" name="q" type="search" placeholder="Buscar (ex.: cartão)" autocomplete="off">
        <button class="btn dark" aria-label="Buscar">${ic('search')}</button>
      </form>
      ${has ? `<section class="card hero"><span class="tag">Seu cartão</span><p>Limite disponível</p><div class="big">${brl(state.card.limit)}</div>
        <button class="btn primary" data-go="#/cartao">Abrir central do cartão</button></section>`
      : `<section class="card hero" aria-labelledby="ofh"><span class="tag">Para quem tem de 18 a 29 anos</span>
        <h2 id="ofh">Seu primeiro cartão de crédito, sem abrir conta</h2>
        <p>Anuidade zero, limite inicial de até ${brl(1500)} e descontos em apps que você já usa. Resposta na hora.</p>
        <button class="btn primary" data-go="#/oferta" data-track="home_offer_click">Ver oferta</button></section>`}
      <div class="shortcuts" aria-label="Atalhos">
        <button class="shortcut" data-soon><span class="bubble">${ic('pix')}</span>Pix</button>
        <button class="shortcut" data-soon><span class="bubble">${ic('userplus')}</span>Abrir conta</button>
        <button class="shortcut" data-go="${has ? '#/cartao' : '#/oferta'}"><span class="bubble">${ic('card')}</span>Cartões</button>
        <button class="shortcut" data-soon><span class="bubble">${ic('help')}</span>Ajuda</button>
      </div>
      <section class="card" style="display:flex;gap:12px;align-items:flex-start"><span class="st todo" style="width:40px;height:40px;border-radius:14px;display:grid;place-items:center;flex:none">${ic('trend')}</span>
        <div><h3>Dica</h3><p>Pague a fatura em dia e use o cartão no dia a dia: é isso que faz o seu limite crescer.</p></div></section>
    </div>${tabbar('home')}`;
  };

  screens.busca = (q) => {
    q = (q || '').trim();
    const norm = q.toLowerCase();
    const hit = q && SEARCH_TERMS.some((t) => norm.includes(t) || t.includes(norm) && norm.length >= 4);
    return `${top('Busca', 'Encontre produtos e serviços', { back: '#/home' })}
    <div class="content">
      <form class="search" role="search" data-form="search">
        <label for="q" style="position:absolute;left:-9999px">Buscar</label>
        <input id="q" name="q" type="search" value="${esc(q)}" placeholder="Ex.: cartão, crédito, universitário" autocomplete="off">
        <button class="btn dark" aria-label="Buscar">${ic('search')}</button>
      </form>
      ${!q ? `<div><p class="small" style="margin:0 0 8px">Sugestões</p><div style="display:flex;gap:8px"><button class="btn ghost sm" data-search="cartão">cartão</button><button class="btn ghost sm" data-search="crédito">crédito</button></div></div>`
      : hit ? `<p class="small" style="margin:0">1 resultado para “${esc(q)}”</p>
        <button class="card" style="text-align:left;border:0;cursor:pointer;display:flex;gap:12px;align-items:center;font:inherit" data-go="#/oferta" data-track="search_result_click">
          <span class="perk" style="padding:0;border:0"><span class="ic">${ic('card')}</span></span>
          <span style="flex:1"><h3>${PRODUCT} · anuidade zero</h3><p>Primeiro cartão para quem tem de 18 a 29 anos, sem abrir conta corrente.</p></span>${ic('chevron', 'sm')}</button>`
      : `<div class="empty" role="status"><span class="bubble">${ic('search', 'lg')}</span><p><b>Nada encontrado para “${esc(q)}”.</b></p><p>Tente “cartão” ou “crédito”.</p></div>`}
    </div>${tabbar('busca')}`;
  };

  screens.oferta = () => {
    track('offer_view');
    return `${top(PRODUCT, `Seu primeiro cartão de crédito, emitido pelo ${ISSUER}`, { back: '#/home' })}
    <div class="content">
      <section class="card">
        <div class="kv"><span>Anuidade</span><b>R$ 0, sempre</b></div>
        <div class="kv"><span>Limite inicial</span><b>de ${brl(300)} a ${brl(1500)}</b></div>
        <div class="kv"><span>Precisa abrir conta?</span><b>Não</b></div>
        <div class="kv"><span>Resposta</span><b>Na hora*</b></div>
        <div class="kv"><span>Cartão virtual</span><b>Liberado ao aprovar</b></div>
        <p class="small" style="margin-top:8px">*Se o pedido precisar de análise extra, a resposta sai em até 2 dias úteis. O limite é definido na análise, e você pode escolher um valor menor.</p>
      </section>
      <section class="card">
        <h2>Descontos em apps que você usa</h2>
        ${PERKS.map((p) => `<div class="perk"><div class="ic">${ic(p.ic)}</div><div class="txt"><h3>${p.name}</h3><p>${p.desc}</p></div></div>`).join('')}
        <p class="small" style="margin-top:6px">Parceiros em definição. Benefícios ilustrativos.</p>
      </section>
      <section class="card">
        <h3>Para quem é</h3><p>Pessoas de 18 a 29 anos, estudantes ou não, com CPF regular.</p>
      </section>
      <div class="notice info">${ic('shield', 'sm')}<span>Cartão emitido pelo ${ISSUER}, com a segurança de um banco com mais de 200 anos.</span></div>
      <button class="btn primary" data-go="#/pedido/1" data-track="order_start">Pedir meu cartão · 3 passos</button>
    </div>`;
  };

  function field(id, lbl, val, attrs, hint) {
    return `<div class="field"><label for="${id}">${lbl}</label><input id="${id}" name="${id}" value="${esc(val || '')}" ${attrs || ''} aria-describedby="${id}-e ${id}-h">
      ${hint ? `<div class="hint" id="${id}-h">${hint}</div>` : `<span id="${id}-h"></span>`}<div class="error" id="${id}-e" role="alert"></div></div>`;
  }

  screens.pedido = (step) => {
    const o = state.order;
    step = Number(step) || 1;
    if (step === 1) return `${top('Seus dados', 'Passo 1 de 3', { back: '#/oferta', step: 1 })}
      <form class="content" data-form="p1" novalidate>
        <div class="notice info" style="flex-direction:column">
          <span style="display:flex;gap:10px">${ic('info', 'sm')}<span>Este é um protótipo: <b>não use seus dados reais.</b></span></span>
          <button type="button" class="btn ghost sm" style="background:#fff;width:100%" data-fill="A">Preencher com dados de teste</button></div>
        ${field('nome', 'Nome completo', o.nome, 'autocomplete="off" required')}
        ${field('cpf', 'CPF', o.cpf, 'inputmode="numeric" autocomplete="off" required data-mask="cpf"')}
        ${field('nasc', 'Data de nascimento', o.nasc, 'type="date" required')}
        ${field('cel', 'Celular', o.cel, 'inputmode="tel" autocomplete="off" required data-mask="cel"')}
        ${field('email', 'E-mail', o.email, 'type="email" autocomplete="off" required')}
        <button class="btn primary">Continuar</button>
      </form>`;
    if (step === 2) return `${top('Sua renda', 'Passo 2 de 3', { back: '#/pedido/1', step: 2 })}
      <form class="content" data-form="p2" novalidate>
        <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;margin-bottom:8px">Qual é a sua ocupação hoje?</legend>
          <div class="radio-group">${Object.entries(OCC_LABEL).map(([k, l]) => `<label class="radio"><input type="radio" name="ocup" value="${k}" ${o.ocup === k ? 'checked' : ''}> ${l}</label>`).join('')}</div>
          <div class="error" id="ocup-e" role="alert"></div></fieldset>
        <div class="field"><label for="renda">Renda mensal aproximada</label>
          <select id="renda" name="renda" aria-describedby="renda-e renda-h"><option value="">Selecione</option>${Object.entries(INCOME_LABEL).map(([k, l]) => `<option value="${k}" ${o.renda === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <div class="hint" id="renda-h">Vale renda informal, bolsa, estágio ou bicos. Não pedimos comprovante.</div><div class="error" id="renda-e" role="alert"></div></div>
        <label class="check"><input type="checkbox" name="estudante" ${o.estudante ? 'checked' : ''}> Faço faculdade ou curso técnico</label>
        <div class="field"><label for="formatura">Ano previsto de formatura (opcional)</label>
          <input id="formatura" name="formatura" inputmode="numeric" maxlength="4" value="${esc(o.formatura || '')}" aria-describedby="formatura-h formatura-e">
          <div class="hint" id="formatura-h">Ao se formar, você ganha uma nova análise de limite.</div><div class="error" id="formatura-e" role="alert"></div></div>
        <button class="btn primary">Continuar</button>
      </form>`;
    return `${top('Revise e envie', 'Passo 3 de 3', { back: '#/pedido/2', step: 3 })}
      <form class="content" data-form="p3" novalidate>
        <section class="card">
          <div class="kv"><span>Nome</span><b>${esc(o.nome)}</b></div>
          <div class="kv"><span>CPF</span><b>${esc(o.cpf)}</b></div>
          <div class="kv"><span>Ocupação</span><b>${esc(OCC_LABEL[o.ocup] || '')}</b></div>
          <div class="kv"><span>Renda</span><b>${esc(INCOME_LABEL[o.renda] || '')}</b></div>
          <button type="button" class="btn ghost" data-go="#/pedido/1" style="margin-top:8px">Corrigir dados</button>
        </section>
        <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;margin-bottom:8px">Quanto de limite você quer?</legend>
          <div class="radio-group">
            <label class="radio"><input type="radio" name="pref" value="max" ${o.pref !== 'menor' ? 'checked' : ''}> O maior limite aprovado</label>
            <label class="radio"><input type="radio" name="pref" value="menor" ${o.pref === 'menor' ? 'checked' : ''}> Um limite menor, que caiba no meu bolso</label>
          </div></fieldset>
        <div class="field" id="pref-val-wrap" ${o.pref === 'menor' ? '' : 'hidden'}><label for="prefval">Limite máximo que eu quero (R$)</label>
          <input id="prefval" name="prefval" inputmode="numeric" value="${esc(o.prefval || '')}" aria-describedby="prefval-e"><div class="error" id="prefval-e" role="alert"></div></div>
        <label class="check"><input type="checkbox" name="aceite" ${o.aceite ? 'checked' : ''}> Li e aceito o contrato do cartão e autorizo a consulta ao meu CPF para a análise de crédito (LGPD).</label>
        <div class="error" id="aceite-e" role="alert"></div>
        <div class="notice info">${ic('clock', 'sm')}<span>Resposta na hora. Se precisar de análise extra, em até 2 dias úteis.</span></div>
        <button class="btn primary">Enviar pedido</button>
      </form>`;
  };

  screens.analise = () => `${top('Analisando seu pedido', '', {})}
    <div class="content center" role="status" aria-live="polite"><div class="loader" aria-hidden="true"></div>
    <p><b>Estamos analisando seu pedido.</b></p><p class="small">Isso leva só alguns segundos.</p></div>`;

  function decide() {
    const o = state.order;
    const a = age(o.nasc);
    if (!(a >= 18 && a <= 29)) return { ok: false, reason: 'idade', age: a };
    if (RESTRICTED_CPFS.includes(digits(o.cpf))) return { ok: false, reason: 'cpf' };
    let limit = LIMITS_BY_INCOME[o.renda] || 300;
    if (o.pref === 'menor' && Number(o.prefval) > 0) limit = Math.min(limit, Number(o.prefval));
    return { ok: true, limit, offered: LIMITS_BY_INCOME[o.renda] || 300 };
  }

  screens.aprovado = () => {
    const c = state.card;
    if (!c) return screens.home();
    return `${top('Cartão aprovado', 'Seu cartão virtual já está liberado.', { navy: true })}
    <div class="content">
      ${vcard(c)}
      <div class="notice ok">${ic('bolt', 'sm')}<span><b>Pronto para usar agora</b> em compras online e em apps. O cartão físico chega em até 10 dias úteis.</span></div>
      <section class="card"><div class="kv"><span>Limite aprovado</span><b>${brl(c.limit)}</b></div>
        ${c.offered > c.limit ? `<div class="kv"><span>Limite disponível para você</span><b>${brl(c.offered)}</b></div><p class="small">Você escolheu um limite menor. Pode aumentar quando quiser.</p>` : ''}
        <div class="kv"><span>Anuidade</span><b>R$ 0</b></div></section>
      <button class="btn primary" data-go="#/cartao">Ir para a central do cartão</button>
    </div>`;
  };

  function vcard(c) {
    return `<div class="vcard" role="img" aria-label="Cartão virtual ${PRODUCT}, final ${c.last4}">
      <div class="row"><span style="font-weight:700;color:#fff">${PRODUCT}</span><span>virtual</span></div>
      <div><span class="chip" aria-hidden="true" style="display:block;margin-bottom:12px"></span><div class="num">•••• •••• •••• ${c.last4}</div></div>
      <div class="row"><span>${esc(c.holder)}</span><span>${ISSUER}</span></div></div>`;
  }

  screens.recusa = () => {
    const r = state.lastRefusal || {};
    const again = addDays(30);
    const body = r.reason === 'idade'
      ? `<section class="card"><h2>Este cartão é para quem tem de 18 a 29 anos</h2><p>Pela data de nascimento informada, você está fora dessa faixa. Confira se a data está certa.</p></section>
         <button class="btn ghost" data-go="#/pedido/1">Corrigir a data de nascimento</button>`
      : `<section class="card"><h2>Por que não aprovamos</h2><p>Encontramos uma pendência no seu CPF. Com ela, não conseguimos liberar crédito agora.</p></section>
         <section class="card"><h2>O que você pode fazer</h2><ol class="steps-list">
           <li>Consulte seu CPF de graça nos serviços de proteção ao crédito.</li>
           <li>Negocie ou quite a pendência.</li>
           <li>Peça uma nova análise a partir de <b>${again}</b> (30 dias).</li></ol></section>
         <button class="btn primary" data-notify ${state.notifyMe ? 'disabled' : ''}>${state.notifyMe ? ic('check') + ' Pronto, vamos te avisar' : ic('bell') + ' Me avise quando eu puder pedir de novo'}</button>`;
    return `${top('Não foi possível aprovar agora', 'Mas isso pode mudar. Veja o que fazer.', {})}
      <div class="content">${body}<button class="btn ghost" data-go="#/home">Voltar ao início</button></div>`;
  };

  screens.cartao = () => {
    if (state.stage !== 'approved') return `${top('Cartão', '', {})}
      <div class="content"><div class="empty"><span class="bubble">${ic('card', 'lg')}</span><p><b>Você ainda não tem cartão.</b></p><p>Peça o seu em 3 passos, sem abrir conta.</p></div>
      <button class="btn primary" data-go="#/oferta">Ver oferta</button></div>${tabbar('cartao')}`;
    const c = state.card;
    return `${top('Meu cartão', PRODUCT, {})}
    <div class="content">
      ${vcard(c)}
      <section class="card"><div class="kv"><span>Limite disponível</span><b>${brl(c.limit)}</b></div>
        <div class="kv"><span>Fatura atual</span><b>R$ 0,00</b></div>
        <div class="kv"><span>Vencimento</span><b>dia 10</b></div></section>
      <section class="card" aria-labelledby="dsc"><h2 id="dsc">Descontos em apps</h2><p>Quais destes você usaria? Toque em “Tenho interesse”.</p>
        ${PERKS.map((p) => {
          const on = state.interests.includes(p.id);
          return `<div class="perk"><div class="ic">${ic(p.ic)}</div><div class="txt"><h3>${p.name}</h3><p>${p.desc}</p></div>
            ${on ? `<span class="pill">${ic('check', 'sm')}Anotado</span>` : `<button class="btn ghost sm" data-interest="${p.id}" aria-label="Tenho interesse em ${p.name}">Tenho interesse</button>`}</div>`;
        }).join('')}
        <p class="small" style="margin-top:6px">Parceiros em definição. Vamos te avisar quando o desconto estiver ativo.</p></section>
      <button class="btn dark" data-go="#/trilha">Como aumentar meu limite</button>
    </div>${tabbar('cartao')}`;
  };

  screens.trilha = () => {
    if (state.stage !== 'approved') return `${top('Trilha de evolução', '', {})}
      <div class="content"><div class="empty"><span class="bubble">${ic('trend', 'lg')}</span><p><b>A trilha aparece quando você tiver o cartão.</b></p><p>Nela você vê o que faz seu limite crescer.</p></div>
      <button class="btn primary" data-go="#/oferta">Ver oferta</button></div>${tabbar('trilha')}`;
    track('trail_view');
    const c = state.card;
    const done = 0, total = 3;
    return `${top('Trilha de evolução', 'Veja o que faz seu limite crescer', {})}
    <div class="content">
      <section class="card"><p>Seu limite hoje</p><div class="big">${brl(c.limit)}</div>
        <p class="small" style="margin:8px 0 6px">${done} de ${total} passos para a próxima análise, em ${addDays(90)}</p>
        <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="Progresso da trilha"><div style="width:${Math.max(4, done / total * 100)}%"></div></div></section>
      <section class="card"><h2>O que faz seu limite crescer</h2>
        <div class="crit"><span class="st todo">${ic('calendar')}</span><div><h3>Pagar a fatura em dia</h3><p>3 faturas seguidas pagas até o vencimento. (0 de 3)</p></div></div>
        <div class="crit"><span class="st todo">${ic('card')}</span><div><h3>Usar o cartão no dia a dia</h3><p>Pelo menos 3 compras por mês, de qualquer valor. (0 de 3 neste mês)</p></div></div>
        <div class="crit"><span class="st todo">${ic('cap')}</span><div><h3>Formatura</h3><p>${c.estudante ? `Formatura prevista: ${esc(c.formatura || 'não informada')}. ` : ''}Ao se formar, envie o diploma pelo app e ganhe uma nova análise de limite.</p></div></div></section>
      <section class="card"><h2>Prefere um limite menor?</h2><p>Você pode baixar seu limite para um valor que caiba no seu bolso e voltar quando quiser.</p>
        <button class="btn ghost" data-go="#/limite-menor" style="margin-top:10px">Pedir limite menor</button></section>
      ${c.prevLimit ? `<div class="notice ok">${ic('check', 'sm')}<span>Seu limite foi alterado de ${brl(c.prevLimit)} para ${brl(c.limit)}.</span></div>` : ''}
    </div>${tabbar('trilha')}`;
  };

  screens['limite-menor'] = () => {
    const c = state.card;
    if (!c) return screens.home();
    return `${top('Pedir limite menor', `Limite atual: ${brl(c.limit)}`, { back: '#/trilha' })}
    <form class="content" data-form="lower" novalidate>
      <p>Escolha um valor ou digite o limite que você quer.</p>
      <div style="display:flex;gap:8px">${[300, 500, 800].filter((v) => v < c.limit).map((v) => `<button type="button" class="btn ghost" data-pick="${v}">${brl(v)}</button>`).join('')}</div>
      ${field('novo', 'Novo limite (R$)', '', 'inputmode="numeric"', `Entre ${brl(100)} e ${brl(c.limit - 1)}.`)}
      <button class="btn primary">Confirmar novo limite</button>
    </form>`;
  };

  // ---------- Roteador ----------
  function parse() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [path, qs] = h.split('?');
    const parts = path.split('/');
    const params = new URLSearchParams(qs || '');
    return { name: parts[0], arg: parts[1], params };
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  function render() {
    const r = parse();
    const fn = screens[r.name] || screens.home;
    const html = r.name === 'busca' ? fn(r.params.get('q')) : fn(r.arg);
    const app = $('#app');
    app.innerHTML = html;
    app.scrollTop = 0;
    const h1 = $('h1', app);
    document.title = (h1 ? h1.textContent.trim() + ' · ' : '') + 'Primeiro Cartão';
    app.focus({ preventScroll: true });
    track('view', { screen: r.name + (r.arg ? '/' + r.arg : '') });
    if (test.active) test.onScreen();
    if (r.name === 'analise') runAnalysis();
  }

  function runAnalysis() {
    setTimeout(() => {
      const d = decide();
      if (d.ok) {
        const o = state.order;
        state.stage = 'approved';
        state.card = { limit: d.limit, offered: d.offered, last4: digits(o.cpf).slice(-4) || '0000', holder: (o.nome || '').split(' ')[0].toUpperCase(), estudante: !!o.estudante, formatura: o.formatura };
        save(); track('approved', { limit: d.limit });
        go('#/aprovado');
      } else {
        state.lastRefusal = d; save(); track('refused', { reason: d.reason });
        go('#/recusa');
      }
    }, 1800);
  }

  // ---------- Formulários ----------
  function setErr(form, name, msg) {
    const e = $('#' + name + '-e', form); if (e) e.textContent = msg || '';
    const i = form.elements[name]; if (i && i.setAttribute) i.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  function focusFirstError(form) {
    const bad = form.querySelector('[aria-invalid="true"]') || [...form.querySelectorAll('.error')].find((e) => e.textContent);
    if (bad) (bad.focus ? bad : form).focus();
  }

  const handlers = {
    search(form) {
      const q = form.elements.q.value.trim();
      track('search', { q });
      go('#/busca?q=' + encodeURIComponent(q));
    },
    p1(form) {
      const f = form.elements; let ok = true;
      ok &= setErr(form, 'nome', f.nome.value.trim().split(/\s+/).length < 2 ? 'Digite nome e sobrenome.' : '');
      ok &= setErr(form, 'cpf', !cpfValid(f.cpf.value) ? 'CPF inválido. Confira os 11 números.' : '');
      const a = age(f.nasc.value);
      ok &= setErr(form, 'nasc', isNaN(a) ? 'Informe sua data de nascimento.' : (a < 0 || a > 120 ? 'Data inválida.' : ''));
      ok &= setErr(form, 'cel', digits(f.cel.value).length !== 11 ? 'Digite o celular com DDD (11 números).' : '');
      ok &= setErr(form, 'email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()) ? 'E-mail inválido.' : '');
      if (!ok) { track('form_error', { step: 1 }); return focusFirstError(form); }
      Object.assign(state.order, { nome: f.nome.value.trim(), cpf: f.cpf.value, nasc: f.nasc.value, cel: f.cel.value, email: f.email.value.trim() });
      save(); track('order_step', { step: 1 }); go('#/pedido/2');
    },
    p2(form) {
      const f = form.elements; let ok = true;
      ok &= setErr(form, 'ocup', !f.ocup.value ? 'Escolha uma opção.' : '');
      ok &= setErr(form, 'renda', !f.renda.value ? 'Escolha uma faixa de renda.' : '');
      const fy = f.formatura.value.trim();
      ok &= setErr(form, 'formatura', fy && !/^20[2-4]\d$/.test(fy) ? 'Digite um ano com 4 números, como 2027.' : '');
      if (!ok) { track('form_error', { step: 2 }); return focusFirstError(form); }
      Object.assign(state.order, { ocup: f.ocup.value, renda: f.renda.value, estudante: f.estudante.checked, formatura: fy });
      save(); track('order_step', { step: 2 }); go('#/pedido/3');
    },
    p3(form) {
      const f = form.elements; let ok = true;
      const pref = f.pref.value; const pv = Number(digits(f.prefval.value));
      ok &= setErr(form, 'prefval', pref === 'menor' && !(pv >= 100) ? 'Digite um valor a partir de R$ 100.' : '');
      ok &= setErr(form, 'aceite', !f.aceite.checked ? 'Para enviar, aceite o contrato e a consulta ao CPF.' : '');
      if (!ok) { track('form_error', { step: 3 }); return focusFirstError(form); }
      Object.assign(state.order, { pref, prefval: pref === 'menor' ? pv : '', aceite: true });
      save(); track('order_submit', { pref }); go('#/analise');
    },
    lower(form) {
      const c = state.card; const v = Number(digits(form.elements.novo.value));
      if (!setErr(form, 'novo', !(v >= 100 && v < c.limit) ? `Digite um valor entre ${brl(100)} e ${brl(c.limit - 1)}.` : '')) return focusFirstError(form);
      c.prevLimit = c.limit; c.limit = v; save(); track('limit_lower', { from: c.prevLimit, to: v });
      go('#/trilha');
    }
  };

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form]'); if (!form) return;
    e.preventDefault(); handlers[form.dataset.form](form);
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.mask === 'cpf') t.value = maskCpf(t.value);
    if (t.dataset && t.dataset.mask === 'cel') t.value = maskCel(t.value);
  });
  document.addEventListener('change', (e) => {
    if (e.target.name === 'pref') { const w = $('#pref-val-wrap'); if (w) w.hidden = e.target.value !== 'menor'; }
  });
  document.addEventListener('click', (e) => {
    const inPhone = e.target.closest('#phone');
    if (inPhone && test.active) test.tap();
    const el = e.target.closest('[data-go],[data-track],[data-fill],[data-interest],[data-notify],[data-soon],[data-pick],[data-search]');
    if (!el) return;
    if (el.dataset.track) track(el.dataset.track);
    if (el.dataset.fill) {
      const p = TEST_PROFILES[el.dataset.fill]; const form = el.closest('form');
      ['nome', 'cpf', 'nasc', 'cel', 'email'].forEach((k) => { form.elements[k].value = p[k]; });
      Object.assign(state.order, { ocup: p.ocup, renda: p.renda, estudante: p.estudante, formatura: p.formatura }); save();
      track('fill_test_data', { profile: el.dataset.fill });
      return;
    }
    if (el.dataset.interest) {
      if (!state.interests.includes(el.dataset.interest)) state.interests.push(el.dataset.interest);
      save(); track('interest', { perk: el.dataset.interest }); render(); return;
    }
    if (el.hasAttribute('data-notify')) { state.notifyMe = true; save(); track('notify_me'); render(); return; }
    if (el.hasAttribute('data-soon')) { toast('Fora do escopo deste protótipo.'); return; }
    if (el.dataset.pick) { const i = $('#novo'); i.value = el.dataset.pick; i.focus(); return; }
    if (el.dataset.search) { go('#/busca?q=' + encodeURIComponent(el.dataset.search)); track('search', { q: el.dataset.search }); return; }
    if (el.dataset.go) { e.preventDefault(); go(el.dataset.go); }
  });

  function toast(msg) {
    const t = document.createElement('div');
    t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#1B1F27;color:#fff;padding:10px 16px;border-radius:10px;z-index:200;font-size:14px';
    t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800);
  }

  // ---------- Modo teste (?teste=1) ----------
  const TASKS = [
    { id: 'T1', f: 'F1', text: 'Você quer um cartão de crédito sem anuidade. Encontre a oferta no app e descubra qual limite e quais benefícios ele oferece.', setup: 'prospect', goal: 'offer_view', target: 30 },
    { id: 'T2', f: 'F2', text: 'Peça o cartão até conseguir usar o cartão virtual. Use o botão “Preencher com dados de teste”.', setup: 'prospect', goal: 'approved', target: 90 },
    { id: 'T3', f: 'F2', text: 'Imagine que seu pedido foi recusado. Faça o pedido com os dados que o moderador vai ditar e descubra o que fazer depois da recusa.', setup: 'prospect', goal: 'refused', target: 120, note: 'Moderador dita: Bia Santos · CPF 111.444.777-35 · 02/09/2004 · (21) 99876-5432 · bia.teste@exemplo.com' },
    { id: 'T4', f: 'F3', text: 'Você já tem o cartão. Descubra quais descontos em apps ele oferece e mostre interesse no que você mais usaria.', setup: 'approved', goal: 'interest', target: 30 },
    { id: 'T5', f: 'F4', text: 'Descubra o que faz o seu limite crescer. Depois, peça para baixar seu limite para R$ 500.', setup: 'approved', goal: 'limit_lower', target: 60 }
  ];
  const SUS = [
    'Eu acho que gostaria de usar este app com frequência.',
    'Eu achei o app desnecessariamente complexo.',
    'Eu achei o app fácil de usar.',
    'Eu acho que precisaria da ajuda de uma pessoa técnica para conseguir usar o app.',
    'Eu achei que as várias funções do app estavam bem integradas.',
    'Eu achei que havia muita inconsistência no app.',
    'Eu imagino que a maioria das pessoas aprenderia a usar este app rapidamente.',
    'Eu achei o app muito complicado de usar.',
    'Eu me senti muito confiante usando o app.',
    'Eu precisei aprender várias coisas antes de conseguir usar o app.'
  ];

  const test = {
    active: false, run: null, timer: null,
    init() {
      const qs = new URLSearchParams(location.search);
      if (qs.get('teste') !== '1') return;
      this.active = true;
      const cfg = store.get(KEY_TESTCFG, { p: '' });
      const bar = $('#testbar'); bar.hidden = false;
      bar.innerHTML = `<b>Modo teste</b>
        <label style="margin:0;color:#fff">Participante <input id="tb-p" size="4" value="${esc(cfg.p)}" placeholder="P1" aria-label="Código do participante"></label>
        <select id="tb-task" aria-label="Tarefa">${TASKS.map((t) => `<option value="${t.id}">${t.id} · ${t.f}</option>`).join('')}</select>
        <button class="go" id="tb-start">Iniciar tarefa</button>
        <button class="end" id="tb-done" hidden>Terminei</button>
        <button class="quit" id="tb-quit" hidden>Desisti</button>
        <span class="meter" id="tb-meter" aria-live="off">0s · 0 toques</span>
        <button class="neutral" id="tb-sus">SUS</button>
        <button class="neutral" id="tb-csv">Exportar CSV</button>
        <button class="neutral" id="tb-copy">Copiar</button>
        <span id="tb-count" class="small" style="color:#bbb"></span>
        <div class="taskbox" id="tb-text" hidden></div>`;
      $('#tb-p').addEventListener('change', (e) => store.set(KEY_TESTCFG, { p: e.target.value.trim() }));
      $('#tb-start').onclick = () => this.start();
      $('#tb-done').onclick = () => this.finish(true);
      $('#tb-quit').onclick = () => this.finish(false);
      $('#tb-sus').onclick = () => this.sus();
      $('#tb-csv').onclick = () => this.csv();
      $('#tb-copy').onclick = () => this.copy();
      this.count();
    },
    count() { $('#tb-count').textContent = store.get(KEY_TEST, []).length + ' registros'; },
    start() {
      const p = $('#tb-p').value.trim();
      if (!p) { alert('Digite o código do participante (ex.: P1).'); return; }
      const t = TASKS.find((x) => x.id === $('#tb-task').value);
      // prepara o estado inicial da tarefa
      state = fresh();
      if (t.setup === 'approved') {
        Object.assign(state.order, TEST_PROFILES.A);
        state.stage = 'approved';
        state.card = { limit: 1000, offered: 1000, last4: '8909', holder: 'LUCAS', estudante: false, formatura: '' };
      }
      save();
      this.run = { p, task: t, t0: performance.now(), taps: 0, screens: 0, goal: false, path: [] };
      $('#tb-text').hidden = false;
      $('#tb-text').textContent = `${t.id}: ${t.text}` + (t.note ? `  [${t.note}]` : '');
      $('#tb-start').hidden = true; $('#tb-done').hidden = false; $('#tb-quit').hidden = false;
      $('#tb-task').disabled = true;
      this.timer = setInterval(() => this.meter(), 500);
      go(t.setup === 'approved' ? '#/home' : '#/home');
    },
    tap() { if (this.run) { this.run.taps++; this.meter(); } },
    onScreen() { if (this.run) { this.run.screens++; this.run.path.push(parse().name + (parse().arg ? '/' + parse().arg : '')); } },
    onEvent(name) {
      if (this.run && name === this.run.task.goal && !this.run.goal) {
        this.run.goal = true;
        this.run.tGoal = (performance.now() - this.run.t0) / 1000;
        this.run.tapsGoal = this.run.taps;
        this.run.screensGoal = this.run.screens;
      }
    },
    meter() { if (this.run) $('#tb-meter').textContent = `${Math.round((performance.now() - this.run.t0) / 1000)}s · ${this.run.taps} toques`; },
    finish(declared) {
      const r = this.run; if (!r) return;
      clearInterval(this.timer);
      const total = (performance.now() - r.t0) / 1000;
      const t = r.task;
      modal(`<h2>${t.id} · Quão fácil foi esta tarefa?</h2>
        <p class="small">1 = muito difícil · 7 = muito fácil</p>
        <div class="scale" id="seq">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" aria-pressed="false" data-v="${n}">${n}</button>`).join('')}</div>
        <div class="scale-legend"><span>Muito difícil</span><span>Muito fácil</span></div>
        <label for="seq-c" style="margin-top:12px">Comentário ou observação do moderador (opcional)</label>
        <textarea id="seq-c"></textarea>
        <button class="btn primary" id="seq-ok" style="margin-top:12px" disabled>Salvar</button>`, (root, close) => {
        let v = null;
        root.querySelectorAll('#seq button').forEach((b) => b.onclick = () => {
          v = Number(b.dataset.v); root.querySelectorAll('#seq button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          $('#seq-ok', root).disabled = false;
        });
        $('#seq-ok', root).onclick = () => {
          const rows = store.get(KEY_TEST, []);
          rows.push({
            tipo: 'tarefa', participante: r.p, tarefa: t.id, funcionalidade: t.f, versao: VERSION,
            sucesso_objetivo: r.goal ? 'sim' : 'nao', declarou: declared ? 'terminou' : 'desistiu',
            tempo_ate_objetivo_s: r.goal ? r.tGoal.toFixed(1) : '', toques_ate_objetivo: r.goal ? r.tapsGoal : '', telas_ate_objetivo: r.goal ? r.screensGoal : '',
            tempo_total_s: total.toFixed(1), toques_total: r.taps, telas_total: r.screens, tempo_alvo_s: t.target,
            seq: v, comentario: $('#seq-c', root).value.trim(), caminho: r.path.join(' > '), data: new Date().toISOString()
          });
          store.set(KEY_TEST, rows);
          close(); this.reset(); this.count();
        };
      });
    },
    reset() {
      this.run = null; $('#tb-text').hidden = true;
      $('#tb-start').hidden = false; $('#tb-done').hidden = true; $('#tb-quit').hidden = true; $('#tb-task').disabled = false;
      $('#tb-meter').textContent = '0s · 0 toques';
      const sel = $('#tb-task'); if (sel.selectedIndex < sel.options.length - 1) sel.selectedIndex++;
    },
    sus() {
      const p = $('#tb-p').value.trim();
      if (!p) { alert('Digite o código do participante (ex.: P1).'); return; }
      modal(`<h2>Questionário final (SUS)</h2><p class="small">1 = discordo totalmente · 5 = concordo totalmente</p>
        ${SUS.map((q, i) => `<div class="sus-item"><p style="margin:0 0 4px"><b>${i + 1}.</b> ${q}</p><div class="scale five" data-i="${i}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" aria-pressed="false" data-v="${n}" aria-label="${n}">${n}</button>`).join('')}</div></div>`).join('')}
        <label for="sus-c" style="margin-top:12px">O que você mudaria no app? (opcional)</label><textarea id="sus-c"></textarea>
        <button class="btn primary" id="sus-ok" style="margin-top:12px" disabled>Salvar</button>`, (root, close) => {
        const ans = new Array(10).fill(null);
        root.querySelectorAll('.scale.five').forEach((g) => g.querySelectorAll('button').forEach((b) => b.onclick = () => {
          ans[Number(g.dataset.i)] = Number(b.dataset.v);
          g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          $('#sus-ok', root).disabled = ans.some((a) => a == null);
        }));
        $('#sus-ok', root).onclick = () => {
          const score = ans.reduce((s, a, i) => s + (i % 2 === 0 ? a - 1 : 5 - a), 0) * 2.5;
          const rows = store.get(KEY_TEST, []);
          rows.push({ tipo: 'sus', participante: p, versao: VERSION, sus: score, respostas: ans.join('|'), comentario: $('#sus-c', root).value.trim(), data: new Date().toISOString() });
          store.set(KEY_TEST, rows); close(); this.count();
          toast('SUS salvo: ' + score);
        };
      });
    },
    toCsv() {
      const rows = store.get(KEY_TEST, []);
      const cols = ['tipo', 'participante', 'versao', 'tarefa', 'funcionalidade', 'sucesso_objetivo', 'declarou', 'tempo_ate_objetivo_s', 'toques_ate_objetivo', 'telas_ate_objetivo', 'tempo_total_s', 'toques_total', 'telas_total', 'tempo_alvo_s', 'seq', 'sus', 'respostas', 'comentario', 'caminho', 'data'];
      const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      return [cols.join(';')].concat(rows.map((r) => cols.map((c) => q(r[c])).join(';'))).join('\n');
    },
    csv() {
      const blob = new Blob(['﻿' + this.toCsv()], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `teste-usabilidade-${($('#tb-p').value || 'grupo').trim()}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a); a.click(); a.remove();
    },
    copy() {
      const txt = this.toCsv();
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Resultados copiados.'), () => { prompt('Copie os resultados:', txt); });
    }
  };

  function modal(html, wire) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    const close = () => { root.innerHTML = ''; };
    wire($('.modal', root), close);
    const first = root.querySelector('button'); if (first) first.focus();
  }

  // Exposto para testes automatizados
  window.__pc = { reset() { state = fresh(); save(); store.set(KEY_EVENTS, []); }, events: () => store.get(KEY_EVENTS, []), state: () => state };

  window.addEventListener('hashchange', render);
  test.init();
  render();
})();
