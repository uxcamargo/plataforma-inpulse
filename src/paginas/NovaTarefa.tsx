import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AREAS, TIPOS, USO_PORTFOLIO, faixaDeValor, reconhecerTipo, sugerir, tipoPorId } from '../dominio/catalogo';
import { publicar, validarTarefa, type ErrosTarefa } from '../dominio/regras';
import { citaAcessoSensivel, reais } from '../dominio/texto';
import type { Area, CamposTarefa, Pagamento, UsoPortfolio } from '../dominio/tipos';
import { useLoja, useSessao } from '../loja';
import { Campo, FichaCompleta, Opcoes, PrecisaEntrar, Recado, ResumoErros, Titulo } from '../ui';

const RASCUNHO = 'in-pulse-rascunho';
interface Rascunho { dono: string; problema: string; campos: CamposTarefa | null; reconhecido: boolean }
const lerRascunho = (dono: string): Rascunho => {
  try { const r = JSON.parse(sessionStorage.getItem(RASCUNHO) ?? 'null') as Rascunho | null; if (r?.dono === dono) return r; } catch { /* ignora */ }
  return { dono, problema: '', campos: null, reconhecido: false };
};
const numero = (v: string) => (v === '' ? NaN : Number(v));
const mostra = (n: number | null) => (n === null || Number.isNaN(n) ? '' : n);

export function NovaTarefa() {
  const { startup } = useSessao();
  return startup ? <Editor key={startup.id} dono={startup.id} /> : <PrecisaEntrar papel="startup" />;
}

function Editor({ dono }: { dono: string }) {
  const { agir } = useLoja();
  const navegar = useNavigate();
  const [r, setR] = useState(() => lerRascunho(dono));
  const [erroProblema, setErroProblema] = useState('');
  const [manual, setManual] = useState(false);
  const [erros, setErros] = useState<ErrosTarefa>({});
  const titulo = useRef<HTMLDivElement>(null);
  useEffect(() => { try { sessionStorage.setItem(RASCUNHO, JSON.stringify(r)); } catch { /* segue sem rascunho */ } }, [r]);
  const irAoTopo = () => requestAnimationFrame(() => { window.scrollTo(0, 0); titulo.current?.querySelector('h1')?.focus({ preventScroll: true }); });

  const usarTipo = (id: string, reconhecido: boolean) => { setR({ ...r, campos: sugerir(tipoPorId(id), r.problema.trim()), reconhecido }); setErros({}); setManual(false); irAoTopo(); };

  if (!r.campos) return (
    <div className="estreito" ref={titulo}>
      <Titulo aba="Publicar tarefa" apoio="Escreva como você contaria a alguém da equipe. Não precisa saber o preço nem quantas horas leva.">O que está parado?</Titulo>
      <form noValidate onSubmit={(ev) => {
        ev.preventDefault();
        if (r.problema.trim().length < 20) { setErroProblema('Conte um pouco mais, com pelo menos 20 letras.'); document.getElementById('problema')?.focus(); return; }
        setErroProblema('');
        const tipo = reconhecerTipo(r.problema);
        if (tipo) usarTipo(tipo.id, true); else setManual(true);
      }}>
        <Campo id="problema" rotulo="O problema" dica="O que precisa ser feito, para quem e o que já existe." erro={erroProblema}>{(p) => <textarea {...p} rows={6} maxLength={800} placeholder="Ex.: quem testa nosso sistema some depois de 14 dias. Queria uns e-mails para lembrar essas pessoas de assinar." value={r.problema} onChange={(v) => { setR({ ...r, problema: v.target.value }); setManual(false); }} />}</Campo>
        <button className="botao">Montar sugestão</button>
      </form>
      <div role="status">{manual && <section aria-labelledby="tipos"><h2 id="tipos">Que tipo de entrega é?</h2><p>Não reconhecemos o tipo pelo texto. Escolha o mais próximo e ajuste depois.</p>
        <div className="tipos">{(Object.keys(AREAS) as Area[]).map((a) => <div key={a}><h3>{AREAS[a]}</h3><ul>{TIPOS.filter((t) => t.area === a).map((t) => <li key={t.id}><button type="button" className="botao secundario" onClick={() => usarTipo(t.id, false)}>{t.nome}</button></li>)}</ul></div>)}</div></section>}</div>
    </div>
  );

  const c = r.campos;
  const muda = (parte: Partial<CamposTarefa>) => setR({ ...r, campos: { ...c, ...parte } });
  const [min, max] = faixaDeValor(c.area, c.horas || 0);
  const ids: Record<string, string> = { criterios: 'criterio-0', pagamentoDias: 'pagamento-dias', semAcesso: 'sem-acesso' };
  const pagamento = (tipo: Pagamento['tipo']) => muda({ pagamento: tipo === 'dias' ? { tipo, dias: 15 } : { tipo } });
  return (
    <div className="duas-colunas" ref={titulo}>
      <div>
        <Titulo aba="Revisar tarefa" apoio={r.reconhecido ? <>Pelo seu texto, parece <strong>{tipoPorId(c.tipoId).nome.toLowerCase()}</strong>. Ajuste o que não estiver certo.</> : 'Ajuste o que não estiver certo.'}>Revise e publique</Titulo>
        <Recado>Sugestão simulada por regras, sem IA. Os valores por hora são fictícios.</Recado>
        <form noValidate onSubmit={(ev) => {
          ev.preventDefault();
          const e = validarTarefa(c);
          setErros(e);
          if (Object.keys(e).length) { requestAnimationFrame(() => document.querySelector<HTMLElement>('.recado-erro')?.scrollIntoView({ block: 'center' })); return; }
          let id = '';
          if (agir((s) => { const x = publicar(s, dono, c); id = x.id; return x.estado; }, 'Tarefa publicada.')) { sessionStorage.removeItem(RASCUNHO); navegar(`/startup/tarefas/${id}`); }
        }}>
          <ResumoErros erros={Object.entries(erros).map(([k, v]) => [ids[k] ?? k, v])} />
          <Campo id="tipoId" rotulo="Tipo de entrega" dica="Trocar o tipo refaz a sugestão.">{(p) => <select {...p} value={c.tipoId} onChange={(v) => usarTipo(v.target.value, false)}>{(Object.keys(AREAS) as Area[]).map((a) => <optgroup key={a} label={AREAS[a]}>{TIPOS.filter((t) => t.area === a).map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</optgroup>)}</select>}</Campo>
          <Campo id="titulo" rotulo="Título" erro={erros.titulo}>{(p) => <input {...p} maxLength={80} value={c.titulo} onChange={(v) => muda({ titulo: v.target.value })} />}</Campo>
          <Campo id="problema" rotulo="O problema" erro={erros.problema}>{(p) => <textarea {...p} rows={4} maxLength={800} value={c.problema} onChange={(v) => setR({ ...r, problema: v.target.value, campos: { ...c, problema: v.target.value } })} />}</Campo>
          <h2>Entrega</h2>
          <Campo id="entrega" rotulo="O que será entregue" erro={erros.entrega}>{(p) => <textarea {...p} rows={2} maxLength={240} value={c.entrega} onChange={(v) => muda({ entrega: v.target.value })} />}</Campo>
          <fieldset className="criterios"><legend>Estará pronto quando</legend><p className="dica">De 1 a 3 pontos que os dois lados conseguem conferir.</p>
            {[0, 1, 2].map((i) => <input key={i} id={`criterio-${i}`} aria-label={`Critério ${i + 1}${i ? ', opcional' : ''}`} aria-invalid={i === 0 && erros.criterios ? true : undefined} maxLength={120} value={c.criterios[i] ?? ''} onChange={(v) => { const n = [0, 1, 2].map((j) => c.criterios[j] ?? ''); n[i] = v.target.value; muda({ criterios: n }); }} />)}
            {erros.criterios && <p className="erro">{erros.criterios}</p>}</fieldset>
          <h2>Tempo e valor</h2>
          <div className="trio">
            <Campo id="horas" rotulo="Horas" dica="De 2 a 40." erro={erros.horas}>{(p) => <input {...p} type="number" inputMode="numeric" min={2} max={40} value={mostra(c.horas)} onChange={(v) => muda({ horas: numero(v.target.value) })} />}</Campo>
            <Campo id="prazoDias" rotulo="Prazo em dias" dica="Até 30." erro={erros.prazoDias}>{(p) => <input {...p} type="number" inputMode="numeric" min={1} max={30} value={mostra(c.prazoDias)} onChange={(v) => muda({ prazoDias: numero(v.target.value) })} />}</Campo>
            <Campo id="valor" rotulo="Valor em reais" dica="Pela tarefa toda." erro={erros.valor}>{(p) => <input {...p} type="number" inputMode="numeric" min={1} step={10} value={mostra(c.valor)} onChange={(v) => muda({ valor: numero(v.target.value) })} />}</Campo>
          </div>
          {c.horas > 0 && <div role="status">{c.valor > 0 && c.valor < min
            ? <Recado tom="alerta">Para {c.horas} horas, a faixa sugerida é de {reais(min)} a {reais(max)}. Você pode publicar abaixo dela, mas menos gente deve se candidatar.</Recado>
            : <p className="faixa">Faixa sugerida para {c.horas} horas: <strong>{reais(min)} a {reais(max)}</strong> (valores fictícios).</p>}</div>}
          <Opcoes legenda="Quando você paga" nome="pagamento" dica="O pagamento é feito por você, fora do In Pulse." opcoes={[['entrega', 'Na entrega'], ['metade', 'Metade antes, metade na entrega'], ['dias', 'Alguns dias após a entrega']]} valor={c.pagamento.tipo} mudar={pagamento} />
          {c.pagamento.tipo === 'dias' && <Campo id="pagamento-dias" rotulo="Dias até o pagamento" erro={erros.pagamentoDias}>{(p) => <input {...p} className="curto" type="number" inputMode="numeric" min={1} max={60} value={mostra(c.pagamento.tipo === 'dias' ? c.pagamento.dias : NaN)} onChange={(v) => muda({ pagamento: { tipo: 'dias', dias: numero(v.target.value) } })} />}</Campo>}
          <h2>Combinados</h2>
          <Campo id="revisoes" rotulo="Rodadas de revisão" dica="Ajustes incluídos no valor. O que passar disso é outra tarefa." erro={erros.revisoes}>{(p) => <input {...p} className="curto" type="number" inputMode="numeric" min={0} max={5} value={mostra(c.revisoes)} onChange={(v) => muda({ revisoes: numero(v.target.value) })} />}</Campo>
          <Opcoes legenda="O estudante pode mostrar no portfólio?" nome="portfolio" dica="Para muitos estudantes, isto pesa tanto quanto o valor." opcoes={Object.entries(USO_PORTFOLIO) as [UsoPortfolio, string][]} valor={c.portfolio} mudar={(portfolio) => muda({ portfolio })} />
          {c.area === 'dev' && <>
            <h2>Isolamento</h2>
            {citaAcessoSensivel(`${c.problema} ${c.entrega} ${c.criterios.join(' ')}`) && <Recado tom="alerta">O texto fala em senha, dados de clientes, servidor ou produção. Descreva a tarefa para que ela funcione só com dados fictícios.</Recado>}
            <Opcoes legenda="Como a entrega será feita" nome="isolamento" opcoes={[['repositorio', 'Repositório separado'], ['arquivo', 'Arquivo']]} valor={c.isolamento} mudar={(isolamento) => muda({ isolamento })} erro={erros.isolamento} />
            <label className="caixa"><input id="sem-acesso" type="checkbox" checked={!!c.semAcesso} aria-invalid={erros.semAcesso ? true : undefined} onChange={(v) => muda({ semAcesso: v.target.checked })} /><span>A tarefa não pede senhas, dados de clientes nem acesso ao sistema no ar.</span></label>
            {erros.semAcesso && <p className="erro">{erros.semAcesso}</p>}</>}
          <h2>Candidaturas</h2>
          <Opcoes legenda="Quantas você quer receber?" nome="limite" dica="Só você vê este limite, e pode aumentar depois." opcoes={[['5', '5'], ['10', '10'], ['20', '20'], ['sem', 'Sem limite']]} valor={c.limite === null ? 'sem' : String(c.limite)} mudar={(v) => muda({ limite: v === 'sem' ? null : Number(v) })} />
          <p>Depois de publicar, você tem 7 dias para escolher. Todas as pessoas recebem resposta.</p>
          <p className="acoes"><button className="botao">Publicar tarefa</button><button type="button" className="botao secundario" onClick={() => { setR({ ...r, campos: null }); setErros({}); irAoTopo(); }}>Voltar ao problema</button></p>
        </form>
      </div>
      <aside className="lateral previa" aria-label="Prévia da tarefa"><h2>Como o estudante vê</h2><h3>{c.titulo || 'Sem título'}</h3><FichaCompleta t={c} /></aside>
    </div>
  );
}
