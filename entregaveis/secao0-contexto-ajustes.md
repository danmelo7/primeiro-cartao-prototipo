# 0. Contexto e ajustes da Fase 2 · card 25

> Rascunho da seção 0 do Entregável 1 (1 página). Legenda: **[F]** fato verificável com fonte · **[E]** estimativa ou decisão do grupo · **[?]** não sabemos.

## 0.1 O que a pesquisa mudou

A Fase 2 começou com a hipótese de que o jovem tinha o Ourocard, mas não o usava como principal (H1). A pesquisa refutou essa hipótese: 23 de 29 jovens que têm ou tiveram o cartão o usam como principal **[F, Fase 2, Tabela 2]**. A perda acontece **antes do acesso**:
- 57% dos 68 respondentes nunca tiveram o Ourocard **[F]**;
- nenhum dos 12 estudantes com cartão usa o Ourocard como principal **[F]**;
- 21 de 60 usam como principal o primeiro cartão que conseguiram, então quem chega primeiro tende a ficar com o relacionamento **[F]**.

Coleta do questionário: **9 a 30 de setembro de 2026**, 68 respostas, amostra por conveniência **[F, relatório da Fase 2]**. O slide 7 do vídeo da Fase 2 trazia "23 a 26/09" por erro de digitação; vale o período do relatório.

## 0.2 Problem statement atualizado

> Jovens de 18 a 29 anos em início de vida financeira, **que ainda não são clientes do Banco do Brasil**, escolhem o primeiro cartão de crédito em bancos digitais, que aprovam rápido pelo celular, sem anuidade e sem exigir conta. Como o primeiro cartão tende a virar o principal, o Ourocard perde esse jovem **antes mesmo do acesso**: a oferta é pouco visível, o pedido exige abrir conta corrente e passa por dez telas, e os benefícios valorizam volume de gasto, e não o dia a dia de quem gasta pouco. Isso compromete a renovação da base do BB e entrega aos concorrentes o relacionamento de longo prazo com a próxima geração.
>
> **Como podemos fazer o jovem de 18 a 29 anos que ainda não é cliente do BB escolher o Wave, cartão de crédito do Banco do Brasil, como seu primeiro cartão e mantê-lo como principal?**

**O que mudou em relação à Fase 2 [E]:** (1) a descoberta da Fase 2 (a perda é na atração, não na retenção) passa a estar no próprio enunciado, como pediu a avaliação; (2) o público deixa de ser "correntistas sem cartão" e passa a ser **quem ainda não é cliente**. Motivo: o jovem que já é correntista já tem uma porta de entrada no BB, enquanto quem não é cliente escolhe o primeiro cartão em outro banco. Nas entrevistas, E2 e E3 nunca tiveram relação com o BB e o primeiro cartão de E3 veio de um banco digital.

## 0.3 Persona única: Camila, atualizada com as entrevistas

**Por que uma persona só, e por que a Camila [E].** A Fase 2 tinha duas personas: Mateus (universitário) e Camila (jovem em início de carreira, que já não estuda). Para a Fase 3, escolhemos **uma**, a Camila, por três motivos:
1. **Ela representa a maioria.** 54 dos 68 respondentes não são estudantes **[F]**, e a Camila é a persona sem porta de entrada no BB, porque o Ourocard Universitário exige ser estudante **[F, Fase 2]**.
2. **Ela é o público do MVP.** O MVP é para quem ainda não é cliente, e as entrevistas mais próximas desse perfil são E2 e E3, que nunca tiveram conta no BB **[F, anotações de 02/12]**. O Mateus da Fase 2 era correntista do BB.
3. **Ela cobre o estudante.** Os critérios do produto (18 a 29 anos, sem comprovação de renda, formatura como gatilho de nova análise) atendem também o universitário. Uma persona focada no jovem fora da faculdade não exclui o estudante, mas o contrário excluiria.

**Camila Mendes, 24 anos (versão Fase 3).** Assistente administrativa em início de carreira formal **[Fase 2]**. **Nunca teve conta no BB**: o primeiro cartão veio de um banco digital por indicação da família, e ela o mantém como principal pela anuidade zero e pela facilidade do app (E3). Escolheria ou trocaria de cartão por um **limite maior** (E2), mas acha que bancos tradicionais não dão limite alto ao jovem (E2). **Não usa pontos nem cashback**: não entende bem como funcionam e acha que exigem um plano pago (E2). Usaria **desconto em apps de corrida e streaming** (E2 e E3), em linha com o questionário, em que desconto em apps foi o benefício mais escolhido (39%) **[F]**. Sabe que o limite cresce pagando em dia (E3). Quer um cartão que valha a pena para quem gasta pouco, como resumem as respostas abertas da pesquisa da Fase 2 **[F]**.

**O que a Camila precisa do produto → funcionalidade do MVP**
| Necessidade | Evidência | Funcionalidade |
|---|---|---|
| Encontrar um cartão para o seu momento, sem ser cliente | 57% nunca tiveram Ourocard; a busca por "universitário" no app não retorna o cartão (Fase 2) | F1 Oferta na tela inicial e na busca |
| Pedir rápido, sem abrir conta | O pedido atual exige conta corrente e passa por 10 telas (Fase 2); app fácil foi o motivo de escolha mais citado (23 de 60) | F2 Pedido em 3 telas, sem conta |
| Benefício que vale para quem gasta pouco | Desconto em apps (39%) supera pontos (16%); H2 sustentada (questionário + E1, E2 e E3) | F3 Descontos em apps visíveis |
| Saber como o limite cresce, sem se endividar | E2 (limite maior), E3 (cresceu pagando em dia), E1 (não quer limite maior do que pode pagar); H3 inconclusiva | F4 Trilha de evolução e limite menor |

## 0.4 Escopo do MVP (o que entra na Fase 3)

| # | Funcionalidade | Decisão | Mudança desde a Fase 2 e motivo |
|---|---|---|---|
| F1 | Oferta na tela inicial e na busca, com anuidade zero, faixa de limite, benefícios e prazo de resposta numa tela | Entra | De "pré-aprovada para correntista" para "oferta para quem ainda não é cliente", com faixa de limite e resposta na hora. Sem relacionamento não há pré-aprovação **[E]** |
| F2 | Pedido em até 3 telas, **sem abrir conta corrente**, com prazo, orientação em caso de recusa e cartão virtual na hora | Entra | Passa a dispensar a conta corrente, a dor nº 1 da adesão mapeada na Fase 2 |
| F3 | Benefício visível | Entra, mudada | De "pontos em cashback" para "descontos em apps", visíveis na oferta e num card que mede o interesse. Base: H2 sustentada |
| F4 | Trilha de evolução | Entra, simplificada | Limite atual, o que o faz crescer (pagar em dia, usar o cartão, formatura) e opção de limite menor (E1) |
| – | Indicação de amigo ou família | Fica fora | Apareceu em E1 e E3, mas não foi medida no questionário. Hipótese para a próxima rodada |

## 0.5 O que as 3 entrevistas mostraram (02/12) · pesquisa, não teste de usabilidade

| Hipótese | Questionário (Fase 2) | Entrevistas E1, E2 e E3 | Leitura após Fase 3 |
|---|---|---|---|
| H1 Uso secundário | Refutada | E2 e E3 nunca tiveram relação com o BB | Refutada; a perda é antes do acesso |
| H2 Benefícios desalinhados | Confirmada no quantitativo | Ninguém usa pontos nem cashback; E2 e E3 citam desconto em app de corrida, e E2 também streaming | **Sustentada** (critério do grupo) |
| H3 Limite não acompanha | Inconclusiva | Nenhum com renda variável clara | Inconclusiva |
| H4 App inferior | Confirmada no quantitativo | Só E1 usou o app do BB, e saiu por achá-lo pouco prático | Reforçada (1 relato) |
| H5 Critérios de escolha | Parcialmente confirmada | App fácil (E1, E3), anuidade (E3), limite (E2); critério novo: **indicação da família** (E1, E3) | Reforçada, com critério novo |

**Limitações [F].** As anotações são resumos, sem falas literais. Por isso não citamos falas. Alguns trechos parecem erro de transcrição e não foram usados. No E1, o entrevistador associou limite a investimento, então essa parte teve peso menor. Os nomes dos entrevistados foram substituídos por códigos.
