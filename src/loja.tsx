import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { VERSAO, estadoInicial } from './dominio/exemplo';
import type { Estado, Estudante, Startup } from './dominio/tipos';

const CHAVE = 'in-pulse';

function carregar(): Estado {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Estado | null;
    if (salvo?.versao === VERSAO) return salvo;
  } catch { /* dados inválidos: recomeça do exemplo */ }
  return estadoInicial();
}

interface Loja {
  estado: Estado;
  /** Aplica uma regra e anuncia o resultado. Devolve falso se a regra recusar. */
  agir: (regra: (s: Estado) => Estado, mensagem?: string) => boolean;
  reiniciar: () => void;
  mensagem: string;
  dizer: (m: string) => void;
}
const Contexto = createContext<Loja>(null!);

export function Provedor({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(carregar);
  const atual = useRef(estado);
  const [mensagem, dizer] = useState('');

  const gravar = useCallback((s: Estado) => {
    atual.current = s;
    setEstado(s);
    try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch { /* sem espaço ou bloqueado: segue só na memória */ }
  }, []);

  const agir = useCallback<Loja['agir']>((regra, texto) => {
    try {
      gravar(regra(atual.current));
      if (texto) dizer(texto);
      return true;
    } catch (e) {
      dizer(e instanceof Error ? e.message : 'Não foi possível concluir. Tente de novo.');
      return false;
    }
  }, [gravar]);

  const reiniciar = useCallback(() => { sessionStorage.clear(); gravar(estadoInicial()); dizer('Dados reiniciados.'); }, [gravar]);

  useEffect(() => {
    if (!mensagem) return;
    const id = setTimeout(() => dizer(''), 6000);
    return () => clearTimeout(id);
  }, [mensagem]);

  const valor = useMemo(() => ({ estado, agir, reiniciar, mensagem, dizer }), [estado, agir, reiniciar, mensagem]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export const useLoja = () => useContext(Contexto);

export function useSessao(): { estudante?: Estudante; startup?: Startup } {
  const { estado: s } = useLoja();
  if (s.sessao?.papel === 'estudante') return { estudante: s.estudantes.find((e) => e.id === s.sessao!.id) };
  if (s.sessao?.papel === 'startup') return { startup: s.startups.find((e) => e.id === s.sessao!.id) };
  return {};
}
