import { Bell, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BarraDemonstracao } from './BarraDemonstracao';
import { useLoja, useSessao } from './loja';
import { Avisos } from './paginas/Avisos';
import { PaginaCombinado } from './paginas/Combinado';
import { Cadastro, Entrar } from './paginas/Entrar';
import { Candidatar, Matricula, MinhasCandidaturas, PerfilEstudante } from './paginas/Estudante';
import { Inicio } from './paginas/Inicio';
import { NovaTarefa } from './paginas/NovaTarefa';
import { Sobre } from './paginas/Sobre';
import { Candidatos, MinhasTarefas, PerfilStartup } from './paginas/Startup';
import { DetalheTarefa, ListaTarefas } from './paginas/Tarefas';
import { NaoEncontrado } from './ui';

function Cabecalho() {
  const { estado } = useLoja();
  const { estudante, startup } = useSessao();
  const [aberto, setAberto] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setAberto(false), [pathname]);
  const novos = estado.avisos.filter((a) => a.papel === estado.sessao?.papel && a.para === estado.sessao.id && !a.lido).length;
  const links: [string, string][] = startup
    ? [['/startup/tarefas', 'Minhas tarefas'], ['/startup/nova', 'Publicar tarefa'], ['/tarefas', 'Ver tarefas'], ['/startup/perfil', startup.nome]]
    : estudante ? [['/tarefas', 'Tarefas'], ['/candidaturas', 'Candidaturas'], ['/perfil', `Perfil de ${estudante.nome}`]]
      : [['/tarefas', 'Tarefas'], ['/startup/nova', 'Publicar tarefa'], ['/entrar', 'Entrar']];
  return (
    <header className="cabecalho">
      <div className="largura">
        <Link to="/" className="marca" aria-label="In Pulse, página inicial"><span className="marca-sinal" aria-hidden><i /><i /></span>In Pulse</Link>
        <div className="cabecalho-acoes">
          {estado.sessao && (
            <NavLink to="/avisos" className="sino" aria-label={novos ? `Avisos, ${novos} não lidos` : 'Avisos'}>
              <Bell aria-hidden size={21} />{novos > 0 && <span aria-hidden>{novos}</span>}
            </NavLink>
          )}
          <button type="button" className="menu-botao" aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>
            {aberto ? <X aria-hidden size={21} /> : <Menu aria-hidden size={21} />}Menu
          </button>
        </div>
        <nav id="menu" aria-label="Principal" data-aberto={aberto || undefined}>
          {links.map(([para, texto]) => <NavLink key={para} to={para} end>{texto}</NavLink>)}
        </nav>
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
          <Route path="/sobre" element={<Sobre />} />
          <Route path="*" element={<NaoEncontrado />} />
        </Routes>
      </main>
      <footer className="rodape"><div className="largura"><p>In Pulse é um protótipo de portfólio. Pessoas, empresas, tarefas e valores são fictícios.</p><Link to="/sobre">Sobre o case</Link></div></footer>
      <div className="mensagem" role="status" data-visivel={(!!mensagem && !repetida) || undefined}>{mensagem}</div>
    </>
  );
}
