import type { Estudante } from './tipos';

export const DIA = 86_400_000;
export const HORA = 3_600_000;

export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
export const data = (ms: number) => new Date(ms).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
export const dataHora = (ms: number) =>
  `${data(ms)}, ${new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

/** "28/12, 18:06", para espaços estreitos. */
export const dataCurta = (ms: number) =>
  new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export function haQuantoTempo(em: number, agora: number): string {
  const dias = Math.floor((agora - em) / DIA);
  return dias <= 0 ? 'hoje' : dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}

/** Antes das duas confirmações, a startup só vê primeiro nome e inicial. */
export const nomeCurto = (e: Estudante) => `${e.nome} ${e.sobrenome.trim().charAt(0).toUpperCase()}.`;

const SIGLAS = /\b(USP|UNICAMP|UNESP|UFMG|UFRJ|UFPE|UFPR|UFSC|UFRGS|UFBA|UNB|UFSCAR|PUC|FATEC|FGV|ESPM|SENAC|SENAI|UNIP|FIAP|UERJ|UFF|UTFPR|MACKENZIE|INSPER)\b/i;
const NOME_INSTITUICAO = /(universidade|faculdade|centro universitário|instituto federal)s?\s+(federal|estadual|católica|metodista|(de|do|da)\s+[A-ZÀ-Ú]|[A-ZÀ-Ú])/;
const LINK_INSTITUICAO = /\.edu(\.|\/|\b)/i;

export function pareceCitarInstituicao(texto: string): boolean {
  return SIGLAS.test(texto) || LINK_INSTITUICAO.test(texto)
    || NOME_INSTITUICAO.test(texto.replace(/^(Universidade|Faculdade|Centro|Instituto)/gm, (m) => m.toLowerCase()).replace(/\b(Universidade|Faculdade|Instituto)\b/g, (m) => m.toLowerCase()));
}

/** Regra simples por domínio. Não reconhece todos os casos, e o case diz isso. */
export function emailInstitucional(email: string): boolean {
  const dominio = email.split('@')[1]?.toLowerCase() ?? '';
  return /(^|\.)edu(\.|$)/.test(dominio) || SIGLAS.test(dominio)
    || /(^|[.-])(alunos?|acad|academico|estudantes?|discente)([.-]|$)/.test(dominio) || /(^|\.)uni|faculdade|universidade/.test(dominio);
}

export const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const linkValido = (link: string) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(link);

export const citaAcessoSensivel = (texto: string) =>
  /\b(senhas?|produção|banco de dados|dados? d[eo]s? clientes?|chave de api|servidor|acesso ao sistema)\b/i.test(texto);
