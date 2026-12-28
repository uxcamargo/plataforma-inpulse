import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { acharTarefa, analisarComprovante, avancarTempo, confirmar } from './dominio/regras';
import { HORA, data } from './dominio/texto';
import type { Papel } from './dominio/tipos';
import { useLoja, useSessao } from './loja';

export function BarraDemonstracao() {
  const { estado: s, agir, reiniciar, dizer } = useLoja();
  const { estudante, startup } = useSessao();
  const navegar = useNavigate();
  const [aberta, setAberta] = useState(false);
  const [certeza, setCerteza] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!aberta) setCerteza(false); }, [aberta]);

  const trocar = (valor: string) => {
    const [papel, id] = valor.split(':') as [Papel, string];
    agir((e) => ({ ...e, sessao: valor ? { papel, id } : null }));
    navegar(!valor ? '/' : papel === 'startup' ? '/startup/tarefas' : '/tarefas');
  };

  const pendente = s.combinados.find((k) => {
    if (k.status !== 'pendente') return false;
    if (startup) return acharTarefa(s, k.tarefaId)?.startupId === startup.id && k.estudanteEm === undefined;
    if (estudante) return s.candidaturas.find((c) => c.id === k.candidaturaId)?.estudanteId === estudante.id && k.startupEm === undefined;
    return false;
  });
  const emAnalise = estudante?.matricula.status === 'em_analise';
  const opcoes = (lista: { id: string; nome: string; persona?: string }[], papel: Papel, extra: (x: never) => string) =>
    lista.filter((x) => x.persona || /^[es]\d+$/.test(x.id)).map((x) => <option key={x.id} value={`${papel}:${x.id}`}>{extra(x as never)}</option>);

  return (
    <aside className="demo" aria-label="Controles da demonstração" onKeyDown={(e) => { if (e.key === 'Escape' && aberta) { setAberta(false); botao.current?.focus(); } }}>
      <div className="largura demo-linha">
        <label htmlFor="demo-papel"><span className="demo-nome">Demonstração:</span> ver como</label>
        <Link to="/sobre" className="demo-sobre-pequena">Sobre o case</Link>
        <select id="demo-papel" value={s.sessao ? `${s.sessao.papel}:${s.sessao.id}` : ''} onChange={(e) => trocar(e.target.value)}>
          <option value="">Visitante</option>
          <optgroup label="Estudantes">{opcoes(s.estudantes, 'estudante', (x: { nome: string; sobrenome: string }) => `${x.nome} ${x.sobrenome}`)}</optgroup>
          <optgroup label="Startups">{opcoes(s.startups, 'startup', (x: { nome: string; responsavel: string }) => `${x.responsavel.split(' ')[0]}, ${x.nome}`)}</optgroup>
        </select>
        <button ref={botao} type="button" aria-expanded={aberta} aria-controls="demo-painel" onClick={() => setAberta(!aberta)}>Simular <ChevronDown aria-hidden size={16} /></button>
        <Link to="/sobre" className="demo-sobre">Sobre o case</Link>
      </div>
      <div id="demo-painel" className="demo-painel" hidden={!aberta}>
        <div className="largura">
          <p>Hoje no protótipo é <strong>{data(s.agora)}</strong>. Estes controles fazem o papel do tempo, da análise e da outra pessoa.</p>
          <div className="demo-acoes">
            <button type="button" onClick={() => agir((e) => avancarTempo(e, 48 * HORA), 'O tempo avançou 48 horas.')}>Avançar 48 horas</button>
            <button type="button" aria-disabled={!pendente} onClick={() => pendente
              ? agir((e) => confirmar(e, pendente.id, startup ? 'estudante' : 'startup'), 'O outro lado confirmou o combinado.')
              : dizer('Não há combinado esperando pelo outro lado.')}>Confirmar pelo outro lado</button>
            <button type="button" aria-disabled={!emAnalise} onClick={() => emAnalise
              ? agir((e) => analisarComprovante(e, estudante.id, true), 'Matrícula aprovada.') : dizer('Entre como estudante e envie um comprovante antes.')}>Aprovar matrícula</button>
            <button type="button" aria-disabled={!emAnalise} onClick={() => emAnalise
              ? agir((e) => analisarComprovante(e, estudante.id, false), 'Comprovante recusado.') : dizer('Entre como estudante e envie um comprovante antes.')}>Recusar comprovante</button>
            <button type="button" aria-pressed={s.listaVazia} onClick={() => agir((e) => ({ ...e, listaVazia: !e.listaVazia }), s.listaVazia ? 'As tarefas voltaram para a lista.' : 'A lista de tarefas ficou vazia.')}>Lista sem tarefas</button>
            {certeza
              ? <button type="button" className="perigo" onClick={() => { reiniciar(); setAberta(false); navegar('/'); }}>Apagar tudo e recomeçar</button>
              : <button type="button" onClick={() => setCerteza(true)}>Reiniciar dados</button>}
          </div>
        </div>
      </div>
    </aside>
  );
}
