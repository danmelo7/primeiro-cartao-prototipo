// Gera o esqueleto do Entregável 1 (relatório da Fase 3) em .docx.
// Uso: node tools/relatorio/gerar-relatorio.js
// Saída: entregaveis/relatorio/TC-Fase3-Grupo33-Relatorio.docx
// Convenção: fundo amarelo = PENDENTE (falta informação); fundo azul-claro = A CONFIRMAR.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, HeadingLevel,
  AlignmentType, WidthType, BorderStyle, ShadingType, LevelFormat, PageBreak, Footer, Header,
  PageNumber, TableOfContents, ExternalHyperlink, VerticalAlign,
} = require('docx');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT_DIR = path.join(ROOT, 'entregaveis', 'relatorio');
const OUT = path.join(OUT_DIR, 'TC-Fase3-Grupo33-Relatorio.docx');

// Paleta do relatório da Fase 2 (marinho e dourado)
const NAVY = '1F2A44';
const GOLD = 'B8912F';
const GOLD_SOFT = 'F6EFD9';
const GRAY = '5E6371';
const PEND_FILL = 'FFF2B3';
const PEND_LINE = 'D4A017';
const CONF_FILL = 'DDEBFF';
const CONF_LINE = '3B6FD8';
const FONT = 'Arial';
const W = 9638; // largura útil A4 com margens de 2 cm (DXA)

// ---------- helpers de texto ----------
function runs(text, base = {}) {
  // **negrito** dentro do texto
  return String(text).split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((t) =>
    t.startsWith('**') ? new TextRun({ ...base, text: t.slice(2, -2), bold: true }) : new TextRun({ ...base, text: t }));
}
const p = (text, opts = {}) => new Paragraph({ spacing: { after: 120, line: 300 }, ...opts, children: runs(text, opts.run || {}) });
const small = (text) => new Paragraph({ spacing: { after: 160 }, children: runs(text, { size: 18, color: GRAY, italics: true }) });
const h1 = (text, pageBreak = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: pageBreak, children: [new TextRun(text)] });
const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
const h3 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(text)] });
const bullet = (text, level = 0) => new Paragraph({ numbering: { reference: 'bullets', level }, spacing: { after: 60, line: 290 }, children: runs(text) });
const num = (text, ref = 'nums') => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 60, line: 290 }, children: runs(text) });
const link = (text, url) => new ExternalHyperlink({ link: url, children: [new TextRun({ text, style: 'Hyperlink' })] });

// Caixa de pendência (amarela) ou de confirmação (azul)
function box(kind, title, lines) {
  const isPend = kind === 'pend';
  const fill = isPend ? PEND_FILL : CONF_FILL;
  const line = isPend ? PEND_LINE : CONF_LINE;
  const label = isPend ? 'PENDENTE' : 'A CONFIRMAR';
  const border = { style: BorderStyle.SINGLE, size: 18, color: line, space: 6 };
  const common = { shading: { type: ShadingType.CLEAR, fill, color: 'auto' }, border: { left: border }, indent: { left: 120 } };
  const out = [new Paragraph({ ...common, spacing: { before: 120, after: 40 }, keepNext: true,
    children: [new TextRun({ text: `${label} · `, bold: true, color: isPend ? '7A5A00' : '1D4A9E' }), new TextRun({ text: title, bold: true })] })];
  lines.forEach((l, i) => out.push(new Paragraph({ ...common, spacing: { after: i === lines.length - 1 ? 160 : 20 }, keepNext: i < lines.length - 1,
    children: [new TextRun({ text: '›  ', color: line, bold: true }), ...runs(l, { size: 20 })] })));
  return out;
}
const pend = (title, lines = []) => box('pend', title, lines);
const conf = (title, lines = []) => box('conf', title, lines);
// Marcador curto dentro do texto
const inlinePend = (text) => new TextRun({ text: `[PENDENTE: ${text}]`, bold: true, shading: { type: ShadingType.CLEAR, fill: PEND_FILL, color: 'auto' } });

// ---------- tabelas ----------
const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: 'C8CCD6' };
const borders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };
function cell(content, width, { head = false, fill, bold = false } = {}) {
  const paras = (Array.isArray(content) ? content : [content]).map((c) => {
    if (c instanceof Paragraph) return c;
    if (c && c.__pendCell) return new Paragraph({ children: [new TextRun({ text: c.text, bold: true, size: 18, color: '7A5A00' })] });
    return new Paragraph({ children: runs(c ?? '', { size: 18, bold: head || bold, color: head ? 'FFFFFF' : undefined }) });
  });
  let shade = head ? NAVY : fill;
  if (!head && !Array.isArray(content) && content && content.__pendCell) shade = PEND_FILL;
  return new TableCell({
    borders, width: { size: width, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: 'auto' } : undefined,
    margins: { top: 70, bottom: 70, left: 100, right: 100 }, children: paras,
  });
}
const P_ = (text = 'PENDENTE') => ({ __pendCell: true, text });
function table(headers, rows, ratios, caption) {
  const total = ratios.reduce((a, b) => a + b, 0);
  const widths = ratios.map((r) => Math.floor((W * r) / total));
  widths[widths.length - 1] += W - widths.reduce((a, b) => a + b, 0);
  const t = new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], { head: true })) }),
      ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { fill: ri % 2 ? 'F6F7FA' : undefined })) })),
    ],
  });
  const out = [];
  if (caption) out.push(new Paragraph({ spacing: { before: 160, after: 80 }, keepNext: true, children: [new TextRun({ text: caption, bold: true, size: 18, color: NAVY })] }));
  out.push(t, new Paragraph({ spacing: { after: 120 }, children: [] }));
  return out;
}

// ---------- imagens ----------
function pngSize(file) { const b = fs.readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
function img(rel, widthPx, caption) {
  const file = path.join(ROOT, rel);
  const [w, h] = pngSize(file);
  const out = [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: !!caption,
    children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: widthPx, height: Math.round((widthPx * h) / w) },
      altText: { title: caption || rel, description: caption || rel, name: path.basename(rel) } })] })];
  if (caption) out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: caption, size: 18, italics: true, color: GRAY })] }));
  return out;
}
// Linha de prints lado a lado (tabela sem bordas)
function printsRow(items, widthPx = 150) {
  const colW = Math.floor(W / items.length);
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const nb = { top: none, bottom: none, left: none, right: none };
  return [new Table({
    width: { size: colW * items.length, type: WidthType.DXA }, columnWidths: items.map(() => colW),
    rows: [new TableRow({ cantSplit: true, children: items.map(([rel, cap]) => {
      const [w, h] = pngSize(path.join(ROOT, rel));
      return new TableCell({ borders: nb, width: { size: colW, type: WidthType.DXA }, children: [
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: 'png', data: fs.readFileSync(path.join(ROOT, rel)),
          transformation: { width: widthPx, height: Math.round((widthPx * h) / w) }, altText: { title: cap, description: cap, name: path.basename(rel) } })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60 }, children: [new TextRun({ text: cap, size: 16, color: GRAY })] }),
      ] });
    }) })],
  }), new Paragraph({ spacing: { after: 160 }, children: [] })];
}

const URL_APP = 'https://danmelo7.github.io/primeiro-cartao-prototipo/';
const URL_REPO = 'https://github.com/danmelo7/primeiro-cartao-prototipo';
const URL_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfSDx3x7Xd3Hpbg4Q-dLs_4SLzDwFt0ibkOR6pQbH_72Edwvw/viewform';
const V1 = 'testes/prints/v1/';

// =====================================================================
// CONTEÚDO
// =====================================================================
const capa = [
  new Paragraph({ spacing: { before: 1400, after: 120 }, children: [new TextRun({ text: 'POSTECH · Digital Product Management · FIAP', size: 20, color: GRAY })] }),
  new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: 'Tech Challenge Fase 3', size: 56, bold: true, color: NAVY })] }),
  new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: GOLD, space: 8 } }, spacing: { after: 360 },
    children: [new TextRun({ text: 'Ourocard e a Geração Z: a jornada do primeiro cartão', size: 30, color: NAVY })] }),
  new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'Wave, by Banco do Brasil', size: 36, bold: true, color: GOLD })] }),
  p('Da escolha do MVP à solução funcional e testada: prototipagem, construção, testes e preparação para o lançamento.', { run: { size: 22, color: GRAY } }),
  ...img('marca/wave-logo-prancha.png', 260),
  new Paragraph({ spacing: { before: 400, after: 60 }, children: [new TextRun({ text: 'Grupo 33', bold: true, size: 24, color: NAVY })] }),
  p('Danilo de Melo Farias · RM377922'),
  p('Gabriel Ávila · RM377907'),
  new Paragraph({ spacing: { before: 200, after: 60 }, children: [new TextRun({ text: 'Solução publicada: ', bold: true }), link(URL_APP, URL_APP)] }),
  new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'Código: ', bold: true }), link(URL_REPO, URL_REPO)] }),
  new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'Vídeo de apresentação: ', bold: true }), inlinePend('link do vídeo (card 28)')] }),
  new Paragraph({ spacing: { before: 300 }, children: [new TextRun({ text: 'Dezembro de 2026', color: GRAY })] }),
];

const guia = [
  h1('Como usar este esqueleto (remover antes da entrega)', false),
  p('Este documento é o rascunho do Entregável 1. O conteúdo que já existe está escrito; o que ainda depende dos testes ou de decisões aparece em caixas coloridas:'),
  ...pend('Falta a informação', ['Fundo amarelo: o item depende de um dado que ainda não temos (resultado de teste, número, print da v2, decisão).']),
  ...conf('Falta confirmar', ['Fundo azul-claro: o texto existe, mas precisa ser checado com o Danilo ou com uma fonte antes de ir para o PDF.']),
  p('Antes de converter para PDF: (1) preencher ou remover todas as caixas; (2) apagar esta página; (3) no Word, clicar com o botão direito no sumário e escolher "Atualizar campo"; (4) Arquivo › Salvar como › PDF.'),
  ...table(['Item do enunciado', 'Seção', 'Situação hoje', 'Depende de'], [
    ['1.1 Protótipos', '1.1', 'Fluxo, wireframes e v1 prontos', 'Prints da v2 (card 14)'],
    ['1.2 Testes de usabilidade', '1.2', 'Método, roteiro, termo e kit prontos', P_('Resultados de P1 a P4 (05 e 06/12)')],
    ['1.3 Iterações', '1.3', 'Iterações de design da v1 registradas', P_('Iterações a partir dos testes (card 15)')],
    ['2.1 Ferramentas e tecnologias', '2.1', 'Pronto', '–'],
    ['2.2 Solução funcional e UI', '2.2', 'F1 a F4 descritas, UI documentada', P_('Lighthouse e axe (card 16)')],
    ['3.1 Testes de funcionalidade e desempenho', '3.1', 'Plano definido', P_('Execução (cards 19 e 20)')],
    ['3.2 Ajustes e melhorias', '3.2', '–', P_('Resultados de 1.2 e 3.1 (card 21)')],
    ['3.3 Preparação para o lançamento', '3.3', 'Diferenças protótipo × produção', P_('Checklist, metas e piloto (cards 22 a 24)')],
    ['Feedback da Fase 2', '0 e anexos', 'Entrevistas, problem statement e persona prontos', P_('Metas no lugar de "XX%"; anexo do questionário')],
  ], [3, 1.2, 3, 3], 'Painel de pendências (04/12/2026)'),
];

const sumario = [
  h1('Sumário'),
  new TableOfContents('Sumário', { hyperlink: true, headingStyleRange: '1-2' }),
  small('Se o sumário aparecer vazio, clique nele com o botão direito no Word e escolha "Atualizar campo".'),
];

// ---------- Seção 0 ----------
const s0 = [
  h1('0. Contexto e ajustes desde a Fase 2'),
  p('Esta seção retoma o problema validado na Fase 2 e registra o que mudou antes de prototipar, incluindo as sugestões da avaliação da fase anterior.'),
  h2('0.1 O que a pesquisa mudou'),
  p('A Fase 2 começou com a hipótese de que o jovem tinha o Ourocard, mas não o usava como principal (H1). A pesquisa refutou essa hipótese: 23 de 29 jovens que têm ou tiveram o cartão o usam como principal. A perda acontece **antes do acesso**:'),
  bullet('57% dos 68 respondentes nunca tiveram o Ourocard;'),
  bullet('nenhum dos 12 estudantes com cartão usa o Ourocard como principal;'),
  bullet('21 de 60 usam como principal o primeiro cartão que conseguiram, então quem chega primeiro tende a ficar com o relacionamento.'),
  p('O questionário foi aplicado de 9 a 30 de setembro de 2026, com 68 respostas e amostra por conveniência. O slide 7 do vídeo da Fase 2 trazia "23 a 26/09" por erro de digitação; vale o período do relatório.'),
  h2('0.2 Problem statement atualizado'),
  p('Jovens de 18 a 29 anos em início de vida financeira, **que ainda não são clientes do Banco do Brasil**, escolhem o primeiro cartão de crédito em bancos digitais, que aprovam rápido pelo celular, sem anuidade e sem exigir conta. Como o primeiro cartão tende a virar o principal, o Ourocard perde esse jovem antes mesmo do acesso: a oferta é pouco visível, o pedido exige abrir conta corrente e passa por dez telas, e os benefícios valorizam volume de gasto, e não o dia a dia de quem gasta pouco. Isso compromete a renovação da base do BB e entrega aos concorrentes o relacionamento de longo prazo com a próxima geração.', { indent: { left: 360 }, run: { italics: true } }),
  new Paragraph({ indent: { left: 360 }, spacing: { after: 160 }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: GOLD, space: 8 } },
    children: [new TextRun({ text: 'Como podemos fazer o jovem de 18 a 29 anos que ainda não é cliente do BB escolher o Wave, cartão de crédito do Banco do Brasil, como seu primeiro cartão e mantê-lo como principal?', bold: true, color: NAVY })] }),
  p('**O que mudou em relação à Fase 2.** (1) A descoberta da Fase 2 (a perda é na atração, não na retenção) passa a estar no próprio enunciado, como sugeriu a avaliação. (2) O público deixa de ser "correntistas sem cartão" e passa a ser **quem ainda não é cliente**: o jovem que já é correntista já tem uma porta de entrada no BB, enquanto quem não é cliente escolhe o primeiro cartão em outro banco. Nas entrevistas, E2 e E3 nunca tiveram relação com o BB, e o primeiro cartão de E3 veio de um banco digital.'),
  h2('0.3 Persona única: Camila, atualizada com as entrevistas'),
  p('A Fase 2 tinha duas personas: Mateus (universitário) e Camila (jovem em início de carreira, que já não estuda). Para a Fase 3, escolhemos **uma**, a Camila, por três motivos:'),
  num('**Ela representa a maioria.** 54 dos 68 respondentes não são estudantes, e a Camila é a persona sem porta de entrada no BB, porque o Ourocard Universitário exige ser estudante.', 'nums'),
  num('**Ela é o público do MVP.** O MVP é para quem ainda não é cliente, e as entrevistas mais próximas desse perfil são E2 e E3, que nunca tiveram conta no BB. O Mateus da Fase 2 era correntista.', 'nums'),
  num('**Ela cobre o estudante.** Os critérios do produto (18 a 29 anos, sem comprovação de renda, formatura como gatilho de nova análise) atendem também o universitário. Uma persona focada no jovem fora da faculdade não exclui o estudante; o contrário excluiria.', 'nums'),
  p('**Camila Mendes, 24 anos (versão Fase 3).** Assistente administrativa em início de carreira formal. Nunca teve conta no BB: o primeiro cartão veio de um banco digital por indicação da família, e ela o mantém como principal pela anuidade zero e pela facilidade do app (E3). Trocaria de cartão por um limite maior (E2), mas acha que bancos tradicionais não dão limite alto ao jovem (E2). Não usa pontos nem cashback, porque não entende bem como funcionam e acha que exigem um plano pago (E2). Usaria desconto em apps de corrida e streaming (E2 e E3), em linha com o questionário, em que desconto em apps foi o benefício mais escolhido (39%). Sabe que o limite cresce pagando em dia (E3).'),
  ...table(['Necessidade da Camila', 'Evidência', 'Funcionalidade do MVP'], [
    ['Encontrar um cartão para o seu momento, sem ser cliente', '57% nunca tiveram Ourocard; a busca por "universitário" no app não retorna o cartão (Fase 2)', 'F1 Oferta na tela inicial e na busca'],
    ['Pedir rápido, sem abrir conta', 'O pedido atual exige conta corrente e passa por 10 telas; app fácil foi o motivo de escolha mais citado (23 de 60)', 'F2 Pedido em 3 telas, sem conta'],
    ['Benefício que vale para quem gasta pouco', 'Desconto em apps (39%) supera pontos (16%); H2 sustentada (questionário e E1 a E3)', 'F3 Descontos em apps visíveis'],
    ['Saber como o limite cresce, sem se endividar', 'E2 (limite maior), E3 (cresceu pagando em dia), E1 (não quer limite maior do que pode pagar)', 'F4 Trilha de evolução e limite menor'],
  ], [3, 4.5, 2.5], 'Tabela 1. Da necessidade à funcionalidade'),
  h2('0.4 Escopo do MVP que entra na Fase 3'),
  ...table(['#', 'Funcionalidade', 'Decisão', 'Mudança desde a Fase 2 e motivo'], [
    ['F1', 'Oferta na tela inicial e na busca: anuidade zero, faixa de limite, benefícios e prazo de resposta numa tela', 'Entra', 'De "pré-aprovada para correntista" para "oferta para quem ainda não é cliente". Sem relacionamento não há pré-aprovação'],
    ['F2', 'Pedido em até 3 telas, sem abrir conta corrente, com prazo, orientação em caso de recusa e cartão virtual na hora', 'Entra', 'Passa a dispensar a conta corrente, a dor nº 1 da adesão mapeada na Fase 2'],
    ['F3', 'Benefício visível', 'Entra, mudada', 'De "pontos em cashback" para "descontos em apps", visíveis na oferta e num card que mede o interesse (H2 sustentada)'],
    ['F4', 'Trilha de evolução', 'Entra, simplificada', 'Limite atual, o que o faz crescer (pagar em dia, usar o cartão, formatura) e opção de limite menor (E1)'],
    ['–', 'Indicação de amigo ou família', 'Fica fora', 'Apareceu em E1 e E3, mas não foi medida no questionário. Hipótese para a próxima rodada'],
  ], [0.6, 4, 1.4, 4], 'Tabela 2. Escopo do MVP'),
  h2('0.5 O que as três entrevistas mostraram'),
  p('Em 02/12/2026 entrevistamos três jovens (E1, E2 e E3), atendendo à sugestão da avaliação da Fase 2 de ouvir o qualitativo por trás dos números. As entrevistas são pesquisa de descoberta, não teste de usabilidade.'),
  ...table(['Hipótese', 'Questionário (Fase 2)', 'Entrevistas E1 a E3', 'Leitura após a Fase 3'], [
    ['H1 Uso secundário', 'Refutada', 'E2 e E3 nunca tiveram relação com o BB', 'Refutada; a perda é antes do acesso'],
    ['H2 Benefícios desalinhados', 'Confirmada no quantitativo', 'Ninguém usa pontos nem cashback; E2 e E3 citam desconto em app de corrida, e E2 também streaming', '**Sustentada**'],
    ['H3 Limite não acompanha', 'Inconclusiva', 'Nenhum com renda variável clara', 'Inconclusiva'],
    ['H4 App inferior', 'Confirmada no quantitativo', 'Só E1 usou o app do BB, e saiu por achá-lo pouco prático', 'Reforçada (1 relato)'],
    ['H5 Critérios de escolha', 'Parcialmente confirmada', 'App fácil (E1, E3), anuidade (E3), limite (E2); critério novo: indicação da família (E1, E3)', 'Reforçada, com critério novo'],
  ], [2.2, 2, 3.8, 2], 'Tabela 3. Hipóteses da Fase 2 à luz das entrevistas'),
  small('Limitações: as anotações das entrevistas são resumos, sem falas literais, por isso não citamos falas. Trechos com aparente erro de transcrição não foram usados. Os nomes dos entrevistados foram substituídos por códigos.'),
];

// ---------- Seção 1 ----------
const s1 = [
  h1('1. Prototipagem da solução'),
  h2('1.1 Protótipos'),
  p('Prototipamos em duas fidelidades. Primeiro, o **fluxo** das quatro funcionalidades e os **wireframes de baixa fidelidade**, para acertar a ordem das telas e o conteúdo de cada uma. Depois, o **protótipo de alta fidelidade (v1)**, já navegável e publicado, com regras e validações reais, para que o teste com usuários avaliasse a experiência completa, e não só a navegação.'),
  h3('Fluxo das funcionalidades F1 a F4'),
  ...img('entregaveis/img/fluxo-f1-f4.png', 380, 'Figura 1. Fluxo do MVP: oferta, pedido, aprovação ou recusa, central do cartão e trilha'),
  h3('Wireframes de baixa fidelidade'),
  ...img('entregaveis/img/wireframes-baixa-fidelidade.png', 620, 'Figura 2. Wireframes das telas principais'),
  h3('Protótipo de alta fidelidade (v1)'),
  p('A v1 tem 12 telas e cobre o caminho feliz (oferta → pedido → cartão virtual), o caminho de recusa, a central do cartão com os descontos e a trilha de evolução do limite. Cada tela tem endereço próprio, o que facilita a demonstração e os testes.'),
  ...printsRow([[V1 + '01-inicio.png', 'Início (F1)'], [V1 + '03-oferta.png', 'Oferta (F1)'], [V1 + '04-pedido-1.png', 'Pedido, passo 1 (F2)'], [V1 + '08-aprovado.png', 'Aprovado (F2)']]),
  ...printsRow([[V1 + '14-recusa.png', 'Recusa (F2)'], [V1 + '09b-central-descontos.png', 'Descontos (F3)'], [V1 + '11-trilha.png', 'Trilha (F4)'], [V1 + '12-limite-menor.png', 'Limite menor (F4)']]),
  small('Figura 3. Telas do protótipo v1 (visual v1.2.1). O conjunto completo, com 19 prints, está no repositório, na pasta testes/prints/v1.'),
  h3('Identidade: Wave, by Banco do Brasil'),
  p('O produto ganhou nome próprio, **Wave**, com o mote "Entre nessa onda" e o monograma WV. A pesquisa interna do BB com jovens adultos indica que eles confiam na solidez do banco, mas rejeitam a cara institucional e o "forçar ser jovem". Por isso o Banco do Brasil aparece como endosso ("by Banco do Brasil"), e não como marca principal.'),
  p('O visual segue o manual da marca BB: Azul #465EFF como cor principal, Azul escuro #3333BD para profundidade e Azul claro #54DCFC só como detalhe decorativo; amarelo apenas no chip do cartão. Títulos em BB Títulos e textos em BB Textos. Os textos seguem o tom de voz do BB para o público jovem: "a gente", sem imperativos e com olhar positivo.'),
  ...img('testes/prints/prancha-v1.2.1.png', 600, 'Figura 4. Prancha do visual v1.2.1'),
  ...conf('Nome e fonte', [
    'Disponibilidade do nome "Wave" no INPI, em domínio e nas lojas de apps não foi verificada; há fintechs estrangeiras com nome parecido.',
    'A fonte BB é proprietária e aparece só nos prints e no PDF; o site público usa a fonte do sistema. Confirmar se cabe uma nota sobre isso no relatório.',
  ]),
  ...pend('Protótipo v2', ['Inserir os prints da v2 (depois dos testes), lado a lado com a v1, nas telas que mudaram (card 14).']),

  h2('1.2 Testes de usabilidade'),
  h3('Objetivo e método'),
  p('Verificar se jovens de 18 a 29 anos que **não são correntistas do BB** conseguem encontrar a oferta, pedir o cartão sem abrir conta, entender a recusa, achar os descontos e usar a trilha de evolução, ou seja, as funcionalidades F1 a F4.'),
  bullet('**Formato:** teste autoaplicado e remoto, de cerca de 10 minutos, no celular do participante. O próprio app conduz o participante: instruções com aceite, tarefa na faixa do topo, nota após cada tarefa, questionário final e envio dos resultados por WhatsApp.'),
  bullet('**Método:** quatro tarefas. Depois de cada uma, a escala SEQ (1 a 7) e uma pergunta aberta opcional, que substitui o pensar em voz alta; no fim, o questionário SUS (0 a 100), a nota de recomendação (0 a 10), duas perguntas abertas e o perfil do participante.'),
  bullet('**Coleta:** o próprio protótipo tem um modo teste (endereço com ?teste=1) que prepara cada tarefa, cronometra, conta toques e telas, aplica SEQ e SUS e exporta tudo em CSV. Assim os dois moderadores coletam do mesmo jeito, sem ferramenta paga.'),
  bullet('**Convite:** Danilo convida P1 e P2 e Gabriel convida P3 e P4, com a mesma mensagem e as mesmas respostas para dúvidas (roteiro do participante). Cada link já traz o código do participante.'),
  bullet('**Ética:** termo de consentimento antes de começar; participantes identificados só por código (P1 a P4); dados de teste fictícios, sem dados reais no protótipo; arquivos apagados do celular depois de enviados.'),
  ...table(['#', 'Funcionalidade', 'Tarefa', 'Critério de sucesso', 'Tempo-alvo'], [
    ['T1', 'F1 Oferta + F2 Pedido', 'Encontrar a oferta, ver limite e descontos e pedir o cartão até ele ficar pronto para usar', 'Chegou à tela "Cartão aprovado" (mede também o tempo até a oferta)', '120 s'],
    ['T2', 'F2 Recusa', 'Pedir o cartão para a Bia, cujo pedido será recusado, e descobrir por quê e o que fazer depois', 'Chegou à recusa e explicou o próximo passo no comentário', '90 s'],
    ['T3', 'F3 Benefício', 'Achar os descontos e mostrar interesse no que mais usaria', 'Tocou em "Tenho interesse"', '30 s'],
    ['T4', 'F4 Trilha', 'Descobrir o que faz o limite crescer e baixar o limite para R$ 500', 'Confirmou o novo limite', '60 s'],
  ], [0.6, 1.6, 4, 3, 1], 'Tabela 4. Tarefas do teste de usabilidade'),
  ...table(['Nível', 'Definição'], [
    ['4 Crítico', 'Impede concluir a tarefa'], ['3 Alto', 'Conclui com muita dificuldade ou erro relevante'],
    ['2 Médio', 'Hesitação ou caminho mais longo, mas conclui'], ['1 Baixo', 'Comentário estético ou de texto'],
  ], [1.5, 8.5], 'Tabela 5. Escala de severidade dos problemas'),
  h3('Participantes'),
  ...table(['Código', 'Data', 'Convidado por', 'Idade', 'Conta no BB?', 'Cartão principal (banco)'], [
    ['P1', P_(), 'Danilo', P_(), P_(), P_()],
    ['P2', P_(), 'Danilo', P_(), P_(), P_()],
    ['P3', P_(), 'Gabriel', P_(), P_(), P_()],
    ['P4', P_(), 'Gabriel', P_(), P_(), P_()],
  ], [1, 1.2, 1.6, 1, 1.4, 2.6], 'Tabela 6. Perfil dos participantes'),
  ...pend('Perfil dos participantes', ['Preencher a partir do perfil respondido no app. Se algum participante for correntista do BB, registrar e comentar o efeito na leitura dos resultados.']),
  h3('Resultados por tarefa'),
  ...table(['Tarefa', 'Sucesso (de 4)', 'Tempo mediano', 'Toques (mediana)', 'Telas (mediana)', 'SEQ médio (1 a 7)'], [
    ['T1 Oferta e pedido', P_(), P_(), P_(), P_(), P_()], ['T2 Recusa', P_(), P_(), P_(), P_(), P_()],
    ['T3 Benefício', P_(), P_(), P_(), P_(), P_()], ['T4 Trilha', P_(), P_(), P_(), P_(), P_()],
  ], [2, 1.5, 1.6, 1.6, 1.6, 1.7], 'Tabela 7. Métricas por tarefa (fonte: CSVs do modo teste)'),
  ...pend('Métricas', ['Consolidar as mensagens de P1 a P4. Comparar o pedido (T1) com a jornada atual do BB mapeada na Fase 2: 7 toques e 10 telas até o pedido.']),
  h3('Satisfação (SUS) e perguntas finais'),
  ...table(['Participante', 'SUS (0 a 100)', 'Recomendaria (0 a 10)', 'O que faria trocar de cartão', 'O que faria desistir'], [
    ['P1', P_(), P_(), P_(), P_()], ['P2', P_(), P_(), P_(), P_()], ['P3', P_(), P_(), P_(), P_()], ['P4', P_(), P_(), P_(), P_()],
    ['Média / síntese', P_(), P_(), P_(), P_()],
  ], [1.6, 1.4, 1.6, 2.7, 2.7], 'Tabela 8. SUS e respostas finais (paráfrases, sem falas literais)'),
  small('Referência de leitura do SUS: 68 é a média de mercado; acima de 80 é considerado excelente.'),
  h3('Problemas encontrados'),
  ...table(['#', 'Problema observado', 'Tarefa', 'Quantos participantes', 'Severidade (1 a 4)'], [
    ['1', P_(), P_(), P_(), P_()], ['2', P_(), P_(), P_(), P_()], ['3', P_(), P_(), P_(), P_()],
  ], [0.6, 5, 1.2, 1.6, 1.6], 'Tabela 9. Problemas de usabilidade, do mais grave ao mais leve'),
  ...pend('Feedbacks dos testes', ['Resumir em 3 a 5 achados o que funcionou e o que travou, com paráfrases (sem falas literais e sem nomes).', 'Registrar o que os participantes disseram sobre os descontos (F3) e o limite menor (F4): isso alimenta as metas da seção 3.3.']),

  h2('1.3 Iterações a partir do feedback'),
  p('O protótipo passou por iterações antes e depois dos testes com usuários. As iterações antes dos testes vieram da revisão do grupo e do manual da marca; as depois dos testes vêm dos problemas da Tabela 9.'),
  h3('Iterações antes dos testes (v1 a v1.2.1)'),
  ...table(['Versão', 'O que mudou', 'Por quê'], [
    ['v1 → v1.1', 'Azul como cor principal, amarelo só no chip do cartão, ícones de traço fino no lugar de emojis, selo "by Banco do Brasil"', 'Dar cara de "startup dentro do banco" sem perder a credibilidade do BB'],
    ['v1.1 → v1.2', 'Cores, fontes e contraste do manual da marca BB; interface mais limpa; nome Wave e logo WV; textos no tom de voz jovem do BB', 'Alinhar ao manual e à pesquisa interna com jovens (rejeição a app poluído e a "forçar ser jovem")'],
    ['v1.2 → v1.2.1', 'Fundo levemente tingido, cabeçalho azul só nos momentos de marca, tons da paleta nos benefícios', 'O excesso de branco passava sensação de vazio'],
    ['Modo teste', 'Barra de teste compactada no celular', 'Ocupava quase metade da tela e podia distorcer o teste'],
    ['v1.2.1 → v1.3', 'Teste autoaplicado e guiado pelo app; T1 e T2 unidas; dados da recusa preenchidos pelo botão; faixa de teste em alto contraste; envio por WhatsApp; barra de rolagem arrastável; ondas, faixas e tons de apoio no visual', 'Teste do próprio grupo no protótipo (05/12): instruções pouco visíveis, rolagem difícil com o teclado aberto, app pálido, tarefas parecidas e ditar dados atrapalhava'],
  ], [1.4, 4.6, 4], 'Tabela 10. Iterações de design antes dos testes'),
  h3('Iterações depois dos testes (v1.2.1 → v2)'),
  ...table(['Problema (Tabela 9)', 'Evidência', 'Mudança na v2', 'Antes / depois'], [
    [P_(), P_(), P_(), P_('prints')], [P_(), P_(), P_(), P_('prints')], [P_(), P_(), P_(), P_('prints')],
  ], [2.5, 2.5, 2.7, 2.3], 'Tabela 11. Iterações a partir dos testes de usabilidade'),
  ...pend('Iterações da v2', ['Documentar cada mudança com o problema de origem e prints antes e depois (card 15). Registrar também o que decidimos NÃO mudar e por quê.']),
];

// ---------- Seção 2 ----------
const s2 = [
  h1('2. Desenvolvimento da solução funcional'),
  h2('2.1 Ferramentas e tecnologias'),
  p('Construímos o protótipo e a solução funcional com **IA generativa como par de programação** (Claude Code, da Anthropic). O grupo definiu o escopo, as regras de negócio e os critérios de aceite; a IA escreveu o código, os testes automatizados e os scripts de medição; o grupo revisou e validou cada entrega no navegador e no celular.'),
  p('**Critérios de escolha:** (1) prazo de 7 dias; (2) custo zero; (3) o mesmo artefato servir de protótipo testável e de solução funcional, sem retrabalho; (4) medir toques e tempo automaticamente nos testes; (5) publicar por link, para testes remotos pelo celular.'),
  ...table(['Alternativa', 'Tipo', 'A favor', 'Por que não foi escolhida'], [
    ['Figma (protótipo clicável)', 'Design / NoCode', 'Rápido para telas; padrão de mercado', 'Não valida formulário nem aplica regras; não serve como solução funcional, seria preciso construir tudo de novo'],
    ['FlutterFlow', 'LowCode', 'Gera app nativo', 'Curva de aprendizado e plano pago para publicar; prazo curto'],
    ['Bubble', 'NoCode', 'Lógica e banco de dados visuais', 'Plano gratuito com marca e limites; desempenho móvel mais fraco; difícil automatizar testes'],
    ['React + Vite', 'Código', 'Componentização', 'Exige build e mais dependências; para 12 telas, HTML/JS puro entrega o mesmo com menos peças'],
    ['**IA + HTML/CSS/JS puro**', 'IA + código', 'Sem custo, sem build, carrega rápido, testável com Playwright e Lighthouse, versionado no Git', '**Escolhida**'],
  ], [2.2, 1.5, 3, 3.3], 'Tabela 12. Alternativas consideradas'),
  ...table(['Camada', 'Tecnologia', 'Motivo'], [
    ['Interface', 'HTML5, CSS3 e JavaScript, sem frameworks', 'Leve (3 arquivos), abre em qualquer celular, sem etapa de build'],
    ['Navegação', 'Roteador por hash (#/oferta, #/pedido/1...)', 'Funciona em hospedagem estática; cada tela tem URL própria'],
    ['Dados', 'Dados simulados no código (limites por faixa de renda, benefícios, regras)', 'Não há integração real com motor de crédito nem parceiros'],
    ['Estado', 'localStorage do navegador', 'Guarda pedido, cartão, interesses e eventos sem servidor; nada sai do aparelho'],
    ['Métricas', 'Registro de eventos (oferta vista, pedido enviado, aprovado, recusado, interesse, limite menor)', 'Base das métricas do lançamento (seção 3.3)'],
    ['Teste de usabilidade', 'Modo teste embutido: tarefas, cronômetro, toques, telas, SEQ, SUS e CSV', 'Coleta padronizada sem ferramenta paga'],
    ['Testes automatizados', 'Playwright', 'Casos de teste ponta a ponta e medição de toques e telas'],
    ['Desempenho técnico', 'Lighthouse (perfil móvel)', 'Performance, acessibilidade e boas práticas'],
    ['Versionamento e publicação', 'Git, GitHub, GitHub Pages e GitHub Actions', 'Histórico de versões; link público com HTTPS e publicação automática'],
  ], [2, 4, 4], 'Tabela 13. Pilha de tecnologias'),
  h3('Processo de construção'),
  num('**Fluxo e wireframes** de baixa fidelidade, a partir das quatro funcionalidades e das entrevistas de 02/12.', 'proc'),
  num('**Protótipo v1** navegável e publicado (04/12), já com regras e validações reais.', 'proc'),
  num('**Acabamento de UI** a partir do manual da marca (v1.1 a v1.2.1).', 'proc'),
  num('**Testes de usabilidade** com o modo teste (05 e 06/12).', 'proc'),
  num('**v2**: ajustes a partir dos testes, mais testes automatizados de funcionalidade e desempenho (07/12).', 'proc'),
  ...pend('Linha do tempo', ['Confirmar as datas reais das etapas 4 e 5 e citar a versão marcada no Git de cada entrega.']),

  h2('2.2 Solução funcional'),
  p('A solução implementa as quatro funcionalidades essenciais do MVP. Está publicada em ', { }),
  new Paragraph({ spacing: { after: 160 }, children: [link(URL_APP, URL_APP), new TextRun(' e pode ser usada em qualquer celular, sem instalar nada.')] }),
  ...table(['Funcionalidade', 'O que o usuário faz', 'Regras implementadas'], [
    ['F1 Oferta na tela inicial e na busca', 'Vê o Wave logo na tela inicial ou ao buscar termos como "cartão", "universitário", "jovem" ou "anuidade"; a oferta mostra anuidade zero, limite inicial, descontos e prazo de resposta numa tela', 'Busca por sinônimos; limite inicial apresentado como faixa de R$ 300 a R$ 1.500 (valor ilustrativo)'],
    ['F2 Pedido sem conta corrente', 'Pede em 3 passos (dados, renda, revisão) e recebe o cartão virtual na hora; se não aprovar, vê o motivo e o que fazer', 'Validação de CPF, celular, e-mail e idade (18 a 29 anos); renda sem comprovante, inclusive informal; escolha de limite menor no pedido; recusa por pendência no CPF com orientação e nova análise em 30 dias'],
    ['F3 Descontos em apps', 'Vê descontos em apps de corrida, streaming e delivery e toca em "Tenho interesse"', 'Categorias genéricas, sem marcas de parceiros; cada toque registra o interesse (mede antes de construir)'],
    ['F4 Trilha de evolução', 'Vê o limite atual, o que faz o limite crescer e pode pedir um limite menor', 'Critérios: pagar em dia, usar o cartão e formatura (nova análise); limite menor entre R$ 100 e o limite atual'],
  ], [2.2, 4, 3.8], 'Tabela 14. Funcionalidades implementadas'),
  h3('Cuidados de UI'),
  bullet('**Marca e consistência:** cores, fontes e contrastes do manual do BB; ícones próprios de traço fino; componentes repetidos (cartões, botões, avisos) com o mesmo estilo em todas as telas.'),
  bullet('**Clareza:** uma decisão por tela, passo atual sempre visível ("Passo 2 de 3"), prazos explícitos e linguagem simples, sem jargão bancário.'),
  bullet('**Estados além do caminho feliz:** erro de preenchimento com mensagem junto ao campo, estado vazio (central sem cartão), análise em andamento e recusa com próximo passo.'),
  bullet('**Acessibilidade:** rótulos em todos os campos, mensagens de erro anunciadas por leitores de tela, botões grandes para toque e contraste conforme a tabela WCAG do manual do BB.'),
  bullet('**Confiança:** selo "by Banco do Brasil", aviso de que é um protótipo e consentimento LGPD explícito antes da consulta ao CPF.'),
  ...printsRow([[V1 + '15-erro-validacao.png', 'Erro de validação'], [V1 + '16-vazio-sem-cartao.png', 'Estado vazio'], [V1 + '07-analise.png', 'Análise'], [V1 + '13-trilha-limite-alterado.png', 'Confirmação']]),
  small('Figura 5. Estados de interface tratados na v1'),
  ...pend('Acessibilidade medida', ['Incluir a nota de acessibilidade do Lighthouse e o resultado da verificação automática (axe), com os itens corrigidos (card 16).']),
];

// ---------- Seção 3 ----------
const s3 = [
  h1('3. Testes e validação'),
  h2('3.1 Testes de funcionalidade e desempenho'),
  h3('Testes de funcionalidade'),
  p('Os casos de teste cobrem as regras da Tabela 14 e rodam de forma automatizada com o Playwright, num navegador de celular simulado. Cada caso tem entrada, resultado esperado e resultado obtido.'),
  ...table(['ID', 'Funcionalidade', 'Caso de teste', 'Esperado', 'Resultado'], [
    ['CT01', 'F1', 'Busca por "universitário" encontra a oferta', 'Oferta nos resultados', P_()],
    ['CT02', 'F2', 'Pedido completo com dados válidos', 'Cartão aprovado com limite da faixa de renda', P_()],
    ['CT03', 'F2', 'CPF inválido ou campo vazio', 'Mensagem de erro junto ao campo; não avança', P_()],
    ['CT04', 'F2', 'Idade fora de 18 a 29 anos', 'Recusa por idade com opção de corrigir a data', P_()],
    ['CT05', 'F2', 'CPF com pendência', 'Recusa com orientação e nova análise em 30 dias', P_()],
    ['CT06', 'F2', 'Escolha de limite menor no pedido', 'Aprovado com o limite escolhido', P_()],
    ['CT07', 'F3', 'Toque em "Tenho interesse"', 'Interesse registrado e botão vira "Anotado"', P_()],
    ['CT08', 'F4', 'Pedir limite menor válido e inválido', 'Aceita entre R$ 100 e o limite atual; recusa fora disso', P_()],
  ], [0.9, 1.2, 3.3, 3.1, 1.5], 'Tabela 15. Casos de teste funcionais (lista inicial)'),
  ...pend('Execução dos testes funcionais', ['Rodar a suíte (card 19) e preencher a coluna Resultado; anotar falhas encontradas e a correção (vai para 3.2).', 'Incluir o total: X de Y casos aprovados, e em quais navegadores ou tamanhos de tela.']),
  h3('Testes de desempenho'),
  p('Medimos o desempenho em duas frentes: **da jornada** (quantos toques e telas até ter o cartão, comparado à jornada atual mapeada na Fase 2) e **técnico** (velocidade de carregamento e qualidade no celular, pelo Lighthouse).'),
  ...table(['Indicador', 'Jornada atual do BB (Fase 2)', 'Wave v1', 'Wave v2', 'Meta'], [
    ['Toques até enviar o pedido', '7', P_(), P_(), P_()],
    ['Telas até enviar o pedido', '10', P_(), P_(), '3 telas de pedido'],
    ['Exige conta corrente?', 'Sim', 'Não', 'Não', 'Não'],
    ['Lighthouse · Performance (móvel)', '–', P_(), P_(), P_()],
    ['Lighthouse · Acessibilidade', '–', P_(), P_(), P_()],
    ['Lighthouse · Boas práticas', '–', P_(), P_(), P_()],
    ['Tempo até a tela ficar utilizável', '–', P_(), P_(), P_()],
  ], [3, 2, 1.5, 1.5, 2], 'Tabela 16. Desempenho da jornada e técnico'),
  ...conf('Base de comparação', ['Os 7 toques e 10 telas vêm do mapeamento feito na Fase 2 no app e no site do BB. Confirmar se a contagem do Wave usa o mesmo ponto de partida e de chegada.']),
  ...pend('Execução dos testes de desempenho', ['Rodar o script de toques e telas e o Lighthouse na v1 e na v2 (card 20) e preencher a Tabela 16 com print do relatório.']),

  h2('3.2 Ajustes e melhorias'),
  p('Esta seção reúne o que mudou por causa dos testes de usabilidade (seção 1.2) e dos testes de funcionalidade e desempenho (seção 3.1), e mostra que cada ajuste foi verificado de novo.'),
  ...table(['Origem', 'Problema', 'Ajuste feito', 'Verificado como'], [
    [P_('Usabilidade / funcional / desempenho'), P_(), P_(), P_('reexecução do teste')],
    [P_(), P_(), P_(), P_()], [P_(), P_(), P_(), P_()],
  ], [2.4, 2.6, 2.6, 2.4], 'Tabela 17. Ajustes e verificação'),
  ...pend('Ajustes', ['Preencher depois da consolidação dos testes (card 21). Indicar também o que ficou para depois do lançamento e por quê.']),

  h2('3.3 Preparação para o lançamento'),
  h3('Checklist de prontidão'),
  ...table(['Área', 'Item', 'Situação'], [
    ['Funcionalidade', 'Todos os casos de teste aprovados', P_()],
    ['Usabilidade', 'Problemas de severidade 3 e 4 corrigidos', P_()],
    ['Desempenho', 'Metas de Lighthouse atingidas', P_()],
    ['Acessibilidade', 'Sem erros críticos na verificação automática', P_()],
    ['Dados e LGPD', 'Consentimento explícito; nenhum dado sai do aparelho no protótipo', 'Atendido no protótipo'],
    ['Métricas', 'Eventos de funil registrados (oferta, pedido, aprovação, recusa, interesse, limite menor)', 'Implementado'],
    ['Conteúdo', 'Textos revisados no tom de voz do BB', P_()],
    ['Publicação', 'Versão final publicada e marcada no Git', P_()],
  ], [2, 5.5, 2.5], 'Tabela 18. Checklist de prontidão (card 22)'),
  h3('Métricas e metas do piloto'),
  p('A Fase 2 propôs os indicadores do piloto, mas as metas ficaram como "XX%". Aqui elas passam a ter valores de referência, propostos pelo grupo e sujeitos a calibração com dados internos do BB.'),
  ...table(['Indicador', 'Como medir (evento)', 'Meta inicial', 'Base da meta'], [
    ['Contratação após a oferta', 'Pedido enviado ÷ oferta vista, contra grupo de controle', P_(), P_()],
    ['Conclusão do pedido', 'Aprovado ou recusado ÷ pedido iniciado', P_(), P_()],
    ['Primeira compra', 'Primeira transação em até 30 dias', P_(), P_()],
    ['Uso contínuo', 'Compras em 3 meses seguidos', P_(), P_()],
    ['Interesse em descontos', 'Toques em "Tenho interesse" ÷ quem viu o card', P_(), P_()],
  ], [2.3, 3.3, 1.8, 2.6], 'Tabela 19. Indicadores e metas (substitui os "XX%" da Fase 2)'),
  ...pend('Metas numéricas', ['Definir os valores (card 23), usando como base os resultados dos testes e referências públicas de mercado, com a fonte de cada número.']),
  h3('Plano de piloto e lançamento'),
  p('O piloto segue o desenho da Fase 2: liberação gradual para um grupo de jovens elegíveis, comparado a um grupo de controle que mantém a jornada atual.'),
  ...table(['Fase', 'Público', 'Duração', 'Critério para avançar'], [
    [P_('Piloto fechado'), P_(), P_(), P_()], [P_('Expansão'), P_(), P_(), P_()], [P_('Lançamento'), P_(), P_(), P_()],
  ], [2, 3, 1.6, 3.4], 'Tabela 20. Etapas do lançamento (card 24)'),
  ...pend('Plano de lançamento', ['Detalhar fases, tamanho dos grupos, critérios de avanço e de interrupção, e riscos com plano de resposta (card 24).']),
  h3('Do protótipo à produção'),
  p('O protótipo valida a experiência. Para lançar de verdade, alguns pontos dependem de áreas do banco:'),
  ...table(['Tema', 'No protótipo', 'Numa implementação real'], [
    ['Canal', 'App web simulando o app', 'Jornada nativa no App BB, em área para não clientes, e no site'],
    ['Identidade e cadastro', 'Dados de teste; CPF validado só pelo dígito', 'Onboarding digital com validação de identidade (biometria facial, documento) e prevenção à fraude'],
    ['Análise de crédito', 'Regras simples (idade, CPF de teste com pendência, faixa de renda)', 'Motor de crédito do BB, consulta a bureaus e, depois, Open Finance com consentimento'],
    ['Cartão sem conta corrente', 'Simulado', 'Validar com a política de crédito e com o produto (o Ourocard Universitário hoje está ligado à conta)'],
    ['Benefícios', 'Simulados; o toque mede o interesse', 'Parcerias negociadas com apps de mobilidade, streaming e delivery'],
    ['Dados e LGPD', 'Nada sai do celular', 'Consentimento registrado, base legal, retenção e auditoria'],
    ['Métricas', 'Eventos guardados no aparelho', 'Plataforma de analytics do banco, com grupo de controle no piloto'],
  ], [2.2, 3.4, 4.4], 'Tabela 21. O que muda numa implementação real'),
];

// ---------- Conclusão, referências, anexos ----------
const s4 = [
  h1('4. Conclusão e próximos passos'),
  ...pend('Conclusão', [
    'Responder em poucas linhas: o Wave resolve o problema do statement? O que os testes confirmaram e o que ainda é hipótese?',
    'Próximos passos: indicação de amigo ou família (fora do MVP), parcerias de desconto, validação jurídica do cartão sem conta.',
  ]),
  h1('Referências', false),
  p('BROOKE, J. SUS: a "quick and dirty" usability scale. In: JORDAN, P. W. et al. (org.). Usability Evaluation in Industry. Londres: Taylor & Francis, 1996.'),
  p('SAURO, J.; DUMAS, J. S. Comparison of three one-question, post-task usability questionnaires. In: Proceedings of CHI 2009. Boston: ACM, 2009.'),
  p('BANCO DO BRASIL. Manual da marca, paleta de cores e guia de tom de voz para o público jovem. Material de uso interno.'),
  p('GRUPO 33. Tech Challenge Fase 2: Ourocard e a Geração Z. FIAP POSTECH, 2026.'),
  ...pend('Referências', ['Incluir as fontes das metas da seção 3.3 e das ferramentas citadas, se necessário.']),
  h1('Anexos'),
  h2('Anexo A. Questionário aplicado na Fase 2'),
  new Paragraph({ spacing: { after: 120 }, children: [new TextRun('Formulário: '), link('Google Forms do questionário', URL_FORM)] }),
  ...pend('Anexo A', ['Inserir as perguntas do questionário (texto ou prints), como sugeriu a avaliação da Fase 2.']),
  h2('Anexo B. Roteiro do teste de usabilidade'),
  p('Roteiro completo, com tarefas, perguntas pós-tarefa e perguntas finais, no repositório (pesquisa/roteiro-teste-usabilidade.md) e no kit do moderador.'),
  h2('Anexo C. Termo de consentimento'),
  p('Modelo usado com os participantes, no repositório (pesquisa/termo-consentimento.md).'),
  h2('Anexo D. Ficha de observação'),
  p('Ficha usada pelos moderadores para registrar o perfil, o que aconteceu em cada tarefa e os problemas observados.'),
  ...pend('Anexos B a D', ['Decidir se entram por inteiro no PDF ou só como link para o repositório.']),
  h2('Anexo E. Uso de IA no projeto'),
  p('A IA generativa (Claude Code) foi usada como par de programação e apoio de redação. Decisões de escopo, público, nome do produto e identidade visual foram do grupo, e todo conteúdo foi revisado pelos integrantes. Nenhum resultado de teste foi gerado por IA.'),
];

// =====================================================================
const doc = new Document({
  creator: 'Grupo 33', title: 'Tech Challenge Fase 3 · Grupo 33 · Wave', description: 'Relatório da Fase 3 (esqueleto)',
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 32, bold: true, color: NAVY },
        paragraph: { spacing: { before: 120, after: 200 }, keepNext: true, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: GOLD, space: 6 } } } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 26, bold: true, color: NAVY }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 22, bold: true, color: GOLD }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 270 } } } }] },
    { reference: 'nums', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
    { reference: 'proc', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
  ] },
  sections: [
    { properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: capa },
    {
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 }, pageNumbers: { start: 2 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT,
        children: [new TextRun({ text: 'Tech Challenge Fase 3 · Grupo 33 · Wave, by Banco do Brasil', size: 16, color: GRAY })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
        children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: GRAY })] })] }) },
      children: [...guia, ...sumario, ...s0, ...s1, ...s2, ...s3, ...s4],
    },
  ],
});

fs.mkdirSync(OUT_DIR, { recursive: true });
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log('ok', OUT, (buf.length / 1024).toFixed(0) + ' KB'); });
