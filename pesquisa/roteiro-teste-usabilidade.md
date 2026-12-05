# Roteiro do teste de usabilidade · Protótipo v1 · card 5

**Objetivo:** verificar se jovens de 18 a 29 anos que **não são correntistas do BB** conseguem encontrar a oferta, pedir o cartão sem abrir conta, entender a recusa, achar os descontos e usar a trilha de evolução (funcionalidades F1 a F4 do MVP).

**Formato (v1.3, a partir de 05/12):** **autoaplicado e remoto**. O participante faz sozinho, no próprio celular, pelo link com o código dele (`?teste=1&p=P1`). O app conduz cada passo: tela de instruções com aceite, faixa de tarefa no topo, nota após cada tarefa, questionário final e envio por WhatsApp. A mensagem de convite e as respostas para dúvidas estão em `roteiro-participante.md`. O teste moderado por videochamada continua possível com o mesmo link.
**Participantes:** 3 a 5 pessoas de 18 a 29 anos, de preferência sem conta no BB. Cada uma recebe um código (P1, P2...). **Nenhum nome real vai para os resultados.**
**Método:** métricas automáticas do app (sucesso na tarefa, tempo, toques, telas e caminho). Depois de cada tarefa, SEQ (1 a 7) e uma pergunta aberta opcional. No fim, SUS (10 itens, 0 a 100), recomendação (0 a 10) e 2 perguntas abertas. Sem moderador não há "pensar em voz alta": os comentários escritos fazem esse papel.

## Tarefas

| # | Funcionalidade | Enunciado exibido no app | Critério de sucesso (registrado pelo app) | Tempo-alvo | Pergunta pós-tarefa (opcional, no app) |
|---|---|---|---|---|---|
| T1 | F1 Oferta + F2 Pedido | "Você quer um cartão de crédito sem anuidade. Encontre a oferta do Wave, veja o limite e os descontos e peça o cartão até ele ficar pronto para usar." Dica: tocar em "Preencher com dados de teste" | Chegou à tela "Cartão aprovado" (o app também mede o tempo até abrir a oferta) | 120 s | "O pedido foi mais rápido ou mais lento do que você esperava? Algum passo te deixou em dúvida?" |
| T2 | F2 Recusa | "Agora imagine que você é a Bia, outra pessoa. Peça o cartão para ela. O pedido da Bia não vai ser aprovado: descubra por quê e o que ela pode fazer depois." O botão de dados de teste preenche os dados da Bia | Chegou à tela de recusa; o comentário mostra se entendeu o próximo passo | 90 s | "Pelo que você entendeu, o que a Bia pode fazer agora? Ficou claro por que não aprovou?" |
| T3 | F3 Benefício | "Você já tem o cartão. Descubra quais descontos em apps ele oferece e mostre interesse no desconto que você mais usaria." | Tocou em "Tenho interesse" | 30 s | "Esses descontos fariam você usar este cartão como principal? Faltou algum?" |
| T4 | F4 Trilha | "Descubra o que faz o seu limite crescer. Depois, peça para baixar o seu limite para R$ 500." | Confirmou o novo limite | 60 s | "Você pediria um limite menor na vida real? Ficou claro como o limite cresce?" |

**Por que 4 tarefas, e não 5 (mudança de 05/12):** na v1, a T1 (achar a oferta) e a T2 (pedir o cartão) pareciam a mesma tarefa para quem testou o protótipo. Juntamos as duas numa tarefa só, que continua medida em dois pontos: o tempo até abrir a oferta (F1) e o tempo até o cartão aprovado (F2).

Ao iniciar cada tarefa, o modo teste prepara o app no estado certo: T1 e T2 começam como "não cliente", e T3 e T4 começam com o cartão já aprovado.

## Perguntas finais (no app, após o SUS)

1. De 0 a 10, quanto você recomendaria este cartão a um amigo? Por quê?
2. O que faria você **trocar** o seu cartão principal por este?
3. Se você fosse pedir este cartão hoje, o que te faria desistir no meio?

## Severidade dos problemas (para a consolidação)

| Nível | Definição |
|---|---|
| 4 Crítico | Impede concluir a tarefa |
| 3 Alto | Conclui com muita dificuldade ou erro relevante |
| 2 Médio | Hesitação ou caminho mais longo, mas conclui |
| 1 Baixo | Comentário estético ou de texto |

## Ficha de observação (só se o teste for moderado; uma por participante)

| Campo | Anotação |
|---|---|
| Código / data / moderador | P_ · __/12 · D ou G |
| Perfil | idade · estuda? · trabalha? · tem conta no BB? (sim/não) · cartão principal (banco) |
| Gravação autorizada? | sim / não |
| T1 · o que fez, onde travou, frase marcante (paráfrase) | |
| T2 | |
| T3 | |
| T4 | |
| Respostas finais (NPS, troca, desistência) | |
| Problemas observados (descrição · tarefa · severidade 1 a 4) | |
