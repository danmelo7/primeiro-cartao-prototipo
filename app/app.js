/* Protótipo acadêmico · Jornada do Primeiro Cartão · FIAP POSTECH Grupo 33
   HTML/CSS/JS puro, sem dependências. Estado em localStorage. Valores ilustrativos. */
(function () {
  'use strict';

  const VERSION = 'v2.0';  // v1.4.1 + ajustes dos testes: cliente não cai na oferta, descontos com interesse em qualquer lugar, atalho Descontos, teste travado até Começar
  const KEY_STATE = 'pc_state';
  const KEY_EVENTS = 'pc_events';
  const KEY_TEST = 'pc_test_results';
  const KEY_TESTCFG = 'pc_test_cfg';

  // ---------- Ícones: traço 1,5, geometria mínima, sem preenchimento (desenho próprio, inspirado no Lucide, ISC) ----------
  const ICONS = {
    home: '<path d="M4 10 12 4l8 6v9.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/>',
    trend: '<path d="M4 17 10 11l3.5 3.5L20 8"/><path d="M15 8h5v5"/>',
    back: '<path d="M15 18 9 12l6-6"/>',
    car: '<circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="6.5" r="2"/><path d="M8.5 17.5H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
    play: '<circle cx="12" cy="12" r="8.5"/><path d="M10.5 9v6l4.5-3z"/>',
    bag: '<path d="M5.5 8.5h13l-.9 11a1 1 0 0 1-1 .9H7.4a1 1 0 0 1-1-.9z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    check: '<path d="M19 7 9.5 16.5 5 12"/>',
    pix: '<path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/>',
    userplus: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 19.5a6.5 6.5 0 0 1 11-4.7"/><path d="M18.5 14v6M15.5 17h6"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 2-2.2 3"/><path d="M12 16.6v.1"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 7.9v.1"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    shield: '<path d="M12 20.5s-6.5-2.6-6.5-8.2V6L12 3.5 18.5 6v6.3c0 5.6-6.5 8.2-6.5 8.2z"/>',
    cap: '<path d="M21 9.5 12 5 3 9.5 12 14z"/><path d="M7 11.8V16c2.8 2 7.2 2 10 0v-4.2"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M8.5 3.5v4M15.5 3.5v4M4 10h16"/>',
    bolt: '<path d="M13 3.5 6 13h5.5L11 20.5 18 11h-5.5z"/>',
    arrowdown: '<path d="M12 5v14"/><path d="m6.5 13.5 5.5 5.5 5.5-5.5"/>',
    bell: '<path d="M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 1.5H5z"/><path d="M10.2 20a2 2 0 0 0 3.6 0"/>',
    alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.8V13"/><path d="M12 16.1v.1"/>',
    chevron: '<path d="m9.5 6 6 6-6 6"/>'
  };
  // Fonte proprietária do BB: não fica no repositório. Localmente vem de app/fonts/ (ignorada pelo Git);
  // no site publicado, a publicação gera app/fonts/ a partir de segredos do GitHub (versão reduzida, woff2).
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'fonts/fonts.css'; document.head.appendChild(l); }
  const ic = (name, cls) => `<svg class="icon ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

  // ---------- Dados simulados ----------
  const PRODUCT = 'Wave';
  const ISSUER = 'Banco do Brasil';
  const LIMITS_BY_INCOME = { ate1: 300, '1a2': 600, '2a4': 1000, mais4: 1500, sem: 300 };
  const INCOME_LABEL = { sem: 'Sem renda no momento', ate1: 'Até R$ 1.000', '1a2': 'De R$ 1.001 a R$ 2.000', '2a4': 'De R$ 2.001 a R$ 4.000', mais4: 'Acima de R$ 4.000' };
  const OCC_LABEL = { estudante: 'Estudante', clt: 'Trabalho com carteira assinada', autonomo: 'Autônomo, freelancer ou bicos', sem: 'Sem ocupação no momento' };
  const PERKS = [
    { id: 'mobilidade', ic: 'car', name: 'Apps de corrida', desc: '10% de desconto em 4 corridas por mês' },
    { id: 'streaming', ic: 'play', name: 'Streaming de vídeo e música', desc: '1 mês grátis e 15% de desconto depois' },
    { id: 'delivery', ic: 'bag', name: 'Delivery de comida', desc: 'R$ 10 de desconto em 2 pedidos por mês' }
  ];
  const SEARCH_TERMS = ['cartao', 'cartão', 'credito', 'crédito', 'universitario', 'universitário', 'jovem', 'anuidade', 'ourocard', 'wave', 'limite'];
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
    return `<header class="top navy"><div class="brandline"><img class="logo" src="assets/wv-white.svg" alt="" width="34" height="20"><span class="wordmark">${PRODUCT}</span><span class="endorse">by ${ISSUER}</span></div>
      <div class="top-row" style="margin-top:14px"><h1>Olá</h1></div><p>${has ? 'Seu cartão está ativo.' : 'Seu primeiro cartão começa aqui.'}</p>
      <form class="search" role="search" data-form="search">
        <label for="q" style="position:absolute;left:-9999px">Buscar</label>
        <input id="q" name="q" type="search" placeholder="Buscar (ex.: cartão)" autocomplete="off">
        <button class="btn dark" aria-label="Buscar">${ic('search')}</button>
      </form></header>
    <div class="content">
      ${has ? `<section class="card hero"><span class="tag">Seu cartão</span><p>Limite disponível</p><div class="big">${brl(state.card.limit)}</div>
        <button class="btn primary" data-go="#/cartao">Abrir central do cartão</button></section>`
      : `<section class="card hero" aria-labelledby="ofh"><span class="tag">Entre nessa onda</span>
        <h2 id="ofh">Seu primeiro cartão de crédito, sem abrir conta</h2>
        <p>Para quem tem de 18 a 29 anos. Anuidade zero, limite inicial de até ${brl(1500)} e descontos em apps que você já usa. Resposta na hora.</p>
        <button class="btn primary" data-go="#/oferta" data-track="home_offer_click">Ver oferta</button></section>`}
      <div class="shortcuts" aria-label="Atalhos">
        <button class="shortcut soon" data-soon aria-label="Pix, em breve">${ic('pix')}Pix<em class="soon-tag" aria-hidden="true">Em breve</em></button>
        ${has ? `<button class="shortcut" data-go="#/cartao/descontos">${ic('bag')}Descontos</button>`
          : `<button class="shortcut soon" data-soon aria-label="Abrir conta, em breve">${ic('userplus')}Abrir conta<em class="soon-tag" aria-hidden="true">Em breve</em></button>`}
        <button class="shortcut" data-go="${has ? '#/cartao' : '#/oferta'}">${ic('card')}Cartões</button>
        <button class="shortcut soon" data-soon aria-label="Ajuda, em breve">${ic('help')}Ajuda<em class="soon-tag" aria-hidden="true">Em breve</em></button>
      </div>
      <section class="card flat"><div><p class="eyebrow">Dica</p><p style="color:var(--ink)">Fatura em dia e cartão no dia a dia: é isso que faz o seu limite crescer.</p></div></section>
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
        ${state.stage === 'approved'
          ? `<button class="card" style="text-align:left;border:0;cursor:pointer;display:flex;gap:12px;align-items:center;font:inherit" data-go="#/cartao" data-track="search_result_click">
          <span class="perk" style="padding:0;border:0"><span class="ic">${ic('card')}</span></span>
          <span style="flex:1"><h3>Meu cartão ${PRODUCT} · ativo</h3><p>Limite, fatura, descontos em apps e trilha do limite.</p></span>${ic('chevron', 'sm')}</button>`
          : `<button class="card" style="text-align:left;border:0;cursor:pointer;display:flex;gap:12px;align-items:center;font:inherit" data-go="#/oferta" data-track="search_result_click">
          <span class="perk" style="padding:0;border:0"><span class="ic">${ic('card')}</span></span>
          <span style="flex:1"><h3>${PRODUCT} · anuidade zero</h3><p>Primeiro cartão para quem tem de 18 a 29 anos, sem abrir conta corrente.</p></span>${ic('chevron', 'sm')}</button>`}`
      : `<div class="empty" role="status">${ic('search', 'lg')}<p><b>Nada encontrado para “${esc(q)}”.</b></p><p>Tente “cartão” ou “crédito”.</p></div>`}
    </div>${tabbar('busca')}`;
  };

  function perkList(withInterest) {
    return PERKS.map((p) => {
      if (!withInterest) return `<div class="perk"><div class="ic t-${p.id}">${ic(p.ic)}</div><div class="txt"><h3>${p.name}</h3><p>${p.desc}</p></div></div>`;
      const on = state.interests.includes(p.id);
      return `<div class="perk stack"><div class="ic t-${p.id}">${ic(p.ic)}</div><div class="txt"><h3>${p.name}</h3><p>${p.desc}</p>
        <div class="act">${on ? `<span class="pill">${ic('check', 'sm')}Anotado</span>` : `<button class="btn ghost sm" data-interest="${p.id}" aria-label="Tenho interesse em ${p.name}">Tenho interesse</button>`}</div></div></div>`;
    }).join('');
  }

  screens.oferta = () => {
    track('offer_view');
    const has = state.stage === 'approved';
    return `${top(PRODUCT, `Seu primeiro cartão de crédito, emitido pelo ${ISSUER}`, { back: '#/home', navy: true })}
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
        ${has ? '<p>Quais destes você usaria? Toque em “Tenho interesse”.</p>' : ''}
        ${perkList(has)}
        <p class="small" style="margin-top:6px">${has ? 'Parceiros em definição. Vamos te avisar quando o desconto estiver ativo.' : 'Os descontos ficam disponíveis quando o cartão é aprovado. Parceiros em definição; benefícios ilustrativos.'}</p>
      </section>
      <section class="card">
        <h3>Para quem é</h3><p>Pessoas de 18 a 29 anos, estudantes ou não, com CPF regular.</p>
      </section>
      <div class="notice info">${ic('shield', 'sm')}<span>Cartão emitido pelo ${ISSUER}, com a segurança de um banco com mais de 200 anos.</span></div>
      ${has ? `<div class="notice ok">${ic('check', 'sm')}<span>Você já tem o ${PRODUCT}. Seu cartão está ativo, com limite de ${brl(state.card.limit)}.</span></div>
      <button class="btn primary" data-go="#/cartao">Abrir meu cartão</button>`
      : `<button class="btn primary" data-go="#/pedido/1" data-track="order_start">Pedir meu cartão · 3 passos</button>`}
    </div>`;
  };

  function field(id, lbl, val, attrs, hint) {
    return `<div class="field"><label for="${id}">${lbl}</label><input id="${id}" name="${id}" value="${esc(val || '')}" ${attrs || ''} aria-describedby="${id}-e ${id}-h">
      ${hint ? `<div class="hint" id="${id}-h">${hint}</div>` : `<span id="${id}-h"></span>`}<div class="error" id="${id}-e" role="alert"></div></div>`;
  }

  screens.pedido = (step) => {
    if (state.stage === 'approved') return screens.oferta();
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
    return `${top('Cartão aprovado!', 'Parabéns, seu Wave chegou. O cartão virtual já está liberado.', {})}
    <div class="content celebrate">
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
      <div class="row"><span class="brandmark"><img src="assets/wv-white.svg" alt="" width="30" height="18">${PRODUCT}</span><span>virtual</span></div>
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
      <div class="content"><div class="empty">${ic('card', 'lg')}<p><b>Você ainda não tem cartão.</b></p><p>Peça o seu em 3 passos, sem abrir conta.</p></div>
      <button class="btn primary" data-go="#/oferta">Ver oferta</button></div>${tabbar('cartao')}`;
    const c = state.card;
    return `${top('Meu cartão', PRODUCT, {})}
    <div class="content">
      ${vcard(c)}
      <section class="card"><div class="kv"><span>Limite disponível</span><b>${brl(c.limit)}</b></div>
        <div class="kv"><span>Fatura atual</span><b>R$ 0,00</b></div>
        <div class="kv"><span>Vencimento</span><b>dia 10</b></div></section>
      <section class="card" aria-labelledby="dsc"><h2 id="dsc">Descontos em apps</h2><p>Quais destes você usaria? Toque em “Tenho interesse”.</p>
        ${perkList(true)}
        <p class="small" style="margin-top:6px">Parceiros em definição. Vamos te avisar quando o desconto estiver ativo.</p></section>
      <button class="btn dark" data-go="#/trilha">Como aumentar meu limite</button>
    </div>${tabbar('cartao')}`;
  };

  screens.trilha = () => {
    if (state.stage !== 'approved') return `${top('Trilha de evolução', '', {})}
      <div class="content"><div class="empty">${ic('trend', 'lg')}<p><b>A trilha aparece quando você tiver o cartão.</b></p><p>Nela você vê o que faz seu limite crescer.</p></div>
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
    if (r.name === 'cartao' && r.arg === 'descontos') { const d = $('#dsc', app); if (d) d.closest('section').scrollIntoView({ block: 'start' }); }
    const h1 = $('h1', app);
    document.title = (h1 ? h1.textContent.trim() + ' · ' : '') + 'Wave';
    app.focus({ preventScroll: true });
    track('view', { screen: r.name + (r.arg ? '/' + r.arg : '') });
    if (test.active) test.onScreen();
    if (r.name === 'analise') runAnalysis();
  }

  // Confete nas cores da paleta, disparado só no momento da aprovação. Respeita "reduzir movimento".
  function celebrate() {
    const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); // sem movimento: confete parado que só esmaece
    const phone = $('#phone'); const r = phone.getBoundingClientRect();
    const W = r.width, H = r.height, dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = document.createElement('canvas'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
    phone.appendChild(c);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const colors = ['#465EFF', '#3333BD', '#54DCFC', '#FCFC30', '#826DF0', '#00EBD0', '#FF6E91', '#FFFFFF'];
    const parts = Array.from({ length: 160 }, (_, i) => {
      const left = i % 2 === 0;
      return { x: left ? W * 0.08 : W * 0.92, y: H * 0.92, vx: (left ? 1 : -1) * (1.5 + Math.random() * 5.5), vy: -(9 + Math.random() * 9),
        s: 5 + Math.random() * 6, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.35, col: colors[i % colors.length], round: Math.random() < 0.3, delay: Math.random() * 250 };
    });
    const t0 = performance.now(); let last = t0;
    (function frame(t) {
      const k = Math.min(2.5, (t - last) / 16.7); last = t; const el = t - t0;
      g.clearRect(0, 0, W, H);
      const fade = calm ? Math.max(0, 1 - el / 1800) : Math.max(0, 1 - Math.max(0, el - 2300) / 900);
      for (const p of parts) {
        if (el < p.delay) continue;
        if (calm) { if (!p.placed) { p.placed = true; p.x = Math.random() * W; p.y = H * (0.12 + Math.random() * 0.45); } } else {
        p.vy += 0.28 * k; p.vx *= Math.pow(0.985, k); p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; }
        g.save(); g.globalAlpha = fade; g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.col;
        if (p.round) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, Math.PI * 2); g.fill(); }
        else g.fillRect(-p.s / 2, -p.s * 0.8, p.s, p.s * 1.6 * Math.abs(Math.cos(p.rot * 1.7)) + 1);
        g.restore();
      }
      if (el < 3200) requestAnimationFrame(frame); else c.remove();
    })(t0);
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
        setTimeout(celebrate, 120);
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
    if (inPhone && test.active && !e.target.closest('.sbar')) test.tap();
    const el = e.target.closest('[data-go],[data-track],[data-fill],[data-interest],[data-notify],[data-soon],[data-pick],[data-search]');
    if (!el) return;
    if (el.dataset.track) track(el.dataset.track);
    if (el.dataset.fill) {
      // No modo teste, cada tarefa define o perfil: T1 preenche o Lucas (aprova), T2 a Bia (recusa)
      const prof = (test.run && test.run.task.profile) || el.dataset.fill;
      const p = TEST_PROFILES[prof]; const form = el.closest('form');
      ['nome', 'cpf', 'nasc', 'cel', 'email'].forEach((k) => { form.elements[k].value = p[k]; });
      Object.assign(state.order, { ocup: p.ocup, renda: p.renda, estudante: p.estudante, formatura: p.formatura }); save();
      track('fill_test_data', { profile: prof }); toast('Dados de teste preenchidos. Toque em Continuar.');
      return;
    }
    if (el.dataset.interest) {
      if (!state.interests.includes(el.dataset.interest)) state.interests.push(el.dataset.interest);
      const app = $('#app'); const y = app.scrollTop; const perk = PERKS.find((p) => p.id === el.dataset.interest);
      save(); track('interest', { perk: el.dataset.interest }); render(); app.scrollTop = y;
      toast(`Anotado: ${perk ? perk.name.toLowerCase() : 'desconto'}. A gente te avisa quando estiver ativo.`); return;
    }
    if (el.hasAttribute('data-notify')) { state.notifyMe = true; save(); track('notify_me'); render(); return; }
    if (el.hasAttribute('data-soon')) { toast('Em breve no app. Neste protótipo, só o cartão está disponível.'); return; }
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

  // ---------- Modo teste (?teste=1&p=P1) · autoaplicado pelo participante ----------
  // 4 tarefas em sequência → nota de facilidade (SEQ) → questionário final (SUS + 3 perguntas) → envio pelo WhatsApp.
  const TASKS = [
    { id: 'T1', f: 'F1+F2', text: 'Você quer um cartão de crédito sem anuidade. Encontre a oferta do Wave, veja o limite e os descontos e peça o cartão até ele ficar pronto para usar.',
      hint: 'Na tela "Seus dados", toque em "Preencher com dados de teste". Não precisa digitar nada.', setup: 'prospect', goal: 'approved', sub: 'offer_view', target: 120, profile: 'A',
      ask: 'O pedido foi mais rápido ou mais lento do que você esperava? Algum passo te deixou em dúvida?' },
    { id: 'T2', f: 'F2', text: 'Agora imagine que você é a Bia, outra pessoa. Peça o cartão para ela. O pedido da Bia não vai ser aprovado: descubra por quê e o que ela pode fazer depois.',
      hint: 'Toque de novo em "Preencher com dados de teste": desta vez ele preenche os dados da Bia.', setup: 'prospect', goal: 'refused', target: 90, profile: 'B',
      ask: 'Pelo que você entendeu, o que a Bia pode fazer agora? Ficou claro por que não aprovou?' },
    { id: 'T3', f: 'F3', text: 'Você já tem o cartão. Descubra quais descontos em apps ele oferece e mostre interesse no desconto que você mais usaria.',
      hint: '', setup: 'approved', goal: 'interest', target: 30,
      ask: 'Esses descontos fariam você usar este cartão como principal? Faltou algum?' },
    { id: 'T4', f: 'F4', text: 'Descubra o que faz o seu limite crescer. Depois, peça para baixar o seu limite para R$ 500.',
      hint: '', setup: 'approved', goal: 'limit_lower', target: 60,
      ask: 'Você pediria um limite menor na vida real? Ficou claro como o limite cresce?' }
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
  const COLS = ['tipo', 'participante', 'versao', 'tarefa', 'funcionalidade', 'sucesso_objetivo', 'declarou', 'tempo_ate_objetivo_s', 'toques_ate_objetivo', 'telas_ate_objetivo',
    'tempo_ate_oferta_s', 'tempo_total_s', 'toques_total', 'telas_total', 'tempo_alvo_s', 'seq', 'sus', 'respostas', 'nps', 'trocaria_se', 'desistiria_se', 'idade', 'conta_bb', 'cartao_principal', 'comentario', 'caminho', 'data'];

  const test = {
    active: false, run: null, timer: null, cfg: null,
    init() {
      const qs = new URLSearchParams(location.search);
      if (qs.get('teste') !== '1') return;
      this.active = true;
      document.body.classList.add('has-testbar');
      this.cfg = Object.assign({ p: '', idx: 0, consent: false, susDone: false }, store.get(KEY_TESTCFG, {}));
      const p = (qs.get('p') || '').trim().toUpperCase();
      if (p && p !== this.cfg.p) this.cfg = { p, idx: 0, consent: false, susDone: false }; // novo participante neste aparelho
      if (p && store.get(KEY_TEST, []).some((r) => r.participante !== p)) store.set(KEY_TEST, store.get(KEY_TEST, []).filter((r) => r.participante === p));
      this.saveCfg();
      $('#testbar').hidden = false;
      this.paint();
      if (!this.cfg.consent || !this.cfg.p) this.welcome();
    },
    saveCfg() { store.set(KEY_TESTCFG, this.cfg); },
    // Faixa do teste: mostra sempre o próximo passo, com um único botão principal
    paint() {
      const bar = $('#testbar'); const c = this.cfg; const n = TASKS.length;
      document.body.classList.toggle('test-locked', !this.run && c.idx < n);
      const help = `<button class="tb-help" id="tb-help" aria-label="Ver instruções do teste">?</button>`;
      if (this.run) {
        const t = this.run.task;
        bar.innerHTML = `<div class="tb-head"><span class="tb-step">Tarefa ${TASKS.indexOf(t) + 1} de ${n} · em andamento</span><span class="tb-meter" id="tb-meter">0s</span>${help}</div>
          <div class="tb-task"><p>${esc(t.text)}</p>${t.hint ? `<p class="tb-hint">${esc(t.hint)}</p>` : ''}</div>
          <div class="tb-actions"><button class="tb-btn done" id="tb-done">✓ Terminei</button><button class="tb-btn quit" id="tb-quit">Não consegui</button></div>`;
        $('#tb-done').onclick = () => this.finish(true);
        $('#tb-quit').onclick = () => { if (confirm('Quer mesmo encerrar esta tarefa sem concluir? Tudo bem, isso também ajuda a gente.')) this.finish(false); };
        this.meter();
      } else if (c.idx < n) {
        const t = TASKS[c.idx];
        bar.innerHTML = `<div class="tb-head"><span class="tb-step">Tarefa ${c.idx + 1} de ${n} · leia e toque em Começar</span>${help}</div>
          <div class="tb-task"><p>${esc(t.text)}</p>${t.hint ? `<p class="tb-hint">${esc(t.hint)}</p>` : ''}</div>
          <div class="tb-actions"><button class="tb-btn go" id="tb-start">Começar tarefa ${c.idx + 1}</button></div>`;
        $('#tb-start').onclick = () => this.start();
      } else if (!c.susDone) {
        bar.innerHTML = `<div class="tb-head"><span class="tb-step">Tarefas concluídas · falta 1 etapa</span>${help}</div>
          <div class="tb-task"><p>Última etapa: o questionário final, com 10 frases sobre o app e 6 perguntas rápidas. Leva uns 3 minutos.</p></div>
          <div class="tb-actions"><button class="tb-btn go" id="tb-sus">Responder o questionário final</button></div>`;
        $('#tb-sus').onclick = () => this.sus();
      } else {
        bar.innerHTML = `<div class="tb-head"><span class="tb-step">Teste concluído · obrigado!</span>${help}</div>
          <div class="tb-task"><p>Falta só enviar: toque no botão verde e mande a mensagem para quem te convidou.</p></div>
          <div class="tb-actions"><button class="tb-btn wa" id="tb-send">Enviar resultados pelo WhatsApp</button><button class="tb-btn quit" id="tb-copy">Copiar</button></div>`;
        $('#tb-send').onclick = () => this.send();
        $('#tb-copy').onclick = () => this.copy();
      }
      $('#tb-help').onclick = () => this.welcome();
      if (window.__sbar) window.__sbar();
    },
    welcome() {
      const c = this.cfg; const first = !c.consent;
      modal(`<p class="eyebrow">Teste do app Wave</p><h2>Antes de começar, leia com calma (1 minuto)</h2>
        <ol class="howto">
          <li><b>O que é:</b> um protótipo de cartão de crédito para jovens. A gente está testando <b>o app, não você</b>. Não existe resposta certa ou errada.</li>
          <li><b>Como funciona:</b> são <b>4 tarefas curtas</b> e um <b>questionário final</b>. Leva uns 10 minutos.</li>
          <li><b>A faixa escura no topo</b> é do teste: ela mostra a tarefa e os botões. O resto da tela é o app.</li>
          <li>Em cada tarefa: leia, toque em <b>Começar</b>, faça no app e toque em <b>✓ Terminei</b> quando achar que concluiu. Se travar, toque em <b>Não consegui</b>.</li>
          <li><b>Não use seus dados reais.</b> No pedido, toque em <b>"Preencher com dados de teste"</b>. Não precisa digitar nada.</li>
          <li>Para rolar a tela, arraste o dedo ou use a <b>barra azul</b> à direita.</li>
          <li>No fim, toque em <b>Enviar resultados pelo WhatsApp</b> e mande a mensagem para quem te convidou.</li>
        </ol>
        <p class="small">Sua participação é anônima: você aparece só como um código. Nada é enviado sem você tocar em Enviar. Você pode parar quando quiser.</p>
        ${c.p ? `<p class="small">Seu código: <b>${esc(c.p)}</b></p>` : `<div class="field"><label for="w-p">Seu código de participante (quem te convidou informa, ex.: P3)</label><input id="w-p" maxlength="4" autocomplete="off" style="text-transform:uppercase"></div>`}
        ${first ? `<label class="check" style="margin-top:12px"><input type="checkbox" id="w-ok"> Li e concordo em participar do teste.</label>` : ''}
        <button class="btn primary" id="w-go" style="margin-top:14px" ${first ? 'disabled' : ''}>${first ? 'Entendi, vamos começar' : 'Voltar ao teste'}</button>`, (root, close) => {
        const ok = $('#w-ok', root); const pi = $('#w-p', root); const go = $('#w-go', root);
        const upd = () => { go.disabled = (ok && !ok.checked) || (pi && !pi.value.trim()); };
        if (ok) ok.onchange = upd; if (pi) pi.oninput = upd;
        go.onclick = () => {
          if (pi) c.p = pi.value.trim().toUpperCase();
          c.consent = true; this.saveCfg(); close(); this.paint();
        };
      }, { locked: first });
    },
    start() {
      const t = TASKS[this.cfg.idx];
      state = fresh();
      if (t.setup === 'approved') {
        Object.assign(state.order, TEST_PROFILES.A);
        state.stage = 'approved';
        state.card = { limit: 1000, offered: 1000, last4: '8909', holder: 'LUCAS', estudante: false, formatura: '' };
      }
      save();
      this.run = { p: this.cfg.p, task: t, t0: performance.now(), taps: 0, screens: 0, goal: false, path: [] };
      this.paint();
      this.timer = setInterval(() => this.meter(), 1000);
      go('#/home');
    },
    tap() { if (this.run) this.run.taps++; },
    onScreen() { if (this.run) { this.run.screens++; this.run.path.push(parse().name + (parse().arg ? '/' + parse().arg : '')); } },
    onEvent(name) {
      const r = this.run; if (!r) return;
      if (name === r.task.sub && r.tSub == null) r.tSub = (performance.now() - r.t0) / 1000;
      if (name === r.task.goal && !r.goal) {
        r.goal = true; r.tGoal = (performance.now() - r.t0) / 1000; r.tapsGoal = r.taps; r.screensGoal = r.screens;
      }
    },
    meter() { const m = $('#tb-meter'); if (this.run && m) m.textContent = `${Math.round((performance.now() - this.run.t0) / 1000)}s`; },
    finish(declared) {
      const r = this.run; if (!r) return;
      clearInterval(this.timer);
      const total = (performance.now() - r.t0) / 1000;
      const t = r.task; const i = TASKS.indexOf(t);
      modal(`<p class="eyebrow">Tarefa ${i + 1} de ${TASKS.length} · ${declared ? 'concluída' : 'encerrada'}</p><h2>Quão fácil foi esta tarefa?</h2>
        <div class="scale" id="seq">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" aria-pressed="false" data-v="${n}">${n}</button>`).join('')}</div>
        <div class="scale-legend"><span>1 · Muito difícil</span><span>7 · Muito fácil</span></div>
        <label for="seq-c" style="margin-top:14px">${esc(t.ask)} <span class="small">(opcional)</span></label>
        <textarea id="seq-c" placeholder="Escreva do seu jeito"></textarea>
        <button class="btn primary" id="seq-ok" style="margin-top:12px" disabled>Escolha uma nota de 1 a 7</button>`, (root, close) => {
        let v = null; const ok = $('#seq-ok', root);
        root.querySelectorAll('#seq button').forEach((b) => b.onclick = () => {
          v = Number(b.dataset.v); root.querySelectorAll('#seq button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          ok.disabled = false; ok.textContent = i < TASKS.length - 1 ? 'Salvar e ir para a próxima tarefa' : 'Salvar e ir para o questionário final';
        });
        ok.onclick = () => {
          this.push({
            tipo: 'tarefa', participante: r.p, tarefa: t.id, funcionalidade: t.f, versao: VERSION,
            sucesso_objetivo: r.goal ? 'sim' : 'nao', declarou: declared ? 'terminou' : 'desistiu',
            tempo_ate_objetivo_s: r.goal ? r.tGoal.toFixed(1) : '', toques_ate_objetivo: r.goal ? r.tapsGoal : '', telas_ate_objetivo: r.goal ? r.screensGoal : '',
            tempo_ate_oferta_s: r.tSub != null ? r.tSub.toFixed(1) : '',
            tempo_total_s: total.toFixed(1), toques_total: r.taps, telas_total: r.screens, tempo_alvo_s: t.target,
            seq: v, comentario: $('#seq-c', root).value.trim(), caminho: r.path.join(' > '), data: new Date().toISOString()
          });
          this.run = null; this.cfg.idx = i + 1; this.saveCfg();
          state = fresh(); save(); go('#/home');
          close(); this.paint();
          if (this.cfg.idx >= TASKS.length) this.susIntro();
        };
      }, { locked: true });
    },
    push(row) { const rows = store.get(KEY_TEST, []); rows.push(row); store.set(KEY_TEST, rows); },
    susIntro() {
      modal(`<p class="eyebrow">As 4 tarefas acabaram</p><h2>Falta só o questionário final</h2>
        <p>São <b>10 frases sobre o app</b>. Para cada uma, toque num número de <b>1 (discordo totalmente)</b> a <b>5 (concordo totalmente)</b>. Responda pela primeira impressão.</p>
        <p>Depois vêm <b>6 perguntas rápidas</b> (3 sobre o app e 3 sobre você) e o botão para enviar seus resultados. Leva uns 3 minutos.</p>
        <button class="btn primary" id="si-go" style="margin-top:8px">Responder agora</button>`, (root, close) => {
        $('#si-go', root).onclick = () => { close(); this.sus(); };
      }, { locked: true });
    },
    sus() {
      const scale = (name, n, from) => `<div class="scale ${n === 5 ? 'five' : 'eleven'}" data-q="${name}">${Array.from({ length: n }, (_, k) => k + from).map((v) => `<button type="button" aria-pressed="false" data-v="${v}">${v}</button>`).join('')}</div>`;
      modal(`<p class="eyebrow">Questionário final · parte 1 de 2</p><h2>O que você achou do app?</h2>
        <p class="small">Para cada frase: <b>1 = discordo totalmente</b> · <b>5 = concordo totalmente</b></p>
        ${SUS.map((q, i) => `<div class="sus-item" id="si-${i}"><p><b>${i + 1}.</b> ${q}</p>${scale('s' + i, 5, 1)}<div class="scale-legend"><span>Discordo</span><span>Concordo</span></div></div>`).join('')}
        <p class="eyebrow" style="margin-top:18px">Parte 2 de 2 · 3 perguntas rápidas</p>
        <div class="sus-item"><p><b>11.</b> De 0 a 10, quanto você recomendaria este cartão a um amigo?</p>${scale('nps', 11, 0)}<div class="scale-legend"><span>0 · Nada</span><span>10 · Com certeza</span></div></div>
        <label for="q-troca" style="margin-top:12px">12. O que faria você trocar o seu cartão principal por este? <span class="small">(opcional)</span></label><textarea id="q-troca"></textarea>
        <label for="q-desist" style="margin-top:12px">13. Se você fosse pedir este cartão hoje, o que te faria desistir no meio? <span class="small">(opcional)</span></label><textarea id="q-desist"></textarea>
        <p class="eyebrow" style="margin-top:18px">Sobre você · 3 perguntas rápidas</p>
        <div class="sus-item"><p><b>14.</b> Você tem conta no Banco do Brasil?</p><div class="scale yn" data-q="bb"><button type="button" aria-pressed="false" data-v="sim">Sim</button><button type="button" aria-pressed="false" data-v="nao">Não</button></div></div>
        <label for="q-idade" style="margin-top:12px">15. Sua idade <span class="small">(opcional)</span></label><input id="q-idade" inputmode="numeric" maxlength="2" autocomplete="off">
        <label for="q-banco" style="margin-top:12px">16. De qual banco é o cartão de crédito que você mais usa? <span class="small">(opcional; se não tiver, escreva "nenhum")</span></label><input id="q-banco" maxlength="40" autocomplete="off">
        <label for="sus-c" style="margin-top:12px">Quer comentar mais alguma coisa? <span class="small">(opcional)</span></label><textarea id="sus-c"></textarea>
        <button class="btn primary" id="sus-ok" style="margin-top:14px" disabled>Responda as perguntas de escolha (0 de 12)</button>`, (root, close) => {
        const ans = {}; const ok = $('#sus-ok', root); const need = SUS.length + 2;
        root.querySelectorAll('[data-q]').forEach((g) => g.querySelectorAll('button').forEach((b) => b.onclick = () => {
          ans[g.dataset.q] = g.dataset.q === 'bb' ? b.dataset.v : Number(b.dataset.v);
          g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          g.closest('.sus-item').classList.add('answered');
          const k = Object.keys(ans).length;
          ok.disabled = k < need; ok.textContent = k < need ? `Responda as perguntas de escolha (${k} de ${need})` : 'Salvar e ver como enviar';
        }));
        ok.onclick = () => {
          const a = SUS.map((_, i) => ans['s' + i]);
          const score = a.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
          this.push({ tipo: 'sus', participante: this.cfg.p, versao: VERSION, sus: score, respostas: a.join('|'), nps: ans.nps,
            trocaria_se: $('#q-troca', root).value.trim(), desistiria_se: $('#q-desist', root).value.trim(), idade: digits($('#q-idade', root).value), conta_bb: ans.bb, cartao_principal: $('#q-banco', root).value.trim(), comentario: $('#sus-c', root).value.trim(), data: new Date().toISOString() });
          this.cfg.susDone = true; this.saveCfg(); close(); this.paint(); this.thanks();
        };
      }, { locked: true });
    },
    thanks() {
      modal(`<p class="eyebrow">Teste concluído</p><h2>Obrigado! Falta só 1 passo</h2>
        <p>Toque no botão verde. O WhatsApp vai abrir com os seus resultados já escritos: <b>escolha a conversa de quem te convidou e envie</b>.</p>
        <button class="btn wa" id="th-send" style="margin-top:8px">Enviar resultados pelo WhatsApp</button>
        <p class="small" style="margin-top:12px">Se o WhatsApp não abrir, toque em Copiar e cole na conversa.</p>
        <button class="btn ghost" id="th-copy">Copiar resultados</button>
        <button class="btn ghost" id="th-close" style="margin-top:8px;border:0">Fechar</button>`, (root, close) => {
        $('#th-send', root).onclick = () => this.send();
        $('#th-copy', root).onclick = () => this.copy();
        $('#th-close', root).onclick = close;
      });
    },
    message() {
      const rows = store.get(KEY_TEST, []).filter((r) => r.participante === this.cfg.p);
      const sus = rows.find((r) => r.tipo === 'sus');
      const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/\s*\n\s*/g, ' ') + '"';
      const csv = [COLS.join(';')].concat(rows.map((r) => COLS.map((c) => q(r[c])).join(';'))).join('\n');
      const resumo = TASKS.map((t) => { const r = rows.find((x) => x.tarefa === t.id); return `${t.id}: ${r ? (r.sucesso_objetivo === 'sim' ? 'concluiu' : 'não concluiu') + ', nota ' + r.seq : 'não feita'}`; }).join(' · ');
      return `Teste Wave · ${this.cfg.p} · ${new Date().toLocaleDateString('pt-BR')}\n${resumo}${sus ? ' · SUS ' + sus.sus : ''}\n\n--- dados (não precisa ler) ---\n${csv}`;
    },
    send() {
      const txt = this.message();
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      window.location.href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    },
    copy() {
      const txt = this.message();
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Copiado. Agora cole na conversa do WhatsApp.'), () => {
        modal(`<h2>Copie os resultados</h2><p class="small">Toque e segure no texto, escolha Selecionar tudo e Copiar. Depois cole na conversa do WhatsApp.</p><textarea id="cp-t" readonly style="min-height:180px;font-size:12px"></textarea><button class="btn primary" id="cp-x" style="margin-top:10px">Fechar</button>`, (root, close) => {
          const ta = $('#cp-t', root); ta.value = txt; ta.focus(); ta.select(); $('#cp-x', root).onclick = () => { close(); this.thanks(); };
        });
      });
    }
  };

  function modal(html, wire, opts) {
    opts = opts || {};
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    const close = () => { root.innerHTML = ''; };
    if (!opts.locked) root.querySelector('.modal-back').addEventListener('click', (e) => { if (e.target.classList.contains('modal-back')) close(); });
    wire($('.modal', root), close);
    const m = $('.modal', root); m.scrollTop = 0; m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true });
  }

  // Exposto para testes automatizados
  window.__pc = { reset() { state = fresh(); save(); store.set(KEY_EVENTS, []); }, events: () => store.get(KEY_EVENTS, []), state: () => state };

  // ---------- Barra de rolagem visível e arrastável (o celular esconde a barra nativa) ----------
  (function scrollbar() {
    const app = $('#app'); const phone = $('#phone');
    const bar = document.createElement('div'); bar.className = 'sbar'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="sbar-thumb"></div>'; phone.appendChild(bar);
    const thumb = bar.firstChild; let drag = null;
    function update() {
      const ch = app.clientHeight, sh = app.scrollHeight;
      bar.style.top = app.offsetTop + 'px'; bar.style.height = ch + 'px';
      if (sh <= ch + 2) { bar.hidden = true; return; }
      bar.hidden = false;
      const th = Math.max(48, ch * ch / sh);
      thumb.style.height = th + 'px';
      thumb.style.transform = 'translateY(' + ((ch - th) * app.scrollTop / (sh - ch)) + 'px)';
    }
    function toScroll(y) { const ch = app.clientHeight, sh = app.scrollHeight, th = thumb.offsetHeight; app.scrollTop = (y / Math.max(1, ch - th)) * (sh - ch); }
    bar.addEventListener('pointerdown', (e) => {
      e.preventDefault(); bar.setPointerCapture(e.pointerId); bar.classList.add('on');
      const r = bar.getBoundingClientRect(); const tr = thumb.getBoundingClientRect();
      if (e.clientY < tr.top || e.clientY > tr.bottom) toScroll(e.clientY - r.top - thumb.offsetHeight / 2);
      drag = { y: e.clientY, top: thumb.getBoundingClientRect().top - r.top };
    });
    bar.addEventListener('pointermove', (e) => { if (drag) toScroll(drag.top + e.clientY - drag.y); });
    const end = () => { drag = null; bar.classList.remove('on'); };
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    app.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', update);
    new MutationObserver(() => requestAnimationFrame(update)).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.__sbar = () => requestAnimationFrame(update);
    // Com o teclado aberto, leva o campo em foco para o meio da área visível
    app.addEventListener('focusin', (e) => {
      if (!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      setTimeout(() => { e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }); update(); }, 350);
    });
  })();

  window.addEventListener('hashchange', render);
  test.init();
  render();
})();
