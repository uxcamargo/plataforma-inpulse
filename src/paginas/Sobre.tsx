import { Link } from 'react-router-dom';
import { Titulo } from '../ui';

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
      <Titulo aba="Sobre o case" apoio="In Pulse é um protótipo navegável feito com IA para um case de portfólio. Não há lançamento previsto.">Sobre o case</Titulo>
      <section aria-labelledby="s-problema"><h2 id="s-problema">O problema</h2>
        <p>Startups pequenas deixam tarefas paradas. Universitários não conseguem o primeiro trabalho pago. A hipótese é que os dois lados travam no mesmo ponto: definir a tarefa e o preço.</p>
        <p>O protótipo testa uma aposta. Se entrega, horas, valor e revisões estiverem definidos desde o início, a startup publica e o estudante se candidata com segurança.</p></section>
      <section aria-labelledby="s-limite"><h2 id="s-limite">O que este case não prova</h2>
        <dl className="numeros numeros-ficha"><div><dt>Personas sintéticas</dt><dd>6</dd></div><div><dt>Entrevistas reais</dt><dd>0</dd></div><div><dt>Testes com pessoas</dt><dd>0</dd></div></dl>
        <p><strong>Nenhuma pessoa real foi entrevistada ou testou o protótipo.</strong> O problema e as necessidades vêm de seis personas sintéticas, com respostas simuladas por IA. São hipóteses, não resultados de pesquisa.</p>
        <p>As metas do projeto, como uma startup publicar sozinha em até 10 minutos, dependem de um teste com pessoas e ficam como próximo passo. O número de tarefas concluídas e aceitas também não pode ser medido, porque a jornada termina na liberação do contato.</p></section>
      <section aria-labelledby="s-decisoes"><h2 id="s-decisoes">Decisões que mudaram o produto</h2>
        <ul className="lista-simples">
          <li><strong>Avisar os demais só no fim.</strong> O plano inicial dispensava os outros candidatos assim que alguém era escolhido. Se o combinado caísse, não haveria a quem voltar. Agora eles são avisados após as duas confirmações.</li>
          <li><strong>Toda candidatura tem data de resposta.</strong> A startup tem 7 dias para escolher, e a pessoa escolhida tem 48 horas para confirmar. Se o prazo acabar, a tarefa encerra e avisa todos.</li>
          <li><strong>Critério de pronto dentro da entrega.</strong> Sem ele, uma “revisão” pode significar qualquer coisa.</li>
          <li><strong>Sem contagem de vagas para o estudante.</strong> Mostrar quantas faltam criaria pressa. O card mostra quando a tarefa foi publicada e até quando haverá resposta.</li>
          <li><strong>Permissão de portfólio por extenso.</strong> A tarefa dizia só “Pode publicar”, e não ficava claro o quê nem onde. Agora ela diz se o trabalho pode ir para o portfólio e se a empresa pode ser citada. A startup precisa escolher: não há resposta pronta.</li>
          <li><strong>Link próprio, mas opcional.</strong> Quem se candidata pode enviar GitHub, portfólio ou site. Não é obrigatório, para não afastar quem ainda não tem um. O formulário recusa LinkedIn, que mostra a formação, e pede para ocultar instituição e contato na página.</li>
          <li><strong>Sem selo para startups.</strong> O estudante comprova a matrícula, mas a empresa só declara seus dados. Um selo diria que alguém verificou.</li>
        </ul></section>
      <section aria-labelledby="s-inspecao"><h2 id="s-inspecao">Inspeção com personas sintéticas</h2>
        <p>O autor da inspeção foi a própria IA que construiu o protótipo. Ela percorreu as telas procurando o motivo que faria cada persona desistir. Isso ajuda a achar falhas, mas não substitui um teste com usuários.</p>
        {/* Os papéis explícitos mantêm a tabela para leitores de tela quando ela vira blocos no celular. */}
        <table role="table"><thead role="rowgroup"><tr role="row">{['Persona', 'Desiste quando', 'Situação', 'O que a inspeção mostrou'].map((x) => <th key={x} role="columnheader" scope="col">{x}</th>)}</tr></thead>
          <tbody role="rowgroup">{PERSONAS.map(([nome, quem, motivo, r, nota]) => <tr key={nome} role="row"><td role="cell"><strong>{nome}</strong><br />{quem}</td><td role="cell" data-rotulo="Desiste quando">{motivo}</td><td role="cell" data-rotulo="Situação" data-r={r}>{r}</td><td role="cell" data-rotulo="O que a inspeção mostrou">{nota}</td></tr>)}</tbody></table></section>
      <section aria-labelledby="s-simulado"><h2 id="s-simulado">O que é simulado</h2>
        <ul className="lista-simples">
          <li>A sugestão de tarefa usa regras por palavra-chave. Não há IA dentro do produto.</li>
          <li>As faixas de valor por hora são fictícias.</li>
          <li>A análise da matrícula, a passagem do tempo e a outra pessoa são controladas em “Simular”, no topo.</li>
          <li>Os dados ficam só neste navegador.</li>
          <li>A regra que recusa e-mail institucional e alerta sobre nomes de instituições não reconhece todos os casos. Ela também não abre os links enviados: ocultar a instituição e o contato na página depende de quem se candidata.</li>
        </ul></section>
      <section aria-labelledby="s-proximo"><h2 id="s-proximo">Próximos passos</h2>
        <ul className="lista-simples"><li>Testar com 3 startups e 3 universitários, usando uma tarefa real de cada startup.</li><li>Incluir na tarefa um campo sobre reuniões e horários.</li><li>Fazer uma revisão jurídica, para separar trabalho autônomo de estágio ou emprego.</li></ul>
        <p><Link className="botao" to="/tarefas">Explorar as tarefas</Link></p></section>
    </div>
  );
}
