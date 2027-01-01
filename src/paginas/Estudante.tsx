import { Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { STATUS, TIPOS_PROJETO } from '../dominio/catalogo';
import { acharStartup, acharTarefa, ativa, candidatar, enviarComprovante, excluirProjeto, impedimento, limiteConfirmacao, projetoEmUso, projetoEnviado, respostaAte, retirar, salvarConhecimentos, salvarProjeto } from '../dominio/regras';
import { completarLink, data, dataHora, erroLinkTrabalhos, nomeCurto, pareceCitarInstituicao, talvezCiteInstituicao } from '../dominio/texto';
import type { Estudante, Projeto, TipoProjeto } from '../dominio/tipos';
import { chaveCandidatura, guardarRascunho, lerRascunho } from '../rascunho';
import { useLoja, useSessao } from '../loja';
import { Campo, ConfirmarAcao, FichaEntrega, LinkExterno, NaoEncontrado, Opcoes, PrecisaEntrar, Recado, ResumoErros, Sair, Selo, Titulo, Vazio, aoTopo, focarEm, useErros } from '../ui';
import { FormEstudante } from './Entrar';

export function VerProjeto({ p, nivel: H = 'h3' }: { p: Projeto; nivel?: 'h3' | 'h4' }) {
  return (
    <div className="projeto">
      <H>{p.titulo}</H><p className="linha-quem">{TIPOS_PROJETO[p.tipo]}</p>
      <dl><div><dt>Contexto</dt><dd>{p.contexto}</dd></div><div><dt>Papel de quem fez</dt><dd>{p.papel}</dd></div>
        {p.link && <div><dt>Link do projeto</dt><dd><LinkExterno href={p.link} /></dd></div>}</dl>
    </div>
  );
}

/** Link enviado na candidatura. Aparece igual para quem enviou e para a startup. */
export const LinkTrabalhos = ({ href }: { href?: string }) => href
  ? <dl className="link-trabalhos"><div><dt>GitHub, portfólio ou site</dt><dd><LinkExterno href={href} /></dd></div></dl> : null;

const AvisoInstituicao = ({ texto }: { texto: string }) => pareceCitarInstituicao(texto)
  ? <Recado tom="alerta"><strong>Parece que há o nome de uma instituição aqui.</strong> Remova antes de continuar. A startup não deve saber onde você estuda.</Recado>
  : talvezCiteInstituicao(texto) ? <Recado tom="alerta"><strong>Isso é o nome da sua instituição de ensino?</strong> Se for, remova. A startup não deve saber onde você estuda.</Recado>
  : <Recado>Não inclua nome, logo ou link da sua instituição de ensino. A startup avalia só o que você sabe e já fez.</Recado>;

type DadosProjeto = Omit<Projeto, 'id'> & { id?: string };
/** Cada projeto tem o seu rascunho, que sobrevive a abrir outro projeto ou sair da página. */
const chaveProjeto = (estudanteId: string, alvo = 'novo') => `projeto:${estudanteId}:${alvo}`;
const lerProjeto = (chave: string) => lerRascunho<DadosProjeto>(chave);

function FormProjeto({ e, projeto, fechar }: { e: Estudante; projeto?: Projeto; fechar: (salvou: boolean) => void }) {
  const { estado, agir } = useLoja();
  const chave = chaveProjeto(e.id, projeto?.id);
  const [original] = useState<DadosProjeto>(() => projeto ?? { titulo: '', tipo: 'academico', contexto: '', papel: '', link: '' });
  const [recuperado] = useState(() => lerProjeto(chave));
  const [p, setP] = useState<DadosProjeto>(recuperado ?? original);
  const [revisei, setRevisei] = useState(false);
  const mudou = JSON.stringify(p) !== JSON.stringify(original);
  useEffect(() => guardarRascunho(chave, mudou ? p : null), [chave, mudou, p]);
  const sair = (salvou = false) => { guardarRascunho(chave, null); fechar(salvou); };
  const tudo = `${p.titulo}\n${p.contexto}\n${p.papel}\n${p.link ?? ''}`;
  const link = completarLink(p.link ?? '');
  const { erros, vez, tentar } = useErros(() => {
    const x: Record<string, string> = {};
    if (p.titulo.trim().length < 3) x['p-titulo'] = 'Dê um nome ao projeto.';
    if (p.contexto.trim().length < 15) x['p-contexto'] = 'Conte para que o projeto foi feito.';
    if (p.papel.trim().length < 10) x['p-papel'] = 'Conte o que você fez no projeto.';
    const erroLink = erroLinkTrabalhos(link);
    if (erroLink) x['p-link'] = erroLink;
    const partes: [string, string, string][] = [['p-titulo', p.titulo, 'do título'], ['p-contexto', p.contexto, 'do contexto'], ['p-papel', p.papel, 'do seu papel'], ];
    for (const [campo, texto, onde] of partes) if (pareceCitarInstituicao(texto)) x[campo] = `Remova o nome da instituição de ensino ${onde}.`;
    if (!revisei) x['p-revisei'] = 'Confirme que o projeto não mostra sua instituição.';
    return x;
  });
  return (
    <form noValidate className="painel" onKeyDown={(ev) => { if (ev.key === 'Escape') document.getElementById('p-cancelar')?.click(); }} onSubmit={(ev) => {
      ev.preventDefault();
      if (tentar() && agir((s) => salvarProjeto(s, e.id, { ...p, link: link || undefined }), 'Projeto salvo.')) sair(true);
    }}>
      <h3>{projeto ? 'Editar projeto' : 'Novo projeto'}</h3>
      {projeto && projetoEmUso(estado, projeto.id) && <p className="nota">As candidaturas já enviadas continuam com a versão que a startup recebeu.</p>}
      {recuperado && <p className="nota">Recuperamos o que você já tinha escrito.</p>}
      <ResumoErros erros={erros} vez={vez} />
      <Campo id="p-titulo" rotulo="Nome do projeto" erro={erros['p-titulo']}>{(a) => <input {...a} autoFocus value={p.titulo} onChange={(v) => setP({ ...p, titulo: v.target.value })} />}</Campo>
      <Opcoes legenda="Tipo de projeto" nome="p-tipo" dica="Projeto acadêmico, pessoal ou fictício vale tanto quanto um trabalho real. A startup vê o tipo." opcoes={Object.entries(TIPOS_PROJETO) as [TipoProjeto, string][]} valor={p.tipo} mudar={(tipo) => setP({ ...p, tipo })} />
      <Campo id="p-contexto" rotulo="Contexto" dica="Que problema o projeto resolvia e para quem?" erro={erros['p-contexto']}>{(a) => <textarea {...a} rows={3} value={p.contexto} onChange={(v) => setP({ ...p, contexto: v.target.value })} />}</Campo>
      <Campo id="p-papel" rotulo="Seu papel" dica="O que você fez e o que decidiu, mesmo em um projeto de grupo." erro={erros['p-papel']}>{(a) => <textarea {...a} rows={3} value={p.papel} onChange={(v) => setP({ ...p, papel: v.target.value })} />}</Campo>
      <Campo id="p-link" rotulo="Link (opcional)" erro={erros['p-link']}>{(a) => <input {...a} inputMode="url" placeholder="https://" value={p.link ?? ''} onChange={(v) => setP({ ...p, link: v.target.value })} />}</Campo>
      <AvisoInstituicao texto={tudo} />
      <label className="caixa"><input id="p-revisei" type="checkbox" checked={revisei} aria-invalid={erros['p-revisei'] ? true : undefined} onChange={(v) => setRevisei(v.target.checked)} /><span>Revisei o texto e o link. Não há nome, logo ou endereço da minha instituição.</span></label>
      {erros['p-revisei'] && <p className="erro">{erros['p-revisei']}</p>}
      <p className="acoes"><button className="botao">Salvar projeto</button></p>
      <ConfirmarAcao id="p-cancelar" rotulo="Cancelar" classe="botao secundario" direto={!mudou} pergunta="Descartar o que você escreveu neste projeto?" confirmar="Descartar" voltar="Continuar editando" agir={() => sair()} />
    </form>
  );
}

function SituacaoMatricula({ e }: { e: Estudante }) {
  const m = e.matricula;
  if (m.status === 'verificada') return <p className="selo-validade"><Selo /> <span className="nota">Vale até {data(m.validade!)}</span></p>;
  return <p>{m.status === 'em_analise' ? 'Matrícula em análise.' : m.status === 'recusada' ? 'Comprovante recusado.' : 'Você só precisa comprovar a matrícula antes da primeira candidatura.'} <Link to="/matricula">{m.status === 'em_analise' ? 'Acompanhar' : m.status === 'recusada' ? 'Ver motivo' : 'Comprovar agora'}</Link></p>;
}

export function PerfilEstudante() {
  const { estado, agir, dizer } = useLoja();
  const { estudante: e } = useSessao();
  const [busca] = useSearchParams();
  const [editando, setEditando] = useState<string | null>(null);
  const [novo, setNovo] = useState('');
  const [erroNovo, setErroNovo] = useState('');
  if (!e) return <PrecisaEntrar papel="estudante" />;
  const voltar = busca.get('voltar');
  const destino = voltar && /^\/(?!\/)/.test(voltar) ? voltar : null;
  const alvo = acharTarefa(estado, destino?.match(/^\/tarefas\/([^/?]+)\/candidatura/)?.[1]);
  const comecado = (alvo?: string) => !!lerProjeto(chaveProjeto(e.id, alvo));
  const abrirProjeto = (alvo: string) => {
    if (editando && comecado(editando)) dizer('O que você escreveu no outro projeto ficou guardado.');
    setEditando(alvo);
  };
  // Quem veio de uma candidatura continua dela, com o próximo passo ao lado do projeto salvo.
  const fecharProjeto = (salvou: boolean) => { focarEm(salvou && destino ? 'continuar-candidatura' : editando === 'novo' ? 'incluir-projeto' : `editar-${editando}`); setEditando(null); };
  const conhecimentos = (lista: string[], aviso: string) => agir((s) => salvarConhecimentos(s, e.id, lista), aviso);
  return (
    <div className="estreito">
      <div className="titulo-acao"><Titulo aba="Perfil" apoio={<>A startup vê você como <strong>{nomeCurto(e)}</strong>, com seus conhecimentos e projetos. Nome completo e contato só aparecem após as duas confirmações.</>}>Seu perfil</Titulo><Sair /></div>
      <SituacaoMatricula e={e} />
      {destino && <Recado>{alvo && <>Você está se candidatando a <strong>{alvo.titulo}</strong>. </>}{e.projetos.length > 0 ? <Link to={destino}>Continuar a candidatura</Link> : 'Inclua um projeto para continuar.'}</Recado>}

      <section aria-labelledby="conhecimentos"><h2 id="conhecimentos" tabIndex={-1}>Conhecimentos</h2>
        {e.conhecimentos.length > 0 && <ul className="etiquetas">{e.conhecimentos.map((c) => (
          <li key={c}>{c}<button type="button" aria-label={`Remover ${c}`} onClick={() => { conhecimentos(e.conhecimentos.filter((x) => x !== c), `${c} saiu do seu perfil.`); focarEm('conhecimentos'); }}><X aria-hidden size={15} /></button></li>))}</ul>}
        <form className="junto" onSubmit={(ev) => { ev.preventDefault(); const c = novo.trim(); const recusar = (motivo: string) => { setErroNovo(motivo); document.getElementById('conhecimento')?.focus(); }; const igual = e.conhecimentos.find((x) => x.toLowerCase() === c.toLowerCase()); if (!c) return recusar('Escreva um conhecimento, como Figma ou redação.'); if (igual) return recusar(`${igual} já está no seu perfil.`); if (pareceCitarInstituicao(c)) return recusar('Não inclua o nome da sua instituição de ensino.'); conhecimentos([...e.conhecimentos, c], `${c} entrou no seu perfil.`); setNovo(''); }}>
          <Campo id="conhecimento" rotulo="Adicionar conhecimento" dica="Uma ferramenta ou habilidade por vez." erro={erroNovo}>{(p) => <input {...p} maxLength={40} value={novo} onChange={(v) => { setNovo(v.target.value); setErroNovo(''); }} />}</Campo>
          <button className="botao secundario">Adicionar</button>
        </form>
      </section>

      <section aria-labelledby="projetos"><h2 id="projetos" tabIndex={-1}>Projetos</h2>
        {e.projetos.length === 0 && editando !== 'novo' && <p>Inclua pelo menos um projeto para se candidatar. Pode ser da faculdade, pessoal ou inventado.</p>}
        {e.projetos.map((p) => editando === p.id ? <FormProjeto key={p.id} e={e} projeto={p} fechar={fecharProjeto} />
          : <div key={p.id} className="painel"><VerProjeto p={p} />
            <button type="button" id={`editar-${p.id}`} className="texto" onClick={() => abrirProjeto(p.id)}>{comecado(p.id) ? 'Continuar editando' : 'Editar'} {p.titulo}</button>
            {projetoEmUso(estado, p.id) ? <p className="nota">Este projeto faz parte de uma candidatura e não pode ser excluído.</p>
              : <ConfirmarAcao rotulo={`Excluir ${p.titulo}`} pergunta={`Excluir “${p.titulo}”? Não é possível desfazer.`} confirmar="Excluir projeto" agir={() => { if (agir((s) => excluirProjeto(s, e.id, p.id), 'Projeto excluído.')) { guardarRascunho(chaveProjeto(e.id, p.id), null); focarEm('projetos'); } }} />}</div>)}
        {destino && e.projetos.length > 0 && editando !== 'novo' && <p className="proximo"><Link id="continuar-candidatura" className="botao" to={destino}>Continuar a candidatura</Link></p>}
        {editando === 'novo' ? <FormProjeto e={e} fechar={fecharProjeto} />
          : <button type="button" id="incluir-projeto" className="botao secundario" onClick={() => abrirProjeto('novo')}><Plus aria-hidden size={18} />{comecado() ? 'Continuar projeto começado' : 'Incluir projeto'}</button>}
      </section>

      <section aria-labelledby="dados"><h2 id="dados">Dados pessoais</h2>
        <FormEstudante key={e.id} id={e.id} inicial={e} botao="Salvar dados" enviar={(d) => agir((s) => ({ ...s, estudantes: s.estudantes.map((x) => (x.id === e.id ? { ...x, nome: d.nome, sobrenome: d.sobrenome, area: d.area, email: d.email, telefone: d.telefone } : x)) }), 'Dados salvos.')} />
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
      {m.status === 'em_analise' && <div className="estado-espera" role="status"><h2 id="em-analise" tabIndex={-1}>Matrícula em análise</h2><p>Você recebe um aviso com o resultado. Enquanto isso, pode explorar as tarefas e melhorar o perfil.</p>
        <p className="nota">No protótipo, use “Simular”, no topo, para aprovar ou recusar.</p><p><Link className="botao secundario" to="/tarefas">Explorar tarefas</Link></p></div>}
      {(m.status === 'nao_enviada' || m.status === 'recusada') && <>
        {m.status === 'recusada' && <Recado tom="erro"><strong>Comprovante recusado.</strong> {m.motivo}</Recado>}
        <form onSubmit={(ev) => { ev.preventDefault(); if (agir((s) => enviarComprovante(s, e.id), 'Comprovante enviado para análise.')) focarEm('em-analise'); }}>
          <Opcoes legenda="Escolha um comprovante de exemplo" nome="arquivo" dica="O protótipo não recebe arquivos seus." opcoes={COMPROVANTES.map((c) => [c, c])} valor={arquivo} mudar={setArquivo} />
          <ul className="lista-simples"><li>Só quem analisa abre o arquivo.</li><li>Ele é apagado depois da análise.</li><li>Sua instituição não entra em busca, filtro ou ordem de candidatos.</li></ul>
          <button className="botao">{m.status === 'recusada' ? 'Reenviar comprovante' : 'Enviar comprovante'}</button>
        </form></>}
    </div>
  );
}

/** O rascunho sobrevive a sair da página para reler a tarefa ou mexer no perfil. */
const lerCandidatura = (chave: string) => lerRascunho<{ projeto?: string; mensagem?: string; link?: string }>(chave) ?? {};

export function Candidatar() {
  const { id } = useParams();
  const { estudante } = useSessao();
  return <FormCandidatura key={`${id}:${estudante?.id}`} id={id} />;
}

function FormCandidatura({ id }: { id?: string }) {
  const { estado, agir } = useLoja();
  const { estudante: e } = useSessao();
  const chave = chaveCandidatura(id, e?.id);
  const [projeto, setProjeto] = useState(() => { const p = lerCandidatura(chave).projeto; return e?.projetos.some((x) => x.id === p) ? p! : ''; });
  const [mensagem, setMensagem] = useState(() => lerCandidatura(chave).mensagem ?? '');
  const [link, setLink] = useState(() => lerCandidatura(chave).link ?? '');
  const [revisei, setRevisei] = useState(false);
  const [semNome, setSemNome] = useState(false);
  const duvida = talvezCiteInstituicao(mensagem);
  useEffect(() => guardarRascunho(chave, projeto || mensagem || link ? { projeto, mensagem, link } : null), [chave, projeto, mensagem, link]);
  const { erros, vez, tentar } = useErros(() => {
    const x: Record<string, string> = {};
    if (!projeto) x.projeto = 'Escolha um projeto.';
    if (mensagem.trim().length < 20) x.mensagem = 'Escreva pelo menos 20 letras sobre como você faria a tarefa.';
    else if (pareceCitarInstituicao(mensagem)) x.mensagem = 'Remova o nome da instituição de ensino da mensagem.';
    else if (duvida && !semNome) x['sem-nome'] = 'Confirme que a mensagem não cita sua instituição.';
    const erroLink = erroLinkTrabalhos(link);
    if (erroLink) x.link = erroLink;
    else if (link.trim() && !revisei) x['link-revisei'] = 'Confirme que a página não mostra sua instituição nem seu contato.';
    return x;
  });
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
      : e.matricula.status !== 'verificada' ? <><p>{e.matricula.status === 'em_analise' ? 'Sua matrícula está em análise. Assim que for aprovada, você envia a candidatura.' : e.matricula.status === 'recusada' ? 'Seu comprovante foi recusado. Envie outro para se candidatar.' : 'Antes da primeira candidatura, comprove sua matrícula. Vale por 180 dias e fica em área privada.'}</p><p><Link className="botao" to={`/matricula?voltar=${aqui}`}>{e.matricula.status === 'em_analise' ? 'Acompanhar análise' : 'Comprovar matrícula'}</Link></p></> : null;
  return (
    <div className="estreito">
      <Titulo aba="Candidatura" apoio={<Link to={`/tarefas/${t.id}`}>{t.titulo}</Link>}>Candidatar-se</Titulo>
      <FichaEntrega t={t} />
      {bloqueio ?? (
        <form noValidate onSubmit={(ev) => {
          ev.preventDefault();
          if (tentar() && agir((s) => candidatar(s, t.id, e.id, projeto, mensagem, link), 'Candidatura enviada.')) { guardarRascunho(chave, null); setEnviada(true); aoTopo(); }
        }}>
          <ResumoErros erros={erros} vez={vez} />
          <Opcoes legenda="Projeto que mostra que você consegue" nome="projeto" valor={projeto} mudar={setProjeto} erro={erros.projeto} opcoes={e.projetos.map((p) => [p.id, <><strong>{p.titulo}</strong><small>{TIPOS_PROJETO[p.tipo]}</small></>])} />
          <Campo id="mensagem" rotulo="Mensagem" dica={`Como você faria esta tarefa? ${mensagem.length} de 500 letras.`} erro={erros.mensagem}>{(p) => <textarea {...p} rows={5} maxLength={500} value={mensagem} onChange={(v) => { setMensagem(v.target.value); setSemNome(false); }} />}</Campo>
          <AvisoInstituicao texto={mensagem} />
          {duvida && <div><label className="caixa"><input id="sem-nome" type="checkbox" checked={semNome} aria-invalid={erros['sem-nome'] ? true : undefined} aria-describedby={erros['sem-nome'] ? 'sem-nome-erro' : undefined} onChange={(v) => setSemNome(v.target.checked)} /><span>Reli a mensagem. Ela não cita minha instituição de ensino.</span></label>
            {erros['sem-nome'] && <p className="erro" id="sem-nome-erro">{erros['sem-nome']}</p>}</div>}
          <Campo id="link" rotulo="GitHub, portfólio ou site (opcional)" dica="A startup abre este link antes de escolher. Oculte na página sua instituição de ensino, e-mail e telefone." erro={erros.link}>{(p) => <input {...p} type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={200} placeholder="github.com/seu-usuario" value={link} onKeyDown={(ev) => { if (ev.key === 'Enter') ev.preventDefault(); }} onChange={(v) => { setLink(v.target.value); setRevisei(false); }} />}</Campo>
          {link.trim() && <div><label className="caixa"><input id="link-revisei" type="checkbox" checked={revisei} aria-invalid={erros['link-revisei'] ? true : undefined} aria-describedby={erros['link-revisei'] ? 'link-revisei-erro' : undefined} onChange={(v) => setRevisei(v.target.checked)} /><span>Revisei a página. Ela não mostra minha instituição, meu e-mail nem meu telefone. Sei que meu nome completo pode aparecer nela.</span></label>
            {erros['link-revisei'] && <p className="erro" id="link-revisei-erro">{erros['link-revisei']}</p>}</div>}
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
              <div><h2><Link to={`/tarefas/${t.id}`}>{t.titulo}</Link></h2><p className="linha-quem">{acharStartup(estado, t.startupId).nome} · enviada em {data(c.enviadaEm)}</p>
                <details><summary>Ver o que você enviou</summary><blockquote>{c.mensagem}</blockquote><VerProjeto p={projetoEnviado(estado, c)} /><LinkTrabalhos href={c.link} /></details></div>
              <div className="situacao"><p id={`situacao-${c.id}`} tabIndex={-1} className={`status status-${c.status}`}>{STATUS[c.status]}</p>
                {ativa(c) && <p>Resposta até {data(respostaAte(t))}</p>}
                {c.motivo && <p>{c.motivo}</p>}
                {c.status === 'escolhida' && k && <p>{k.status === 'confirmado' ? 'Contato liberado.' : k.estudanteEm !== undefined ? 'Esperando a startup confirmar.' : `Confirme até ${dataHora(limiteConfirmacao(k))}.`}</p>}
                {c.status === 'escolhida' && k && <Link className="botao" to={`/combinado/${k.id}`}>{k.status === 'pendente' && k.estudanteEm === undefined ? 'Revisar combinado' : 'Ver combinado'}</Link>}
                {ativa(c) && <ConfirmarAcao rotulo="Retirar candidatura" pergunta="Retirar a candidatura? Você não poderá se candidatar de novo a esta tarefa." confirmar="Retirar candidatura" voltar="Manter" agir={() => { if (agir((s) => retirar(s, c.id), 'Candidatura retirada.')) focarEm(`situacao-${c.id}`); }} />}
              </div>
            </li>);
        })}</ul>)}
    </>
  );
}

