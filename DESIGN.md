---
name: In Pulse
description: Tarefas pequenas lidas como uma ficha de trabalho, com valor, horas e prazo em números grandes.
colors:
  amarelo: "#ffc914"
  amarelo-fundo: "#fff4cc"
  amarelo-toque: "#ffeaa0"
  amarelo-borda: "#a07800"
  tinta: "#0d2b2e"
  tinta-suave: "#43605f"
  tinta-dica: "#5b7574"
  papel: "#edf3f2"
  branco: "#ffffff"
  fio: "#bccccb"
  fio-forte: "#6f8a89"
  verde: "#0e6a42"
  vermelho: "#b0261c"
  vermelho-escuro: "#8c1c14"
  vermelho-fundo: "#fbe6e3"
typography:
  display:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "3.33rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "2.058rem"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "1.618rem"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.012em"
  body:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.618
  label:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 650
  numero-cartaz:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "clamp(3.33rem, 8.6vw, 5.39rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  numero-ficha:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "3.33rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  numero-linha:
    fontFamily: "'Archivo Variable', system-ui, sans-serif"
    fontSize: "2.058rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.035em"
rounded:
  raio: "4px"
spacing:
  e1: "0.25rem"
  e2: "0.5rem"
  e3: "0.75rem"
  e4: "1rem"
  e5: "1.5rem"
  e6: "2rem"
  e7: "3rem"
  e8: "4.5rem"
components:
  button-primary:
    backgroundColor: "{colors.amarelo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 1.25rem"
  button-primary-hover:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.branco}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 1.25rem"
  button-secondary-hover:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
  button-danger:
    backgroundColor: "{colors.vermelho}"
    textColor: "{colors.branco}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 1.25rem"
  button-danger-hover:
    backgroundColor: "{colors.vermelho-escuro}"
    textColor: "{colors.branco}"
  numeros-ficha:
    backgroundColor: "{colors.amarelo}"
    textColor: "{colors.tinta}"
    typography: "{typography.numero-ficha}"
  linha-tarefa:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    padding: "1.5rem 1rem"
  linha-tarefa-hover:
    backgroundColor: "{colors.amarelo-fundo}"
  input:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 0.8rem"
  opcao-marcada:
    backgroundColor: "{colors.amarelo-fundo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.raio}"
    padding: "0.65rem 0.9rem"
  segmento-ativo:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.branco}"
    padding: "0.72rem 1rem"
---

# Design System: In Pulse

## Overview

**Creative North Star: "A Ficha de Trabalho"**

A In Pulse parece uma ficha de trabalho bem escrita. O fundo é claro, a tipografia é forte e os números são grandes. Valor, horas e prazo formam o elemento que identifica a marca.

As tarefas ficam em linhas brancas separadas por fios, não em cartões soltos. Um só amarelo vivo marca os números, a ação principal e a confirmação. O movimento só mostra mudança de estado.

O tema é apenas claro. A barra escura no topo controla a demonstração e fica fora do sistema do produto. As cores e os botões dela não servem de modelo para outras telas.

**Key Characteristics:**
- Três números na mesma ordem: valor, horas e prazo.
- Uma família tipográfica, com largura e peso variáveis.
- Fios e bordas de tinta no lugar de sombras.
- Amarelo como único destaque vivo.

## Colors

Petróleo e branco sustentam a leitura, e o amarelo chama a atenção.

### Primary
- **Amarelo Vivo** (`amarelo`): fundo dos números em destaque, botão principal, metade confirmada e seleção de texto.
- **Amarelo Claro** (`amarelo-fundo`): linha sob o cursor, opção marcada, aviso novo e recado de alerta.
- **Amarelo de Toque** (`amarelo-toque`): linha enquanto é pressionada.
- **Amarelo de Borda** (`amarelo-borda`): borda do recado de alerta.

### Neutral
- **Tinta Petróleo** (`tinta`): texto, bordas de 2px, foco e segmento ativo.
- **Tinta Suave** (`tinta-suave`): texto de apoio, dicas e itens inativos.
- **Tinta de Dica** (`tinta-dica`): exemplo dentro de um campo vazio.
- **Papel** (`papel`): fundo da página.
- **Branco** (`branco`): cabeçalho, linhas, fichas e campos.
- **Fio** (`fio`): divisão interna leve, só decorativa.
- **Fio Forte** (`fio-forte`): divisão entre linhas e borda de campo. Não use em texto.

### Estado
- **Verde** (`verde`): matrícula verificada e resultado resolvido.
- **Vermelho** (`vermelho`) e **Vermelho Claro** (`vermelho-fundo`): erro. O vermelho também marca ações destrutivas.
- **Vermelho Escuro** (`vermelho-escuro`): botão de perigo sob o cursor.

### Named Rules
**The Amarelo Único Rule.** O amarelo é o único destaque vivo. Texto sobre ele usa sempre a tinta petróleo.

**The Cor de Estado Rule.** Verde e vermelho comunicam estado ou ação destrutiva, nunca decoração. A cor vem sempre com texto.

## Typography

**Display Font:** Archivo Variable (com system-ui, sans-serif)
**Body Font:** Archivo Variable (com system-ui, sans-serif)

**Character:** Uma só família faz tudo. Títulos e números ficam mais largos e pesados; o texto corrido fica na largura normal.

### Hierarchy
A escala parte de 1rem e cresce por √φ (1,272). Dois passos equivalem à proporção áurea (1,618). Texto corrido, apoio e campos não seguem a escala: ficam no tamanho de leitura.

- **Display** (800, 3.33rem, 1; largura 116%): título da página inicial. Cai para 2.618rem no celular.
- **Headline** (750, 2.058rem, 1.15; largura 112%): título das demais páginas. Cai para 1.85rem no celular.
- **Title** (750, 1.618rem, 1.15; largura 106%): títulos de seção. Cai para 1.35rem no celular. O título na linha de tarefa usa 1.272rem e largura 104%.
- **Body** (400, 1rem, 1.618): texto corrido, com até 64ch.
- **Label** (650, 1rem): rótulos de campos e grupos, em caixa normal.
- **Apoio** (400, 0.9rem): rótulos dos números, dicas, notas e sinais.
- **Números** (800, largura 112% a 118%): escalas `numero-linha`, `numero-ficha` e `numero-cartaz`. Valores com 5 algarismos descem um passo para caber na coluna. A unidade é menor e tem peso 650.

### Named Rules
**The Número Largo Rule.** Os três números usam peso 800, largura de 112% ou mais e algarismos tabulares. A unidade nunca disputa com o número.

## Layout

O conteúdo tem até 70rem, com margem lateral total de 2.5rem, ou 2rem no celular. Formulários e perfis usam 43.26rem, que é 70rem dividido por φ. O combinado usa 56rem.

O espaço segue a escala `e1` a `e8`. Seções se separam por `e7`, ou `e6` no celular. Campos se separam por `e5`. Um botão logo após um texto fica a `e4` dele, salvo quando o bloco define outro espaço.

As divisões seguem a proporção áurea:
- Abertura, detalhe, criação de tarefa e lista de candidaturas: 1.618 e 1. A lateral fica fixa ao rolar e tem no mínimo 20rem.
- Candidato: 1 e 2.618.
- Números: 1.618, 1 e 1.272.

A proporção não se aplica a botões, campos, escala de espaço nem às duas metades iguais do combinado.

Até 62rem, as colunas do detalhe e da criação viram uma coluna.

Abaixo de 48rem:
- Na ficha e no cartaz, o valor ocupa a primeira linha; horas e prazo dividem a segunda.
- Na lista, os três seguem lado a lado e sobem para antes do título.
- O menu abre por botão, e os campos da ficha empilham.

O layout atende telas a partir de 360px sem rolagem lateral. Na impressão, os números voltam a três colunas e o amarelo é mantido.

## Elevation & Depth

O sistema é plano. A profundidade vem do branco sobre o papel, dos fios e das bordas de tinta. Só a mensagem temporária, que flutua sobre a página, tem sombra.

### Shadow Vocabulary
- **Mensagem flutuante** (`box-shadow: 0 8px 24px rgb(13 43 46 / .28)`): apenas na mensagem temporária.

### Named Rules
**The Fio no Lugar da Sombra Rule.** Fichas, linhas e botões não têm sombra. Use fio ou borda para separar.

## Shapes

Fichas, cartaz, faixa do combinado e listas têm canto reto. Botões, campos, etiquetas, painéis e recados têm canto levemente arredondado (4px). A única forma redonda é o contador de avisos.

A borda de 2px em tinta cerca fichas e abre listas e seções. A de 1px separa itens. A de 1.5px contorna campos e opções. O tracejado aparece só no estado vazio.

A marca usa dois blocos amarelos lado a lado, com contorno de tinta. Eles lembram as duas metades do combinado.

## Components

### Buttons
Diretos e firmes, com altura mínima de 3rem.
- **Shape:** canto de 4px e borda de 2px.
- **Primary:** fundo amarelo, texto e borda em tinta, peso 750.
- **Hover / Focus:** no cursor, inverte para fundo tinta e texto branco em 130ms. Ao pressionar, reduz para 98%. O foco é um contorno de tinta de 3px, afastado 3px.
- **Secondary:** fundo transparente e borda de tinta. No cursor, o fundo fica branco.
- **Danger:** fundo vermelho e texto branco. Só para ações difíceis de desfazer. No cursor, o fundo passa a `vermelho-escuro`.
- **Texto:** sublinhado, peso 600 e altura mínima de 2.75rem, para ações menores.

### Chips
- **Style:** etiquetas brancas, borda `fio-forte` de 1px e canto de 4px.
- **Status:** borda de 1.5px e peso 700. A candidatura escolhida fica amarela; as encerradas usam tinta suave.

### Cards / Containers
- **Linha de tarefa:** ocupa toda a largura, com texto à esquerda e números à direita. A linha inteira é clicável e fica amarelo-clara sob o cursor. Tarefa fechada perde o fundo branco.
- **Ficha:** números sobre amarelo e campos em branco logo abaixo, na mesma moldura de tinta.
- **Painel:** formulário curto dentro da página, com fundo branco, borda `fio-forte` e espaço interno `e5`.
- **Shadow Strategy:** nenhuma.

### Inputs / Fields
- **Style:** fundo branco, borda `fio-forte` de 1.5px, canto de 4px e altura mínima de 3rem. O rótulo fica sempre visível acima.
- **Focus:** a borda vira tinta e recebe um contorno de tinta de 3px.
- **Error:** borda vermelha e mensagem em texto abaixo do campo. Um resumo no topo leva a cada erro.
- **Critérios:** a caixa cresce com o texto, para nada ficar cortado.
- **Opções:** a área inteira é clicável. A opção marcada fica amarelo-clara com borda de tinta.
- **Segmentos:** opções unidas em uma moldura. A ativa tem fundo tinta e texto branco.

### Navigation
- **Style:** cabeçalho branco com borda inferior de tinta. Links têm peso 600 e uma barra inferior de 3px: `fio-forte` sob o cursor e tinta no item ativo.
- **Mobile:** abaixo de 48rem, o botão "Menu" abre os links em coluna. O item ativo recebe um fio de tinta.

### Três números
Valor, horas e prazo, nesta ordem e sempre com rótulo e unidade. Há três tamanhos:
- **Linha:** nas listas, sem fundo.
- **Ficha:** no detalhe, na prévia e no combinado, sobre amarelo.
- **Cartaz:** na página inicial, sobre amarelo, para a tarefa aberta mais recente, sob o título “Tarefa mais recente”. Abre com um clique em qualquer ponto, como as linhas da lista.

### Faixa do combinado
Tem duas metades, uma para cada lado. Cada confirmação preenche a sua em amarelo, em 300ms, da borda para o centro. Com as duas prontas, o fio central some e o contato abre logo abaixo.

O movimento usa `cubic-bezier(.23, 1, .32, 1)`, com 130ms para resposta e 220ms para estado. Com movimento reduzido, as animações saem e a mudança é imediata.

### Confirmação no lugar
Ações sem volta pedem confirmação ali mesmo, sem janela: moldura de tinta, a consequência em uma frase e dois botões. Vale para escolher, retirar, encerrar, excluir e descartar. O foco vai para a pergunta, Esc cancela e o foco volta ao botão.

### Uso no portfólio
A permissão aparece sempre com a palavra “portfólio”. No detalhe, na criação e no combinado, uma frase explica o que pode ser mostrado, quando e se a empresa pode ser citada. A startup escolhe sem resposta pronta.

### Recados
Ícone, texto e borda de 1px. O tom informativo é branco, o de alerta é amarelo-claro e o de erro é vermelho-claro.

### Formulário em partes
O formulário de publicação se divide em partes com título. No computador, todas ficam abertas. Abaixo de 48rem, cada parte pronta começa fechada e mostra um resumo, e a que falta preencher começa aberta. Um erro sempre abre a parte onde está o campo. Valor, horas e prazo seguem a mesma ordem da ficha.

### Mensagem temporária
Confirma uma ação por 6 segundos, com fundo tinta e texto branco. No computador, flutua no pé da tela. Abaixo de 48rem, ocupa a largura toda no topo, longe dos botões e campos.

## Figma

O arquivo "In Pulse: design system e telas" reproduz o produto em três páginas: `Design system`, `Telas: computador` (1440px) e `Telas: celular` (390px). A barra de demonstração e a página "Sobre o case" ficam fora.

- **Variáveis:** cores, espaços e canto têm os mesmos nomes do código. Mudar uma variável muda todas as telas.
- **Estilos de texto:** organizados por uso, como `Página/Título no computador`, `Texto/Normal` e `Números/Valor`.
- **Telas:** são 54 de computador e 58 de celular. O código começa por `V` (visitante), `E` (estudante) ou `S` (startup).
- **Protótipo:** os dois inícios são `V01 Início` e `S01 Minhas tarefas`.

Os 36 componentes:

| Grupo | Componentes |
|---|---|
| Navegação | Marca, Cabeçalho, Item de menu, Botão do menu, Sino, Voltar, Rodapé |
| Ações | Botão, Botão de texto, Abrir detalhes, Parte do formulário |
| Formulário | Campo, Entrada, Opção, Marcador, Segmento, Parte do progresso |
| Tarefa | Números, Tarefa em destaque, Linha de tarefa, Linha da startup, Campo da ficha, Uso no portfólio, Quem publica |
| Pessoas e combinado | Pessoa, Selo, Etiqueta, Situação, Metade do combinado |
| Mensagens | Recado, Mensagem, Aviso, Vazio |
| Conteúdo | Título da página, Regra, Passo |

O código é a referência. Ao mudar um valor em `src/estilos.css`, mude também a variável de mesmo nome no Figma.

## Do's and Don'ts

### Do:
- **Do** manter a ordem valor, horas e prazo em qualquer tarefa.
- **Do** usar tinta petróleo no texto sobre amarelo.
- **Do** listar tarefas em linhas de largura total, separadas por fios.
- **Do** acompanhar toda cor de estado com texto.
- **Do** manter o foco do teclado visível e respeitar o movimento reduzido.

### Don't:
- **Don't** usar grade de cartões iguais para listar tarefas.
- **Don't** criar outra cor viva além do amarelo.
- **Don't** usar amarelo em texto.
- **Don't** pôr sombra em fichas, linhas ou botões.
- **Don't** usar a barra escura da demonstração como modelo para o produto.
- **Don't** criar tema escuro.
