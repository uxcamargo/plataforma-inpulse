import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Titulo } from '../ui';

const CODIGO = 'https://github.com/uxcamargo/plataforma-inpulse';

const PASSOS: [string, ReactNode, string][] = [
  ['Entender o problema', <>Entrevistei seis personas sintéticas, três de cada lado, com dez perguntas para cada uma. As perguntas eram sobre situações que já aconteceram, não sobre a ideia do produto.</>,
    'Os dois lados travam no mesmo ponto: definir a tarefa e o preço.'],
  ['Escrever o PRD', <>Só depois das entrevistas escrevi o PRD, com problema, requisitos, critérios de aceite, métricas, riscos e o que ficaria fora. Ele acelerou a construção e deixou as hipóteses prontas para teste antes de comprometer tempo e orçamento.</>,
    '15 requisitos: 12 obrigatórios e 3 que podiam esperar.'],
  ['Questionar o próprio plano', <>Usei a skill <strong>Grill Me</strong>, que inverte os papéis: a IA lê o PRD e me entrevista até não sobrar decisão em aberto. Foram 36 perguntas, em três rodadas.</>,
    'O escopo ficou fechado antes da primeira tela, e regras do PRD mudaram.'],
  ['Desenhar e construir', <>Com as decisões tomadas, dirigi a construção no Claude Code. A skill <strong>Impeccable</strong> orientou o design: hierarquia, tipografia, contraste e uso no celular. O protótipo é código de verdade, em React e TypeScript.</>,
    'Os dois lados da jornada funcionam, do cadastro à liberação do contato.'],
  ['Revisar e corrigir', <>Pedi à IA uma avaliação pelas dez heurísticas de Nielsen e uma inspeção com as seis personas. A primeira versão fez 26 de 40 pontos nas heurísticas. Usei a lista de falhas para decidir o que corrigir e testei cada tela em três larguras. Ainda não refiz a nota.</>,
    'Permissão de portfólio mais clara, prevenção de erros e confirmação antes de ações sem volta.'],
];

const DECISOES: [string, string][] = [
  ['Valor, horas e prazo vêm primeiro', 'Lucas fecha a página quando o valor está escondido, e Camila precisa saber quantas horas a tarefa toma. Os três números aparecem antes de qualquer cadastro e viraram a marca do produto.'],
  ['Ninguém fica sem resposta', 'A queixa mais forte dos estudantes foi o silêncio. A startup tem 7 dias para escolher, a pessoa escolhida tem 48 horas para confirmar, e a tarefa mostra a data limite.'],
  ['Os demais só são avisados no fim', 'O PRD dispensava os outros candidatos assim que alguém era escolhido. Se o combinado caísse, a startup não teria a quem voltar. Mudei a regra: o aviso sai após as duas confirmações.'],
  ['A entrega tem critério de pronto', 'Marina culpou o freela por um pedido que estava vago. Toda tarefa diz como saber que terminou. Sem isso, “revisão” pode significar qualquer coisa.'],
  ['A instituição de ensino não aparece', 'A startup avalia o que a pessoa sabe e já fez. O selo confirma a matrícula sem dizer onde ela estuda, para evitar viés na escolha.'],
  ['Startup não recebe selo', 'O estudante comprova a matrícula, mas a empresa só declara seus dados. Um selo diria que alguém verificou.'],
  ['Sem contagem de vagas', 'Mostrar quantas candidaturas faltam criaria pressa. O estudante vê quando a tarefa foi publicada e até quando terá resposta.'],
  ['Pagamento, chat e avaliação ficaram fora', 'São úteis, mas não testam a aposta principal. O custo dessa escolha é claro: a dúvida “vão pagar mesmo?” continua em aberto.'],
];

const METAS: [string, string, string][] = [
  ['A startup define a tarefa sozinha', 'Publica uma tarefa real, sem ajuda', '2 de 3, em até 10 minutos'],
  ['A tarefa é clara', 'O estudante diz valor, horas e revisões sem reabrir a tela', '2 de 3'],
  ['O perfil sem histórico convence', 'A startup escolhe alguém e justifica pelo perfil', '2 de 3'],
  ['A candidatura é simples', 'O estudante conclui sem ajuda', '3 de 3'],
  ['A instituição não aparece', 'Revisão de perfis, projetos e mensagens criados no teste', 'Nenhuma menção'],
];

const TRAGO: [string, string][] = [
  ['Problema antes da solução', 'O PRD só veio depois das entrevistas, e cada decisão importante responde a uma dor ou a um risco.'],
  ['Prioridade com custo declarado', 'Escolho o que fica fora e digo o que se perde com isso.'],
  ['Sucesso definido antes do teste', 'As metas já existem. O resultado não vai poder escolher a régua.'],
  ['IA com direção', 'Ela perguntou, construiu e revisou. O problema, as prioridades e as decisões ficaram comigo.'],
];

const PERSONAS: [string, string, string, 'Resolve' | 'Parcial', string][] = [
  ['Lucas', 'Estuda ADS', 'O cadastro é longo ou o valor está escondido', 'Resolve', 'Valor, horas e prazo aparecem sem cadastro, e o perfil pede quatro dados obrigatórios. A dúvida “vão pagar mesmo?” continua: a tarefa mostra a condição, mas ninguém a garante.'],
  ['Camila', 'Estuda marketing e trabalha', 'Exigem horário comercial', 'Parcial', 'O filtro por horas da semana ajuda a decidir. Falta um campo em que a startup diga se haverá reuniões ou horário fixo.'],
  ['Rafael', 'Estuda design', 'Pedem teste longo sem pagar', 'Resolve', 'A candidatura usa um projeto pronto, sem etapa de teste. O card mostra o número de revisões e se o trabalho pode ser publicado.'],
  ['Marina', 'Cofundadora', 'Precisa treinar a pessoa', 'Parcial', 'O lembrete por WhatsApp virou uma tarefa isolada e com critérios claros. Ainda assim, ela precisa fechar escopo e valor antes de ver candidatos, o que a incomoda.'],
  ['Diego', 'Fundador solo', 'Cobram antes de contratar', 'Resolve', 'Não há cobrança, e os critérios de pronto ajudam a avaliar a entrega. O protótipo não responde por que pagar alguém se ele já tenta com IA.'],
  ['Patrícia', 'Gerente de marketing', 'Não há documento para mostrar ao diretor', 'Parcial', 'O resumo do combinado sai em PDF. Ele não é contrato nem nota fiscal, e o estudante ainda não tem histórico para mostrar.'],
];

export function Sobre() {
  return (
    <div className="sobre">
      <div className="abertura">
        <Titulo aba="Sobre o case">Da hipótese ao produto navegável.</Titulo>
        <div>
          <p>A In Pulse é um case de portfólio sobre como eu conduzo um produto: investigar o problema, escrever o PRD, cortar escopo, decidir e entregar, com IA para ir mais rápido.</p>
          <p className="acoes"><Link className="botao" to="/tarefas">Abrir protótipo</Link><a className="botao secundario" href={CODIGO} target="_blank" rel="noopener noreferrer">Ver código</a></p>
        </div>
      </div>
      <dl className="numeros numeros-ficha"><div><dt>Perguntas respondidas antes da primeira tela</dt><dd>36</dd></div><div><dt>Personas sintéticas</dt><dd>6</dd></div><div><dt>Do 1º commit ao site no ar</dt><dd><small>cerca de</small> 2 <small>h</small></dd></div></dl>

      <section aria-labelledby="s-problema"><h2 id="s-problema">O problema e a aposta</h2>
        <p>Startups pequenas deixam tarefas paradas porque não conseguem pagar um especialista nem acompanhar um iniciante. Universitários não conseguem o primeiro trabalho pago porque ainda não têm experiência.</p>
        <p><strong>A aposta:</strong> se entrega, horas, valor e revisões estiverem definidos desde o início, a startup publica e o estudante se candidata com segurança.</p></section>

      <section aria-labelledby="s-processo"><h2 id="s-processo">Como eu trabalhei</h2>
        <ol className="passos">{PASSOS.map(([nome, texto, saiu]) => <li key={nome}><h3>{nome}</h3><div><p>{texto}</p><p><strong>O que saiu daqui:</strong> {saiu}</p></div></li>)}</ol></section>

      <section className="regras" aria-labelledby="s-decisoes"><h2 id="s-decisoes">O que decidi e por quê</h2>
        <dl>{DECISOES.map(([nome, texto]) => <div key={nome}><dt>{nome}</dt><dd>{texto}</dd></div>)}</dl></section>

      <section aria-labelledby="s-validar"><h2 id="s-validar">O que falta provar</h2>
        <p><strong>Nenhuma pessoa real foi entrevistada ou testou o protótipo.</strong> As personas têm respostas simuladas por IA. Elas ajudam a formular hipóteses com rapidez e baixo custo, mas não as confirmam.</p>
        <p>O próximo passo é testar com 3 startups e 3 universitários, usando uma tarefa real de cada startup. As metas já estão definidas:</p>
        <table role="table"><thead role="rowgroup"><tr role="row">{['Hipótese', 'Como medir', 'Meta'].map((x) => <th key={x} role="columnheader" scope="col">{x}</th>)}</tr></thead>
          <tbody role="rowgroup">{METAS.map(([h, m, meta]) => <tr key={h} role="row"><td role="cell"><strong>{h}</strong></td><td role="cell" data-rotulo="Como medir">{m}</td><td role="cell" data-rotulo="Meta">{meta}</td></tr>)}</tbody></table>
        <p>Em um lançamento, a métrica principal seria o número de tarefas concluídas e aceitas por mês. Antes dele, faltam uma revisão jurídica, para separar trabalho autônomo de estágio, e um campo sobre reuniões e horários.</p>
        <details><summary>Ver a inspeção com as personas</summary>
          <p>A própria IA que construiu o protótipo fez a inspeção. Ela percorreu as telas procurando o motivo que faria cada persona desistir. Isso ajuda a achar falhas, mas não substitui um teste com usuários.</p>
        {/* Os papéis explícitos mantêm a tabela para leitores de tela quando ela vira blocos no celular. */}
        <table role="table"><thead role="rowgroup"><tr role="row">{['Persona', 'Desiste quando', 'Situação', 'O que a inspeção mostrou'].map((x) => <th key={x} role="columnheader" scope="col">{x}</th>)}</tr></thead>
          <tbody role="rowgroup">{PERSONAS.map(([nome, quem, motivo, r, nota]) => <tr key={nome} role="row"><td role="cell"><strong>{nome}</strong><br />{quem}</td><td role="cell" data-rotulo="Desiste quando">{motivo}</td><td role="cell" data-rotulo="Situação" data-r={r}>{r}</td><td role="cell" data-rotulo="O que a inspeção mostrou">{nota}</td></tr>)}</tbody></table></details>
        <details><summary>Ver o que é simulado</summary>
        <ul className="lista-simples">
          <li>A sugestão de tarefa usa regras por palavra-chave. Não há IA dentro do produto.</li>
          <li>As faixas de valor por hora são fictícias.</li>
          <li>A análise da matrícula, a passagem do tempo e a outra pessoa são controladas em “Simular”, no topo.</li>
          <li>Os dados ficam só neste navegador.</li>
          <li>A regra que recusa e-mail institucional e alerta sobre nomes de instituições não reconhece todos os casos. Ela também não abre os links enviados: ocultar a instituição e o contato na página depende de quem se candidata.</li>
        </ul></details></section>

      <section className="regras" aria-labelledby="s-trago"><h2 id="s-trago">O que eu levo para um time de produto</h2>
        <dl>{TRAGO.map(([nome, texto]) => <div key={nome}><dt>{nome}</dt><dd>{texto}</dd></div>)}</dl>
        <p>Se você procura alguém para gerenciar ou liderar um produto, este case mostra como eu penso, decido e entrego. O histórico completo está no código.</p>
        <p className="acoes"><Link className="botao" to="/tarefas">Abrir protótipo</Link><a className="botao secundario" href={CODIGO} target="_blank" rel="noopener noreferrer">Ver código</a></p></section>
    </div>
  );
}
