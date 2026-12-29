import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { AREAS } from '../dominio/catalogo';
import { acharStartup, acharTarefa, contemBusca, filtrar, horasPorSemana, impedimento, recebeCandidaturas, tarefasSalvas, type Area2 } from '../dominio/regras';
import { plural } from '../dominio/texto';
import type { Tarefa } from '../dominio/tipos';
import { chaveCandidatura, lerRascunho } from '../rascunho';
import { useLoja, useSessao } from '../loja';
import { Campo, FichaCompleta, LinhaTarefa, NaoEncontrado, QuemPublica, Recado, Salvar, Sinais, Titulo, Vazio, aoTopo, focarEm } from '../ui';

/** A volta do detalhe para a lista mantém os filtros. */
const FILTROS = 'in-pulse-filtros';
const filtrosUsados = () => { try { return sessionStorage.getItem(FILTROS) ?? ''; } catch { return ''; } };

export function ListaTarefas() {
  const { estado } = useLoja();
  const { estudante } = useSessao();
  const { key } = useLocation();
  const chegada = useNavigationType();
  const [busca, setBusca] = useSearchParams();
  const consulta = busca.toString();
  useEffect(() => { try { sessionStorage.setItem(FILTROS, consulta); } catch { /* segue sem guardar */ } }, [consulta]);
  const area = (busca.get('area') ?? 'todas') as Area2;
  const horas = Number(busca.get('horas')) || null;
  const ordem = busca.get('ordem') ?? '';
  // O texto fica aqui, e o endereço o acompanha: assim a digitação não perde letras.
  const [texto, setTexto] = useState(busca.get('busca') ?? '');
  useEffect(() => { if (chegada !== 'REPLACE') setTexto(busca.get('busca') ?? ''); }, [key]);
  const salvas = estudante ? tarefasSalvas(estado, estudante) : [];
  const soSalvas = !!estudante && busca.get('salvas') === '1';
  const cabe = (t: Tarefa) => (area === 'todas' || t.area === area) && (horas === null || horasPorSemana(t) <= horas);
  const tarefas = (soSalvas ? salvas.filter(cabe) : filtrar(estado, area, horas)).filter((t) => contemBusca(estado, t, texto));
  const aberta = (t: Tarefa) => Number(recebeCandidaturas(estado, t));
  if (ordem) tarefas.sort((a, b) => aberta(b) - aberta(a) || (ordem === 'valor' ? b.valor - a.valor : a.horas - b.horas));
  const filtrado = area !== 'todas' || horas !== null || !!texto.trim();
  const usados = Number(area !== 'todas') + Number(horas !== null) + Number(!!ordem);
  const [aberto, setAberto] = useState(false);
  const limparTudo = () => { setTexto(''); setBusca({}, { replace: true }); };
  const mudar = (chave: string, valor: string) => setBusca((b) => { if (valor) b.set(chave, valor); else b.delete(chave); return b; }, { replace: true });
  return (
    <>
      <Titulo aba="Tarefas">Tarefas</Titulo>
      <form role="search" className="busca" onSubmit={(e) => { e.preventDefault(); focarEm('contagem'); }}>
        <Campo id="busca" rotulo="Buscar tarefa">{(p) => <input {...p} type="search" enterKeyHint="search" maxLength={60} placeholder="Ex.: e-mails, tela, planilha" value={texto} onChange={(e) => { setTexto(e.target.value); mudar('busca', e.target.value.trim()); }} />}</Campo>
        <button type="button" className="botao secundario so-celular" aria-expanded={aberto} aria-controls="filtros" onClick={() => setAberto(!aberto)}>Filtros{usados > 0 && ` (${usados})`}</button>
        {estudante && <label className="caixa"><input type="checkbox" checked={soSalvas} onChange={(e) => mudar('salvas', e.target.checked ? '1' : '')} /><span>Só salvas ({salvas.length})</span></label>}
      </form>
      <div className="filtros" id="filtros" data-aberto={aberto || undefined}>
        <fieldset className="segmentos"><legend>Área</legend><div>
          {([['todas', 'Todas'], ...Object.entries(AREAS)] as [Area2, string][]).map(([v, nome]) => (
            <label key={v}><input type="radio" name="area" checked={area === v} onChange={() => mudar('area', v === 'todas' ? '' : v)} /><span>{nome}</span></label>
          ))}
        </div></fieldset>
        <div className="campo"><label htmlFor="horas">Horas que você tem na semana</label>
          <select id="horas" value={horas ?? ''} onChange={(e) => mudar('horas', e.target.value)}>
            <option value="">Qualquer quantidade</option><option value="6">Até 6 horas</option><option value="8">Até 8 horas</option><option value="12">Até 12 horas</option>
          </select></div>
        <div className="campo"><label htmlFor="ordem">Ordenar por</label>
          <select id="ordem" value={ordem} onChange={(e) => mudar('ordem', e.target.value)}>
            <option value="">Mais recentes</option><option value="valor">Maior valor</option><option value="horas">Menos horas</option>
          </select></div>
      </div>
      <p className="contagem" id="contagem" tabIndex={-1} role="status">{tarefas.length === 0 ? 'Nenhuma tarefa' : plural(tarefas.length, 'tarefa', 'tarefas')}</p>
      {(filtrado || !!ordem) && tarefas.length > 0 && <button type="button" className="texto limpar" onClick={() => { limparTudo(); focarEm('contagem'); }}>Limpar busca e filtros</button>}
      {tarefas.length > 0 ? <ul className="lista-tarefas">{tarefas.map((t) => <LinhaTarefa key={t.id} t={t} aoSalvar={soSalvas ? () => focarEm('contagem') : undefined} />)}</ul>
        : soSalvas && salvas.length === 0
          ? <Vazio titulo="Você ainda não salvou tarefas"><p>Use “Salvar” em uma tarefa para comparar depois. Só você vê esta lista.</p><button type="button" className="botao" onClick={() => { mudar('salvas', ''); aoTopo(); }}>Ver todas as tarefas</button></Vazio>
        : filtrado && (soSalvas || !estado.listaVazia)
          ? <Vazio titulo={texto.trim() ? `Nada encontrado para “${texto.trim()}”` : 'Nenhuma tarefa cabe nesses filtros'}><p>{texto.trim() ? 'Tente uma palavra mais curta, ou limpe a busca e os filtros.' : 'Aumente as horas da semana ou veja todas as áreas.'}</p><button type="button" className="botao" onClick={() => { limparTudo(); aoTopo(); }}>{texto.trim() ? 'Limpar busca e filtros' : 'Limpar filtros'}</button></Vazio>
          : <Vazio titulo="Nenhuma tarefa disponível agora"><p>Enquanto isso, deixe seu perfil e um projeto prontos. A candidatura fica mais rápida quando surgir uma tarefa.</p><Link className="botao" to="/perfil">Montar perfil</Link></Vazio>}
    </>
  );
}

export function DetalheTarefa() {
  const { id } = useParams();
  const { estado } = useLoja();
  const { estudante, startup } = useSessao();
  const t = acharTarefa(estado, id);
  if (!t) return <NaoEncontrado oque="Tarefa não encontrada" />;
  const filtros = filtrosUsados();
  const lista = filtros ? `/tarefas?${filtros}` : '/tarefas';
  const barrado = estudante && impedimento(estado, t, estudante);
  const minha = estado.candidaturas.find((c) => c.tarefaId === t.id && c.estudanteId === estudante?.id);
  const destino = `/tarefas/${t.id}/candidatura`;
  const acao = (
        <>
          <p>Cerca de <strong>{plural(horasPorSemana(t), 'hora', 'horas')} por semana</strong>, até o fim do prazo.</p>
          {startup ? (startup.id === t.startupId ? <Link className="botao" to={`/startup/tarefas/${t.id}`}>Ver candidatos</Link> : <p className="nota">Para se candidatar, entre como estudante.</p>)
            : minha ? <><p>{minha.status === 'retirada' ? 'Você retirou sua candidatura a esta tarefa.' : 'Você já se candidatou.'}</p><Link className="botao secundario" to="/candidaturas">Ver candidatura</Link></>
              : barrado || !recebeCandidaturas(estado, t) ? <Recado tom="alerta">As candidaturas desta tarefa estão encerradas. <Link to={lista}>Ver outras tarefas</Link></Recado>
                : <Link className="botao" to={estudante ? destino : `/entrar?papel=estudante&voltar=${encodeURIComponent(destino)}`}>{estudante && lerRascunho(chaveCandidatura(t.id, estudante.id)) ? 'Continuar candidatura' : 'Candidatar-se'}</Link>}
          <Salvar t={t} />
          <p className="nota">O pagamento é feito direto pela startup. A In Pulse não garante valores.</p>
        </>
  );
  return (
    <div className="duas-colunas">
      <div>
        <p className="voltar"><Link to={startup?.id === t.startupId ? `/startup/tarefas/${t.id}` : lista}><ArrowLeft aria-hidden size={18} />{startup?.id === t.startupId ? 'Voltar para candidatos' : filtros ? 'Voltar para a lista filtrada' : 'Todas as tarefas'}</Link></p>
        <Titulo aba={t.titulo} apoio={<>{acharStartup(estado, t.startupId).nome} · {AREAS[t.area]}</>}>{t.titulo}</Titulo>
        <Sinais t={t} />
        {/* Em telas pequenas, a candidatura vem logo após os números. */}
        <FichaCompleta t={t} acao={<div className="ficha-acao so-pequena">{acao}</div>} />
        <section aria-labelledby="problema"><h2 id="problema">O problema</h2><p className="prosa">{t.problema}</p></section>
      </div>
      <aside className="lateral">
        <section className="acao-tarefa" aria-label="Candidatura">
          {acao}
        </section>
        <QuemPublica x={acharStartup(estado, t.startupId)} />
      </aside>
    </div>
  );
}
