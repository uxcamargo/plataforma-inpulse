import { AREAS, MOTIVOS_COMPROVANTE, semAcento } from './catalogo';
import { DIA, HORA, comPonto, completarLink, data, dataHora, erroLinkTrabalhos, nomeCurto, pareceCitarInstituicao, plural, reais } from './texto';
import type { CamposTarefa, Candidatura, Combinado, Estado, Estudante, Papel, Projeto, Startup, StatusCandidatura, Tarefa } from './tipos';

export const PRAZO_ESCOLHA = 7 * DIA;
export const PRAZO_CONFIRMACAO = 48 * HORA;
export const VALOR_MAXIMO = 20000;
export const HORAS_POR_DIA = 8;

export const limiteEscolha = (t: Tarefa) => t.publicadaEm + PRAZO_ESCOLHA;
/** O que o estudante vê: escolha (7 dias) mais confirmação (48 horas). */
export const respostaAte = (t: Tarefa) => limiteEscolha(t) + PRAZO_CONFIRMACAO;
export const limiteConfirmacao = (c: Combinado) => c.criadoEm + PRAZO_CONFIRMACAO;

export const horasPorSemana = (t: Pick<Tarefa, 'horas' | 'prazoDias'>) => Math.ceil(t.horas / Math.max(1, t.prazoDias / 7));

const ATIVAS: StatusCandidatura[] = ['enviada', 'em_analise'];
export const ativa = (c: Candidatura) => ATIVAS.includes(c.status);
/** Retiradas não ocupam vaga no limite. */
export const recebidas = (s: Estado, tarefaId: string) =>
  s.candidaturas.filter((c) => c.tarefaId === tarefaId && c.status !== 'retirada').sort((a, b) => a.enviadaEm - b.enviadaEm);
export const lotada = (s: Estado, t: Tarefa) => t.limite !== null && recebidas(s, t.id).length >= t.limite;
export const recebeCandidaturas = (s: Estado, t: Tarefa) => t.status === 'aberta' && !lotada(s, t) && s.agora < limiteEscolha(t);

export const acharTarefa = (s: Estado, id?: string) => s.tarefas.find((t) => t.id === id);
export const acharStartup = (s: Estado, id: string) => s.startups.find((x) => x.id === id)!;
export const acharEstudante = (s: Estado, id: string) => s.estudantes.find((x) => x.id === id)!;
export const combinadoAtivo = (s: Estado, tarefaId: string) =>
  s.combinados.find((c) => c.tarefaId === tarefaId && (c.status === 'pendente' || c.status === 'confirmado'));

export type ErrosTarefa = Partial<Record<keyof CamposTarefa | 'pagamentoDias', string>>;

export function validarTarefa(c: CamposTarefa): ErrosTarefa {
  const e: ErrosTarefa = {};
  const inteiro = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
  const quebrado = (n: number, min: number, max: number) => n > min && n < max && !Number.isInteger(n);
  if (c.titulo.trim().length < 8) e.titulo = 'Escreva um título com pelo menos 8 letras.';
  if (c.problema.trim().length < 20) e.problema = 'Descreva o problema com pelo menos 20 letras.';
  if (c.entrega.trim().length < 10) e.entrega = 'Diga o que será entregue e em que formato.';
  const criterios = c.criterios.filter((x) => x.trim());
  if (criterios.length < 1 || criterios.length > 3) e.criterios = 'Escreva de 1 a 3 critérios.';
  if (!inteiro(c.valor, 1, VALOR_MAXIMO)) e.valor = `Informe um valor sem centavos, de R$ 1 a ${reais(VALOR_MAXIMO)}.`;
  if (!inteiro(c.horas, 2, 40)) e.horas = quebrado(c.horas, 2, 40) ? `Use um número inteiro, como ${Math.ceil(c.horas)}.` : 'Informe de 2 a 40 horas. Acima disso, divida em mais de uma tarefa.';
  if (!inteiro(c.prazoDias, 1, 30)) e.prazoDias = quebrado(c.prazoDias, 1, 30) ? `Use um número inteiro, como ${Math.ceil(c.prazoDias)}.` : 'Informe de 1 a 30 dias.';
  else if (!e.horas && c.horas > c.prazoDias * HORAS_POR_DIA) e.prazoDias = `São ${c.horas} horas em ${plural(c.prazoDias, 'dia', 'dias')}. Dê pelo menos ${plural(Math.ceil(c.horas / HORAS_POR_DIA), 'dia', 'dias')}.`;
  if (c.pagamento.tipo === 'dias' && !inteiro(c.pagamento.dias, 1, 60)) e.pagamentoDias = quebrado(c.pagamento.dias, 1, 60) ? `Use um número inteiro, como ${Math.ceil(c.pagamento.dias)}.` : 'Informe de 1 a 60 dias.';
  if (!inteiro(c.revisoes, 0, 5)) e.revisoes = quebrado(c.revisoes, 0, 5) ? `Use um número inteiro, como ${Math.ceil(c.revisoes)}.` : 'Informe de 0 a 5 revisões.';
  if (!c.portfolio) e.portfolio = 'Escolha se o estudante pode mostrar este trabalho no portfólio.';
  if (c.area === 'dev' && !c.isolamento) e.isolamento = 'Escolha como a entrega será feita.';
  if (c.area === 'dev' && !c.semAcesso) e.semAcesso = 'Confirme que a tarefa não pede senhas, dados de clientes nem acesso ao sistema no ar.';
  return e;
}

const clonar = (s: Estado): Estado => structuredClone(s);
const novoId = (s: Estado, prefixo: string) => `${prefixo}${++s.seq}`;

function avisar(s: Estado, papel: Papel, para: string, texto: string, link: string) {
  s.avisos.unshift({ id: novoId(s, 'av'), papel, para, texto, link, em: s.agora, lido: false });
}

function encerrarCandidaturas(s: Estado, t: Tarefa, status: StatusCandidatura, motivo: string) {
  for (const c of s.candidaturas) {
    if (c.tarefaId !== t.id || !ativa(c)) continue;
    c.status = status; c.motivo = motivo;
    avisar(s, 'estudante', c.estudanteId, `${t.titulo}: ${motivo}`, '/candidaturas');
  }
}

function encerrar(s: Estado, t: Tarefa, motivo: 'sem_escolha' | 'startup') {
  t.status = 'encerrada'; t.motivoEncerramento = motivo;
  encerrarCandidaturas(s, t, 'encerrada', motivo === 'startup'
    ? 'A startup encerrou a tarefa antes de escolher alguém.'
    : 'O prazo de escolha acabou e ninguém foi escolhido.');
  if (motivo === 'sem_escolha') avisar(s, 'startup', t.startupId, `${t.titulo}: o prazo de escolha acabou e a tarefa foi encerrada.`, `/startup/tarefas/${t.id}`);
}

function desfazer(s: Estado, k: Combinado, status: 'recusado' | 'expirado', quando: number, por?: Papel, motivo?: string) {
  const t = acharTarefa(s, k.tarefaId)!;
  const c = s.candidaturas.find((x) => x.id === k.candidaturaId)!;
  k.status = status; k.recusadoPor = por; k.motivo = motivo;
  const razao = motivo ? ` Motivo: ${comPonto(motivo)}` : '';
  const reabre = quando < limiteEscolha(t);
  c.status = 'desfeita';
  c.motivo = status === 'expirado' ? 'As 48 horas acabaram sem as duas confirmações.'
    : por === 'startup' ? `A startup não confirmou o combinado.${razao}` : 'Você não confirmou o combinado.';
  if (por !== 'estudante') avisar(s, 'estudante', c.estudanteId, `${t.titulo}: ${c.motivo}`, `/combinado/${k.id}`);
  if (por !== 'startup') {
    const oque = status === 'expirado' ? 'as 48 horas acabaram sem as duas confirmações.' : `${nomeCurto(acharEstudante(s, c.estudanteId))} não confirmou o combinado.${razao}`;
    avisar(s, 'startup', t.startupId, `${t.titulo}: ${oque}${reabre ? ' Você pode escolher outra pessoa.' : ''}`, `/combinado/${k.id}`);
  }
  if (reabre) t.status = 'aberta'; else encerrar(s, t, 'sem_escolha');
}

/** Aplica tudo o que vence entre o relógio anterior e o atual. */
export function avancarTempo(s0: Estado, ms: number): Estado {
  const s = clonar(s0);
  s.agora += ms;
  for (const k of s.combinados) {
    if (k.status === 'pendente' && s.agora >= limiteConfirmacao(k)) desfazer(s, k, 'expirado', limiteConfirmacao(k));
  }
  for (const t of s.tarefas) {
    if (t.status === 'aberta' && s.agora >= limiteEscolha(t)) encerrar(s, t, 'sem_escolha');
  }
  return s;
}

export function publicar(s0: Estado, startupId: string, campos: CamposTarefa): { estado: Estado; id: string } {
  if (Object.keys(validarTarefa(campos)).length) throw new Error('Tarefa incompleta');
  const s = clonar(s0);
  const id = novoId(s, 't');
  s.tarefas.unshift({ ...campos, portfolio: campos.portfolio!, criterios: campos.criterios.map((x) => x.trim()).filter(Boolean), id, startupId, publicadaEm: s.agora, status: 'aberta' });
  s.listaVazia = false;
  return { estado: s, id };
}

export function impedimento(s: Estado, t: Tarefa, e: Estudante): string | null {
  const minha = s.candidaturas.find((c) => c.tarefaId === t.id && c.estudanteId === e.id);
  if (minha) return minha.status === 'retirada' ? 'Você retirou sua candidatura a esta tarefa.' : 'Você já se candidatou a esta tarefa.';
  if (!recebeCandidaturas(s, t)) return 'As candidaturas desta tarefa estão encerradas.';
  return null;
}

export function candidatar(s0: Estado, tarefaId: string, estudanteId: string, projetoId: string, mensagem: string, link = ''): Estado {
  const s = clonar(s0);
  const t = acharTarefa(s, tarefaId)!;
  const e = acharEstudante(s, estudanteId);
  const barrado = impedimento(s, t, e);
  if (barrado) throw new Error(barrado);
  if (e.matricula.status !== 'verificada') throw new Error('Matrícula não verificada');
  if (!e.projetos.some((p) => p.id === projetoId)) throw new Error('Projeto inexistente');
  if (pareceCitarInstituicao(mensagem)) throw new Error('Remova o nome da instituição de ensino da mensagem.');
  const erroLink = erroLinkTrabalhos(link);
  if (erroLink) throw new Error(erroLink);
  s.candidaturas.push({ id: novoId(s, 'c'), tarefaId, estudanteId, projetoId, mensagem: mensagem.trim(), link: completarLink(link) || undefined, enviadaEm: s.agora, status: 'enviada' });
  avisar(s, 'startup', t.startupId, `${nomeCurto(e)} se candidatou a "${t.titulo}".`, `/startup/tarefas/${t.id}`);
  return s;
}

export function abrirCandidatos(s0: Estado, tarefaId: string): Estado {
  if (!s0.candidaturas.some((c) => c.tarefaId === tarefaId && c.status === 'enviada')) return s0;
  const s = clonar(s0);
  for (const c of s.candidaturas) if (c.tarefaId === tarefaId && c.status === 'enviada') c.status = 'em_analise';
  return s;
}

export function recusarCandidato(s0: Estado, candidaturaId: string, motivo: string): Estado {
  const s = clonar(s0);
  const c = s.candidaturas.find((x) => x.id === candidaturaId)!;
  if (!ativa(c)) return s0;
  c.status = 'nao_escolhida'; c.motivo = `${motivo}.`;
  avisar(s, 'estudante', c.estudanteId, `${acharTarefa(s, c.tarefaId)!.titulo}: você não foi escolhido desta vez. Motivo: ${motivo.toLowerCase()}.`, '/candidaturas');
  return s;
}

export const recusarCandidatos = (s: Estado, ids: string[], motivo: string): Estado => ids.reduce((x, id) => recusarCandidato(x, id, motivo), s);

/** Escolher abre o combinado. Os demais só são avisados depois das duas confirmações. */
export function escolher(s0: Estado, candidaturaId: string): { estado: Estado; id: string } {
  const s = clonar(s0);
  const c = s.candidaturas.find((x) => x.id === candidaturaId)!;
  const t = acharTarefa(s, c.tarefaId)!;
  if (t.status !== 'aberta' || !ativa(c) || s.agora >= limiteEscolha(t)) throw new Error('Esta escolha não é mais possível.');
  c.status = 'escolhida'; t.status = 'combinado';
  const k: Combinado = { id: novoId(s, 'k'), tarefaId: t.id, candidaturaId, criadoEm: s.agora, status: 'pendente' };
  s.combinados.push(k);
  avisar(s, 'estudante', c.estudanteId, `Você foi escolhido para "${t.titulo}". Confirme o combinado até ${data(limiteConfirmacao(k))}.`, `/combinado/${k.id}`);
  avisar(s, 'startup', t.startupId, `Falta você confirmar o combinado de "${t.titulo}", até ${dataHora(limiteConfirmacao(k))}.`, `/combinado/${k.id}`);
  return { estado: s, id: k.id };
}

export function confirmar(s0: Estado, combinadoId: string, papel: Papel): Estado {
  const s = clonar(s0);
  const k = s.combinados.find((x) => x.id === combinadoId)!;
  if (k.status !== 'pendente') return s0;
  if (papel === 'startup') k.startupEm ??= s.agora; else k.estudanteEm ??= s.agora;
  const t = acharTarefa(s, k.tarefaId)!;
  const c = s.candidaturas.find((x) => x.id === k.candidaturaId)!;
  if (k.startupEm !== undefined && k.estudanteEm !== undefined) {
    k.status = 'confirmado'; t.status = 'fechada';
    encerrarCandidaturas(s, t, 'nao_escolhida', 'Outra pessoa foi escolhida.');
    avisar(s, 'startup', t.startupId, `Combinado fechado em "${t.titulo}". O contato está liberado.`, `/combinado/${k.id}`);
    avisar(s, 'estudante', c.estudanteId, `Combinado fechado em "${t.titulo}". O contato está liberado.`, `/combinado/${k.id}`);
  } else if (papel === 'startup') avisar(s, 'estudante', c.estudanteId, `A startup confirmou "${t.titulo}". Falta você.`, `/combinado/${k.id}`);
  else avisar(s, 'startup', t.startupId, `${nomeCurto(acharEstudante(s, c.estudanteId))} confirmou "${t.titulo}". Falta você.`, `/combinado/${k.id}`);
  return s;
}

/** Enquanto o outro lado não responde, quem confirmou pode voltar atrás. */
export function desfazerConfirmacao(s0: Estado, combinadoId: string, papel: Papel): Estado {
  const s = clonar(s0);
  const k = s.combinados.find((x) => x.id === combinadoId)!;
  if (k.status !== 'pendente') throw new Error('O combinado já foi concluído e a confirmação não pode mais ser desfeita.');
  if (papel === 'startup') delete k.startupEm; else delete k.estudanteEm;
  const t = acharTarefa(s, k.tarefaId)!;
  const c = s.candidaturas.find((x) => x.id === k.candidaturaId)!;
  const prazo = `O combinado continua aberto até ${data(limiteConfirmacao(k))}.`;
  if (papel === 'startup') avisar(s, 'estudante', c.estudanteId, `A startup desfez a confirmação de "${t.titulo}". ${prazo}`, `/combinado/${k.id}`);
  else avisar(s, 'startup', t.startupId, `${nomeCurto(acharEstudante(s, c.estudanteId))} desfez a confirmação de "${t.titulo}". ${prazo}`, `/combinado/${k.id}`);
  return s;
}

export function recusarCombinado(s0: Estado, combinadoId: string, papel: Papel, motivo: string): Estado {
  const s = clonar(s0);
  const k = s.combinados.find((x) => x.id === combinadoId)!;
  if (k.status !== 'pendente') return s0;
  if (papel === 'estudante' && pareceCitarInstituicao(motivo)) throw new Error('Remova o nome da instituição de ensino do motivo.');
  desfazer(s, k, 'recusado', s.agora, papel, motivo.trim() || undefined);
  return s;
}

export function retirar(s0: Estado, candidaturaId: string): Estado {
  const s = clonar(s0);
  const c = s.candidaturas.find((x) => x.id === candidaturaId)!;
  if (!ativa(c)) return s0;
  c.status = 'retirada';
  const t = acharTarefa(s, c.tarefaId)!;
  avisar(s, 'startup', t.startupId, `${nomeCurto(acharEstudante(s, c.estudanteId))} retirou a candidatura a "${t.titulo}".`, `/startup/tarefas/${t.id}`);
  return s;
}

export function encerrarTarefa(s0: Estado, tarefaId: string): Estado {
  const s = clonar(s0);
  const t = acharTarefa(s, tarefaId)!;
  if (t.status !== 'aberta') return s0;
  encerrar(s, t, 'startup');
  return s;
}

export function mudarLimite(s0: Estado, tarefaId: string, limite: number | null): Estado {
  const s = clonar(s0);
  acharTarefa(s, tarefaId)!.limite = limite;
  return s;
}

export function enviarComprovante(s0: Estado, id: string): Estado {
  const s = clonar(s0);
  acharEstudante(s, id).matricula = { status: 'em_analise' };
  return s;
}

export function analisarComprovante(s0: Estado, id: string, aprovado: boolean): Estado {
  const s = clonar(s0);
  acharEstudante(s, id).matricula = aprovado
    ? { status: 'verificada', validade: s.agora + 180 * DIA } : { status: 'recusada', motivo: MOTIVOS_COMPROVANTE };
  avisar(s, 'estudante', id, aprovado ? 'Matrícula verificada. Você já pode se candidatar.' : 'Seu comprovante foi recusado. Veja o motivo e envie outro.', '/matricula');
  return s;
}

export function criarEstudante(s0: Estado, d: Pick<Estudante, 'nome' | 'sobrenome' | 'area' | 'email' | 'telefone'>): Estado {
  const s = clonar(s0);
  const id = novoId(s, 'e');
  s.estudantes.push({ ...d, id, conhecimentos: [], projetos: [], matricula: { status: 'nao_enviada' } });
  s.sessao = { papel: 'estudante', id };
  return s;
}

export function criarStartup(s0: Estado, d: Omit<Startup, 'id' | 'persona'>): Estado {
  const s = clonar(s0);
  const id = novoId(s, 's');
  s.startups.push({ ...d, id });
  s.sessao = { papel: 'startup', id };
  return s;
}

/** Tudo o que a startup lê no perfil passa por aqui: a instituição não pode aparecer. */
export function salvarConhecimentos(s0: Estado, estudanteId: string, lista: string[]): Estado {
  if (lista.some(pareceCitarInstituicao)) throw new Error('Não inclua o nome da sua instituição de ensino.');
  const s = clonar(s0);
  acharEstudante(s, estudanteId).conhecimentos = lista;
  return s;
}

export function salvarProjeto(s0: Estado, estudanteId: string, p: Omit<Projeto, 'id'> & { id?: string }): Estado {
  if ([p.titulo, p.contexto, p.papel, p.link ?? ''].some(pareceCitarInstituicao)) throw new Error('Remova o nome da instituição de ensino do projeto.');
  const erroLink = erroLinkTrabalhos(p.link ?? '');
  if (erroLink) throw new Error(erroLink);
  const s = clonar(s0);
  const e = acharEstudante(s, estudanteId);
  const i = e.projetos.findIndex((x) => x.id === p.id);
  // O que já foi enviado não muda: a startup escolhe pelo que leu.
  if (i >= 0) for (const c of s.candidaturas) if (c.projetoId === p.id && !c.projeto) c.projeto = { ...e.projetos[i] };
  if (i >= 0) e.projetos[i] = { ...p, id: e.projetos[i].id };
  else e.projetos.push({ ...p, id: novoId(s, 'p') });
  return s;
}

/** Procura todas as palavras, sem diferenciar acentos nem maiúsculas. */
export function contemBusca(s: Estado, t: Tarefa, busca: string): boolean {
  const texto = semAcento([t.titulo, t.problema, t.entrega, ...t.criterios, AREAS[t.area], acharStartup(s, t.startupId).nome].join(' '));
  return semAcento(busca).split(/\s+/).every((palavra) => texto.includes(palavra));
}

export function alternarSalva(s0: Estado, estudanteId: string, tarefaId: string): Estado {
  const s = clonar(s0);
  const e = acharEstudante(s, estudanteId);
  const salvas = e.salvas ?? [];
  e.salvas = salvas.includes(tarefaId) ? salvas.filter((x) => x !== tarefaId) : [tarefaId, ...salvas];
  return s;
}

/** Inclui as que já encerraram, para a pessoa saber o que houve com elas. */
export const tarefasSalvas = (s: Estado, e: Estudante): Tarefa[] => (e.salvas ?? []).map((id) => acharTarefa(s, id)).filter((t) => !!t);

export function filtrar(s: Estado, area: Area2, maxSemana: number | null): Tarefa[] {
  if (s.listaVazia) return [];
  return s.tarefas
    .filter((t) => (t.status === 'aberta' || t.status === 'combinado') && (area === 'todas' || t.area === area))
    .filter((t) => maxSemana === null || horasPorSemana(t) <= maxSemana)
    .sort((a, b) => Number(recebeCandidaturas(s, b)) - Number(recebeCandidaturas(s, a)) || b.publicadaEm - a.publicadaEm);
}
export type Area2 = 'todas' | keyof typeof AREAS;

export const projetoEnviado = (s: Estado, c: Candidatura) => c.projeto ?? acharEstudante(s, c.estudanteId).projetos.find((p) => p.id === c.projetoId)!;
export const projetoEmUso = (s: Estado, projetoId: string) => s.candidaturas.some((c) => c.projetoId === projetoId);

/** Projetos já enviados em uma candidatura ficam, porque a startup ainda os consulta. */
export function excluirProjeto(s0: Estado, estudanteId: string, projetoId: string): Estado {
  if (projetoEmUso(s0, projetoId)) throw new Error('Este projeto faz parte de uma candidatura e não pode ser excluído.');
  const s = clonar(s0);
  const e = acharEstudante(s, estudanteId);
  e.projetos = e.projetos.filter((p) => p.id !== projetoId);
  return s;
}
