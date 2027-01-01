import { AlertTriangle, BadgeCheck, Bookmark, Info } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AREAS, EXPLICA_PORTFOLIO, USO_PORTFOLIO, descreverPagamento } from './dominio/catalogo';
import { acharStartup, alternarSalva, horasPorSemana, recebeCandidaturas, respostaAte } from './dominio/regras';
import { data, haQuantoTempo, plural } from './dominio/texto';
import type { CamposTarefa, Papel, Startup, Tarefa } from './dominio/tipos';
import { useLoja, useSessao } from './loja';

/** Depois de uma ação que troca o conteúdo, leva o foco do teclado ao resultado. */
export const focarEm = (id: string) => { requestAnimationFrame(() => document.getElementById(id)?.focus()); };
/** O resultado aparece no topo, longe dos botões. */
export const aoTopo = () => { requestAnimationFrame(() => { window.scrollTo(0, 0); document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); }); };

/** Todo painel que abre no lugar fecha com Esc e devolve o foco ao botão que o abriu. */
export function usePainel() {
  const { dizer } = useLoja();
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const devolver = useRef(false);
  useEffect(() => { if (!aberto && devolver.current) { devolver.current = false; botao.current?.focus(); } }, [aberto]);
  const fechar = () => { devolver.current = true; setAberto(false); };
  return {
    aberto, botao, fechar,
    /** Apaga a mensagem flutuante, que em telas pequenas cobriria os botões do painel. */
    abrir: () => { dizer(''); setAberto(true); },
    concluir: () => setAberto(false),
    aoTeclar: (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } },
  };
}

export const PorSemana = ({ t }: { t: Pick<Tarefa, 'horas' | 'prazoDias'> }) => <span>Cerca de {horasPorSemana(t)} h por semana</span>;

export function Titulo({ children, aba, apoio }: { children: ReactNode; aba: string; apoio?: ReactNode }) {
  useEffect(() => { document.title = `${aba} · In Pulse`; }, [aba]);
  return <header className="titulo"><h1 tabIndex={-1}>{children}</h1>{apoio && <p>{apoio}</p>}</header>;
}

/** A assinatura da marca: valor, horas e prazo, sempre nesta ordem. */
export function Numeros({ t, tamanho = 'linha' }: { t: Pick<CamposTarefa, 'valor' | 'horas' | 'prazoDias'>; tamanho?: 'linha' | 'cartaz' | 'ficha' }) {
  const n = (v: number) => (Number.isFinite(v) && v !== null ? v.toLocaleString('pt-BR') : '–');
  return (
    <dl className={`numeros numeros-${tamanho}`} data-casas={t.valor >= 10000 ? 5 : t.valor >= 1000 ? 4 : undefined}>
      <div><dt>Valor</dt><dd><small>R$</small> {n(t.valor)}</dd></div>
      <div><dt>Horas</dt><dd>{n(t.horas)} <small>h</small></dd></div>
      <div><dt>Prazo</dt><dd>{n(t.prazoDias)} <small>{t.prazoDias === 1 ? 'dia' : 'dias'}</small></dd></div>
    </dl>
  );
}

export function UsoPortfolio({ uso }: { uso?: Tarefa['portfolio'] }) {
  if (!uso) return <span className="link-ficticio">Falta escolher</span>;
  return <span className={uso === 'nao_publica' ? 'destaque-aviso' : undefined}>{uso === 'nao_publica' && <AlertTriangle aria-hidden size={15} />}{USO_PORTFOLIO[uso]}</span>;
}

export function Sinais({ t }: { t: Tarefa }) {
  const { estado } = useLoja();
  return (
    <p className="sinais">
      <span>Publicada {haQuantoTempo(t.publicadaEm, estado.agora)}</span>
      {recebeCandidaturas(estado, t) ? <span>Resposta até {data(respostaAte(t))}</span> : <strong>Candidaturas encerradas</strong>}
    </p>
  );
}

/** Só para quem entrou como estudante. `aoMudar` cuida do foco quando a linha some da lista. */
export function Salvar({ t, aoMudar }: { t: Tarefa; aoMudar?: () => void }) {
  const { agir } = useLoja();
  const { estudante: e } = useSessao();
  if (!e) return null;
  const salva = !!e.salvas?.includes(t.id);
  return <button type="button" className="texto com-icone salvar" aria-pressed={salva} aria-label={`${salva ? 'Salva' : 'Salvar'}: ${t.titulo}`} onClick={() => { if (agir((s) => alternarSalva(s, e.id, t.id), salva ? 'Tarefa retirada das salvas.' : 'Tarefa salva. Veja em Tarefas, no filtro “Só salvas”.')) aoMudar?.(); }}><Bookmark aria-hidden size={18} fill={salva ? 'currentColor' : 'none'} />{salva ? 'Salva' : 'Salvar'}</button>;
}

export function LinhaTarefa({ t, nivel: H = 'h2', aoSalvar }: { t: Tarefa; nivel?: 'h2' | 'h3'; aoSalvar?: () => void }) {
  const { estado } = useLoja();
  return (
    <li className="linha-tarefa" data-fechada={!recebeCandidaturas(estado, t) || undefined}>
      <div className="linha-texto">
        <H><Link to={`/tarefas/${t.id}`}>{t.titulo}</Link></H>
        <p className="linha-quem">{acharStartup(estado, t.startupId).nome} · {AREAS[t.area]}</p>
        <p>{t.entrega}</p>
        <p className="linha-condicoes"><PorSemana t={t} /><span>{plural(t.revisoes, 'revisão', 'revisões')}</span><UsoPortfolio uso={t.portfolio} /></p>
        <Sinais t={t} />
        <Salvar t={t} aoMudar={aoSalvar} />
      </div>
      <Numeros t={t} />
    </li>
  );
}

const Entrega = ({ t }: { t: CamposTarefa }) => (<>
  <div className="largo"><dt>Entrega</dt><dd>{t.entrega}</dd></div>
  <div className="largo"><dt>Estará pronto quando</dt><dd><ul>{t.criterios.filter(Boolean).map((c, i) => <li key={i}>{c}</li>)}</ul></dd></div>
</>);

export function FichaCompleta({ t, acao }: { t: CamposTarefa; acao?: ReactNode }) {
  return (
    <div className="ficha">
      <Numeros t={t} tamanho="ficha" />
      {acao}
      <dl className="ficha-campos">
        <div><dt>Pagamento</dt><dd>{descreverPagamento(t.pagamento)}</dd></div>
        <div><dt>Revisões</dt><dd>{t.revisoes ? `${plural(t.revisoes, 'rodada incluída', 'rodadas incluídas')}` : 'Nenhuma'}</dd></div>
        <div className="largo"><dt>Uso no portfólio</dt><dd><strong><UsoPortfolio uso={t.portfolio} /></strong>{t.portfolio && <p>{EXPLICA_PORTFOLIO[t.portfolio]}</p>}</dd></div>
        <Entrega t={t} />
        {t.area === 'dev' && <div className="largo"><dt>Isolamento</dt><dd>Entrega em {t.isolamento === 'arquivo' ? 'arquivo' : 'repositório separado'}, sem senhas, dados de clientes ou acesso ao sistema no ar.</dd></div>}
      </dl>
    </div>
  );
}

/** Para a candidatura: os números, o problema e o que precisa ser entregue, sem sair do formulário. */
export const FichaEntrega = ({ t }: { t: CamposTarefa }) => (
  <div className="ficha"><Numeros t={t} tamanho="ficha" /><dl className="ficha-campos"><div className="largo"><dt>O problema</dt><dd>{t.problema}</dd></div><Entrega t={t} /></dl></div>
);

/** Pede confirmação no próprio lugar antes de uma ação sem volta. Com `direto`, age na hora. */
export function ConfirmarAcao({ id, rotulo, classe = 'texto', pergunta, confirmar, voltar = 'Cancelar', perigo = true, direto, agir, children }: {
  id?: string; rotulo: ReactNode; classe?: string; pergunta: ReactNode; confirmar: string; voltar?: string; perigo?: boolean; direto?: boolean; agir: () => void; children?: ReactNode;
}) {
  const { aberto, botao, abrir, fechar, concluir, aoTeclar } = usePainel();
  const texto = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (aberto) texto.current?.focus(); }, [aberto]);
  if (!aberto) return <div className="acoes"><button ref={botao} id={id} type="button" className={classe} onClick={() => (direto ? agir() : abrir())}>{rotulo}</button>{children}</div>;
  return (
    <div className="confirmar" onKeyDown={aoTeclar}>
      <p ref={texto} tabIndex={-1}>{pergunta}</p>
      <p className="acoes"><button type="button" className={perigo ? 'botao perigo' : 'botao'} onClick={() => { concluir(); agir(); }}>{confirmar}</button>
        <button type="button" className="botao secundario" onClick={fechar}>{voltar}</button></p>
    </div>
  );
}

export function QuemPublica({ x }: { x: Startup }) {
  return (
    <section className="quem" aria-labelledby="quem">
      <h2 id="quem">Quem publica</h2>
      <p><strong>{x.nome}</strong><br />{x.faz}</p>
      <p>Responsável: {x.responsavel}<br /><LinkExterno href={x.site} /></p>
      <p className="nota">Dados informados pela startup. A In Pulse não verifica empresas.</p>
    </section>
  );
}

/** Endereços .example são fictícios: aparecem como texto, para não levar a lugar nenhum. */
export function LinkExterno({ href }: { href: string }) {
  const texto = href.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (/^[^/]*\.example(\/|$)/.test(texto)) return <span className="link-ficticio">{texto} (endereço fictício)</span>;
  return <a href={href} target="_blank" rel="noopener noreferrer nofollow">{texto}</a>;
}

export const Selo = () => <span className="selo"><BadgeCheck aria-hidden size={18} />Matrícula verificada</span>;

export function Recado({ tom = 'info', children }: { tom?: 'info' | 'alerta' | 'erro'; children: ReactNode }) {
  const Icone = tom === 'info' ? Info : AlertTriangle;
  return <div className={`recado recado-${tom}`}><Icone aria-hidden size={20} /><div>{children}</div></div>;
}

export function Vazio({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="vazio"><h2>{titulo}</h2>{children}</div>;
}

export function Campo({ rotulo, dica, erro, children, id: fixo }: {
  rotulo: string; dica?: ReactNode; erro?: string; id?: string;
  children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode;
}) {
  const gerado = useId();
  const id = fixo ?? gerado;
  const descricao = [dica && `${id}-dica`, erro && `${id}-erro`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {dica && <p className="dica" id={`${id}-dica`}>{dica}</p>}
      {children({ id, 'aria-describedby': descricao, 'aria-invalid': erro ? true : undefined })}
      {erro && <p className="erro" id={`${id}-erro`}>{erro}</p>}
    </div>
  );
}

export function Opcoes<T extends string>({ legenda, nome, opcoes, valor, mudar, erro, dica, focar }: {
  legenda: string; nome: string; opcoes: [T, ReactNode][]; valor?: T; mudar: (v: T) => void; erro?: string; dica?: ReactNode; focar?: boolean;
}) {
  return (
    <fieldset className="opcoes" aria-describedby={erro ? `${nome}-erro` : undefined}>
      <legend>{legenda}</legend>
      {dica && <p className="dica">{dica}</p>}
      <div>{opcoes.map(([v, texto], i) => (
        <label key={v}><input type="radio" id={i === 0 ? nome : undefined} autoFocus={focar && i === 0} name={nome} value={v} checked={valor === v} onChange={() => mudar(v)} /><span>{texto}</span></label>
      ))}</div>
      {erro && <p className="erro" id={`${nome}-erro`}>{erro}</p>}
    </fieldset>
  );
}

type Erros = Record<string, string>;

/** Depois da primeira tentativa, os erros somem assim que cada campo é corrigido. */
export function useErros(validar: () => Erros) {
  const [vez, setVez] = useState(0);
  return {
    vez, erros: vez ? validar() : {},
    tentar: () => { setVez((v) => v + 1); return Object.keys(validar()).length === 0; },
    limpar: () => setVez(0),
  };
}

export function ResumoErros({ erros, vez, ir = (id) => document.getElementById(id)?.focus() }: { erros: Erros; vez: number; ir?: (id: string) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => { if (vez) { caixa.current?.focus({ preventScroll: true }); caixa.current?.scrollIntoView({ block: 'center' }); } }, [vez]);
  const lista = Object.entries(erros);
  if (!lista.length) return null;
  return (
    <div ref={caixa} tabIndex={-1} className="recado recado-erro" role="group" aria-label="Campos para corrigir">
      <AlertTriangle aria-hidden size={20} />
      <div><strong>{lista.length === 1 ? 'Falta corrigir 1 campo' : `Falta corrigir ${lista.length} campos`}</strong>
        <ul>{lista.map(([id, texto]) => <li key={id}><button type="button" className="texto" onClick={() => ir(id)}>{texto}</button></li>)}</ul></div>
    </div>
  );
}

export function Sair() {
  const { agir } = useLoja();
  const navegar = useNavigate();
  return <button type="button" className="texto" onClick={() => { agir((s) => ({ ...s, sessao: null }), 'Você saiu. Seus dados continuam neste navegador.'); navegar('/'); }}>Sair</button>;
}

export function PrecisaEntrar({ papel }: { papel: Papel }) {
  const nome = papel === 'startup' ? 'startup' : 'estudante';
  return (
    <>
      <Titulo aba="Entrar">Esta página é para {papel === 'startup' ? 'startups' : 'estudantes'}</Titulo>
      <p>Entre como {nome} para continuar. É um protótipo: não há senha.</p>
      <p><Link className="botao" to={`/entrar?papel=${papel}&voltar=${encodeURIComponent(location.hash.slice(1))}`}>Entrar como {nome}</Link></p>
    </>
  );
}

export function NaoEncontrado({ oque }: { oque: string }) {
  return (<><Titulo aba="Não encontrada">{oque}</Titulo><p>O endereço pode ter mudado ou os dados do protótipo foram reiniciados.</p><p><Link className="botao" to="/tarefas">Ver tarefas</Link></p></>);
}
