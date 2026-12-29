export type Area = 'marketing' | 'design' | 'dev';
export type Papel = 'startup' | 'estudante';
export type UsoPortfolio = 'publica' | 'sem_citar' | 'nao_publica';
export type Pagamento = { tipo: 'entrega' } | { tipo: 'metade' } | { tipo: 'dias'; dias: number };
export type TipoProjeto = 'academico' | 'pessoal' | 'ficticio' | 'profissional';

export interface Startup {
  id: string; nome: string; faz: string; site: string; responsavel: string;
  email: string; telefone: string; persona?: string;
}

export interface Projeto {
  id: string; titulo: string; tipo: TipoProjeto; contexto: string; papel: string; link?: string;
}

// A instituição não existe neste modelo de propósito: a plataforma guarda só o resultado da análise.
export interface Matricula {
  status: 'nao_enviada' | 'em_analise' | 'verificada' | 'recusada'; motivo?: string; validade?: number;
}

export interface Estudante {
  id: string; nome: string; sobrenome: string; area: Area; conhecimentos: string[];
  email: string; telefone: string; projetos: Projeto[]; matricula: Matricula; persona?: string;
  /** Tarefas guardadas para ver depois. Só o estudante vê. */
  salvas?: string[];
}

export interface CamposTarefa {
  area: Area; tipoId: string; titulo: string; problema: string; entrega: string; criterios: string[];
  horas: number; prazoDias: number; valor: number; pagamento: Pagamento; revisoes: number;
  /** Sem valor até a startup escolher: é uma permissão, e o protótipo não a presume. */
  portfolio?: UsoPortfolio; isolamento?: 'arquivo' | 'repositorio'; semAcesso?: boolean; limite: number | null;
}

export interface Tarefa extends CamposTarefa {
  id: string; startupId: string; publicadaEm: number; portfolio: UsoPortfolio;
  status: 'aberta' | 'combinado' | 'fechada' | 'encerrada';
  motivoEncerramento?: 'sem_escolha' | 'startup';
}

export type StatusCandidatura =
  | 'enviada' | 'em_analise' | 'escolhida' | 'nao_escolhida' | 'retirada' | 'encerrada' | 'desfeita';

export interface Candidatura {
  id: string; tarefaId: string; estudanteId: string; projetoId: string; mensagem: string;
  /** GitHub, portfólio ou site. Opcional, e a startup vê antes de escolher. */
  link?: string;
  /** Cópia do projeto como foi enviado, guardada quando o estudante o edita depois. */
  projeto?: Projeto;
  enviadaEm: number; status: StatusCandidatura; motivo?: string;
}

export interface Combinado {
  id: string; tarefaId: string; candidaturaId: string; criadoEm: number;
  startupEm?: number; estudanteEm?: number;
  status: 'pendente' | 'confirmado' | 'recusado' | 'expirado'; recusadoPor?: Papel; motivo?: string;
}

export interface Aviso {
  id: string; papel: Papel; para: string; texto: string; link: string; em: number; lido: boolean;
}

export interface Estado {
  versao: number; agora: number; seq: number; sessao: { papel: Papel; id: string } | null; listaVazia: boolean;
  startups: Startup[]; estudantes: Estudante[]; tarefas: Tarefa[];
  candidaturas: Candidatura[]; combinados: Combinado[]; avisos: Aviso[];
}
