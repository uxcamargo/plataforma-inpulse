import type { Estudante } from './tipos';

export const DIA = 86_400_000;
export const HORA = 3_600_000;

export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
/** Lê "1.200", "1200", "R$ 1.200,00". O que não for um valor em reais vira NaN. */
export function lerReais(texto: string): number {
  const t = texto.replace(/R\$|\s/g, '');
  return /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.')) : NaN;
}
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
    || /(^|[.-])(alunos?|acad|academico|estudantes?|discente)([.-]|$)/.test(dominio) || /(^|\.)uni[^.]*\.br$|faculdade|universidade/.test(dominio);
}
/** "unifor.br" é de universidade, mas "unicornio.com" pode ser empresa: aqui só avisamos, sem barrar. */
export const talvezInstitucional = (email: string) => !emailInstitucional(email) && /@(.+\.)?uni[^.]*\./i.test(email);

export const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
/** Opcional. Se vier, precisa de DDD e número, porque é o contato liberado no combinado. */
export const telefoneValido = (t: string) => !t.trim() || (/^[\d\s()+.-]+$/.test(t) && /^(55)?[1-9]\d{9,10}$/.test(t.replace(/\D/g, '')));
export const ERRO_TELEFONE = 'Use DDD e número, como (11) 91234-5678, ou deixe em branco.';

/** Fecha a frase de quem escreveu sem ponto final. */
export const comPonto = (texto: string) => (/[.!?…]$/.test(texto.trim()) ? texto.trim() : `${texto.trim()}.`);

export const linkValido = (link: string) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(link);

/** Quem digita "github.com/nome" não precisa saber que falta o https://. */
export const completarLink = (link: string) => { const l = link.trim(); return !l || /^[a-z]+:/i.test(l) ? l : `https://${l}`; };

/** Regra simples pelo endereço. O conteúdo da página é responsabilidade de quem envia. */
export function erroLinkTrabalhos(texto: string): string | null {
  const link = completarLink(texto);
  if (!link) return null;
  if (!linkValido(link) || link.includes('@')) return 'Use o endereço de uma página, como github.com/seu-usuario.';
  const dominio = link.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
  if (/(^|\.)linkedin\.com$/.test(dominio)) return 'O LinkedIn mostra onde você estuda. Use GitHub, portfólio ou site.';
  if (pareceCitarInstituicao(link) || /universidade|faculdade/.test(dominio)) return 'Este endereço mostra sua instituição de ensino. Use outro ou deixe em branco.';
  return null;
}

export const citaAcessoSensivel = (texto: string) =>
  /\b(senhas?|produção|banco de dados|dados? d[eo]s? clientes?|chave de api|servidor|acesso ao sistema)\b/i.test(texto);
