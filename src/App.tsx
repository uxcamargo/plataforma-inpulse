import { Bell, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BarraDemonstracao } from './BarraDemonstracao';
import { useLoja, useSessao } from './loja';
import { Avisos } from './paginas/Avisos';
import { PaginaCombinado } from './paginas/Combinado';
import { Cadastro, Entrar } from './paginas/Entrar';
import { Candidatar, Matricula, MinhasCandidaturas, PerfilEstudante } from './paginas/Estudante';
import { ComoFunciona } from './paginas/ComoFunciona';
import { Inicio } from './paginas/Inicio';
import { NovaTarefa } from './paginas/NovaTarefa';
import { PaginaNaoEncontrada } from './paginas/PaginaNaoEncontrada';
import { Sobre } from './paginas/Sobre';
import { Candidatos, MinhasTarefas, PerfilStartup } from './paginas/Startup';
import { DetalheTarefa, ListaTarefas } from './paginas/Tarefas';

const AJUDA: [string, string] = ['/como-funciona', 'Como funciona'];

function Cabecalho() {
  const { estado } = useLoja();
  const { estudante, startup } = useSessao();
  const [aberto, setAberto] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setAberto(false), [pathname]);
  const novos = estado.avisos.filter((a) => a.papel === estado.sessao?.papel && a.para === estado.sessao.id && !a.lido).length;
  const links: [string, string][] = startup
    ? [['/startup/tarefas', 'Minhas tarefas'], ['/startup/nova', 'Publicar tarefa'], ['/tarefas', 'Ver tarefas'], ['/startup/perfil', startup.nome], AJUDA]
    : estudante ? [['/tarefas', 'Tarefas'], ['/candidaturas', 'Candidaturas'], ['/perfil', `Perfil de ${estudante.nome}`], AJUDA]
      : [['/tarefas', 'Tarefas'], ['/startup/nova', 'Publicar tarefa'], AJUDA, ['/entrar', 'Entrar']];
  // O combinado faz parte das tarefas da startup e das candidaturas do estudante.
  const secao = pathname.startsWith('/combinado/') ? (startup ? '/startup/tarefas' : '/candidaturas') : null;
  return (
    <header className="cabecalho">
      <div className="largura">
        <Link to="/" className="marca" aria-label="In Pulse, página inicial"><span className="marca-sinal" aria-hidden><i /><i /></span>In Pulse</Link>
        <button type="button" className="menu-botao" aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>
          {aberto ? <X aria-hidden size={21} /> : <Menu aria-hidden size={21} />}Menu
        </button>
        <nav id="menu" aria-label="Principal" data-aberto={aberto || undefined}>
          {links.map(([para, texto]) => (para === secao ? <Link key={para} to={para} className="active" aria-current="true">{texto}</Link> : <NavLink key={para} to={para}>{texto}</NavLink>))}
        </nav>
        {estado.sessao && (
          <NavLink to="/avisos" className="sino" aria-label={novos ? `Avisos, ${novos} não lidos` : 'Avisos'}>
            <Bell aria-hidden size={21} />{novos > 0 && <span aria-hidden>{novos}</span>}
          </NavLink>
        )}
      </div>
    </header>
  );
}

export function App() {
  const { mensagem } = useLoja();
  const { pathname } = useLocation();
  // No combinado, o título e as metades já mostram a confirmação: aqui ela é só anunciada a leitores de tela.
  const repetida = pathname.startsWith('/combinado/') && mensagem.includes('confirmou o combinado');
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <button type="button" className="pular" onClick={() => document.querySelector<HTMLElement>('main h1')?.focus()}>Pular para o conteúdo</button>
      <BarraDemonstracao />
      <Cabecalho />
      <main className="largura" key={pathname}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/tarefas" element={<ListaTarefas />} />
          <Route path="/tarefas/:id" element={<DetalheTarefa />} />
          <Route path="/tarefas/:id/candidatura" element={<Candidatar />} />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/cadastro/:papel" element={<Cadastro />} />
          <Route path="/perfil" element={<PerfilEstudante />} />
          <Route path="/matricula" element={<Matricula />} />
          <Route path="/candidaturas" element={<MinhasCandidaturas />} />
          <Route path="/startup/perfil" element={<PerfilStartup />} />
          <Route path="/startup/nova" element={<NovaTarefa />} />
          <Route path="/startup/tarefas" element={<MinhasTarefas />} />
          <Route path="/startup/tarefas/:id" element={<Candidatos />} />
          <Route path="/combinado/:id" element={<PaginaCombinado />} />
          <Route path="/avisos" element={<Avisos />} />
          <Route path="/como-funciona" element={<ComoFunciona />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="*" element={<PaginaNaoEncontrada />} />
        </Routes>
      </main>
      <footer className="rodape"><div className="largura"><p>In Pulse é um protótipo. Pessoas, empresas, tarefas e valores são fictícios.</p><nav aria-label="Rodapé"><Link to="/como-funciona">Como funciona</Link><Link to="/sobre">Sobre o case</Link></nav></div></footer>
      <div className="mensagem" role="status" data-visivel={(!!mensagem && !repetida) || undefined}>{mensagem}</div>
    </>
  );
}
