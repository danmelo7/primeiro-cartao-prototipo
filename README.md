# Primeiro Cartão · Protótipo acadêmico

Tech Challenge Fase 3 · FIAP POSTECH · Digital Product Management · Grupo 33.

**Acesse:** https://danmelo7.github.io/primeiro-cartao-prototipo/ (modo teste: https://danmelo7.github.io/primeiro-cartao-prototipo/?teste=1)

Tema: **Ourocard e a Geração Z (Jornada do Primeiro Cartão)**.

> **Protótipo acadêmico.** Não é um app oficial de nenhum banco. Não coleta dados reais: tudo fica no `localStorage` do navegador. Valores, limites e benefícios são ilustrativos.

## O que o protótipo faz (MVP)

Público: jovens de 18 a 29 anos que **ainda não são clientes do banco**.

| # | Funcionalidade | Onde |
|---|---|---|
| F1 | Oferta na tela inicial e na busca (anuidade zero, faixa de limite, benefícios e prazo de resposta numa tela só) | `#/home`, `#/busca`, `#/oferta` |
| F2 | Pedido em 3 telas, **sem abrir conta corrente**, com resposta na hora, cartão virtual imediato e orientação em caso de recusa | `#/pedido/1..3`, `#/aprovado`, `#/recusa` |
| F3 | Descontos em apps visíveis na oferta e na central do cartão, com botão "Tenho interesse" que registra o clique | `#/oferta`, `#/cartao` |
| F4 | Trilha de evolução: limite atual, o que o faz crescer (pagar em dia, usar o cartão, formatura) e opção de pedir limite menor | `#/trilha`, `#/limite-menor` |

**Modo teste:** acrescente `?teste=1` à URL para ver a barra de teste de usabilidade (tarefas T1 a T5, cronômetro, toques, SEQ, SUS e exportação em CSV).

**Dados de teste:** perfil A (aprovado) pelo botão "Preencher com dados de teste"; perfil B (recusa por pendência no CPF): CPF `111.444.777-35`. Idade fora de 18 a 29 também gera recusa.

## Tecnologia

HTML, CSS e JavaScript puros, sem dependências e sem build. Construído com assistência de IA (Claude Code). Publicado no GitHub Pages por GitHub Actions (`.github/workflows/pages.yml`).

Rodar localmente:

```
node tools/serve.js 5173
```

e abrir http://localhost:5173.

## Estrutura

- `app/` protótipo e solução funcional
- `pesquisa/` roteiro do teste, termo de consentimento, kit do moderador, resultados
- `testes/` casos de teste, Playwright, Lighthouse
- `entregaveis/` documento final, roteiro do vídeo, slides
