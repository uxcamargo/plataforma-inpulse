import { describe, expect, it } from 'vitest';
import { TIPOS, reconhecerTipo, sugerir, tipoPorId, trocarTipo } from './catalogo';
import { estadoInicial } from './exemplo';
import * as r from './regras';
import { DIA, HORA, emailInstitucional, erroLinkTrabalhos, nomeCurto, pareceCitarInstituicao } from './texto';

const base = () => estadoInicial(1_800_000_000_000);
const c = (s: ReturnType<typeof base>, id: string) => s.candidaturas.find((x) => x.id === id)!;

describe('escolha e combinado', () => {
  it('só avisa os demais depois das duas confirmações', () => {
    let { estado: s, id } = r.escolher(base(), 'c01');
    expect(r.ativa(c(s, 'c02'))).toBe(true);
    s = r.confirmar(s, id, 'startup');
    expect(r.ativa(c(s, 'c02'))).toBe(true);
    s = r.confirmar(s, id, 'estudante');
    expect(c(s, 'c02').status).toBe('nao_escolhida');
    expect(s.avisos.some((a) => a.para === 'joao' && a.texto.includes('Outra pessoa foi escolhida'))).toBe(true);
    expect(r.acharTarefa(s, 't3')!.status).toBe('fechada');
  });
  it('após 48 horas sem confirmação, reabre se ainda há prazo de escolha', () => {
    const { estado } = r.escolher(base(), 'c01');
    const s = r.avancarTempo(estado, 48 * HORA);
    expect(c(s, 'c01').status).toBe('desfeita');
    expect(r.acharTarefa(s, 't3')!.status).toBe('aberta');
    expect(r.escolher(s, 'c02').id).toBeTruthy();
  });
  it('se o prazo de escolha já acabou, encerra e avisa todos', () => {
    let s = r.avancarTempo(base(), 3.5 * DIA);
    s = r.escolher(s, 'c01').estado;
    s = r.avancarTempo(s, 48 * HORA);
    expect(r.acharTarefa(s, 't3')!.status).toBe('encerrada');
    expect(c(s, 'c02').status).toBe('encerrada');
  });
  it('recusa individual avisa na hora, com motivo', () => {
    const s = r.recusarCandidato(base(), 'c01', 'A mensagem não falou sobre a tarefa');
    expect(c(s, 'c01').status).toBe('nao_escolhida');
    expect(s.avisos[0]).toMatchObject({ para: 'bruna', papel: 'estudante' });
  });
  it('ninguém fica sem resposta depois da data prometida', () => {
    let s = base();
    for (let i = 0; i < 5; i++) s = r.avancarTempo(s, 48 * HORA);
    expect(s.candidaturas.filter(r.ativa)).toEqual([]);
  });
  it('não permite uma segunda escolha com combinado aberto', () => {
    const { estado } = r.escolher(base(), 'c01');
    expect(() => r.escolher(estado, 'c02')).toThrow();
  });
});

describe('candidatura', () => {
  it('exige matrícula verificada', () => {
    expect(() => r.candidatar(base(), 't5', 'lucas', 'pl1', 'Oi')).toThrow(/Matrícula/);
    let s = r.analisarComprovante(r.enviarComprovante(base(), 'lucas'), 'lucas', true);
    s = r.candidatar(s, 't5', 'lucas', 'pl1', 'Oi');
    expect(s.candidaturas.at(-1)!.status).toBe('enviada');
    expect(s.avisos[0].texto).toContain('Lucas A.');
    expect(s.avisos[0].texto).not.toContain('Andrade');
  });
  it('aceita um link opcional e completa o endereço', () => {
    const sem = r.candidatar(base(), 't1', 'camila', 'pc1', 'Oi').candidaturas.at(-1)!;
    expect(sem.link).toBeUndefined();
    const com = r.candidatar(base(), 't1', 'camila', 'pc1', 'Oi', ' github.com/camila ').candidaturas.at(-1)!;
    expect(com.link).toBe('https://github.com/camila');
    expect(() => r.candidatar(base(), 't1', 'camila', 'pc1', 'Oi', 'linkedin.com/in/camila')).toThrow(/LinkedIn/);
  });
  it('fecha ao atingir o limite e reabre se a startup aumentar', () => {
    const s = base();
    const t = r.acharTarefa(s, 't7')!;
    expect(r.recebeCandidaturas(s, t)).toBe(false);
    const maior = r.mudarLimite(s, 't7', 10);
    expect(r.recebeCandidaturas(maior, r.acharTarefa(maior, 't7')!)).toBe(true);
  });
  it('mostra os candidatos por ordem de chegada', () => {
    const datas = r.recebidas(base(), 't7').map((x) => x.enviadaEm);
    expect(datas).toEqual([...datas].sort((a, b) => a - b));
  });
});

describe('criação guiada', () => {
  it.each([
    ['Preciso de uns e-mails para quem testa o sistema e não assina', 'emails'],
    ['A página de venda do plano pago, meu texto parece manual de API', 'pagina-venda'],
    ['Tenho três entrevistas gravadas para virar estudos de caso', 'estudo-caso'],
    ['Lembrete de consulta por WhatsApp', 'integracao'],
    ['Muita gente larga o cadastro no meio', 'telas'],
  ])('reconhece "%s"', (texto, id) => expect(reconhecerTipo(texto)?.id).toBe(id));
  it('devolve nulo quando não reconhece', () => expect(reconhecerTipo('Queria algo bacana')).toBeNull());
  it('com a permissão de portfólio escolhida, só falta a confirmação de isolamento', () => {
    for (const t of TIPOS) {
      const erros = Object.keys(r.validarTarefa({ ...sugerir(t, 'Um problema descrito com detalhe suficiente'), portfolio: 'publica' }));
      expect(erros).toEqual(t.area === 'dev' ? ['semAcesso'] : []);
    }
  });
  it('recusa mais de 40 horas', () => {
    expect(r.validarTarefa({ ...sugerir(TIPOS[0], 'x'.repeat(30)), horas: 41 }).horas).toBeTruthy();
  });
});

describe('instituição oculta', () => {
  it.each(['a@aluno.exemplo.br', 'a@usp.br', 'a@dac.unicamp.br', 'a@escola.edu.br', 'a@unifor.br'])('recusa %s', (e) => expect(emailInstitucional(e)).toBe(true));
  it.each(['a@gmail.com', 'a@correio.example', 'a@outlook.com'])('aceita %s', (e) => expect(emailInstitucional(e)).toBe(false));
  it('alerta sobre nomes de instituição, não sobre a palavra faculdade', () => {
    expect(pareceCitarInstituicao('Fiz na Universidade Federal do Paraná')).toBe(true);
    expect(pareceCitarInstituicao('Projeto da UFMG')).toBe(true);
    expect(pareceCitarInstituicao('Trabalho em grupo da faculdade')).toBe(false);
  });
  it.each(['https://www.linkedin.com/in/ana', 'br.linkedin.com/in/ana', 'alunos.escola.edu.br/ana', 'usp.br/ana', 'minhafaculdade.com.br/ana', 'ana@gmail.com', 'javascript:alert(1)', 'meu site'])('recusa o link %s', (l) => expect(erroLinkTrabalhos(l)).toBeTruthy());
  it.each(['', 'github.com/ana', 'https://ana.design', 'behance.net/ana', 'github.com/ana/trabalho-da-faculdade'])('aceita o link "%s"', (l) => expect(erroLinkTrabalhos(l)).toBeNull());
  it('a startup vê só primeiro nome e inicial', () => expect(nomeCurto(base().estudantes[0])).toBe('Lucas A.'));
});

it('os dados de exemplo são coerentes', () => {
  const s = base();
  expect(s.tarefas).toHaveLength(9);
  for (const t of s.tarefas) expect(r.validarTarefa(t)).toEqual({});
  for (const k of s.combinados) expect(c(s, k.candidaturaId)).toMatchObject({ tarefaId: k.tarefaId, status: 'escolhida' });
  for (const x of s.candidaturas) expect(r.acharEstudante(s, x.estudanteId).projetos.some((p) => p.id === x.projetoId)).toBe(true);
  for (const x of s.candidaturas) if (x.link) {
    expect(erroLinkTrabalhos(x.link)).toBeNull();
    expect(x.link).toContain('.example');
  }
  expect(s.candidaturas.some((x) => x.link) && s.candidaturas.some((x) => !x.link)).toBe(true);
  expect(r.filtrar(s, 'todas', 5).every((t) => r.horasPorSemana(t) <= 5)).toBe(true);
});

describe('prevenção de erros', () => {
  const ok = { ...sugerir(TIPOS[0], 'Um problema descrito com detalhe suficiente'), portfolio: 'publica' as const };
  it('exige escolher a permissão de portfólio', () => {
    expect(r.validarTarefa(ok)).toEqual({});
    expect(r.validarTarefa({ ...ok, portfolio: undefined }).portfolio).toBeTruthy();
  });
  it.each([0, 20001, 99.5, 1234567])('recusa o valor %s', (valor) => expect(r.validarTarefa({ ...ok, valor }).valor).toBeTruthy());
  it('recusa mais de 8 horas por dia de prazo', () => {
    expect(r.validarTarefa({ ...ok, horas: 40, prazoDias: 1 }).prazoDias).toContain('5 dias');
    expect(r.validarTarefa({ ...ok, horas: 40, prazoDias: 5 }).prazoDias).toBeUndefined();
  });
  it('trocar o tipo mantém só o que foi editado', () => {
    const novo = trocarTipo({ ...ok, titulo: 'Meu título', valor: 999 }, tipoPorId('telas'));
    expect(novo).toMatchObject({ titulo: 'Meu título', valor: 999, area: 'design', horas: tipoPorId('telas').horas, portfolio: 'publica' });
  });
  it('não exclui projeto já enviado em candidatura', () => {
    const s = base();
    const usado = s.candidaturas[0];
    expect(() => r.excluirProjeto(s, usado.estudanteId, usado.projetoId)).toThrow();
  });
});
