import { Link } from 'react-router-dom';
import { Titulo } from '../ui';

/** Endereço que não existe. O 404 usa a mesma faixa dos três números das tarefas. */
export function PaginaNaoEncontrada() {
  return (
    <div className="nao-encontrada">
      <div>
        <Titulo aba="Página não encontrada">Página não encontrada</Titulo>
        <p>O endereço pode estar errado ou a página mudou de lugar. O que você fez no protótipo continua salvo neste navegador.</p>
        <p className="acoes"><Link className="botao" to="/">Voltar para o início</Link><Link className="botao secundario" to="/tarefas">Ver tarefas</Link></p>
      </div>
      <div className="nao-encontrada-numero" aria-hidden><span>4</span><span>0</span><span>4</span></div>
    </div>
  );
}
