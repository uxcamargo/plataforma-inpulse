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

// Universidades federais, estaduais e as particulares mais conhecidas.
const SIGLAS = new RegExp(`\\b(${[
  'UFC UFCA UFERSA UFRN UFPB UFCG UFAL UFS UFRPE UFAPE UFPE UFPI UFDPAR UFMA UFPA UFRA UFOPA UNIFESSPA UFAM UFAC UFRR UNIFAP UFT UFNT UFG UFJ UFCAT UFMT UFMS UFGD UNB',
  'UFMG UFU UFV UFJF UFLA UFOP UFSJ UFTM UFVJM UNIFAL UNIFEI UFES UFRJ UFF UFRRJ UNIRIO UNIFESP UFSCAR UFABC UFPR UTFPR UNILA UFSC UFFS UFRGS UFSM UFPEL FURG UFCSPA UNIPAMPA UFBA UFRB UFOB UFSB UNIVASF UNILAB CEFET',
  'USP UNESP UNICAMP UERJ UENF UEMG UNIMONTES UEL UEM UEPG UNIOESTE UNICENTRO UENP UDESC UERGS UNEB UESC UESB UEFS UECE UERN UEPB UNEAL UNCISAL UEMA UESPI UEPA UERR UEAP UNITINS UEG UNEMAT UEMS UNIVESP',
  'PUC PUCRS PUCPR FATEC FGV ESPM SENAC SENAI UNIP FIAP MACKENZIE INSPER IBMEC FAAP UNIFOR UNINOVE UNISINOS UNIVALI UNINTER UNICESUMAR UNOPAR ANHANGUERA ANHEMBI UNIRITTER UNISUL UNICAP UNIMEP UNAMA UNIFACS CESUPA',
].join(' ').split(' ').join('|')})\\b`, 'i');
// Estas também são palavras comuns, então só contam em maiúsculas: "unir", "uva", "Urca".
const SIGLAS_AMBIGUAS = /\b(UNIR|UVA|URCA|UPE|UEA|UFR|UNA|ITA|IME|IF[A-Z]{2})\b/;
const NOME_INSTITUICAO = /(universidade|faculdade|centro universitário|instituto federal)s?\s+(federal|estadual|católica|metodista|(de|do|da)\s+[A-ZÀ-Ú]|[A-ZÀ-Ú])/;
const LINK_INSTITUICAO = /\.edu(\.|\/|\b)/i;

// Em marketing, USP também é "proposta única de venda". "A USP do produto" não fala de faculdade; só "a USP" deixa dúvida.
const USP_DE_VENDA = /\bUSP(?=\s+(?:d[oae]s?|dest[ea]|dess[ea]|deles?|dela)\s+(?:produto|servi[çc]o|marca|plano|empresa|neg[óo]cio|startup|app|aplicativo|oferta|campanha|p[áa]gina|site|cliente)s?(?!\p{L}))/giu;
const USP_EM_DUVIDA = /(?<!\p{L})(?:a|uma|nossa|sua|essa|esta|cada|qual)\s+USP(?!\p{L})/iu;

export function pareceCitarInstituicao(texto: string): boolean {
  const semVenda = texto.replace(USP_DE_VENDA, ' ');
  return SIGLAS.test(semVenda.replace(new RegExp(USP_EM_DUVIDA, 'giu'), ' ')) || SIGLAS_AMBIGUAS.test(texto) || LINK_INSTITUICAO.test(texto)
    || NOME_INSTITUICAO.test(texto.replace(/^(Universidade|Faculdade|Centro|Instituto)/gm, (m) => m.toLowerCase()).replace(/\b(Universidade|Faculdade|Instituto)\b/g, (m) => m.toLowerCase()));
}

// "Um estudo da concorrência" é um trabalho; "estudo na Belas Artes" é um vínculo.
const PESSOA = '[Aa]lun[oa]|[Ee]studante|[Gg]raduand[oa]|[Mm]atriculad[oa]|[Ff]ormad[oa]|[Ff]ormando|[Bb]olsista';
const ESTUDO = '(?<!(?:[Uu]m|[Oo]|[Mm]eu|[Ee]ste|[Ee]sse|[Nn]o|[Dd]o|[Ss]eu|[Dd]e|[Pp]equeno|[Bb]reve)\\s)[Ee]studo';
const VINCULO = `(?<!\\p{L})(?:${ESTUDO}|[Ee]studei|[Cc]urso|[Cc]ursei|[Cc]ursando|[Gg]radua[çc][ãa]o|${PESSOA})`;
const GENERICO = '(?!(?:[Ff]aculdade|[Uu]niversidade|[Ee]scola|[áaÁA]rea|[Nn]oite|[Mm]anh[ãa]|[Tt]arde|[Pp]er[íi]odo|[Ss]emestre|[Aa]no|[Tt]urma|[Cc]urso|[Ee]nsino|[Ii]nternet|[Pp]r[áa]tica|[Bb]iblioteca|[Ee]mpresa|[Uu]demy|[Cc]oursera|[Aa]lura|[Yy]ou[Tt]ube)(?!\\p{L}))';
// Depois de "em" costuma vir a área: "formada em Marketing".
const AREA_DE_ESTUDO = '(?!(?:Marketing|Design|Publicidade|Propaganda|Comunica[çc][ãa]o|Jornalismo|Rela[çc][õo]es|Administra[çc][ãa]o|Economia|Letras|Artes|Arquitetura|Moda|Cinema|Audiovisual|M[íi]dias|Produ[çc][ãa]o|Gest[ãa]o|Neg[óo]cios|Psicologia|Direito|Hist[óo]ria|Pedagogia|Computa[çc][ãa]o|Ci[êe]ncias?|Engenharia|Sistemas|An[áa]lise|Desenvolvimento|Programa[çc][ãa]o|Tecnologia|Inform[áa]tica|Software|Dados|Estat[íi]stica|Matem[áa]tica|F[íi]sica|Qu[íi]mica|Biologia|Turismo|Contabilidade|UX|UI|TI|HTML|CSS|JavaScript|Python|React|Figma)(?!\\p{L}))';
const TALVEZ = [
  `${VINCULO}\\s+(?:n[ao]|pel[ao])\\s+${GENERICO}\\p{L}{2,}`,
  `(?<!\\p{L})(?:${PESSOA})\\s+d[ao]\\s+${GENERICO}\\p{L}{2,}`,
  `${VINCULO}\\s+em\\s+${AREA_DE_ESTUDO}\\p{Lu}\\p{L}+`,
  `${VINCULO}\\s[^.!?\\n]{0,40}?\\s(?:n[ao]|pel[ao])\\s+${GENERICO}\\p{Lu}\\p{L}+`,
  `${VINCULO}\\s[^.!?,;\\n]{0,40}?\\sd[ao]\\s+${GENERICO}${AREA_DE_ESTUDO}\\p{Lu}\\p{L}+`,
].map((r) => new RegExp(r, 'u'));

/** "Estudo na X", "curso Design pela Y": pode ser uma faculdade fora da lista. Aqui a pessoa confirma, em vez de ser barrada. */
export function talvezCiteInstituicao(texto: string): boolean {
  if (pareceCitarInstituicao(texto)) return false;
  return USP_EM_DUVIDA.test(texto.replace(USP_DE_VENDA, ' ')) || TALVEZ.some((r) => r.test(texto));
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
