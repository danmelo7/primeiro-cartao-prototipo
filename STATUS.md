# STATUS · Tech Challenge Fase 3 (Grupo 33)

Atualizado: 06/12/2026 · Quadro: https://trello.com/b/LNj0XSvu/meu-quadro-do-trello (conectado; este arquivo espelha o quadro)

## Concluído
- 1 Funcionalidades do MVP · 4 Questionário · 7 a 11 Entrevistas E1 a E3 e consolidação (02/12)

## Homologado (aguardando aprovação do Danilo)
- 2 Ferramenta: HTML/CSS/JS puro, construído com IA (Claude Code), publicado no GitHub Pages
- 3 Cronograma (`cronograma.md`) e divisão das tarefas
- 5 Roteiro do teste (`pesquisa/roteiro-teste-usabilidade.md`)
- 6 Termo de consentimento (`pesquisa/termo-consentimento.md`)
- Kit do moderador em PDF para o Gabriel (`pesquisa/Kit-Moderador-Teste-Usabilidade-Wave.pdf`, 6 páginas: processo, tarefas, dados de teste, armazenamento, termo e ficha) e vídeo de simulação do teste (`pesquisa/Simulacao-Teste-Usabilidade-Wave.mp4`, participante fictício DEMO). Gerados por `tools/render-kit.js` e `tools/video/` (04/12)
- 13 Protótipo v1 (publicado)
- 12 Fluxo (`entregaveis/fluxo.mmd`, `entregaveis/img/fluxo-f1-f4.png`) e wireframes (`entregaveis/img/wireframes-baixa-fidelidade.png`); 19 prints do v1 em `testes/prints/v1/`
- 18 Tecnologias (`entregaveis/tecnologias.md`)
- 25 Problem statement e persona (`entregaveis/secao0-contexto-ajustes.md`)
- 17 Acabamento de UI: visual v1.2.1, logo WV e fonte BB local (movido para Homologado em 04/12)
- 14 e 15 Protótipo v2 e v2.1 (06/12) e iterações documentadas, com prints antes e depois em `testes/prints/v2/` (`testes/prints-v2.js`)
- 16 Solução funcional v2.1 publicada; acessibilidade medida (axe 19 → 0 violações; Lighthouse 96 → 100)
- 19 Testes funcionais: 12 de 12 casos em 3 tamanhos de tela (`testes/funcionais.js`)
- 20 Desempenho: 8 toques e 5 telas até o pedido; Lighthouse 100/100/100 no site publicado (`testes/desempenho.js`)
- 21 Ajustes consolidados (Tabela 17 do relatório)

## Em andamento
- ✅ Publicado: https://danmelo7.github.io/primeiro-cartao-prototipo/ (repo: https://github.com/danmelo7/primeiro-cartao-prototipo)
- Testes de usabilidade (D e G, 05 e 06/12). **App v1.4 (05/12):** atalhos fora do escopo (Pix, Abrir conta, Ajuda) sombreados com etiqueta "Em breve" e confete na aprovação do cartão. **App v1.3 (05/12):** teste autoaplicado pelo link com código (`?teste=1&p=P1`), 4 tarefas (T1 oferta+pedido, T2 recusa da Bia preenchida pelo botão, T3 descontos, T4 trilha), faixa de teste de alto contraste, questionário final com perfil, envio por WhatsApp, barra de rolagem arrastável e visual com ondas. Convite e dúvidas: `pesquisa/roteiro-participante.md`. Kit do teste em PDF (4 páginas) e vídeo de simulação refeitos para o fluxo v1.3 em 05/12. Código TESTE para ensaios
- ✅ Testes de usabilidade aplicados em 05 e 06/12 com 6 participantes (P1 a P6, app v1.4.1). Brutos e versão tratada em `pesquisa/brutos/` (fora do Git); tratamento validado pelo Danilo em 06/12 e gerado por `tools/pesquisa/tratar-resultados.js`. Seção 1.2 do relatório preenchida. Fonte BB no site publicado via segredos do GitHub (v1.4.1)
- 26 Relatório (Entregável 1): `entregaveis/relatorio/TC-Fase3-Grupo33-Relatorio.docx`, gerado por `tools/relatorio/gerar-relatorio.js`. Em 06/12 todas as seções têm conteúdo; restam caixas azuis (a confirmar) e o Anexo A (texto do questionário)
- 22 a 24 Checklist, metas e plano de lançamento: propostos no relatório (seção 3.3), aguardando validação do Danilo

## Backlog
27 e 28 (roteiro e gravação do vídeo, depois que tudo estiver concluído)

## Trello (atualizado em 04/12, 12h50)
Comentários com links nos cards 2, 3, 5, 6, 12, 13, 14, 15, 17, 18 e 25. **Pendente (Danilo):** anexar à mão no card 5 o Kit em PDF e o vídeo de simulação, que ficam em `pesquisa/`. O conector do Trello não envia arquivos.

## Decisões registradas
| Data | Decisão | Base |
|---|---|---|
| 05/12 | **Teste autoaplicado (app v1.3).** O participante faz sozinho pelo link com código; T1 e T2 antigas viram uma tarefa só (4 tarefas); na recusa, o botão de teste preenche a Bia (sem ditar); perfil coletado no questionário final; envio por WhatsApp no lugar do CSV; visual com ondas e tons da paleta; barra de rolagem própria | Teste do Danilo no protótipo em 05/12: botões e instruções pouco visíveis, falta de barra de rolagem com o teclado aberto, app "pálido", T1 e T2 parecidas, ditar dados é ruim |
| 04/12 | **Público do MVP: jovens de 18 a 29 anos que NÃO são correntistas do BB** (substitui "correntistas sem cartão") | Decisão do Danilo em 04/12 |
| 04/12 | F1 deixa de ser "pré-aprovada na home do correntista" e vira oferta na tela inicial do app para não clientes e na busca, com faixa de limite (R$ 300 a 1.500, ilustrativa) e resposta na hora | Consequência do novo público (sem relacionamento, não há pré-aprovação) |
| 04/12 | F2: pedido **sem abrir conta corrente**, em 3 telas | Dor nº 1 da adesão na Fase 2 ("exige abertura de conta corrente") |
| 04/12 | Persona única: **Camila (Fase 2) atualizada com E2 e E3**. Responde ao pedido da avaliação ("entre as identificadas") e é coerente com o público não correntista | Decisão do Danilo |
| 04/12 | **Identidade visual v1.1: "startup dentro do banco".** Azul como cor principal, amarelo só em detalhes (chip do cartão), ícones de traço fino (estilo Lucide, ISC) no lugar de emojis, selo "by Banco do Brasil" e "emitido pelo Banco do Brasil" para dar credibilidade. Tons de azul e fonte provisórios até o manual da marca chegar | Pedido do Danilo em 04/12 |
| 04/12 | **Identidade visual v1.2, a partir do manual da marca BB** (pasta `insumos/marca`). Cores: Azul #465EFF principal, Azul escuro #3333BD de profundidade, Azul claro #54DCFC só decorativo; amarelo só no chip do cartão. Contrastes conforme a tabela WCAG do BB. Fontes: BB Títulos nos títulos e BB Textos no corpo. Ícones próprios de traço 1,5, sem os ícones oficiais do BB (cheios e institucionais). Interface mais limpa, sem bolhas coloridas nem sombras pesadas. Textos seguem o tom de voz BB para jovens: "a gente", sem imperativos, olhar positivo | Manual, paleta e contraste [F]. Pesquisa interna "Personas Jovens": o jovem adulto rejeita o app poluído e o "forçar ser jovem" e confia na solidez do banco [F]. O guia de tom de voz para o público jovem [F] |
| 04/12 | A fonte BB é proprietária ("© 2020 Banco do Brasil S.A. All rights reserved", Fabio Haag Type) e **não vai para o repositório público**. Ela aparece nos prints, no PDF e no vídeo (carregada localmente de `app/fonts/`, ignorada pelo Git). O site público usa a fonte do sistema | Metadados do arquivo da fonte [F]. Não há arquivo de licença no pacote [?] |
| 04/12 | **Preenchimento de cor (v1.2.1).** O fundo sai do branco e vai para um azul-lavanda claríssimo (#F1F3FE), com cartões brancos por cima. Cabeçalho azul (Azul → Azul escuro, com linhas de onda em Azul claro) só nos momentos de marca: início e oferta. As telas de tarefa (pedido, trilha, recusa) ficam só com o fundo tingido. Benefícios e dica usam tons claros de Azul claro, Roxo e Verde da paleta, sem amarelo. A fonte BB está em todos os elementos, inclusive no número do cartão. A fonte segue **só local**, por decisão do Danilo | Pedido do Danilo: "muito branco dá ideia de vazio" |
| 04/12 | Barra do modo teste compactada no celular: ocupava quase metade da tela do participante, o que poderia distorcer os testes. Os scripts usam o Edge e, se ele falhar, o Chrome: o Edge 158, atualizado em 04/12, não abre com o Playwright 1.49 | Achado ao gravar a simulação |
| 04/12 | Nome do produto: **Wave**, by Banco do Brasil (decisão do Danilo; substitui "Ourocard Jovem") | Nome próprio, jovem e com cara de startup. O BB entra só como endosso de credibilidade. A pesquisa interna do BB com jovens adultos mostra confiança no banco e rejeição à cara institucional. A disponibilidade no INPI, de domínio e nas lojas não foi verificada [?] |
| 04/12 | Benefícios com categorias genéricas (apps de corrida, streaming, delivery), sem marcas de parceiros | Parcerias não existem; evita sugerir acordo real |
| 04/12 | Testes moderados por videochamada usando o modo teste embutido (`?teste=1`); Maze e Useberry registrados como alternativas | Grátis, sem conta, gera CSV |
| 04/12 | Período de coleta da Fase 2: **9 a 30/09/2026** | Decisão do Danilo (relatório) |
| 04/12 | Entregável 1 em documento (.docx → PDF pelo Word) | Decisão do Danilo |
| 04/12 | Meta interna: tudo pronto até ter 08/12; prazo oficial 11/12 | Decisão do Danilo |
| 04/12 | Repositório não publica `insumos/` nem o prompt (contêm nomes reais) | Cuidado com dados das entrevistas |

## Bloqueios / dependências
- (resolvido) Login no GitHub feito em 04/12 (conta danmelo7).
- (resolvido) Roteiro das entrevistas e feedback da Fase 2 recebidos. Questionário: link do Google Forms recebido (anexo a montar).
- (resolvido) Participantes dos testes de usabilidade: 6 (P1 a P6), em 05 e 06/12.
- (resolvido) Manual da marca analisado em 04/12. Fonte proprietária: só uso local (ver decisões).

## Feedback da Fase 2 (nota 90/90) · o que a Fase 3 precisa responder
| Sugestão da avaliadora | Onde respondemos | Status |
|---|---|---|
| Conversar com pelo menos 3 jovens | Seção 0: E1, E2 e E3 (02/12) | ✅ |
| Atualizar o problem statement do Bloco 1 com a descoberta (perda antes do acesso) | Seção 0, card 25 | ✅ rascunho |
| Destacar a escolha de uma persona única "entre as identificadas" e por quê | Seção 0, card 25 | ✅ Camila + E2/E3 |
| Anexar o questionário aplicado | Anexos | 🟨 link recebido |
| Metas de referência no lugar dos "XX%" | 3.3, card 23 | ⬜ |

Resolvido em 04/12: persona única = **Camila, atualizada com E2 e E3** (`entregaveis/secao0-contexto-ajustes.md`).
