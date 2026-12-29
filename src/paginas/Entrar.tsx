import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AREAS } from '../dominio/catalogo';
import { criarEstudante, criarStartup } from '../dominio/regras';
import { ERRO_TELEFONE, emailInstitucional, emailValido, linkValido, talvezInstitucional, telefoneValido } from '../dominio/texto';
import type { Area, Estudante, Papel, Startup } from '../dominio/tipos';
import { useLoja } from '../loja';
import { Campo, NaoEncontrado, Opcoes, Recado, ResumoErros, Titulo, focarEm, useErros } from '../ui';

/** Só aceita caminhos internos. */
const destinoSeguro = (v: string | null, padrao: string) => (v && /^\/(?!\/)/.test(v) ? v : padrao);

export function Entrar() {
  const { estado, agir } = useLoja();
  const navegar = useNavigate();
  const [busca] = useSearchParams();
  const pedido = busca.get('papel') as Papel | null;
  const voltar = busca.get('voltar');
  const entrar = (papel: Papel, id: string) => {
    agir((s) => ({ ...s, sessao: { papel, id } }));
    navegar(destinoSeguro(voltar, papel === 'startup' ? '/startup/tarefas' : '/tarefas'));
  };
  const lado = (papel: Papel) => {
    const pessoas = papel === 'estudante'
      ? estado.estudantes.filter((e) => e.persona).map((e) => ({ id: e.id, nome: `${e.nome} ${e.sobrenome}`, sub: AREAS[e.area], persona: e.persona }))
      : estado.startups.filter((x) => x.persona).map((x) => ({ id: x.id, nome: x.responsavel, sub: x.nome, persona: x.persona }));
    return (
      <section key={papel} aria-labelledby={papel}>
        <h2 id={papel}>{papel === 'estudante' ? 'Sou estudante' : 'Sou startup'}</h2>
        <ul className="pessoas">{pessoas.map((p) => (
          <li key={p.id}><button type="button" onClick={() => entrar(papel, p.id)}><strong>{p.nome}</strong><span>{p.sub}</span><span>{p.persona}</span></button></li>
        ))}</ul>
        <p><Link className="botao secundario" to={`/cadastro/${papel}${voltar ? `?voltar=${encodeURIComponent(voltar)}` : ''}`}>{papel === 'estudante' ? 'Criar perfil de estudante' : 'Criar perfil de startup'}</Link></p>
      </section>
    );
  };
  const lados: Papel[] = pedido === 'startup' ? ['startup', 'estudante'] : ['estudante', 'startup'];
  return (
    <>
      <Titulo aba="Entrar" apoio="É um protótipo, sem senha. Escolha uma pessoa fictícia ou crie um perfil, que fica só neste navegador.">Como você quer entrar?</Titulo>
      <div className="lados">{(pedido ? lados.slice(0, 1) : lados).map(lado)}</div>
    </>
  );
}

type DadosEstudante = Pick<Estudante, 'nome' | 'sobrenome' | 'area' | 'email' | 'telefone'>;
type DadosStartup = Omit<Startup, 'id' | 'persona'>;

/** O que foi digitado sobrevive a sair da página, no cadastro e na edição do perfil. */
function useDados<T extends object>(chave: string, vazio: T, inicial?: T) {
  const base = inicial ? Object.fromEntries(Object.keys(vazio).map((k) => [k, inicial[k as keyof T]])) as T : vazio;
  const [d, setD] = useState<T>(() => { try { return { ...base, ...JSON.parse(sessionStorage.getItem(chave) ?? '{}') }; } catch { return base; } });
  const mudou = JSON.stringify(d) !== JSON.stringify(base);
  useEffect(() => { try { if (mudou) sessionStorage.setItem(chave, JSON.stringify(d)); else sessionStorage.removeItem(chave); } catch { /* segue sem rascunho */ } }, [chave, mudou, d]);
  /** Depois de salvar: o perfil fica com o texto já limpo, e o cadastro perde o rascunho. */
  const salvou = (limpo: T) => { if (inicial) setD(limpo); else sessionStorage.removeItem(chave); };
  const pendente = !!inicial && mudou && <Recado><p>Você tem alterações não salvas. Elas ficam guardadas nesta aba.</p><button type="button" className="texto" onClick={() => { setD(base); focarEm('nome'); }}>Descartar alterações</button></Recado>;
  return { d, setD, salvou, pendente };
}

export function FormEstudante({ id, inicial, enviar, botao }: { id?: string; inicial?: DadosEstudante; enviar: (d: DadosEstudante) => void; botao: string }) {
  const { d, setD, salvou, pendente } = useDados<DadosEstudante>(id ? `in-pulse-perfil:${id}` : 'in-pulse-cadastro-estudante', { nome: '', sobrenome: '', area: 'marketing', email: '', telefone: '' }, inicial);
  const muda = (k: keyof DadosEstudante) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });
  const { erros, vez, tentar } = useErros(() => {
    const e: Record<string, string> = {};
    if (!d.nome.trim()) e.nome = 'Informe seu nome.';
    if (!d.sobrenome.trim()) e.sobrenome = 'Informe seu sobrenome.';
    if (!emailValido(d.email)) e.email = 'Informe um e-mail completo, como nome@email.com.';
    else if (emailInstitucional(d.email)) e.email = 'Use um e-mail pessoal. O da faculdade revelaria sua instituição para a startup.';
    if (!telefoneValido(d.telefone)) e.telefone = ERRO_TELEFONE;
    return e;
  });
  return (
    <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (tentar()) { const limpo = { ...d, nome: d.nome.trim(), sobrenome: d.sobrenome.trim(), email: d.email.trim(), telefone: d.telefone.trim() }; salvou(limpo); enviar(limpo); } }}>
      <ResumoErros erros={erros} vez={vez} />
      <div className="par">
        <Campo id="nome" rotulo="Nome" erro={erros.nome}>{(p) => <input {...p} autoComplete="given-name" value={d.nome} onChange={muda('nome')} />}</Campo>
        <Campo id="sobrenome" rotulo="Sobrenome" erro={erros.sobrenome}>{(p) => <input {...p} autoComplete="family-name" value={d.sobrenome} onChange={muda('sobrenome')} />}</Campo>
      </div>
      <Opcoes legenda="O que você estuda" nome="area-estudo" opcoes={Object.entries(AREAS) as [Area, string][]} valor={d.area} mudar={(area) => setD({ ...d, area })} />
      <Campo id="email" rotulo="E-mail pessoal" dica="A startup só vê depois que os dois confirmarem o combinado." erro={erros.email}>{(p) => <input {...p} type="email" autoComplete="email" value={d.email} onChange={muda('email')} />}</Campo>
      <div role="status">{talvezInstitucional(d.email) && <Recado tom="alerta">Este e-mail é da sua instituição de ensino? Se for, use um pessoal, para a startup não saber onde você estuda.</Recado>}</div>
      <Campo id="telefone" rotulo="Telefone (opcional)" erro={erros.telefone}>{(p) => <input {...p} type="tel" autoComplete="tel" value={d.telefone} onChange={muda('telefone')} />}</Campo>
      {pendente}
      <button className="botao">{botao}</button>
    </form>
  );
}

export function FormStartup({ id, inicial, enviar, botao }: { id?: string; inicial?: DadosStartup; enviar: (d: DadosStartup) => void; botao: string }) {
  const { d, setD, salvou, pendente } = useDados<DadosStartup>(id ? `in-pulse-perfil:${id}` : 'in-pulse-cadastro-startup', { nome: '', faz: '', site: '', responsavel: '', email: '', telefone: '' }, inicial);
  const muda = (k: keyof DadosStartup) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value });
  const site = /^https?:\/\//i.test(d.site.trim()) ? d.site.trim() : `https://${d.site.trim()}`;
  const { erros, vez, tentar } = useErros(() => {
    const e: Record<string, string> = {};
    if (!d.nome.trim()) e.nome = 'Informe o nome da startup.';
    if (d.faz.trim().length < 8) e.faz = 'Diga em uma frase o que a startup faz.';
    if (!linkValido(site)) e.site = 'Informe o endereço do site ou do LinkedIn.';
    if (!d.responsavel.trim()) e.responsavel = 'Informe quem responde pelas tarefas.';
    if (!emailValido(d.email)) e['email-startup'] = 'Informe um e-mail completo, como nome@empresa.com.';
    if (!telefoneValido(d.telefone)) e.telefone = ERRO_TELEFONE;
    return e;
  });
  return (
    <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (tentar()) { const limpo = { ...d, site, telefone: d.telefone.trim() }; salvou(limpo); enviar(limpo); } }}>
      <ResumoErros erros={erros} vez={vez} />
      <Campo id="nome" rotulo="Nome da startup" erro={erros.nome}>{(p) => <input {...p} autoComplete="organization" value={d.nome} onChange={muda('nome')} />}</Campo>
      <Campo id="faz" rotulo="O que ela faz" dica="Uma frase, como você explicaria a um amigo." erro={erros.faz}>{(p) => <input {...p} value={d.faz} onChange={muda('faz')} />}</Campo>
      <Campo id="site" rotulo="Site ou LinkedIn" dica="O estudante usa este endereço para conhecer a empresa antes de se candidatar." erro={erros.site}>{(p) => <input {...p} inputMode="url" value={d.site} onChange={muda('site')} />}</Campo>
      <Campo id="responsavel" rotulo="Pessoa responsável" erro={erros.responsavel}>{(p) => <input {...p} autoComplete="name" value={d.responsavel} onChange={muda('responsavel')} />}</Campo>
      <div className="par">
        <Campo id="email-startup" rotulo="E-mail" dica="Só aparece após as duas confirmações." erro={erros['email-startup']}>{(p) => <input {...p} type="email" autoComplete="email" value={d.email} onChange={muda('email')} />}</Campo>
        <Campo id="telefone" rotulo="Telefone (opcional)" dica="Só aparece após as duas confirmações." erro={erros.telefone}>{(p) => <input {...p} type="tel" autoComplete="tel" value={d.telefone} onChange={muda('telefone')} />}</Campo>
      </div>
      {pendente}
      <button className="botao">{botao}</button>
    </form>
  );
}

export function Cadastro() {
  const { papel } = useParams();
  const { agir } = useLoja();
  const navegar = useNavigate();
  const [busca] = useSearchParams();
  if (papel === 'estudante') return (
    <div className="estreito"><Titulo aba="Criar perfil" apoio="Você explora as tarefas e monta o perfil antes de comprovar a matrícula.">Criar perfil de estudante</Titulo>
      <FormEstudante botao="Criar perfil" enviar={(d) => { agir((s) => criarEstudante(s, d), 'Perfil criado. Agora, inclua um projeto.'); navegar(`/perfil${busca.get('voltar') ? `?voltar=${encodeURIComponent(destinoSeguro(busca.get('voltar'), '/tarefas'))}` : ''}`); }} /></div>
  );
  if (papel === 'startup') return (
    <div className="estreito"><Titulo aba="Criar perfil" apoio="O estudante vê estes dados antes de se candidatar.">Criar perfil de startup</Titulo>
      <FormStartup botao="Criar perfil" enviar={(d) => { agir((s) => criarStartup(s, d), 'Perfil criado. Descreva sua primeira tarefa.'); navegar(destinoSeguro(busca.get('voltar'), '/startup/nova')); }} /></div>
  );
  return <NaoEncontrado />;
}
