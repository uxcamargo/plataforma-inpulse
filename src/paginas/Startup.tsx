import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MOTIVOS_RECUSA, STATUS } from '../dominio/catalogo';
import { abrirCandidatos, acharEstudante, acharTarefa, ativa, combinadoAtivo, encerrarTarefa, escolher, limiteEscolha, mudarLimite, recebeCandidaturas, recebidas, recusarCandidato } from '../dominio/regras';
import { data, nomeCurto, plural } from '../dominio/texto';
import type { Candidatura, Estado, Tarefa } from '../dominio/tipos';
import { useLoja, useSessao } from '../loja';
import { NaoEncontrado, Numeros, Opcoes, PrecisaEntrar, Recado, Selo, Titulo, Vazio } from '../ui';
import { FormStartup } from './Entrar';
import { VerProjeto } from './Estudante';

function situacao(s: Estado, t: Tarefa): string {
  const total = recebidas(s, t.id).length;
  if (t.status === 'fechada') return 'Combinado fechado';
  if (t.status === 'combinado') return 'Esperando as duas confirmações';
  if (t.status === 'encerrada') return t.motivoEncerramento === 'startup' ? 'Encerrada por você' : 'Encerrada sem escolha';
  return total === 0 ? 'Ainda sem candidatos' : `${plural(total, 'candidato', 'candidatos')}. Escolha até ${data(limiteEscolha(t))}`;
}

export function MinhasTarefas() {
  const { estado } = useLoja();
  const { startup: x } = useSessao();
  if (!x) return <PrecisaEntrar papel="startup" />;
  const minhas = estado.tarefas.filter((t) => t.startupId === x.id);
  return (
    <>
      <div className="titulo-acao"><Titulo aba="Minhas tarefas">Tarefas da {x.nome}</Titulo><Link className="botao" to="/startup/nova">Publicar tarefa</Link></div>
      {minhas.length === 0 ? <Vazio titulo="O que está parado por aí?"><p>Descreva o problema com as suas palavras. O In Pulse sugere entrega, horas, prazo e valor, e você ajusta.</p><Link className="botao" to="/startup/nova">Descrever problema</Link></Vazio>
        : <ul className="lista-tarefas">{minhas.map((t) => (
          <li key={t.id} className="linha-tarefa"><div className="linha-texto"><h2><Link to={`/startup/tarefas/${t.id}`}>{t.titulo}</Link></h2><p><strong>{situacao(estado, t)}</strong></p></div><Numeros t={t} /></li>))}</ul>}
    </>
  );
}

function Candidato({ c, t }: { c: Candidatura; t: Tarefa }) {
  const { estado, agir } = useLoja();
  const navegar = useNavigate();
  const [recusando, setRecusando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const e = acharEstudante(estado, c.estudanteId);
  const p = e.projetos.find((x) => x.id === c.projetoId)!;
  const nome = nomeCurto(e);
  return (
    <li className="candidato" data-inativo={!ativa(c) && c.status !== 'escolhida' || undefined}>
      <div className="candidato-quem"><h3>{nome}</h3><Selo />
        <ul className="etiquetas">{e.conhecimentos.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="nota">Chegou em {data(c.enviadaEm)}</p></div>
      <div>
        <blockquote>{c.mensagem}</blockquote>
        <VerProjeto p={p} nivel="h4" />
        {!ativa(c) && <p className={`status status-${c.status}`}>{STATUS[c.status].replace(' por você', '')}</p>}
        {!ativa(c) && c.status === 'nao_escolhida' && c.motivo && <p>{c.motivo}</p>}
        {ativa(c) && t.status === 'aberta' && (recusando ? (
          <form className="painel" onSubmit={(ev) => { ev.preventDefault(); if (!motivo) { setErro('Escolha um motivo. É o retorno que o estudante recebe.'); return; } agir((s) => recusarCandidato(s, c.id, motivo), `${nome} foi avisado.`); }}>
            <Opcoes legenda={`Por que não ${nome}?`} nome={`motivo-${c.id}`} dica="O estudante recebe este motivo agora." opcoes={MOTIVOS_RECUSA.map((m) => [m, m])} valor={motivo} mudar={setMotivo} erro={erro} />
            <p className="acoes"><button className="botao">Enviar recusa</button><button type="button" className="botao secundario" onClick={() => setRecusando(false)}>Cancelar</button></p>
          </form>
        ) : <p className="acoes">
          <button type="button" className="botao" onClick={() => { let id = ''; if (agir((s) => { const r = escolher(s, c.id); id = r.id; return r.estado; }, `${nome} recebeu o combinado.`)) navegar(`/combinado/${id}`); }}>Escolher {nome}</button>
          <button type="button" className="botao secundario" onClick={() => setRecusando(true)}>Recusar</button></p>)}
      </div>
    </li>
  );
}

export function Candidatos() {
  const { id } = useParams();
  const { estado, agir } = useLoja();
  const { startup: x } = useSessao();
  const [encerrando, setEncerrando] = useState(false);
  const t = acharTarefa(estado, id);
  const dona = !!t && !!x && t.startupId === x.id;
  useEffect(() => { if (dona) agir((s) => abrirCandidatos(s, t.id)); }, [dona, t?.id, agir]);
  if (!x) return <PrecisaEntrar papel="startup" />;
  if (!t || !dona) return <NaoEncontrado oque="Tarefa não encontrada" />;
  const todos = recebidas(estado, t.id);
  const k = combinadoAtivo(estado, t.id);
  return (
    <>
      <Titulo aba={t.titulo} apoio={<Link to={`/tarefas/${t.id}`}>Ver como o estudante vê</Link>}>{t.titulo}</Titulo>
      <Numeros t={t} tamanho="ficha" />
      {k && <Recado>{k.status === 'confirmado' ? 'O combinado está fechado e o contato foi liberado.' : 'Há um combinado esperando confirmação. Os outros candidatos continuam em análise até os dois lados confirmarem.'} <Link to={`/combinado/${k.id}`}>Ver combinado</Link></Recado>}
      {t.status === 'encerrada' && <Recado tom="alerta">Tarefa encerrada. Todas as pessoas que se candidataram foram avisadas.</Recado>}
      <section aria-labelledby="candidatos"><h2 id="candidatos">Candidatos</h2>
        {t.status === 'aberta' && <div className="barra-limite">
          <p><strong>{t.limite === null ? plural(todos.length, 'candidatura recebida', 'candidaturas recebidas') : `${todos.length} de ${t.limite} candidaturas`}</strong><br />Só você vê esta contagem. Escolha até {data(limiteEscolha(t))}.</p>
          <div className="campo"><label htmlFor="limite">Limite</label><select id="limite" value={t.limite ?? ''} onChange={(ev) => agir((s) => mudarLimite(s, t.id, ev.target.value ? Number(ev.target.value) : null), 'Limite atualizado.')}>
            {[5, 10, 20].map((n) => <option key={n} value={n} disabled={n < todos.length}>{n} candidaturas</option>)}<option value="">Sem limite</option></select></div>
        </div>}
        {t.status === 'aberta' && todos.length > 0 && !recebeCandidaturas(estado, t) && <Recado>O limite foi atingido e a tarefa parou de receber candidaturas. Aumente o limite se quiser ver mais gente.</Recado>}
        {todos.length === 0 ? <Vazio titulo="Ainda sem candidatos"><p>A tarefa está na lista e você recebe um aviso a cada candidatura.{t.status === 'aberta' && ` Se ninguém aparecer até ${data(limiteEscolha(t))}, ela é encerrada.`}</p></Vazio>
          : <><p className="nota">Por ordem de chegada, sem ranking. Nome completo e contato aparecem após as duas confirmações.</p><ol className="candidatos">{todos.map((c) => <Candidato key={c.id} c={c} t={t} />)}</ol></>}
      </section>
      {t.status === 'aberta' && <section className="encerrar" aria-label="Encerrar tarefa">{encerrando
        ? <><p>Encerrar avisa todos os candidatos e não pode ser desfeito.</p><p className="acoes"><button type="button" className="botao perigo" onClick={() => agir((s) => encerrarTarefa(s, t.id), 'Tarefa encerrada. Os candidatos foram avisados.')}>Encerrar e avisar todos</button><button type="button" className="botao secundario" onClick={() => setEncerrando(false)}>Manter aberta</button></p></>
        : <button type="button" className="texto" onClick={() => setEncerrando(true)}>Encerrar tarefa sem escolher</button>}</section>}
    </>
  );
}

export function PerfilStartup() {
  const { agir } = useLoja();
  const { startup: x } = useSessao();
  if (!x) return <PrecisaEntrar papel="startup" />;
  return (
    <div className="estreito"><Titulo aba="Perfil da startup" apoio="O estudante vê nome, o que a startup faz, site e responsável antes de se candidatar. Não há selo, porque o In Pulse não verifica empresas.">Perfil da {x.nome}</Titulo>
      <FormStartup key={x.id} inicial={x} botao="Salvar perfil" enviar={(d) => agir((s) => ({ ...s, startups: s.startups.map((y) => (y.id === x.id ? { ...y, ...d } : y)) }), 'Perfil salvo.')} /></div>
  );
}
