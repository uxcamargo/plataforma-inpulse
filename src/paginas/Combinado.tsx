import { ArrowLeft, Check, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { acharEstudante, acharStartup, acharTarefa, confirmar, desfazerConfirmacao, limiteConfirmacao, recusarCombinado } from '../dominio/regras';
import { comPonto, dataCurta, dataHora, nomeCurto, pareceCitarInstituicao, talvezCiteInstituicao } from '../dominio/texto';
import { guardarRascunho, lerRascunho } from '../rascunho';
import { useLoja, useSessao } from '../loja';
import { Campo, ConfirmarAcao, FichaCompleta, NaoEncontrado, PrecisaEntrar, Recado, Titulo, aoTopo, usePainel } from '../ui';

/** Cada pessoa tem o seu rascunho do motivo, que sobrevive a sair da página. */
export function PaginaCombinado() {
  const { id } = useParams();
  const { estado: { sessao } } = useLoja();
  const chave = `motivo:${id}:${sessao?.papel}:${sessao?.id}`;
  return <Combinado key={chave} id={id} chave={chave} />;
}

function Combinado({ id, chave }: { id?: string; chave: string }) {
  const { estado, agir } = useLoja();
  const { estudante, startup } = useSessao();
  const recusa = usePainel();
  const [motivo, setMotivo] = useState(() => lerRascunho<string>(chave) ?? '');
  useEffect(() => guardarRascunho(chave, motivo || null), [chave, motivo]);
  const [erro, setErro] = useState('');
  const k = estado.combinados.find((x) => x.id === id);
  const c = k && estado.candidaturas.find((x) => x.id === k.candidaturaId);
  const t = k && acharTarefa(estado, k.tarefaId);
  if (!k || !c || !t) return <NaoEncontrado oque="Combinado não encontrado" />;
  if (!estudante && !startup) return <PrecisaEntrar papel="estudante" />;
  const papel = startup?.id === t.startupId ? 'startup' : estudante?.id === c.estudanteId ? 'estudante' : null;
  if (!papel) return <NaoEncontrado oque="Combinado não encontrado" />;

  const x = acharStartup(estado, t.startupId);
  const e = acharEstudante(estado, c.estudanteId);
  const fechado = k.status === 'confirmado';
  const nomeEstudante = fechado || papel === 'estudante' ? `${e.nome} ${e.sobrenome}` : nomeCurto(e);
  const jaConfirmei = (papel === 'startup' ? k.startupEm : k.estudanteEm) !== undefined;
  const outroConfirmou = (papel === 'startup' ? k.estudanteEm : k.startupEm) !== undefined;
  const outro = papel === 'startup' ? nomeEstudante : x.nome;
  const titulo = fechado ? 'Combinado fechado' : k.status === 'pendente' ? (jaConfirmei ? `Falta ${outro} confirmar` : 'Confirme o combinado') : 'Combinado desfeito';
  const semVolta = papel === 'startup'
    ? `o combinado é desfeito e você não poderá escolher ${outro} de novo nesta tarefa.`
    : 'o combinado é desfeito, sua candidatura termina e você não poderá se candidatar de novo a esta tarefa.';
  const metade = (nome: string, em?: number) => (
    <div data-ok={em !== undefined || undefined}><strong>{nome}</strong><span>{em !== undefined ? <><Check aria-hidden size={18} /><span>Confirmou<br />{dataCurta(em)}</span></> : k.status === 'pendente' ? 'Ainda não confirmou' : 'Não confirmou'}</span></div>
  );
  return (
    <div className="combinado">
      <p className="voltar nao-imprime"><Link to={papel === 'startup' ? `/startup/tarefas/${t.id}` : '/candidaturas'}><ArrowLeft aria-hidden size={18} />{papel === 'startup' ? 'Voltar para candidatos' : 'Voltar para candidaturas'}</Link></p>
      <Titulo aba={titulo} apoio={t.titulo}>{titulo}</Titulo>
      <div className="metades" data-fechado={fechado || undefined}>{metade(x.nome, k.startupEm)}{metade(nomeEstudante, k.estudanteEm)}</div>

      {fechado && <section className="contato" aria-labelledby="contato"><h2 id="contato">Contato liberado</h2>
        {papel === 'startup' ? <p><strong>{e.nome} {e.sobrenome}</strong><br />{e.email}{e.telefone && <><br />{e.telefone}</>}</p>
          : <p><strong>{x.responsavel}, {x.nome}</strong><br />{x.email}{x.telefone && <><br />{x.telefone}</>}</p>}
        <p>O pagamento é feito fora da In Pulse, direto entre vocês. A plataforma não recebe, não repassa e não garante valores.</p></section>}

      {k.status === 'pendente' && (jaConfirmei
        ? <Recado>Você já confirmou. O contato aparece quando {outro} confirmar, até {dataHora(limiteConfirmacao(k))}. Se isso não acontecer, o combinado é desfeito. Até lá, você pode desfazer sua confirmação no fim da página.</Recado>
        : <p className="prosa">Leia o resumo e confirme até <strong>{dataHora(limiteConfirmacao(k))}</strong>. O contato só aparece quando os dois lados confirmarem.</p>)}
      {k.status === 'pendente' && !jaConfirmei && <p className="nao-imprime"><button type="button" className="botao secundario" onClick={() => { const alvo = document.getElementById('confirmacao'); alvo?.focus({ preventScroll: true }); alvo?.scrollIntoView({ block: 'center' }); }}>Ir para a confirmação</button></p>}
      {(k.status === 'recusado' || k.status === 'expirado') && <Recado tom="alerta">{k.status === 'expirado' ? 'As 48 horas acabaram sem as duas confirmações.' : k.recusadoPor === papel ? 'Você não confirmou este combinado.' : `${outro} não confirmou este combinado.`}{k.motivo && ` Motivo: ${comPonto(k.motivo)}`} O contato continua fechado. <Link to={papel === 'startup' ? `/startup/tarefas/${t.id}` : '/tarefas'}>{papel === 'startup' ? 'Ver candidatos' : 'Ver outras tarefas'}</Link></Recado>}

      <section aria-labelledby="resumo"><h2 id="resumo">Resumo do combinado</h2><FichaCompleta t={t} />
        <ul className="lista-simples">
          <li>Estes campos são os da tarefa publicada e não podem ser editados. Para mudar algo, é preciso encerrar e publicar outra tarefa.</li>
          <li>A instituição de ensino não é informada, e a startup não deve perguntar.</li>
          <li>Este resumo registra o que foi combinado. Não é um contrato.</li>
        </ul></section>

      <div className="nao-imprime">
        {k.status === 'pendente' && !jaConfirmei && (recusa.aberto ? (
          <form className="painel" onKeyDown={recusa.aoTeclar} onSubmit={(ev) => {
            ev.preventDefault();
            if (papel === 'estudante' && pareceCitarInstituicao(motivo)) { setErro('Remova o nome da instituição de ensino. A startup não deve saber onde você estuda.'); document.getElementById('motivo')?.focus(); return; }
            if (agir((s) => recusarCombinado(s, k.id, papel, motivo), motivo.trim() ? `${outro} recebeu o aviso com o seu motivo.` : `${outro} recebeu o aviso.`)) { setMotivo(''); aoTopo(); }
          }}>
            <Campo id="motivo" rotulo="Motivo (opcional)" dica={`${outro} vai ler este texto.`} erro={erro}>{(p) => <textarea {...p} autoFocus rows={3} maxLength={240} value={motivo} onChange={(v) => { setMotivo(v.target.value); setErro(''); }} />}</Campo>
            {papel === 'estudante' && talvezCiteInstituicao(motivo) && <Recado tom="alerta">Isso é o nome da sua instituição de ensino? Se for, remova antes de enviar.</Recado>}
            <Recado tom="alerta"><strong>Esta decisão é definitiva.</strong> Ao não confirmar, {semVolta}</Recado>
            <p className="acoes"><button className="botao perigo">Não confirmar</button><button type="button" className="botao secundario" onClick={recusa.fechar}>Voltar</button></p>
          </form>
        ) : <><p id="confirmacao" tabIndex={-1} className="prosa">{outroConfirmou
            ? <><strong>{outro} já confirmou.</strong> Se você confirmar, o combinado fecha na hora, o contato dos dois é liberado e não dá mais para desfazer.</>
            : <>Você pode desfazer sua confirmação enquanto {outro} não confirmar.</>} Se você escolher “Não confirmar”, {semVolta}</p>
          <ConfirmarAcao rotulo="Confirmar combinado" classe="botao" perigo={false} direto={!outroConfirmou} pergunta="Fechar o combinado? O contato dos dois é liberado agora e não dá para desfazer." confirmar="Sim, fechar combinado"
            agir={() => { agir((s) => confirmar(s, k.id, papel), 'Você confirmou o combinado.'); aoTopo(); }}>
            <button ref={recusa.botao} type="button" className="botao secundario" onClick={recusa.abrir}>Não confirmar</button></ConfirmarAcao></>)}
        {k.status === 'pendente' && jaConfirmei && <p className="acoes"><button type="button" className="botao secundario" onClick={() => { agir((s) => desfazerConfirmacao(s, k.id, papel), `Confirmação desfeita. ${outro} recebeu o aviso.`); aoTopo(); }}>Desfazer minha confirmação</button></p>}
        <p><button type="button" className="texto com-icone" onClick={() => window.print()}><Printer aria-hidden size={18} />Imprimir ou salvar em PDF</button></p>
      </div>
    </div>
  );
}
