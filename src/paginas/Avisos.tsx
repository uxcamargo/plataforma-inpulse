import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { dataHora } from '../dominio/texto';
import { useLoja } from '../loja';
import { Titulo, Vazio } from '../ui';

export function Avisos() {
  const { estado, agir } = useLoja();
  const { sessao } = estado;
  const meus = estado.avisos.filter((a) => a.papel === sessao?.papel && a.para === sessao.id);
  const [novos] = useState(() => new Set(meus.filter((a) => !a.lido).map((a) => a.id)));
  useEffect(() => {
    if (sessao && novos.size) agir((s) => ({ ...s, avisos: s.avisos.map((a) => (novos.has(a.id) ? { ...a, lido: true } : a)) }));
  }, [agir, novos, sessao]);
  if (!sessao) return <Navigate to="/entrar" replace />;
  return (
    <>
      <Titulo aba="Avisos">Avisos</Titulo>
      {meus.length === 0 ? <Vazio titulo="Nenhum aviso ainda"><p>Respostas, confirmações e prazos aparecem aqui.</p></Vazio> : (
        <ul className="avisos">{meus.map((a) => (
          <li key={a.id} data-novo={novos.has(a.id) || undefined}>
            <Link to={a.link}>{a.texto}</Link><p>{novos.has(a.id) && <strong>Novo · </strong>}{dataHora(a.em)}</p>
          </li>))}</ul>
      )}
    </>
  );
}
