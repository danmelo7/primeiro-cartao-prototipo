# 2.1 Ferramentas e tecnologias · cards 2 e 18

> Legenda: **[F]** fato verificável · **[E]** estimativa ou decisão do grupo.

## Abordagem escolhida: construção assistida por IA

O grupo construiu o protótipo e a solução funcional com **IA generativa como par de programação** (Claude Code, da Anthropic). O grupo definiu o escopo, as regras de negócio e os critérios de aceite; a IA escreveu o código, os testes automatizados e os scripts de medição; o grupo revisou e validou cada entrega no navegador e no celular **[F]**.

**Critérios de escolha [E]:** (1) prazo de 7 dias; (2) custo zero; (3) **o mesmo artefato servir de protótipo testável com usuários e de solução funcional**, sem retrabalho; (4) medir toques e tempo automaticamente nos testes de usabilidade; (5) publicar por link, para testes remotos pelo celular.

## Alternativas consideradas

| Alternativa | Tipo | Pontos a favor | Por que não foi escolhida [E] |
|---|---|---|---|
| **Figma** (protótipo clicável) | Design / NoCode | Rápido para telas; padrão de mercado; integra com Maze | Não valida formulário, não guarda estado nem aplica regras de elegibilidade, então não serve como solução funcional. Seria preciso construir tudo de novo |
| **FlutterFlow** | LowCode | Gera app nativo | Curva de aprendizado e plano pago para publicar e exportar código; prazo curto |
| **Bubble** | NoCode | Lógica e banco de dados visuais | Plano gratuito com marca e limites; desempenho móvel mais fraco; difícil automatizar testes |
| **React + Vite** | Código | Componentização | Exige build e mais dependências; para 12 telas, HTML/JS puro entrega o mesmo resultado com menos peças |
| **IA + HTML/CSS/JS puro** ✅ | IA + código | Sem custo, sem build, carrega rápido, testável com Playwright e Lighthouse, versionado no Git | Escolhida |

## Pilha de tecnologias

| Camada | Tecnologia | Motivo |
|---|---|---|
| Interface | HTML5, CSS3 e JavaScript (ES2020), sem frameworks | Leve (3 arquivos), abre em qualquer celular, sem etapa de build |
| Navegação | Roteador por *hash* (`#/oferta`, `#/pedido/1`...) | Funciona em hospedagem estática; cada tela tem URL própria para testes e demo |
| Dados | Dados simulados no código (limites por faixa de renda, benefícios, regras) | Não há integração real com motor de crédito nem parceiros **[F]** |
| Estado | `localStorage` do navegador | Guarda pedido, cartão, interesses e eventos sem servidor; nada sai do aparelho **[F]** |
| Métricas | Registro de eventos (`offer_view`, `order_submit`, `approved`, `refused`, `interest`, `limit_lower`...) | Base das métricas de entrada do lançamento (seção 3.3) |
| Teste de usabilidade | Modo teste embutido (`?teste=1`): tarefas, cronômetro, toques, telas, SEQ, SUS, exportação em CSV | Coleta padronizada sem ferramenta paga |
| Testes automatizados | Playwright com o navegador Microsoft Edge | Casos de teste ponta a ponta e medição de toques e telas por script |
| Desempenho técnico | Lighthouse (perfil móvel) | Performance, acessibilidade e boas práticas |
| Diagramas | Mermaid | Fluxo versionado como texto |
| Versionamento | Git e GitHub | Histórico de v1 → v2; código público para o avaliador |
| Publicação | GitHub Pages, com deploy automático por GitHub Actions | Gratuito, HTTPS, link público em minutos |

**Links:** solução https://danmelo7.github.io/primeiro-cartao-prototipo/ · código https://github.com/danmelo7/primeiro-cartao-prototipo

## Processo de construção (do fluxo à solução)

1. **Fluxo e wireframes** de baixa fidelidade (04/12), a partir das 4 funcionalidades e das entrevistas de 02/12.
2. **Protótipo v1** navegável e publicado (04/12), já com regras e validações reais, para que o teste com usuários avaliasse a experiência completa, e não só a navegação.
3. **Testes de usabilidade** com o modo teste (05 e 06/12).
4. **v2**: ajustes a partir dos testes, mais testes automatizados de funcionalidade e desempenho (07/12).
5. Cada versão fica marcada no Git, com prints antes e depois.

## O que seria diferente numa implementação real no BB [E]

| Tema | No protótipo | Numa implementação real |
|---|---|---|
| Canal | App web simulando o app do BB | Jornada nativa no App BB, em área para não clientes, e no site |
| Identidade e cadastro | Dados de teste; CPF validado só pelo dígito | Onboarding digital com validação de identidade (biometria facial, documento) e prevenção à fraude |
| Análise de crédito | Regras simples (idade, CPF de teste com pendência, faixa de renda) | Motor de crédito do BB, consulta a bureaus e, depois, Open Finance com consentimento |
| Cartão sem conta corrente | Simulado | Validar com a política de crédito e com o produto (o Ourocard Universitário hoje está ligado à conta) |
| Benefícios | Simulados; o clique mede o interesse | Parcerias negociadas com apps de mobilidade, streaming e delivery |
| Dados e LGPD | Nada sai do celular | Consentimento registrado, base legal, retenção e auditoria |
| Métricas | Eventos no `localStorage` | Plataforma de analytics do banco, com grupo de controle no piloto |
