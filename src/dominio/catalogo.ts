import type { Area, CamposTarefa, Pagamento, StatusCandidatura, TipoProjeto, UsoPortfolio } from './tipos';

export const AREAS: Record<Area, string> = { marketing: 'Marketing', design: 'Design', dev: 'Desenvolvimento' };

export const USO_PORTFOLIO: Record<UsoPortfolio, string> = {
  publica: 'Pode mostrar no portfólio', sem_citar: 'Pode mostrar no portfólio, sem citar a empresa', nao_publica: 'Não pode mostrar no portfólio',
};
export const EXPLICA_PORTFOLIO: Record<UsoPortfolio, string> = {
  publica: 'Depois da entrega, o estudante pode incluir este trabalho no portfólio e dizer para qual empresa foi feito.',
  sem_citar: 'Depois da entrega, o estudante pode incluir este trabalho no portfólio, mas sem o nome, o logo ou outro sinal da empresa.',
  nao_publica: 'O estudante não pode incluir este trabalho no portfólio, nem depois da entrega.',
};

export const TIPOS_PROJETO: Record<TipoProjeto, string> = {
  academico: 'Projeto acadêmico', pessoal: 'Projeto pessoal', ficticio: 'Projeto fictício', profissional: 'Trabalho real',
};

export const STATUS: Record<StatusCandidatura, string> = {
  enviada: 'Enviada', em_analise: 'Em análise', escolhida: 'Escolhida', nao_escolhida: 'Não escolhida',
  retirada: 'Retirada por você', encerrada: 'Encerrada sem escolha', desfeita: 'Combinado desfeito',
};

export const MOTIVOS_RECUSA = [
  'O projeto enviado é distante deste tipo de entrega',
  'Faltou explicar o papel de quem se candidatou no projeto',
  'A mensagem não falou sobre a tarefa',
  'Os conhecimentos não cobrem o que a tarefa pede',
];

export const MOTIVOS_COMPROVANTE = 'O período letivo do documento já terminou. Envie um comprovante do semestre atual.';

/** Valores fictícios, em reais por hora. */
export const VALOR_HORA: Record<Area, [number, number]> = { marketing: [25, 40], design: [30, 50], dev: [35, 60] };

export interface TipoEntrega {
  id: string; area: Area; nome: string; termos: string[];
  titulo: string; entrega: string; criterios: string[]; horas: number; prazoDias: number; revisoes: number;
}

export const TIPOS: TipoEntrega[] = [
  { id: 'emails', area: 'marketing', nome: 'Sequência de e-mails', termos: ['email', 'emails', 'newsletter', 'disparo', 'assina', 'assinam'],
    titulo: 'Escrever uma sequência de 5 e-mails', entrega: 'Textos de 5 e-mails, com assunto e botão, em um documento editável.',
    criterios: ['Os 5 e-mails têm assunto, texto e chamada para ação', 'Cada e-mail cabe em até 150 palavras'], horas: 10, prazoDias: 10, revisoes: 2 },
  { id: 'pagina-venda', area: 'marketing', nome: 'Texto para página de venda', termos: ['venda', 'vender', 'texto', 'copy', 'plano pago', 'oferta'],
    titulo: 'Escrever o texto da página de venda', entrega: 'Texto completo da página, dividido por seção, em um documento editável.',
    criterios: ['A primeira seção explica o produto em uma frase', 'Há resposta para 5 dúvidas de quem compra'], horas: 8, prazoDias: 10, revisoes: 2 },
  { id: 'estudo-caso', area: 'marketing', nome: 'Estudo de caso', termos: ['caso', 'casos', 'entrevista', 'entrevistas', 'depoimento', 'cliente contou', 'blog', 'artigo'],
    titulo: 'Transformar entrevista em estudo de caso', entrega: 'Um estudo de caso de até 2 páginas, em um documento editável.',
    criterios: ['O texto mostra problema, solução e resultado', 'Todas as falas citadas estão na entrevista'], horas: 12, prazoDias: 14, revisoes: 2 },
  { id: 'telas', area: 'design', nome: 'Redesenho de telas', termos: ['tela', 'telas', 'cadastro', 'ux', 'ui', 'figma', 'interface', 'fluxo', 'aplicativo'],
    titulo: 'Redesenhar até 3 telas de um fluxo', entrega: 'Arquivo do Figma com até 3 telas, em celular e computador.',
    criterios: ['As telas cobrem o caminho inteiro, com estado de erro', 'O arquivo usa componentes e estilos nomeados'], horas: 16, prazoDias: 14, revisoes: 2 },
  { id: 'apresentacao', area: 'design', nome: 'Apresentação', termos: ['apresentacao', 'slide', 'slides', 'pitch', 'deck', 'evento'],
    titulo: 'Diagramar uma apresentação de até 15 slides', entrega: 'Apresentação editável de até 15 slides, com o texto já fornecido.',
    criterios: ['Todos os slides usam o mesmo modelo', 'O texto é legível em uma tela projetada'], horas: 10, prazoDias: 7, revisoes: 2 },
  { id: 'pecas', area: 'design', nome: 'Peças para redes sociais', termos: ['post', 'posts', 'instagram', 'rede social', 'redes sociais', 'banner', 'arte', 'artes'],
    titulo: 'Criar 6 peças para redes sociais', entrega: '6 peças em imagem, com o arquivo editável.',
    criterios: ['As 6 peças seguem as cores e fontes da marca', 'Há versão quadrada e vertical de cada uma'], horas: 8, prazoDias: 7, revisoes: 2 },
  { id: 'pagina-estatica', area: 'dev', nome: 'Página estática', termos: ['landing', 'site', 'pagina', 'html', 'responsiva', 'institucional'],
    titulo: 'Programar uma página estática', entrega: 'Página em HTML e CSS, a partir de um layout pronto.',
    criterios: ['A página segue o layout em celular e computador', 'O repositório tem instruções para abrir o projeto'], horas: 14, prazoDias: 14, revisoes: 2 },
  { id: 'integracao', area: 'dev', nome: 'Automação ou integração isolada', termos: ['whatsapp', 'integracao', 'integrar', 'lembrete', 'lembretes', 'automacao', 'automatizar', 'planilha', 'script', 'api'],
    titulo: 'Criar uma automação isolada', entrega: 'Script que roda fora do sistema, testado só com dados fictícios.',
    criterios: ['O script roda com os dados fictícios de exemplo', 'O README explica como instalar e configurar'], horas: 24, prazoDias: 21, revisoes: 2 },
  { id: 'componente', area: 'dev', nome: 'Componente de interface', termos: ['componente', 'react', 'calendario', 'filtro', 'relatorio', 'tabela', 'front', 'grafico'],
    titulo: 'Programar um componente de interface', entrega: 'Componente em um projeto separado, com página de demonstração.',
    criterios: ['O componente funciona por teclado e toque', 'A demonstração mostra os estados vazio, cheio e com erro'], horas: 16, prazoDias: 14, revisoes: 2 },
];

export const tipoPorId = (id: string) => TIPOS.find((t) => t.id === id)!;

export const semAcento = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/e-mail/g, 'email');

/** Reconhece o tipo de entrega por palavras-chave. Não há IA: é uma simulação por regras. Em caso de empate, devolve todos, e a startup escolhe. */
export function reconhecerTipos(problema: string): TipoEntrega[] {
  const texto = ` ${semAcento(problema).replace(/(https?:\/\/|www\.)\S+/g, ' ').replace(/[^a-z0-9]+/g, ' ')} `;
  const pontos = TIPOS.map((t) => t.termos.filter((termo) => texto.includes(` ${termo} `)).length);
  const maior = Math.max(...pontos);
  return maior === 0 ? [] : TIPOS.filter((_, i) => pontos[i] === maior);
}

export function faixaDeValor(area: Area, horas: number): [number, number] {
  const [min, max] = VALOR_HORA[area];
  return [min * horas, max * horas];
}

/** Compara o valor com a faixa. "Alto" é mais que o dobro do teto: costuma ser um zero a mais. */
export function foraDaFaixa(area: Area, horas: number, valor: number): 'baixo' | 'alto' | null {
  if (!Number.isInteger(horas) || horas < 2 || horas > 40 || !(valor > 0)) return null;
  const [min, max] = faixaDeValor(area, horas);
  return valor < min ? 'baixo' : valor > max * 2 ? 'alto' : null;
}

export function sugerir(tipo: TipoEntrega, problema: string): CamposTarefa {
  const [min, max] = faixaDeValor(tipo.area, tipo.horas);
  return {
    area: tipo.area, tipoId: tipo.id, titulo: tipo.titulo, problema, entrega: tipo.entrega, criterios: [...tipo.criterios],
    horas: tipo.horas, prazoDias: tipo.prazoDias, valor: Math.round((min + max) / 20) * 10, pagamento: { tipo: 'entrega' },
    revisoes: tipo.revisoes, limite: 10,
    ...(tipo.area === 'dev' ? { isolamento: 'repositorio' as const, semAcesso: false } : {}),
  };
}

/** Troca o tipo e mantém o que a startup já tinha mudado na sugestão anterior. */
export function trocarTipo(c: CamposTarefa, tipo: TipoEntrega): CamposTarefa {
  const antes = sugerir(tipoPorId(c.tipoId), c.problema);
  const depois = sugerir(tipo, c.problema);
  const mudou = (k: keyof CamposTarefa) => JSON.stringify(c[k]) !== JSON.stringify(antes[k]);
  const mantidos = (['titulo', 'entrega', 'criterios', 'horas', 'prazoDias', 'valor', 'pagamento', 'revisoes', 'portfolio', 'limite'] as const).filter(mudou);
  return { ...depois, ...Object.fromEntries(mantidos.map((k) => [k, c[k]])) };
}

export function descreverPagamento(p: Pagamento): string {
  if (p.tipo === 'entrega') return 'Pago na entrega';
  if (p.tipo === 'metade') return 'Metade antes, metade na entrega';
  return `Pago em até ${p.dias} dias após a entrega`;
}
