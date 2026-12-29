import { Link } from 'react-router-dom';
import { AREAS } from '../dominio/catalogo';
import { acharStartup, filtrar, recebeCandidaturas } from '../dominio/regras';
import { useLoja } from '../loja';
import { LinhaTarefa, Numeros, PorSemana, Sinais, Titulo, UsoPortfolio } from '../ui';
import { plural } from '../dominio/texto';

export function Inicio() {
  const { estado } = useLoja();
  const abertas = filtrar(estado, 'todas', null).filter((t) => recebeCandidaturas(estado, t));
  const [primeira, ...resto] = abertas;
  return (
    <div className="inicio">
      <div className="abertura">
        <Titulo aba="Tarefas pequenas para universitários">Trabalho pequeno, combinado por inteiro.</Titulo>
        <div>
          <p>Startups publicam tarefas de marketing, design e desenvolvimento. Universitários veem valor, horas e prazo antes de se candidatar.</p>
          <p className="acoes"><Link className="botao" to="/tarefas">Ver tarefas</Link><Link className="botao secundario" to="/startup/nova">Publicar tarefa</Link></p>
        </div>
      </div>

      {primeira && (
        <section aria-labelledby="recente">
          <h2 id="recente">Tarefa mais recente</h2>
          <div className="cartaz">
            <div className="cartaz-topo">
              <h3><Link to={`/tarefas/${primeira.id}`}>{primeira.titulo}</Link></h3>
              <p>{acharStartup(estado, primeira.startupId).nome} · {AREAS[primeira.area]}</p>
            </div>
            <Numeros t={primeira} tamanho="cartaz" />
            <div className="cartaz-base">
              <p>{primeira.entrega}</p>
              <p className="linha-condicoes"><PorSemana t={primeira} /><span>{plural(primeira.revisoes, 'revisão', 'revisões')}</span><UsoPortfolio uso={primeira.portfolio} /></p>
              <Sinais t={primeira} />
            </div>
          </div>
        </section>
      )}

      {resto.length > 0 && (
        <section aria-labelledby="mais">
          <h2 id="mais">Também abertas agora</h2>
          <ul className="lista-tarefas">{resto.slice(0, 4).map((t) => <LinhaTarefa key={t.id} t={t} nivel="h3" />)}</ul>
          <p><Link to="/tarefas">Ver todas as tarefas</Link></p>
        </section>
      )}

      <section className="regras" aria-labelledby="regras">
        <h2 id="regras">O que vale para os dois lados</h2>
        <dl>
          <div><dt>Toda candidatura tem resposta</dt><dd>Cada tarefa mostra a data limite. Se ninguém for escolhido, você também fica sabendo.</dd></div>
          <div><dt>A instituição de ensino não aparece</dt><dd>A startup vê o que você sabe e o que já fez. O comprovante de matrícula fica em área privada.</dd></div>
          <div><dt>O portfólio é combinado antes</dt><dd>Cada tarefa diz se o estudante pode mostrar o trabalho no portfólio e se pode citar a empresa.</dd></div>
          <div><dt>As revisões têm limite</dt><dd>O número de rodadas de ajuste faz parte da tarefa e já está no valor.</dd></div>
          <div><dt>O contato abre com duas confirmações</dt><dd>Estudante e startup confirmam o mesmo resumo, com entrega, prazo, valor e revisões.</dd></div>
          <div><dt>O pagamento é direto entre as partes</dt><dd>A forma de pagar aparece na tarefa. A In Pulse não recebe, não repassa e não garante valores.</dd></div>
        </dl>
      </section>
    </div>
  );
}
