import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Titulo } from '../ui';

type Passo = [string, ReactNode];

const ESTUDANTE: Passo[] = [
  ['Monte o perfil', <>Inclua pelo menos um <Link to="/perfil">projeto</Link>. Vale projeto da faculdade, pessoal ou inventado.</>],
  ['Comprove a matrícula', <>Vale por 180 dias e fica em <Link to="/matricula">área privada</Link>. A startup vê só o selo “Matrícula verificada”.</>],
  ['Escolha uma tarefa', <>Valor, horas e prazo aparecem na <Link to="/tarefas">lista</Link>. Salve as que quiser comparar depois.</>],
  ['Candidate-se', <>Envie um projeto e uma mensagem curta. Acompanhe a resposta em <Link to="/candidaturas">Candidaturas</Link>.</>],
  ['Confirme o combinado', <>Se for escolhido, você tem 48 horas para confirmar. O contato aparece quando os dois lados confirmam.</>],
];
const STARTUP: Passo[] = [
  ['Conte o que está parado', <><Link to="/startup/nova">Descreva o problema</Link> com as suas palavras. A In Pulse sugere entrega, valor, horas e prazo.</>],
  ['Revise e publique', <>Ajuste a sugestão antes de publicar. Depois, a tarefa não pode ser editada.</>],
  ['Compare os candidatos', <>Leia a mensagem e o projeto de cada pessoa em <Link to="/startup/tarefas">Minhas tarefas</Link>. Quem você recusar recebe o motivo.</>],
  ['Escolha em até 7 dias', <>A pessoa escolhida recebe o combinado, e os dois têm 48 horas para confirmar.</>],
  ['Combine o começo', <>Com as duas confirmações, o contato é liberado. O trabalho e o pagamento seguem direto entre vocês.</>],
];
const DUVIDAS: Passo[] = [
  ['Quando recebo uma resposta?', 'Em até 9 dias depois da publicação: 7 para a startup escolher e 2 para as confirmações. A data exata aparece em cada tarefa.'],
  ['E se alguém não confirmar em 48 horas?', 'O combinado é desfeito e os dois são avisados. Se os 7 dias não acabaram, a startup pode escolher outra pessoa. Se acabaram, a tarefa é encerrada.'],
  ['Posso voltar atrás depois de confirmar?', 'Sim, enquanto o outro lado não confirmar. Com as duas confirmações, o combinado fecha.'],
  ['Posso retirar uma candidatura?', 'Sim, enquanto ela estiver em análise. Depois, você não pode se candidatar de novo à mesma tarefa.'],
  ['Publiquei com um erro. E agora?', 'Abra a tarefa e use “Publicar outra parecida”. Corrija a cópia, publique e encerre a primeira.'],
  ['A startup sabe onde eu estudo?', 'Não. Antes do contato, ela vê seu primeiro nome, a inicial do sobrenome, conhecimentos e projetos.'],
  ['Como funciona o pagamento?', 'A startup paga direto ao estudante, do jeito que está na tarefa. A In Pulse não recebe, não repassa e não garante valores.'],
  ['A In Pulse verifica as empresas?', 'Não. Ela confere só a matrícula dos estudantes. Os dados da empresa são informados por ela.'],
];

const Passos = ({ lista }: { lista: Passo[] }) => <ol className="passos">{lista.map(([titulo, texto], i) => <li key={titulo}><h3>{i + 1}. {titulo}</h3><p>{texto}</p></li>)}</ol>;

export function ComoFunciona() {
  const irPara = (id: string) => { const h = document.getElementById(id); h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: 'start' }); };
  return (
    <div className="ajuda">
      <Titulo aba="Como funciona" apoio="Do primeiro acesso à liberação do contato, com os prazos de cada etapa.">Como funciona</Titulo>
      <p className="acoes">{[['estudantes', 'Sou estudante'], ['startups', 'Sou startup'], ['duvidas', 'Tenho uma dúvida']].map(([id, texto]) => <button key={id} type="button" className="botao secundario" onClick={() => irPara(id)}>{texto}</button>)}</p>
      <section aria-labelledby="estudantes"><h2 id="estudantes" tabIndex={-1}>Para estudantes</h2><Passos lista={ESTUDANTE} /></section>
      <section aria-labelledby="startups"><h2 id="startups" tabIndex={-1}>Para startups</h2><Passos lista={STARTUP} /></section>
      <section className="regras" aria-labelledby="duvidas"><h2 id="duvidas" tabIndex={-1}>Dúvidas comuns</h2>
        <dl>{DUVIDAS.map(([p, r]) => <div key={p}><dt>{p}</dt><dd>{r}</dd></div>)}</dl></section>
    </div>
  );
}
