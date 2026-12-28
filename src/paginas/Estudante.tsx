import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { STATUS, TIPOS_PROJETO } from '../dominio/catalogo';
import { acharStartup, acharTarefa, ativa, candidatar, enviarComprovante, impedimento, limiteConfirmacao, respostaAte, retirar, salvarProjeto } from '../dominio/regras';
import { data, dataHora, linkValido, nomeCurto, pareceCitarInstituicao } from '../dominio/texto';
import type { Estudante, Projeto, TipoProjeto } from '../dominio/tipos';
import { useLoja, useSessao } from '../loja';
import { Campo, LinkExterno, NaoEncontrado, Numeros, Opcoes, PrecisaEntrar, Recado, ResumoErros, Selo, Titulo, Vazio } from '../ui';
import { FormEstudante } from './Entrar';

export function VerProjeto({ p, nivel: H = 'h3' }: { p: Projeto; nivel?: 'h3' | 'h4' }) {
  return (
    <div className="projeto">
      <H>{p.titulo}</H><p className="linha-quem">{TIPOS_PROJETO[p.tipo]}</p>
      <dl><div><dt>Contexto</dt><dd>{p.contexto}</dd></div><div><dt>Papel de quem fez</dt><dd>{p.papel}</dd></div>
        {p.link && <div><dt>Link</dt><dd><LinkExterno href={p.link} /></dd></div>}</dl>
    </div>
  );
}

const AvisoInstituicao = ({ texto }: { texto: string }) => pareceCitarInstituicao(texto)
  ? <Recado tom="alerta"><strong>Parece que há o nome de uma instituição aqui.</strong> Remova antes de continuar. A startup não deve saber onde você estuda.</Recado>
  : <Recado>Não inclua nome, logo ou link da sua instituição de ensino. A startup avalia só o que você sabe e já fez.</Recado>;

function FormProjeto({ e, projeto, fechar }: { e: Estudante; projeto?: Projeto; fechar: () => void }) {
  const { agir } = useLoja();
  const [p, setP] = useState<Omit<Projeto, 'id'> & { id?: string }>(projeto ?? { titulo: '', tipo: 'academico', contexto: '', papel: '', link: '' });
  const [revisei, setRevisei] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const tudo = `${p.titulo}\n${p.contexto}\n${p.papel}\n${p.link ?? ''}`;
  return (
    <form noValidate className="painel" onSubmit={(ev) => {
      ev.preventDefault();
      const x: Record<string, string> = {};
      const link = p.link?.trim();
      if (p.titulo.trim().length < 3) x['p-titulo'] = 'Dê um nome ao projeto.';
      if (p.contexto.trim().length < 15) x['p-contexto'] = 'Conte para que o projeto foi feito.';
      if (p.papel.trim().length < 10) x['p-papel'] = 'Conte o que você fez no projeto.';
      if (link && !linkValido(link)) x['p-link'] = 'Use o endereço completo, começando com https://.';
      if (!revisei) x['p-revisei'] = 'Confirme que o projeto não mostra sua instituição.';
      setErros(x);
      if (!Object.keys(x).length && agir((s) => salvarProjeto(s, e.id, { ...p, link: link || undefined }), 'Projeto salvo.')) fechar();
    }}>
      <h3>{projeto ? 'Editar projeto' : 'Novo projeto'}</h3>
      <ResumoErros erros={Object.entries(erros)} />
      <Campo id="p-titulo" rotulo="Nome do projeto" erro={erros['p-titulo']}>{(a) => <input {...a} autoFocus value={p.titulo} onChange={(v) => setP({ ...p, titulo: v.target.value })} />}</Campo>
      <Opcoes legenda="Tipo de projeto" nome="p-tipo" dica="Projeto acadêmico, pessoal ou fictício vale tanto quanto um trabalho real. A startup vê o tipo." opcoes={Object.entries(TIPOS_PROJETO) as [TipoProjeto, string][]} valor={p.tipo} mudar={(tipo) => setP({ ...p, tipo })} />
      <Campo id="p-contexto" rotulo="Contexto" dica="Que problema o projeto resolvia e para quem?" erro={erros['p-contexto']}>{(a) => <textarea {...a} rows={3} value={p.contexto} onChange={(v) => setP({ ...p, contexto: v.target.value })} />}</Campo>
      <Campo id="p-papel" rotulo="Seu papel" dica="O que você fez e o que decidiu, mesmo em um projeto de grupo." erro={erros['p-papel']}>{(a) => <textarea {...a} rows={3} value={p.papel} onChange={(v) => setP({ ...p, papel: v.target.value })} />}</Campo>
      <Campo id="p-link" rotulo="Link (opcional)" erro={erros['p-link']}>{(a) => <input {...a} inputMode="url" placeholder="https://" value={p.link ?? ''} onChange={(v) => setP({ ...p, link: v.target.value })} />}</Campo>
      <AvisoInstituicao texto={tudo} />
      <label className="caixa"><input id="p-revisei" type="checkbox" checked={revisei} aria-invalid={erros['p-revisei'] ? true : undefined} onChange={(v) => setRevisei(v.target.checked)} /><span>Revisei o texto e o link. Não há nome, logo ou endereço da minha instituição.</span></label>
      {erros['p-revisei'] && <p className="erro">{erros['p-revisei']}</p>}
      <p className="acoes"><button className="botao">Salvar projeto</button><button type="button" className="botao secundario" onClick={fechar}>Cancelar</button></p>
    </form>
  );
}

function SituacaoMatricula({ e }: { e: Estudante }) {
  const m = e.matricula;
  if (m.status === 'verificada') return <p><Selo /> <span className="nota">Vale até {data(m.validade!)}</span></p>;
  return <p>{m.status === 'em_analise' ? 'Matrícula em análise.' : m.status === 'recusada' ? 'Comprovante recusado.' : 'Você só precisa comprovar a matrícula antes da primeira candidatura.'} <Link to="/matricula">{m.status === 'em_analise' ? 'Acompanhar' : m.status === 'recusada' ? 'Ver motivo' : 'Comprovar agora'}</Link></p>;
}

export function PerfilEstudante() {
  const { agir } = useLoja();
  const { estudante: e } = useSessao();
  const [busca] = useSearchParams();
  const [editando, setEditando] = useState<string | null>(null);
  const [novo, setNovo] = useState('');
  if (!e) return <PrecisaEntrar papel="estudante" />;
  const voltar = busca.get('voltar');
  const conhecimentos = (lista: string[]) => agir((s) => ({ ...s, estudantes: s.estudantes.map((x) => (x.id === e.id ? { ...x, conhecimentos: lista } : x)) }));
  return (
    <div className="estreito">
      <Titulo aba="Perfil" apoio={<>A startup vê você como <strong>{nomeCurto(e)}</strong>, com seus conhecimentos e projetos. Nome completo e contato só aparecem após as duas confirmações.</>}>Seu perfil</Titulo>
      <SituacaoMatricula e={e} />
      {voltar && /^\/(?!\/)/.test(voltar) && e.projetos.length > 0 && <Recado>Seu perfil já tem um projeto. <Link to={voltar}>Continuar a candidatura</Link></Recado>}

      <section aria-labelledby="conhecimentos"><h2 id="conhecimentos">Conhecimentos</h2>
        {e.conhecimentos.length > 0 && <ul className="etiquetas">{e.conhecimentos.map((c) => (
          <li key={c}>{c}<button type="button" aria-label={`Remover ${c}`} onClick={() => conhecimentos(e.conhecimentos.filter((x) => x !== c))}><X aria-hidden size={15} /></button></li>))}</ul>}
        <form className="junto" onSubmit={(ev) => { ev.preventDefault(); const c = novo.trim(); if (c && !e.conhecimentos.some((x) => x.toLowerCase() === c.toLowerCase())) conhecimentos([...e.conhecimentos, c]); setNovo(''); }}>
          <Campo id="conhecimento" rotulo="Adicionar conhecimento" dica="Uma ferramenta ou habilidade por vez.">{(p) => <input {...p} maxLength={40} value={novo} onChange={(v) => setNovo(v.target.value)} />}</Campo>
          <button className="botao secundario">Adicionar</button>
        </form>
      </section>

      <section aria-labelledby="projetos"><h2 id="projetos">Projetos</h2>
        {e.projetos.length === 0 && editando !== 'novo' && <p>Inclua pelo menos um projeto para se candidatar. Pode ser da faculdade, pessoal ou inventado.</p>}
        {e.projetos.map((p) => editando === p.id ? <FormProjeto key={p.id} e={e} projeto={p} fechar={() => setEditando(null)} />
          : <div key={p.id} className="painel"><VerProjeto p={p} /><button type="button" className="texto" onClick={() => setEditando(p.id)}>Editar {p.titulo}</button></div>)}
        {editando === 'novo' ? <FormProjeto e={e} fechar={() => setEditando(null)} />
          : <button type="button" className="botao secundario" onClick={() => setEditando('novo')}><Plus aria-hidden size={18} />Incluir projeto</button>}
      </section>

      <section aria-labelledby="dados"><h2 id="dados">Dados pessoais</h2>
        <FormEstudante key={e.id} inicial={e} botao="Salvar dados" enviar={(d) => agir((s) => ({ ...s, estudantes: s.estudantes.map((x) => (x.id === e.id ? { ...x, nome: d.nome, sobrenome: d.sobrenome, area: d.area, email: d.email, telefone: d.telefone } : x)) }), 'Dados salvos.')} />
      </section>
    </div>
  );
}

const COMPROVANTES = ['comprovante-semestre-atual.pdf', 'carteirinha-digital.png'];

export function Matricula() {
  const { agir } = useLoja();
  const { estudante: e } = useSessao();
  const [busca] = useSearchParams();
  const [arquivo, setArquivo] = useState(COMPROVANTES[0]);
  if (!e) return <PrecisaEntrar papel="estudante" />;
  const m = e.matricula;
  const v = busca.get('voltar');
  const voltar = v && /^\/(?!\/)/.test(v) ? v : null;
  return (
    <div className="estreito">
      <Titulo aba="Matrícula" apoio="Esta área é privada. A startup vê só o selo “Matrícula verificada”.">Comprovar matrícula</Titulo>
      {m.status === 'verificada' && <><p><Selo /></p><p>Vale até {data(m.validade!)}. O arquivo foi apagado após a análise. Guardamos só o resultado e a validade.</p>
        <p><Link className="botao" to={voltar ?? '/tarefas'}>{voltar ? 'Continuar a candidatura' : 'Ver tarefas'}</Link></p></>}
      {m.status === 'em_analise' && <div className="estado-espera" role="status"><h2>Matrícula em análise</h2><p>Você recebe um aviso com o resultado. Enquanto isso, pode explorar as tarefas e melhorar o perfil.</p>
        <p className="nota">No protótipo, use “Simular”, no topo, para aprovar ou recusar.</p><p><Link className="botao secundario" to="/tarefas">Explorar tarefas</Link></p></div>}
      {(m.status === 'nao_enviada' || m.status === 'recusada') && <>
        {m.status === 'recusada' && <Recado tom="erro"><strong>Comprovante recusado.</strong> {m.motivo}</Recado>}
        <form onSubmit={(ev) => { ev.preventDefault(); agir((s) => enviarComprovante(s, e.id), 'Comprovante enviado para análise.'); }}>
          <Opcoes legenda="Escolha um comprovante de exemplo" nome="arquivo" dica="O protótipo não recebe arquivos seus." opcoes={COMPROVANTES.map((c) => [c, c])} valor={arquivo} mudar={setArquivo} />
          <ul className="lista-simples"><li>Só quem analisa abre o arquivo.</li><li>Ele é apagado depois da análise.</li><li>Sua instituição não entra em busca, filtro ou ordem de candidatos.</li></ul>
          <button className="botao">{m.status === 'recusada' ? 'Reenviar comprovante' : 'Enviar comprovante'}</button>
        </form></>}
    </div>
  );
}

export function Candidatar() {
  const { id } = useParams();
  const { estado, agir } = useLoja();
  const { estudante: e } = useSessao();
  const [projeto, setProjeto] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [enviada, setEnviada] = useState(false);
  const t = acharTarefa(estado, id);
  if (!t) return <NaoEncontrado oque="Tarefa não encontrada" />;
  if (!e) return <PrecisaEntrar papel="estudante" />;
  const aqui = encodeURIComponent(`/tarefas/${t.id}/candidatura`);
  if (enviada) return (
    <div className="estreito"><Titulo aba="Candidatura enviada">Candidatura enviada</Titulo>
      <p>{acharStartup(estado, t.startupId).nome} recebeu sua candidatura para “{t.titulo}”.</p>
      <p className="promessa">Você terá uma resposta até <strong>{data(respostaAte(t))}</strong>, mesmo que não seja escolhido.</p>
      <p className="acoes"><Link className="botao" to="/candidaturas">Ver candidaturas</Link><Link className="botao secundario" to="/tarefas">Ver outras tarefas</Link></p></div>
  );
  const barrado = impedimento(estado, t, e);
  const bloqueio = barrado ? <Recado tom="alerta">{barrado} <Link to="/tarefas">Ver outras tarefas</Link></Recado>
    : e.projetos.length === 0 ? <><p>Falta um projeto no seu perfil. É com ele que a startup avalia você.</p><p><Link className="botao" to={`/perfil?voltar=${aqui}`}>Incluir projeto</Link></p></>
      : e.matricula.status !== 'verificada' ? <><p>{e.matricula.status === 'em_analise' ? 'Sua matrícula está em análise. Assim que for aprovada, você envia a candidatura.' : e.matricula.status === 'recusada' ? 'Seu comprovante foi recusado. Envie outro para se candidatar.' : 'Antes da primeira candidatura, comprove sua matrícula. É uma vez só, em área privada.'}</p><p><Link className="botao" to={`/matricula?voltar=${aqui}`}>{e.matricula.status === 'em_analise' ? 'Acompanhar análise' : 'Comprovar matrícula'}</Link></p></> : null;
  return (
    <div className="estreito">
      <Titulo aba="Candidatura" apoio={<Link to={`/tarefas/${t.id}`}>{t.titulo}</Link>}>Candidatar-se</Titulo>
      <Numeros t={t} tamanho="ficha" />
      {bloqueio ?? (
        <form noValidate onSubmit={(ev) => {
          ev.preventDefault();
          const x: Record<string, string> = {};
          if (!projeto) x.projeto = 'Escolha um projeto.';
          if (mensagem.trim().length < 20) x.mensagem = 'Escreva pelo menos 20 letras sobre como você faria a tarefa.';
          else if (pareceCitarInstituicao(mensagem)) x.mensagem = 'Remova o nome da instituição de ensino da mensagem.';
          setErros(x);
          if (!Object.keys(x).length && agir((s) => candidatar(s, t.id, e.id, projeto, mensagem), 'Candidatura enviada.')) { setEnviada(true); window.scrollTo(0, 0); }
        }}>
          <ResumoErros erros={Object.entries(erros)} />
          <Opcoes legenda="Projeto que mostra que você consegue" nome="projeto" valor={projeto} mudar={setProjeto} erro={erros.projeto} opcoes={e.projetos.map((p) => [p.id, <><strong>{p.titulo}</strong><small>{TIPOS_PROJETO[p.tipo]}</small></>])} />
          <Campo id="mensagem" rotulo="Mensagem" dica={`Como você faria esta tarefa? ${mensagem.length} de 500 letras.`} erro={erros.mensagem}>{(p) => <textarea {...p} rows={5} maxLength={500} value={mensagem} onChange={(v) => setMensagem(v.target.value)} />}</Campo>
          <AvisoInstituicao texto={mensagem} />
          <button className="botao">Enviar candidatura</button>
        </form>)}
    </div>
  );
}

export function MinhasCandidaturas() {
  const { estado, agir } = useLoja();
  const { estudante: e } = useSessao();
  if (!e) return <PrecisaEntrar papel="estudante" />;
  const minhas = estado.candidaturas.filter((c) => c.estudanteId === e.id).sort((a, b) => b.enviadaEm - a.enviadaEm);
  return (
    <>
      <Titulo aba="Candidaturas">Suas candidaturas</Titulo>
      {minhas.length === 0 ? <Vazio titulo="Você ainda não se candidatou"><p>Escolha uma tarefa que caiba na sua semana. Não é preciso ter experiência.</p><Link className="botao" to="/tarefas">Ver tarefas</Link></Vazio> : (
        <ul className="candidaturas">{minhas.map((c) => {
          const t = acharTarefa(estado, c.tarefaId)!;
          const k = estado.combinados.find((x) => x.candidaturaId === c.id);
          return (
            <li key={c.id}>
              <div><h2><Link to={`/tarefas/${t.id}`}>{t.titulo}</Link></h2><p className="linha-quem">{acharStartup(estado, t.startupId).nome} · enviada em {data(c.enviadaEm)}</p></div>
              <div className="situacao"><p className={`status status-${c.status}`}>{STATUS[c.status]}</p>
                {ativa(c) && <p>Resposta até {data(respostaAte(t))}</p>}
                {c.motivo && <p>{c.motivo}</p>}
                {c.status === 'escolhida' && k && <p>{k.status === 'confirmado' ? 'Contato liberado.' : k.estudanteEm !== undefined ? 'Esperando a startup confirmar.' : `Confirme até ${dataHora(limiteConfirmacao(k))}.`}</p>}
                {c.status === 'escolhida' && k && <Link className="botao" to={`/combinado/${k.id}`}>{k.status === 'pendente' && k.estudanteEm === undefined ? 'Revisar combinado' : 'Ver combinado'}</Link>}
                {ativa(c) && <button type="button" className="texto" onClick={() => agir((s) => retirar(s, c.id), 'Candidatura retirada.')}>Retirar candidatura</button>}
              </div>
            </li>);
        })}</ul>)}
    </>
  );
}

