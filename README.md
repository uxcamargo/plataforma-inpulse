# In Pulse

Protótipo navegável de uma plataforma em que startups publicam tarefas pequenas de marketing, design e desenvolvimento, e universitários se candidatam. É um case de portfólio, com pessoas, empresas e valores fictícios.

**Abrir o protótipo:** https://uxcamargo.github.io/plataforma-inpulse/

## A ideia

Startups pequenas deixam tarefas paradas, e universitários não conseguem o primeiro trabalho pago. A hipótese é que os dois lados travam no mesmo ponto: definir a tarefa e o preço. Por isso, toda tarefa mostra entrega, valor, horas, prazo, revisões e uso no portfólio antes da candidatura.

## O que dá para fazer

- Descrever um problema e receber uma sugestão de tarefa, montada por regras.
- Filtrar tarefas por área e por horas livres na semana.
- Comprovar matrícula e se candidatar com um projeto e, se quiser, um link de GitHub, portfólio ou site.
- Comparar candidatos, escolher ou recusar com motivo.
- Confirmar o combinado dos dois lados e só então ver o contato.

A barra no topo troca de personagem e simula o que depende de outra pessoa ou do tempo.

## O que o case não prova

Nenhuma pessoa real foi entrevistada ou testou o protótipo. As necessidades vêm de seis personas sintéticas e são hipóteses. A página "Sobre o case", dentro do protótipo, reúne decisões, limites e a inspeção com as personas.

## Como rodar

Requer Node 22.

```sh
npm install
npm run dev
```

Testes das regras:

```sh
npm test
```

## Como foi feito

Entrevistas com personas sintéticas, depois o PRD, depois 36 perguntas para fechar o escopo com a skill Grill Me, e só então design (skill Impeccable) e código, no Claude Code. A página "Sobre o case" conta cada etapa.

React, TypeScript e Vite, com ajuda de IA. Não há servidor: os dados ficam no navegador. As regras do produto estão em `src/dominio`, separadas das telas.
